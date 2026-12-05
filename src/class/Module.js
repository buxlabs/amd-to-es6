'use strict'

const AbstractSyntaxTree = require('abstract-syntax-tree')
const isDefineWithObjectExpression = require('../lib/isDefineWithObjectExpression')
const getDefineCallbackArguments = require('../lib/getDefineCallbackArguments')
const getDefineDependencies = require('../lib/getDefineDependencies')
const getIdentifierReferences = require('../lib/getIdentifierReferences')
const getThisExpressions = require('../lib/getThisExpressions')
const isDefineWithExports = require('../lib/isDefineWithExports')
const spacing = require('../lib/spacing')
const isReturnStatement = require('../lib/isReturnStatement')
const isVariableDeclaration = require('../lib/isVariableDeclaration')
const isRequireCallExpression = require('../lib/isRequireCallExpression')
const changeReturnToExportDefaultDeclaration = require('../lib/changeReturnToExportDefaultDeclaration')
const changeReturnToExpressionStatement = require('../lib/changeReturnToExpressionStatement')
const isModuleExportsAssignment = require('../lib/isModuleExportsAssignment')
const changeModuleExportsToExportDefaultDeclaration = require('../lib/changeModuleExportsToExportDefaultDeclaration')
const isRequireWithArrayAndCallback = require('../lib/isRequireWithArrayAndCallback')
const Analyzer = require('./Analyzer')
const Importer = require('./Importer')
const Exporter = require('./Exporter')

function getImmediatelyInvokedFunctionExpression (body) {
  return {
    type: 'ExpressionStatement',
    expression: {
      type: 'CallExpression',
      callee: {
        type: 'FunctionExpression',
        params: [],
        body
      },
      arguments: []
    }
  }
}

function hasUseStrict (body) {
  return body.some(node => {
    return node.type === 'ExpressionStatement' &&
      node.expression.type === 'Literal' &&
      node.expression.value === 'use strict'
  })
}

class Module extends AbstractSyntaxTree {
  constructor (source, options) {
    super(source, options)
    spacing.remember(this._tree)
    this.analyzer = new Analyzer(this._tree)
    this.importer = new Importer(this._tree, { analyzer: this.analyzer })
    this.exporter = new Exporter(this._tree, { analyzer: this.analyzer })
  }

  static parse (source, options) {
    options.next = true
    return AbstractSyntaxTree.parse(source, options)
  }

  convert (options) {
    const define = this.first('CallExpression[callee.name=define]')
    const statement = this.find('ExpressionStatement').find(node => node.expression === define)
    if (isDefineWithObjectExpression(define)) {
      const declaration = define.arguments[0]
      this._tree.body = [this.getExportDefaultDeclaration(declaration, statement)]
      this.dedent(statement, declaration)
      this.respace(declaration)
    } else {
      this.prepare(define)
      const callback = getDefineCallbackArguments(define)
      this.dedent(statement, callback.body)
      const imports = this.importer.harvest()
      const exports = this.exporter.harvest()
      const body = this.getBody(define, statement)
      const code = this.getCode(body, options)
      const { before, after } = this.getSurroundingCode(statement, code)
      this._tree.body = imports.concat(before, this.exporter.prelude, code, exports, after)
      this.clean()
      this.respace(callback.body)
    }
  }

  // require(['foo'], function (foo) {}) is an entry point, it is converted
  // like a define call, but it has no exports and the code around it stays
  convertRequire (options) {
    const statement = this._tree.body.find(isRequireWithArrayAndCallback)
    if (!statement) return false
    statement.expression.callee.name = 'define'
    statement.expression.arguments = statement.expression.arguments.slice(0, 2)
    this.isEntry = true
    this.convert(options)
    return true
  }

  getSurroundingCode (statement, code) {
    if (!this.isEntry) return { before: [], after: [] }
    const index = this._tree.body.indexOf(statement)
    // the code starts where the require call used to
    if (index > 0) {
      spacing.inherit(code[0], statement)
    }
    return {
      before: this._tree.body.slice(0, index),
      after: this._tree.body.slice(index + 1)
    }
  }

  getExportDefaultDeclaration (declaration, statement) {
    const node = { type: 'ExportDefaultDeclaration', declaration }
    if (this._tree.spacing) {
      node.spacing = {
        beforeDefault: [{ type: 'Whitespace', value: ' ' }],
        beforeDeclaration: [{ type: 'Whitespace', value: ' ' }]
      }
      // the semicolon is kept if the define call ended with one
      if (statement && 'beforeSemicolon' in statement.spacing) {
        node.spacing.beforeSemicolon = []
      }
    }
    return node
  }

  hasStatements (code) {
    return code.type === 'BlockStatement' && code.spacing !== undefined
  }

  // the code loses the indentation it had inside of the define call
  dedent (statement, code) {
    const entry = this.hasStatements(code) ? code.heads.body : statement && statement.leading
    spacing.dedent(code, spacing.getIndentation(entry))
  }

  // brings back the whitespace and comments kept by the parser
  respace (code) {
    if (!this._tree.spacing) return
    spacing.restore(this._tree)
    spacing.placeStatements(this._tree)
    if (this.hasStatements(code)) {
      spacing.appendTrailingComments(this._tree, code)
    }
  }

  toSource (options) {
    return AbstractSyntaxTree.generate(this._tree, { quotes: options.quotes })
  }

  prepare (define) {
    this.renameExportsParameter(define)
    this.replaceThisExpressions(define)
    this.removeTrueIfStatements()
    this.flattenAssignments()
    this.wrapMultipleReturns(define)
  }

