'use strict'

const getImportDeclaration = require('./getImportDeclaration')

module.exports = function (dependencies) {
  return dependencies.filter(function (dependency) {
    return dependency.element !== 'require' && dependency.element !== 'exports'
  }).map(function (dependency) {
    return getImportDeclaration(dependency.element, dependency.param, dependency.raw)
  })
}
