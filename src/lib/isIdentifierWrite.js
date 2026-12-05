'use strict'

// the key under which a node of the given type declares or writes to an identifier
const TARGETS = {
  AssignmentExpression: 'left',
  AssignmentPattern: 'left',
  ForInStatement: 'left',
  ForOfStatement: 'left',
  VariableDeclarator: 'id',
  FunctionDeclaration: 'id',
  FunctionExpression: 'id',
  ClassDeclaration: 'id',
  ClassExpression: 'id',
  CatchClause: 'param',
  UpdateExpression: 'argument',
  RestElement: 'argument'
}

// answers if the reference declares the identifier or changes its value,
// properties are treated as writes, as they can be a part of a pattern
module.exports = function isIdentifierWrite ({ node, parent }) {
  if (parent.params && parent.params.includes(node)) return true
  if (parent.type === 'ArrayPattern' || parent.type === 'Property') return true
  return parent[TARGETS[parent.type]] === node
}
