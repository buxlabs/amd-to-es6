const test = require('node:test')
const assert = require('node:assert/strict')
const Analyzer = require('../../../src/class/Analyzer')

test('it returns all identifiers from given ast', () => {
  const source = 'var x = 0'
  const analyzer = new Analyzer(source)
  assert.deepEqual(analyzer.identifiers, ['x'])
})

test('it returns unique identifiers', () => {
  const source = 'var x = 0; x += 1'
  const analyzer = new Analyzer(source)
  assert.deepEqual(analyzer.identifiers, ['x'])
})

test('it returns a new free identifier', () => {
  const source = 'var a = 0;'
  const analyzer = new Analyzer(source)
  assert.deepEqual(analyzer.identifiers, ['a'])
  assert.deepEqual(analyzer.createIdentifier(), 'b')
  assert.deepEqual(analyzer.identifiers, ['a', 'b'])
  assert.deepEqual(analyzer.createIdentifier(), 'c')
  assert.deepEqual(analyzer.identifiers, ['a', 'b', 'c'])
})

test('it prefixes identifiers with an underscore when the alphabet is used up', () => {
  const alphabet = 'abcdefghijklmnopqrstuvwxyz'.split('')
  const source = `var ${alphabet.join(', ')};`
  const analyzer = new Analyzer(source)
  assert.deepEqual(analyzer.createIdentifier(), '_a')
  assert.deepEqual(analyzer.createIdentifier(), '_b')
})
