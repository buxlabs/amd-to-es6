const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('fs')
const { spawnSync } = require('node:child_process')
const path = require('path')
const os = require('os')

const bin = path.join(__dirname, '../../../bin/cli.js')

function compare (result, output) {
  return result.replace(/\s+/g, '') === output.replace(/\s+/g, '')
}

function run (args, options = {}) {
  return spawnSync(process.execPath, [bin, ...args.split(' ')], { encoding: 'utf8', ...options })
}

function createTemporaryDirectory () {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'amd-to-es6-'))
}

function read (dir, file) {
  return fs.readFileSync(path.join(dir, file), 'utf8')
}

function fixture (file) {
  return read(path.join(__dirname, '../../fixture/cli'), file)
}

test('allows to convert a file through cli', () => {
  const args = 'test/fixture/cli/single-file/input.js'
  const output = fs.readFileSync(path.join(__dirname, '../../fixture/cli/single-file/output.js'), 'utf8')
  const result = run(args)
  assert.ok(compare(output, result.stdout))
})

test('allows to convert multiple files within a directory', () => {
  const src = 'test/fixture/cli/multiple-files/inputs'
  const dest = createTemporaryDirectory()
  const result = run(`--src=${src} --glob=*.js --dest=${dest}`)
  assert.equal(result.status, 0)
  assert.ok(compare(read(dest, 'input1.js'), fixture('multiple-files/outputs/output1.js')))
  assert.ok(compare(read(dest, 'input2.js'), fixture('multiple-files/outputs/output2.js')))
  fs.rmSync(dest, { recursive: true, force: true })
})

test('allows to convert multiple files recursively into an unexisting dir', () => {
  const src = 'test/fixture/cli/multiple-files/inputs'
  const dir = createTemporaryDirectory()
  const dest = path.join(dir, 'unexisting', 'dir')
  const result = run(`--src=${src} --glob=*.js --dest=${dest}`)
  assert.equal(result.status, 0)
  assert.ok(compare(read(dest, 'input1.js'), fixture('multiple-files/outputs/output1.js')))
  fs.rmSync(dir, { recursive: true, force: true })
})

test('allows to convert multiple files recursively using the glob option', () => {
  const src = 'test/fixture/cli/multiple-files-recursive/inputs'
  const dest = createTemporaryDirectory()
  const result = run(`--src=${src} --glob=**/*.js --dest=${dest}`)
  assert.equal(result.status, 0)
  assert.ok(compare(read(dest, 'input1.js'), fixture('multiple-files-recursive/outputs/output1.js')))
  assert.ok(compare(read(dest, 'dir/input2.js'), fixture('multiple-files-recursive/outputs/dir/output2.js')))
  fs.rmSync(dest, { recursive: true, force: true })
})

test('allows to convert multiple files recursively using the recursive option', () => {
  const src = 'test/fixture/cli/multiple-files-recursive/inputs'
  const dest = createTemporaryDirectory()
  const result = run(`--src=${src} --dest=${dest} --recursive`)
  assert.equal(result.status, 0)
  assert.ok(compare(read(dest, 'input1.js'), fixture('multiple-files-recursive/outputs/output1.js')))
  assert.ok(compare(read(dest, 'dir/input2.js'), fixture('multiple-files-recursive/outputs/dir/output2.js')))
  fs.rmSync(dest, { recursive: true, force: true })
})

test('allows to replace given file with a compiled one', () => {
  const dir = createTemporaryDirectory()
  fs.writeFileSync(path.join(dir, 'input.js'), 'define(function () { return 123; });')
  const result = run('input.js --replace', { cwd: dir })
  assert.equal(result.status, 0)
  assert.ok(compare(read(dir, 'input.js'), 'export default 123;'))
  fs.rmSync(dir, { recursive: true, force: true })
})

test('allows to replace given files within a directory', () => {
  const dir = createTemporaryDirectory()
  fs.writeFileSync(path.join(dir, 'input.js'), 'define(function () { return 712; });')
  const result = run(`--src=${dir} --replace`)
  assert.equal(result.status, 0)
  assert.ok(compare(read(dir, 'input.js'), 'export default 712;'))
  fs.rmSync(dir, { recursive: true, force: true })
})

test("allows to convert a single file and change it's suffix", () => {
  const dir = createTemporaryDirectory()
  const filepath = path.join(dir, 'input.js')
  const destpath = path.join(dir, 'input.es6')
  fs.writeFileSync(filepath, 'define(function () { return 142; });')
  const result = run('input.js --replace --suffix=es6', { cwd: dir })
  assert.equal(result.status, 0)
  assert.equal(fs.existsSync(filepath), false)
  assert.ok(compare(fs.readFileSync(destpath, 'utf8'), 'export default 142;'))
  fs.rmSync(dir, { recursive: true, force: true })
})

