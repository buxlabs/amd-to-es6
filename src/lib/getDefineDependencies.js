'use strict'

const isDefineWithArrayAndCallback = require('./isDefineWithArrayAndCallback')

function getFunctionParameters (node) {
  return node.params.map(param => {
    if (param.type === 'ObjectPattern') {
      return param
    }
    return param.name
  })
}

module.exports = function (node) {
  if (!isDefineWithArrayAndCallback(node)) { return [] }
  const length = node.arguments.length
  const elements = node.arguments[length - 2].elements
  const params = getFunctionParameters(node.arguments[length - 1])
  return elements.map((element, index) => {
    return {
      element: element.value,
      raw: element.raw,
      param: params[index]
    }
  })
}
