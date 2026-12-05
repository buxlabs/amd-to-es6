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

test('allows to convert a file through cli', () => {
  const args = 'test/fixture/cli/single-file/input.js'
  const output = fs.readFileSync(path.join(__dirname, '../../fixture/cli/single-file/output.js'), 'utf8')
  const result = run(args)
  assert.ok(compare(output, result.stdout))
})

test('allows to convert multiple files within a directory', () => {
  const src = 'test/fixture/cli/multiple-files/inputs'
  const glob = '*.js'
  const dest = 'test/fixture/cli/multiple-files/outputs'
  const args = `--src=${src} --glob=${glob} --dest=${dest}`
  run(args)
  const input1 = path.join(__dirname, '../../../', dest, 'input1.js')
  const input2 = path.join(__dirname, '../../../', dest, 'input2.js')
  const output1 = path.join(__dirname, '../../../', dest, 'output1.js')
  const output2 = path.join(__dirname, '../../../', dest, 'output2.js')
  const content1 = fs.readFileSync(input1, 'utf8')
  const content2 = fs.readFileSync(input2, 'utf8')
  const result1 = fs.readFileSync(output1, 'utf8')
  const result2 = fs.readFileSync(output2, 'utf8')
  assert.ok(compare(content1, result1))
  assert.ok(compare(content2, result2))
  fs.unlinkSync(input1)
  fs.unlinkSync(input2)
})

test('allows to convert multiple files recursively into an unexisting dir', () => {
  const tmp = os.tmpdir()
  const src = 'test/fixture/cli/multiple-files/inputs'
  const glob = '*.js'
  const dest = path.join(tmp, 'amd-to-es6-test1')
  const args = `--src=${src} --glob=${glob} --dest=${dest}`
  run(args)
  const output = path.join(dest, 'input1.js')
  const result = fs.readFileSync(output, 'utf8')
  assert.ok(result)
  fs.rmSync(dest, { recursive: true, force: true })
})

test('allows to convert multiple files recursively using the glob option', () => {
  const src = 'test/fixture/cli/multiple-files-recursive/inputs'
  const glob = '**/*.js'
  const dest = 'test/fixture/cli/multiple-files-recursive/outputs'
  const args = `--src=${src} --glob=${glob} --dest=${dest}`
  run(args)
  const input1 = path.join(__dirname, '../../../', dest, 'input1.js')
  const input2 = path.join(__dirname, '../../../', dest, 'dir/input2.js')
  const output1 = path.join(__dirname, '../../../', dest, 'output1.js')
  const output2 = path.join(__dirname, '../../../', dest, 'dir/output2.js')
  const content1 = fs.readFileSync(input1, 'utf8')
  const content2 = fs.readFileSync(input2, 'utf8')
  const result1 = fs.readFileSync(output1, 'utf8')
  const result2 = fs.readFileSync(output2, 'utf8')
  assert.ok(compare(content1, result1))
  assert.ok(compare(content2, result2))
  fs.unlinkSync(input1)
  fs.unlinkSync(input2)
})

test('allows to convert multiple files recursively using the recursive option', () => {
  const src = 'test/fixture/cli/multiple-files-recursive/inputs'
  const dest = 'test/fixture/cli/multiple-files-recursive/outputs'
  const args = `--src=${src} --dest=${dest} --recursive`
  run(args)
  const input1 = path.join(__dirname, '../../../', dest, 'input1.js')
  const input2 = path.join(__dirname, '../../../', dest, 'dir/input2.js')
  const output1 = path.join(__dirname, '../../../', dest, 'output1.js')
  const output2 = path.join(__dirname, '../../../', dest, 'dir/output2.js')
  const content1 = fs.readFileSync(input1, 'utf8')
  const content2 = fs.readFileSync(input2, 'utf8')
  const result1 = fs.readFileSync(output1, 'utf8')
  const result2 = fs.readFileSync(output2, 'utf8')
  assert.ok(compare(content1, result1))
  assert.ok(compare(content2, result2))
  fs.unlinkSync(input1)
  fs.unlinkSync(input2)
})

test('allows to replace given file with a compiled one', () => {
  const content = 'define(function () { return 123; });'
  const src = 'test/fixture/cli/input.js'
  const filepath = path.join(__dirname, '../../../', src)
  fs.writeFileSync(filepath, content)
  run(`${src} --replace`)
  const output = fs.readFileSync(filepath, 'utf8')
  assert.ok(compare(output, 'export default 123;'))
  fs.unlinkSync(filepath)
})

test('allows to replace given files within a directory', () => {
  const dir = 'test/fixture/cli/replace-files'
  const dirpath = path.join(__dirname, '../../../', dir)
  fs.mkdirSync(dirpath)
  const content = 'define(function () { return 712; });'
  const src = 'test/fixture/cli/replace-files/input.js'
  const filepath = path.join(__dirname, '../../../', src)
  fs.writeFileSync(filepath, content)
  const result = run(`--src=${dirpath} --replace`)
  const output = fs.readFileSync(filepath, 'utf8')
  assert.ok(result.status === 0)
  assert.ok(compare(output, 'export default 712;'))
  fs.unlinkSync(filepath)
  fs.rmdirSync(dirpath)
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