  // the callback can bind the exports dependency to any name, e.g.
  // define(['exports'], function (_) {}), the rest of the conversion
  // expects the identifier to be called exports
  renameExportsParameter (define) {
    const dependency = getDefineDependencies(define).find(dependency => dependency.element === 'exports')
    if (!dependency || typeof dependency.param !== 'string' || dependency.param === 'exports') return
    if (getIdentifierReferences(this._tree, 'exports').length > 0) return
    getIdentifierReferences(this._tree, dependency.param).forEach(({ node, parent }) => {
      node.name = 'exports'
      if (parent.type === 'Property' && parent.shorthand) {
        parent.shorthand = false
      }
    })
  }

  // this is undefined at the top level of an es module, amd loaders call
  // the callback with the exports object if the module asks for it,
  // otherwise this is the global object unless the callback is strict
  replaceThisExpressions (define) {
    const callback = getDefineCallbackArguments(define)
    const name = this.getThisReplacement(define, callback)
    if (!name) return
    getThisExpressions(callback).forEach(node => {
      node.type = 'Identifier'
      node.name = name
    })
  }

  getThisReplacement (define, callback) {
    if (callback.type === 'ArrowFunctionExpression') return 'globalThis'
    if (isDefineWithExports(define)) return 'exports'
    if (hasUseStrict(this._tree.body) || hasUseStrict(callback.body.body)) return null
    return 'globalThis'
  }

  removeTrueIfStatements () {
    let cid = 1
    this.walk(function (node, parent) {
      node.cid = cid
      cid += 1
      if (node.type === 'IfStatement' && node.test.value === true) {
        parent.body = parent.body.reduce((result, item) => {
          return result.concat(node.cid === item.cid ? node.consequent.body : item)
        }, [])
      }
    })
  }

  flattenAssignments () {
    let cid = 1
    this.walk((node, parent) => {
      node.cid = cid
      cid += 1
      if (node.type === 'ExpressionStatement' && node.expression.type === 'AssignmentExpression') {
        if (node.expression.left.type === 'MemberExpression' &&
            node.expression.left.object.name === 'exports' &&
            node.expression.right.type === 'AssignmentExpression') {
          let cache = [node.expression]
          let right = node.expression.right
          while (right.type === 'AssignmentExpression') {
            cache.push(right)
            right = right.right
          }
          const identifier = this.analyzer.createIdentifier()
          const container = {
            type: 'VariableDeclaration',
            declarations: [
              {
                type: 'VariableDeclarator',
                id: { type: 'Identifier', name: identifier },
                init: right
              }
            ],
            kind: 'var'
          }
          cache = cache.reverse().map(current => {
            return {
              type: 'ExpressionStatement',
              expression: {
                type: 'AssignmentExpression',
                left: current.left,
                right: { type: 'Identifier', name: identifier },
                operator: '='
              }
            }
          })
          cache.unshift(container)
          parent.body = parent.body.reduce((result, item) => {
            return result.concat(node.cid === item.cid ? cache : item)
          }, [])
        }
      }
    })
  }

  hasExportsDefault () {
    return this.find('MemberExpression[object.name="exports"][property.name="default"]').length > 0
  }

  wrapMultipleReturns (node) {
    if (this.hasExportsDefault()) return
    const args = getDefineCallbackArguments(node)
    if (args.body.type === 'BlockStatement') {
      const types = args.body.body.map(leaf => leaf.type)
      if (!types.includes('ReturnStatement') && types.includes('IfStatement')) {
        // the block moves to the function with its whitespace and comments
        args.body = {
          type: 'BlockStatement',
          body: [{ type: 'ReturnStatement', argument: getImmediatelyInvokedFunctionExpression(args.body) }]
        }
      }
    }
  }

  getBody (node, statement) {
    const args = getDefineCallbackArguments(node)
    if (args.body.type === 'BlockStatement') {
      return args.body.body
    }
    if (this.isEntry) {
      return [{ type: 'ExpressionStatement', expression: args.body }]
    }
    return [this.getExportDefaultDeclaration(args.body, statement)]
  }

  getCode (body, options) {
    return body.map(node => {
      if (isReturnStatement(node)) {
        return this.isEntry ? changeReturnToExpressionStatement(node) : changeReturnToExportDefaultDeclaration(node)
      } else if (isModuleExportsAssignment(node)) {
        return changeModuleExportsToExportDefaultDeclaration(node)
      } else if (isRequireCallExpression(node)) {
        return null
      } else if (isVariableDeclaration(node)) {
        node.declarations = node.declarations.filter(declaration => {
          if (declaration.init &&
            declaration.init.type === 'CallExpression' &&
            declaration.init.callee.name === 'require') {
            return false
          }
          return true
        })
        return node
      }
      return node
    }).filter(Boolean)
  }

  transformTree () {
    this.walk((node, parent) => {
      if (node.replacement) {
        parent[node.replacement.parent] = node.replacement.child
      } else if (node.remove) {
        this.remove(node)
      }
    })
  }

  clean () {
    this.transformTree()
    this.removeEsModuleConvention()
    this.removeUseStrict()
  }

  removeEsModuleConvention () {
    const object = '[expression.callee.object.name=Object]'
    const property = '[expression.callee.property.name=defineProperty]'
    const selector = `ExpressionStatement${object}${property}`
    const nodes = this.find(selector)
    nodes.forEach(node => {
      const args = node.expression.arguments
      if (args.length > 2 &&
        args[0].type === 'Identifier' && args[0].name === 'exports' &&
        args[1].type === 'Literal' && args[1].value === '__esModule'
      ) {
        this.remove(node)
      }
    })
  }

  removeUseStrict () {
    this.remove({
      type: 'ExpressionStatement',
      expression: {
        type: 'Literal',
        value: 'use strict'
      }
    })
  }
}

module.exports = Module
