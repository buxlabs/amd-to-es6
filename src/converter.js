'use strict'

const Module = require('./class/Module')
const { convertDynamicImport, revertDynamicImportConversion } = require('./utilities/dynamic-import')

module.exports = function (source, options) {
  options = { whitespace: true, ...options }
  if (!/define|require/.test(source)) { return source }
  const original = source
  source = convertDynamicImport(source)

  const module = new Module(source, options)

  if (module.has('CallExpression[callee.name="define"]')) {
    module.convert(options)
  } else if (!module.convertRequire(options)) {
    return original
  }

  let code = module.toSource(options)
  code = revertDynamicImportConversion(code)

  if (options.sourceMap) {
    let map = module.map
    map = revertDynamicImportConversion(map)
    return { source: code, map }
  }

  return code
}
