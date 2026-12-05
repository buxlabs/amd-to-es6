const getExportDefaultSpacing = require('./getExportDefaultSpacing')

module.exports = function changeReturnToExportDefaultDeclaration (node) {
  if (node.spacing) {
    node.spacing = getExportDefaultSpacing(node, node.argument, node.spacing.beforeArgument)
  }
  node.type = 'ExportDefaultDeclaration'
  node.declaration = node.argument
  delete node.argument
  return node
}
