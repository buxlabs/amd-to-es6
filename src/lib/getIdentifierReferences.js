'use strict'

const AbstractSyntaxTree = require('abstract-syntax-tree')

function isPropertyName (node, parent) {
  if (parent.computed) return false
  return (parent.type === 'MemberExpression' && parent.property === node) ||
    (parent.type === 'Property' && parent.key === node)
}

module.exports = function getIdentifierReferences (tree, name) {
  const references = []
  AbstractSyntaxTree.walk(tree, (node, parent) => {
    if (node.type === 'Identifier' && node.name === name && !isPropertyName(node, parent)) {
      references.push({ node, parent })
    }
  })
  return references
}