test('allows to convert multiple files and change their suffix', () => {
  const dir = createTemporaryDirectory()
  const filepath = path.join(dir, 'input.js')
  const destpath = path.join(dir, 'input.es6')
  fs.writeFileSync(filepath, 'define(function () { return 617; });')
  const result = run(`--src=${dir} --replace --suffix=es6`)
  assert.equal(result.status, 0)
  assert.equal(fs.existsSync(filepath), false)
  assert.ok(compare(fs.readFileSync(destpath, 'utf8'), 'export default 617;'))
  fs.rmSync(dir, { recursive: true, force: true })
})

test('allows to beautify the output', () => {
  function replaceNewlines (str) {
    return str.replace(/(\W)/g, '')
  }
  const args = 'test/fixture/cli/beautify-file/input.js'
  const output = fs.readFileSync(path.join(__dirname, '../../fixture/cli/beautify-file/output.js'), 'utf8')
  const result = run(`--beautify ${args}`)
  assert.ok(replaceNewlines(output) === replaceNewlines(result.stdout))
})

test('allows to generate code with double quotes', () => {
  const args = 'test/fixture/cli/double-quotes/input.js'
  const output = fs.readFileSync(path.join(__dirname, '../../fixture/cli/double-quotes/output.js'), 'utf8')
  const result = run(`--quotes=double ${args}`)
  assert.ok(compare(output, result.stdout))
})

test('throws an error if dest is not provided', () => {
  const result = run('--src=hello')
  assert.ok(result.status === 1)
})

test('throws an error if the quotes option is invalid', () => {
  const result = run('--quotes=backtick test/fixture/cli/single-file/input.js')
  assert.equal(result.status, 1)
  assert.equal(result.stderr, 'Invalid value for --quotes. Allowed: single, double, auto')
  assert.equal(result.stdout, '')
})

test('allows to convert a file with jsx syntax', () => {
  const args = 'test/fixture/jsx/issue-82/input.jsx'
  const output = fs.readFileSync(path.join(__dirname, '../../fixture/jsx/issue-82/output.jsx'), 'utf8')
  const result = run(`--jsx ${args}`)
  assert.equal(result.status, 0)
  assert.ok(compare(output, result.stdout))
})

test('fails on jsx syntax if the jsx option is not provided', () => {
  const result = run('test/fixture/jsx/issue-82/input.jsx')
  assert.notEqual(result.status, 0)
  assert.equal(result.stdout, '')
})

// https://github.com/buxlabs/amd-to-es6/issues/121
test('uses auto quotes by default', () => {
  const result = run('test/fixture/cli/double-quotes/input.js')
  const auto = run('--quotes=auto test/fixture/cli/double-quotes/input.js')
  assert.equal(result.status, 0)
  assert.equal(result.stdout, auto.stdout)
  assert.ok(compare(result.stdout, 'export default { hello: "world" };'))
})

test('allows to generate code with single quotes', () => {
  const result = run('--quotes=single test/fixture/cli/double-quotes/input.js')
  assert.equal(result.status, 0)
  assert.ok(compare(result.stdout, "export default { hello: 'world' };"))
})

test('accepts the quotes option in any letter case', () => {
  const result = run('--quotes=SINGLE test/fixture/cli/double-quotes/input.js')
  assert.equal(result.status, 0)
  assert.ok(compare(result.stdout, "export default { hello: 'world' };"))
})

// https://github.com/buxlabs/amd-to-es6/issues/133
const mixed = "define(['a', \"b\"], function (a, b) {\n  var c = 'single';\n  var d = \"double\";\n  return [a, b, c, d];\n});\n"

function replaceMixedQuotes (args) {
  const dir = createTemporaryDirectory()
  fs.mkdirSync(path.join(dir, 'nested'))
  fs.writeFileSync(path.join(dir, 'one.js'), mixed)
  fs.writeFileSync(path.join(dir, 'nested', 'two.js'), mixed)
  const result = run(`--src=${dir} --replace -r ${args}`.trim())
  const files = [read(dir, 'one.js'), read(dir, 'nested/two.js')]
  fs.rmSync(dir, { recursive: true, force: true })
  assert.equal(result.status, 0)
  assert.equal(files[0], files[1])
  return files[0]
}

test('keeps the quotes of the replaced files by default', () => {
  const output = "import a from 'a';\nimport b from \"b\";\nvar c = 'single';\nvar d = \"double\";\nexport default [a, b, c, d];\n"
  assert.equal(replaceMixedQuotes(''), output)
  assert.equal(replaceMixedQuotes('--quotes=auto'), output)
})

test('replaces files using single quotes', () => {
  const output = "import a from 'a';\nimport b from 'b';\nvar c = 'single';\nvar d = 'double';\nexport default [a, b, c, d];\n"
  assert.equal(replaceMixedQuotes('--quotes=single'), output)
  assert.equal(replaceMixedQuotes('--quotes single'), output)
})

test('replaces files using double quotes', () => {
  const output = 'import a from "a";\nimport b from "b";\nvar c = "single";\nvar d = "double";\nexport default [a, b, c, d];\n'
  assert.equal(replaceMixedQuotes('--quotes=double'), output)
  assert.equal(replaceMixedQuotes('--quotes double'), output)
})
