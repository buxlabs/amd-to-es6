'use strict'

const AbstractSyntaxTree = require('abstract-syntax-tree')
const isDefineWithObjectExpression = require('../lib/isDefineWithObjectExpression')
const getDefineCallbackArguments = require('../lib/getDefineCallbackArguments')
const getDefineDependencies = require('../lib/getDefineDependencies')
const getIdentifierReferences = require('../lib/getIdentifierReferences')
const getThisExpressions = require('../lib/getThisExpressions')
const isDefineWithExports = require('../lib/isDefineWithExports')
const isReturnStatement = require('../lib/isReturnStatement')
const isVariableDeclaration = require('../lib/isVariableDeclaration')
const isRequireCallExpression = require('../lib/isRequireCallExpression')
const changeReturnToExportDefaultDeclaration = require('../lib/changeReturnToExportDefaultDeclaration')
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
        body: {
          type: 'BlockStatement',
          body
        }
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
    if (isDefineWithObjectExpression(define)) {
      this._tree.body = [{
        type: 'ExportDefaultDeclaration',
        declaration: define.arguments[0]
      }]
    } else {
      this.prepare(define)
      const imports = this.importer.harvest()
      const exports = this.exporter.harvest()
      const body = this.getBody(define)
      const code = this.getCode(body, options)
      this._tree.body = imports.concat(this.exporter.prelude, code, exports)
      this.clean()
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
        args.body.body = [{ type: 'ReturnStatement', argument: getImmediatelyInvokedFunctionExpression(args.body.body) }]
      }
    }
  }

  getBody (node) {
    const args = getDefineCallbackArguments(node)
    if (args.body.type === 'BlockStatement') {
      return args.body.body
    }
    return [{ type: 'ExportDefaultDeclaration', declaration: args.body }]
  }

  getCode (body, options) {
    return body.map(node => {
      if (isReturnStatement(node)) {
        return changeReturnToExportDefaultDeclaration(node)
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
