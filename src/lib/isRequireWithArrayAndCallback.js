'use strict'

const NAMES = ['require', 'requirejs']
const FUNCTIONS = ['FunctionExpression', 'ArrowFunctionExpression']

// require(['foo'], function (foo) {})
module.exports = function isRequireWithArrayAndCallback (node) {
  return node.type === 'ExpressionStatement' &&
    node.expression.type === 'CallExpression' &&
    NAMES.includes(node.expression.callee.name) &&
    node.expression.arguments.length > 1 &&
    node.expression.arguments[0].type === 'ArrayExpression' &&
    FUNCTIONS.includes(node.expression.arguments[1].type)
}
