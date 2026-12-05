'use strict'

const AbstractSyntaxTree = require('abstract-syntax-tree')

function findFreeIdentifier (identifiers) {
  let alphabet = 'abcdefghijklmnopqrstuvwxyz'.split('')
  let index = 0
  while (identifiers.includes(alphabet[index])) {
    index += 1
    if (index === alphabet.length) {
      index = 0
      alphabet = alphabet.map(character => '_' + character)
    }
  }
  return alphabet[index]
}

module.exports = class Analyzer extends AbstractSyntaxTree {
  constructor (source, options) {
    super(source, options)
    this.identifiers = this.getIdentifiers()
  }

  getIdentifiers () {
    return [...new Set(this.find('Identifier').map(identifier => identifier.name))]
  }

  createIdentifier () {
    const identifier = findFreeIdentifier(this.identifiers)
    this.identifiers.push(identifier)
    return identifier
  }
}
