'use strict'

const getExportDefaultSpacing = require('./getExportDefaultSpacing')

module.exports = function changeModuleExportsToExportDefaultDeclaration (node) {
  const declaration = node.expression.right
  if (node.spacing) {
    node.spacing = getExportDefaultSpacing(node, declaration, node.expression.spacing.beforeRight)
  }
  node.type = 'ExportDefaultDeclaration'
  node.declaration = declaration
  delete node.expression
  return node
}
