'use strict'

module.exports = function isRequireIdentifierAssignment (node) {
  return node.type === 'AssignmentExpression' &&
    node.operator === '=' &&
    node.left.type === 'Identifier' &&
    node.right.type === 'CallExpression' &&
    node.right.callee.name === 'require' &&
    node.right.arguments.length === 1 &&
    node.right.arguments[0].type === 'Literal'
}
