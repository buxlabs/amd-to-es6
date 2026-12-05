'use strict'

const AbstractSyntaxTree = require('abstract-syntax-tree')
const isDefineWithExports = require('../lib/isDefineWithExports')
const isExportsMemberExpression = require('../lib/isExportsMemberExpression')
const isEsModuleDefinition = require('../lib/isEsModuleDefinition')
const getIdentifierReferences = require('../lib/getIdentifierReferences')
const getDefineCallbackArguments = require('../lib/getDefineCallbackArguments')

module.exports = class Exporter extends AbstractSyntaxTree {
  constructor (source, options) {
    super(source, options)
    this.analyzer = options.analyzer
    this.prelude = []
  }

  harvest () {
    const node = this.first('CallExpression[callee.name="define"]')
    if (!isDefineWithExports(node)) { return [] }
    const nodes = this.find('AssignmentExpression').filter(node => isExportsMemberExpression(node.left))
    if (this.isExportsUsedAsValue(nodes)) {
      return this.getExportsFromObject(nodes, node)
    }
    return this.getExports(nodes)
  }

  // exports can be passed around or returned, e.g. foo(exports) or return exports,
  // in such case the object needs to exist in the converted module
  isExportsUsedAsValue (nodes) {
    const assigned = new Set(nodes.map(node => node.left.object))
    return getIdentifierReferences(this._tree, 'exports').some(({ node, parent }) => {
      if (assigned.has(node)) return false
      if (parent.params && parent.params.includes(node)) return false
      return !isEsModuleDefinition(parent)
    })
  }

  getExportsFromObject (nodes, define) {
    this.prelude = [{
      type: 'VariableDeclaration',
      declarations: [
        {
          type: 'VariableDeclarator',
          id: { type: 'Identifier', name: 'exports' },
          init: { type: 'ObjectExpression', properties: [] }
        }
      ],
      kind: 'var'
    }]
    const callback = getDefineCallbackArguments(define)
    const body = callback.body.type === 'BlockStatement' ? callback.body.body : []
    const hasReturn = body.some(node => node.type === 'ReturnStatement')
    const names = [...new Set(nodes.map(node => node.left.property.name))]
      .filter(name => !(hasReturn && name === 'default'))
    if (names.length === 0) return []
    const exports = []
    const specifiers = []
    names.forEach(name => {
      const identifier = this.analyzer.createIdentifier()
      exports.push({
        type: 'VariableDeclaration',
        declarations: [
          {
            type: 'VariableDeclarator',
            id: { type: 'Identifier', name: identifier },
            init: {
              type: 'MemberExpression',
              object: { type: 'Identifier', name: 'exports' },
              property: { type: 'Identifier', name },
              computed: false
            }
          }
        ],
        kind: 'var'
      })
      specifiers.push({
        type: 'ExportSpecifier',
        local: { type: 'Identifier', name: identifier },
        exported: { type: 'Identifier', name }
      })
    })
    return exports.concat([{ type: 'ExportNamedDeclaration', specifiers }])
  }

  getExports (nodes) {
    const exports = []
    const specifiers = []
    const used = []
    nodes.forEach(node => {
      node.remove = true
      if (node.right.type === 'Identifier' && node.right.name === 'undefined') return
      const identifier = this.analyzer.createIdentifier()
      exports.push({
        type: 'VariableDeclaration',
        declarations: [
          {
            type: 'VariableDeclarator',
            id: { type: 'Identifier', name: identifier },
            init: node.right
          }
        ],
        kind: 'var',
        // keeps the comments of the statement that defined the export
        leading: node.leading
      })
      const index = used.indexOf(node.left.property.name)
      const specifier = {
        type: 'ExportSpecifier',
        local: { type: 'Identifier', name: identifier },
        exported: { type: 'Identifier', name: node.left.property.name }
      }
      if (index >= 0) {
        specifiers[index] = specifier
      } else {
        used.push(node.left.property.name)
        specifiers.push(specifier)
      }
    })
    if (specifiers.length === 0) return exports
    return exports.concat([{ type: 'ExportNamedDeclaration', specifiers }])
  }
}
