'use strict'

// module.exports = foo
module.exports = function isModuleExportsAssignment (node) {
  return node.type === 'ExpressionStatement' &&
    node.expression.type === 'AssignmentExpression' &&
    node.expression.operator === '=' &&
    node.expression.left.type === 'MemberExpression' &&
    !node.expression.left.computed &&
    node.expression.left.object.name === 'module' &&
    node.expression.left.property.name === 'exports'
}
