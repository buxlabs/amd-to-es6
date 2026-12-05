'use strict'

const AbstractSyntaxTree = require('abstract-syntax-tree')
const isDefineWithDependencies = require('../lib/isDefineWithDependencies')
const getDefineDependencies = require('../lib/getDefineDependencies')
const generateImports = require('../lib/generateImports')
const getImportDeclaration = require('../lib/getImportDeclaration')
const isRequireCallExpression = require('../lib/isRequireCallExpression')
const isRequireSugarVariableDeclarator = require('../lib/isRequireSugarVariableDeclarator')
const isRequireSugarVariableDeclaratorWithMemberExpression = require('../lib/isRequireSugarVariableDeclaratorWithMemberExpression')
const isRequireMemberCallExpression = require('../lib/isRequireMemberCallExpression')
const isRequireMemberExpressionAssignment = require('../lib/isRequireMemberExpressionAssignment')
const isRequireIdentifierAssignment = require('../lib/isRequireIdentifierAssignment')
const isIdentifierWrite = require('../lib/isIdentifierWrite')
const getIdentifierReferences = require('../lib/getIdentifierReferences')
const getDefineCallbackArguments = require('../lib/getDefineCallbackArguments')
const isRequireReturnStatement = require('../lib/isRequireReturnStatement')

module.exports = class Importer extends AbstractSyntaxTree {
  constructor (source, options) {
    super(source, options)
    this.analyzer = options.analyzer
  }

  harvest () {
    const node = this.first('CallExpression[callee.name="define"]')
    if (!isDefineWithDependencies(node)) { return [] }
    return this.getDefineDependencies(node).concat(
      this.getRequireSugarDependencies(node)
    )
  }

  getDefineDependencies (node) {
    return generateImports(getDefineDependencies(node))
  }

  getRequireSugarDependencies (define) {
    const nodes = []
    const callback = getDefineCallbackArguments(define)
    const body = callback.body.type === 'BlockStatement' ? callback.body.body : []
    this.walk(node => {
      if (isRequireSugarVariableDeclarator(node)) {
        nodes.push(this.getVariableDeclaratorRequire(node))
      } else if (isRequireSugarVariableDeclaratorWithMemberExpression(node)) {
        nodes.push(this.getVariableDeclaratorWithMemberExpressionRequire(node))
      } else if (isRequireCallExpression(node)) {
        nodes.push(this.getExpressionStatementRequire(node))
      } else if (isRequireMemberCallExpression(node)) {
        nodes.push(this.getMemberExpressionRequire(node))
      } else if (isRequireIdentifierAssignment(node)) {
        nodes.push(this.getIdentifierAssignmentRequire(node, body))
      } else if (isRequireMemberExpressionAssignment(node)) {
        nodes.push(this.getAssignmentExpressionRequire(node))
      } else if (isRequireReturnStatement(node)) {
        nodes.push(this.getReturnStatementRequire(node))
      }
    })
    return nodes
  }

  getExpressionStatementRequire (node) {
    return getImportDeclaration(node.expression.arguments[0].value, undefined, node.expression.arguments[0].raw)
  }

  getVariableDeclaratorRequire (node) {
    const param = node.id.type === 'ObjectPattern' ? node.id : node.id.name
    const element = node.init.arguments[0]
    return getImportDeclaration(element.value, param, element.raw)
  }

  getVariableDeclaratorWithMemberExpressionRequire (node) {
    const identifier = this.analyzer.createIdentifier()
    let expression = node.init
    while (expression.object && expression.object.type === 'MemberExpression') {
      expression = expression.object
    }
    const element = expression.object.arguments[0]
    expression.object.replacement = {
      parent: 'object',
      child: { type: 'Identifier', name: identifier }
    }
    return getImportDeclaration(element.value, identifier, element.raw)
  }

  getMemberExpressionRequire (node) {
    const identifier = this.analyzer.createIdentifier()
    node.callee.object.replacement = {
      parent: 'object',
      child: { type: 'Identifier', name: identifier }
    }
    return getImportDeclaration(node.callee.object.arguments[0].value, identifier, node.callee.object.arguments[0].raw)
  }

  getAssignmentExpressionRequire (node) {
    const identifier = this.analyzer.createIdentifier()
    node.right.replacement = {
      parent: 'right',
      child: { type: 'Identifier', name: identifier }
    }
    return getImportDeclaration(node.right.arguments[0].value, identifier, node.right.arguments[0].raw)
  }

  // var foo; foo = require('foo') can become import foo from 'foo'
  // if the variable is declared at the top level of the callback
  // and the require is the only value it ever gets
  getIdentifierAssignmentRequire (node, body) {
    const name = node.left.name
    const declaration = body.find(leaf => {
      return leaf.type === 'VariableDeclaration' &&
        leaf.declarations.some(declarator => declarator.id.name === name && !declarator.init)
    })
    const isStatement = body.some(leaf => leaf.type === 'ExpressionStatement' && leaf.expression === node)
    const writes = getIdentifierReferences(this._tree, name).filter(isIdentifierWrite)
    if (!declaration || !isStatement || writes.length !== 2) {
      return this.getAssignmentExpressionRequire(node)
    }
    declaration.declarations = declaration.declarations.filter(declarator => declarator.id.name !== name)
    if (declaration.declarations.length === 0) {
      declaration.remove = true
    }
    node.remove = true
    return getImportDeclaration(node.right.arguments[0].value, name, node.right.arguments[0].raw)
  }

  getReturnStatementRequire (node) {
    const identifier = this.analyzer.createIdentifier()
    node.argument.replacement = {
      parent: 'declaration',
      child: { type: 'Identifier', name: identifier }
    }
    return getImportDeclaration(node.argument.arguments[0].value, identifier, node.argument.arguments[0].raw)
  }
}
