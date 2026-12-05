'use strict'

// these nodes bind their own this
const BOUNDARIES = [
  'FunctionExpression',
  'FunctionDeclaration',
  'ClassExpression',
  'ClassDeclaration'
]

function collect (node, result) {
  if (!node || typeof node.type !== 'string') return
  if (node.type === 'ThisExpression') {
    result.push(node)
    return
  }
  if (BOUNDARIES.includes(node.type)) return
  Object.keys(node).forEach(key => {
    const value = node[key]
    if (Array.isArray(value)) {
      value.forEach(child => collect(child, result))
    } else if (typeof value === 'object') {
      collect(value, result)
    }
  })
}

// returns this expressions that belong to the given function,
// including the ones in nested arrow functions
module.exports = function getThisExpressions (node) {
  const result = []
  collect(node.body, result)
  return result
}
