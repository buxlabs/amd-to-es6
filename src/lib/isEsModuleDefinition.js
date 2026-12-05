'use strict'

module.exports = function isEsModuleDefinition (node) {
  return node.type === 'CallExpression' &&
    node.callee.type === 'MemberExpression' &&
    node.callee.object.name === 'Object' &&
    node.callee.property.name === 'defineProperty' &&
    node.arguments.length > 2 &&
    node.arguments[0].type === 'Identifier' && node.arguments[0].name === 'exports' &&
    node.arguments[1].type === 'Literal' && node.arguments[1].value === '__esModule'
}
