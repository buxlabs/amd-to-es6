'use strict'

const TYPES_WITHOUT_SEMICOLON = ['FunctionExpression', 'ClassExpression']

// spacing of an export default declaration that replaces a statement,
// the semicolon is kept if the statement ended with one
module.exports = function getExportDefaultSpacing (statement, declaration, beforeDeclaration) {
  const spacing = {
    beforeDefault: [{ type: 'Whitespace', value: ' ' }],
    beforeDeclaration
  }
  if (statement.spacing.beforeSemicolon && !TYPES_WITHOUT_SEMICOLON.includes(declaration.type)) {
    spacing.beforeSemicolon = statement.spacing.beforeSemicolon
  }
  return spacing
}
