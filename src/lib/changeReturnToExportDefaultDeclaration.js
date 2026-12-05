const TYPES_WITHOUT_SEMICOLON = ['FunctionExpression', 'ClassExpression']

function getSpacing (node) {
  const { beforeArgument, beforeSemicolon } = node.spacing
  const spacing = {
    beforeDefault: [{ type: 'Whitespace', value: ' ' }],
    beforeDeclaration: beforeArgument
  }
  if (beforeSemicolon && !TYPES_WITHOUT_SEMICOLON.includes(node.argument.type)) {
    spacing.beforeSemicolon = beforeSemicolon
  }
  return spacing
}

module.exports = function changeReturnToExportDefaultDeclaration (node) {
  if (node.spacing) {
    node.spacing = getSpacing(node)
  }
  node.type = 'ExportDefaultDeclaration'
  node.declaration = node.argument
  delete node.argument
  return node
}
