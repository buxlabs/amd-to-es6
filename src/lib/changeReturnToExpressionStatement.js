'use strict'

// the value returned by the callback of a require call is not used
module.exports = function changeReturnToExpressionStatement (node) {
  if (!node.argument) return null
  if (node.argument.type === 'ExpressionStatement') return node.argument
  if (node.spacing) {
    node.spacing = node.spacing.beforeSemicolon ? { beforeSemicolon: node.spacing.beforeSemicolon } : {}
  }
  node.type = 'ExpressionStatement'
  node.expression = node.argument
  delete node.argument
  return node
}
