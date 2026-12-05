const test = require('node:test')
const assert = require('node:assert/strict')
const { convert, convertWithMap } = require('../helper/spec')
const converter = require('../../index')
const Module = require('../../src/class/Module')

test('(convert) it works for an anonymous module', () => {
  assert.ok(convert('amdjs-api/anonymous-module'))
})

test('(convert) it works for a dependency free module', () => {
  assert.ok(convert('amdjs-api/dependency-free-module'))
})

test('(convert) it works for named module', () => {
  assert.ok(convert('amdjs-api/named-module'))
})

test('(convert) it works for named module with arrow function', () => {
  assert.ok(convert('amdjs-api/named-module-arrow-fn'))
})

test('(convert) it works for simple define statements', () => {
  assert.ok(convert('rjs-examples/simple-define'))
})

test('(convert) it works for named dependencies', () => {
  assert.ok(convert('rjs-examples/function-wrapping'))
})

test('(convert) it converts empty array in define correctly', () => {
  assert.ok(convert('define/callback-empty-array'))
})

test('(convert) it converts empty array in define with array function correctly', () => {
  assert.ok(convert('define/arrow-function-callback-empty-array'))
})

test('(convert) it converts define with callback only correctly using the built in parser', () => {
  assert.ok(convert('define/callback-only'))
})

test('(convert) it converts empty define with arrow function correctly', () => {
  assert.ok(convert('define/arrow-function-callback-only'))
})

test('(convert) it converts define with deps correctly', () => {
  assert.ok(convert('define/arrow-function-callback-with-deps'))
})

test('(convert) it converts define with arrow function with immediate return', () => {
  assert.ok(convert('define/arrow-function-immediate-return'))
})

test('(convert) it converts define with arrow function with immediate function return', () => {
  assert.ok(convert('define/arrow-function-immediate-return-function'))
})

test('(convert) it converts define with deps with arrow function correctly', () => {
  assert.ok(convert('define/callback-with-deps'))
})

test('(convert) it converts modules wrapped with iife correctly', () => {
  assert.ok(convert('define/iife'))
})

test('(convert) it converts quotes correctly', () => {
  assert.ok(convert('define/quotes'))
})

test.skip('(convert) it converts single quotes correctly', () => {
  assert.ok(convert('quotes/single', { quotes: 'single' }))
})

test.skip('(convert) it converts double quotes correctly', () => {
  assert.ok(convert('quotes/double', { quotes: 'double' }))
})

test('(convert) it converts auto quotes correctly', () => {
  assert.ok(convert('quotes/auto', { quotes: 'auto' }))
})

test('(convert) it converts define with an object in callback only correctly', () => {
  assert.ok(convert('define/object-only'))
})

test("(convert) it shouldn't convert files with no define", () => {
  assert.ok(convert('define/no-define'))
})

test('(convert) it converts define with unused deps correctly', () => {
  assert.ok(convert('define/callback-with-mismatch-deps'))
})

test('(convert) it keeps dependencies with side effects (behavior 1)', () => {
  assert.ok(convert('app/behavior_1'))
})

test('(convert) it keeps dependencies with side effects (behavior 2)', () => {
  assert.ok(convert('app/behavior_2'))
})

test('(convert) it converts controllers correctly', () => {
  assert.ok(convert('app/controller_1'))
})

test('(convert) it keeps dependencies with side effects (controller 2)', () => {
  assert.ok(convert('app/controller_2'))
})

test('(convert) it works with const', () => {
  assert.ok(convert('app/controller_3'))
})

test('(convert) it works with let', () => {
  assert.ok(convert('app/controller_4'))
})

test('(convert) it keeps custom object assignments', () => {
  assert.ok(convert('app/enum_1'))
})

test('(convert) it leaves empty var statements (helper 1)', () => {
  assert.ok(convert('app/helper_1'))
})

test('(convert) it leaves empty var statements (helper 2)', () => {
  assert.ok(convert('app/helper_2'))
})

test('(convert) it works for named dependencies (helper 3)', () => {
  assert.ok(convert('app/helper_3'))
})

test('(convert) it leaves empty var statements (model 1)', () => {
  assert.ok(convert('app/model_1'))
})

test('(convert) it handles returns of objects', () => {
  assert.ok(convert('app/model_2'))
})

test('(convert) it converts views correctly', () => {
  assert.ok(convert('app/view_1'))
})

test('(convert) it converts modules with functions after the return correctly', () => {
  assert.ok(convert('app/view_2'))
})

test('(convert) it converts modules with constructors assigned to variables correctly', () => {
  assert.ok(convert('app/view_3'))
})

test('(convert) it handles a var declaration which is moved to a separate line', () => {
  assert.ok(convert('app/view_4'))
})

test('(convert) it drops an empty define', () => {
  assert.ok(convert('app/view_spec_1'))
})

test('(convert) it converts subapps correctly', () => {
  assert.ok(convert('app/subapp_1'))
})

test('(convert) it converts subapp specs correctly', () => {
  assert.ok(convert('app/subapp_spec_1', { quotes: 'double' }))
})

test('(convert) it converts modules with one require sugar call expression correctly', () => {
  assert.ok(convert('app/module_1'))
})

test('(convert) it converts modules with multiple require sugar call expressions correctly', () => {
  assert.ok(convert('app/module_2'))
})

test('(convert) it converts module specs correctly', () => {
  assert.ok(convert('app/module_spec_1'))
})

test('(convert) it converts troopjs components correctly (troopjs 1)', () => {
  assert.ok(convert('web-examples/troopjs_component_1'))
})

test('(convert) it converts troopjs components correctly (troopjs 2)', () => {
  assert.ok(convert('web-examples/troopjs_component_2'))
})

test('(convert) it converts require sugar correctly', () => {
  assert.ok(convert('define/require-sugar'))
})

test('(convert) it converts require sugar proxy correctly', () => {
  assert.ok(convert('define/require-sugar-proxy'))
})

test('(convert) it converts require sugar proxy with member expression correctly', () => {
  assert.ok(convert('define/require-sugar-proxy-inline'))
})

test('(convert) it converts require sugar proxy with nested member expressions correctly', () => {
  assert.ok(convert('define/require-sugar-proxy-inline-nested'))
})

test('(convert) it converts require sugar with side effects correctly', () => {
  assert.ok(convert('define/require-sugar-with-side-effect'))
})

test('(convert) it converts require with property assignment correctly', () => {
  assert.ok(convert('define/require-sugar-with-property-assignment'))
})

test('(convert) it converts todomvc backbone requirejs example correctly (backbone 1)', () => {
  assert.ok(convert('web-examples/todomvc_backbone_requirejs_1'))
})

test('(convert) it converts todomvc backbone requirejs example correctly (backbone 2)', () => {
  assert.ok(convert('web-examples/todomvc_backbone_requirejs_2'))
})

test('(convert) it converts todomvc backbone requirejs example correctly (backbone 3)', () => {
  assert.ok(convert('web-examples/todomvc_backbone_requirejs_3'))
})

test('(convert) it converts todomvc angular requirejs example correctly (angular 1)', () => {
  assert.ok(convert('web-examples/todomvc_angularjs_requirejs_1'))
})

test('(convert) it converts todomvc angular requirejs example correctly (angular 2)', () => {
  assert.ok(convert('web-examples/todomvc_angularjs_requirejs_2'))
})

test('(convert) it converts todomvc angular requirejs example correctly (angular 3)', () => {
  assert.ok(convert('web-examples/todomvc_angularjs_requirejs_3'))
})

test('(convert) it converts todomvc knockout requirejs example correctly', () => {
  assert.ok(convert('web-examples/todomvc_knockout_requirejs_1'))
})

test('(convert) it converts todomvc lavaca requirejs example correctly', () => {
  assert.ok(convert('web-examples/todomvc_lavaca_requirejs_1'))
})

test('(convert) it converts todomvc somajs requirejs example correctly (soma 1)', () => {
  assert.ok(convert('web-examples/todomvc_somajs_requirejs_1'))
})

test('(convert) it converts todomvc somajs requirejs example correctly (soma 2)', () => {
  assert.ok(convert('web-examples/todomvc_somajs_requirejs_2'))
})

test('(convert) it returns sourcemaps', () => {
  assert.ok(convertWithMap('source-maps/unnamed', { sourceMap: true }))
})

test('(convert) it handles destructuring', () => {
  assert.ok(convert('define/destructuring'))
})

test('(convert) it handles destructuring for multiple keys', () => {
  assert.ok(convert('define/destructuring-multiple-keys'))
})

test('(convert) it handles destructuring for named keys', () => {
  assert.ok(convert('define/destructuring-named-keys'))
})

test('(convert) it handles destructuring for require sugar', () => {
  assert.ok(convert('define/require-sugar-destructuring'))
})

test('(convert) it handles destructuring for require sugar with many variables', () => {
  assert.ok(convert('define/require-sugar-destructuring-many-variables'))
})

test('(convert) it works for simplified commonjs wrapping', () => {
  assert.ok(convert('amdjs-api/simplified-commonjs-wrapping'))
})

test('(convert) it works for simplified commonjs wrapping that returns a literal', () => {
  assert.ok(convert('amdjs-api/simplified-commonjs-wrapping-returns-literal'))
})

test('(convert) it works for named simplified commonjs wrapping', () => {
  assert.ok(convert('amdjs-api/named-simplified-commonjs-wrapping'))
})

test('(convert) it works for named simplified commonjs wrapping with sugar', () => {
  assert.ok(convert('amdjs-api/named-simplified-commonjs-wrapping-with-sugar'))
})

test('(convert) it works for named simplified commonjs wrapping with sugar (2)', () => {
  assert.ok(convert('amdjs-api/named-simplified-commonjs-wrapping-with-sugar-second'))
})

test('(convert) it handles anonymous imports', () => {
  assert.ok(convert('define/imports-anonymous'))
})

test('(convert) it converts exports.default correctly', () => {
  assert.ok(convert('define/exports-default'))
})

test('(convert) it removes code that defines the __esModule property', () => {
  assert.ok(convert('define/exports-object-define-property'))
})

test('(convert) it does not remove code that defines other properties', () => {
  assert.ok(convert('define/exports-object-define-property-keep'))
})

test('(convert) it handles multiple exports assignments to undefined', () => {
  assert.ok(convert('define/exports-overrides'))
})

test('(convert) it handles exports with same names', () => {
  assert.ok(convert('define/exports-same'))
})

test('(convert) it handles multiple exports assignments', () => {
  assert.ok(convert('define/exports-multiple'))
})

test('(convert) it handles exports with condition', () => {
  assert.ok(convert('define/exports-with-condition'))
})

test('(convert) it handles exports with condition and multiple overrides', () => {
  assert.ok(convert('define/exports-with-condition-and-overrides'))
})

test('(convert) it works for multiple returns', () => {
  assert.ok(convert('define/multiple-returns'))
})

test('(convert) it is a noop for files with dynamic imports', () => {
  assert.ok(convert('noop/dynamic-import'))
})

test('(convert) it does not break on files with dynamic import', () => {
  assert.ok(convert('define/dynamic-import'))
})

test('(convert) it does not break on files with async await', () => {
  assert.ok(convert('define/async-await'))
})

test('(convert) it does not create multiple default exports', () => {
  assert.ok(convert('define/if-statement-and-exports-default'))
})

test.skip('(convert) it handles optional chaining', () => {
  assert.ok(convert('define/optional-chaining'))
})

test.skip('it leaves single line comments if required', () => {
  assert.ok(convert('define/single-line-comments', { comments: true }))
})

test.skip('it leaves multi line comments if required', () => {
  assert.ok(convert('define/multi-line-comments', { comments: true }))
})

test.skip('it leaves single line comments in code if required', () => {
  assert.ok(convert('define/comments', { comments: true }))
})

test.skip('it handles jsx', () => {
  assert.ok(convert('jsx/react', { jsx: true }))
})

function normalize (string) {
  return string.replace(/\s+/g, '')
}

test('(convert) it works without options', () => {
  const result = converter('define(function () { return 1; });')
  assert.equal(normalize(result), 'exportdefault1;')
})

test('(convert) it skips exports assigned to undefined', () => {
  const result = converter('define(function (require, exports) { exports.a = undefined; exports.b = 1; });')
  assert.equal(normalize(result), normalize('var c = 1; export {c as b};'))
})

test('(convert) it exports the last value when an export is assigned more than once', () => {
  const result = converter('define(function (require, exports) { exports.a = 1; exports.a = 2; exports.b = 3; });')
  assert.equal(normalize(result), normalize('var c = 1; var d = 2; var e = 3; export {d as a, e as b};'))
})

test('(Module) it parses the source with the next option enabled', () => {
  const options = {}
  const tree = Module.parse('var a = 1;', options)
  assert.equal(tree.type, 'Program')
  assert.equal(options.next, true)
})

// https://github.com/buxlabs/amd-to-es6/issues/82
test('(convert) it converts a module with a multiline jsx element when the jsx option is set', () => {
  assert.ok(convert('jsx/issue-82', { jsx: true }))
})

test('(convert) it throws on jsx when the jsx option is not set', () => {
  const input = 'define(["react"], (React) => { return <div />; });'
  assert.throws(() => converter(input), /Unexpected token/)
})

// https://github.com/buxlabs/amd-to-es6/issues/106
test('(convert) it keeps the exports object when it is passed around and returned', () => {
  assert.ok(convert('define/issue-106'))
})

test('(convert) it handles an exports dependency bound to a different name', () => {
  const result = converter('define(["exports"], function (_) { _.a = 1; _.b = 2; });')
  assert.equal(normalize(result), normalize('var c = 1; var d = 2; export {c as a, d as b};'))
})

test('(convert) it does not rename properties that share the name of the exports parameter', () => {
  const result = converter('define(["exports", "x"], function (e, x) { x.e = { e: 1 }; x[e] = 2; e.a = 3; });')
  assert.equal(normalize(result), normalize(`
    import x from "x";
    var exports = {};
    x.e = { e: 1 };
    x[exports] = 2;
    exports.a = 3;
    var b = exports.a;
    export {b as a};
  `))
})

test('(convert) it expands shorthand properties that use the exports parameter', () => {
  const result = converter('define(["exports", "x"], function (e, x) { x({ e }); x({ [e]: 1 }); });')
  assert.equal(normalize(result), normalize(`
    import x from "x";
    var exports = {};
    x({ e: exports });
    x({ [exports]: 1 });
  `))
})

test('(convert) it does not rename the exports parameter when the exports name is taken', () => {
  const result = converter('define(["exports"], function (_) { var exports = 1; _.a = exports; });')
  assert.equal(normalize(result), normalize('var exports = 1; _.a = exports;'))
})

test('(convert) it ignores an exports dependency without a matching parameter', () => {
  const result = converter('define(["foo", "exports"], function (foo) { return foo; });')
  assert.equal(normalize(result), normalize('import foo from "foo"; export default foo;'))
})

test('(convert) it ignores an exports dependency bound to a pattern', () => {
  const result = converter('define(["exports"], function ({ a }) { return a; });')
  assert.equal(normalize(result), normalize('export default a;'))
})

test('(convert) it keeps the exports object when an export is read', () => {
  const result = converter('define(["exports"], function (exports) { exports.a = 1; exports.a = 2; log(exports.a); });')
  assert.equal(normalize(result), normalize(`
    var exports = {};
    exports.a = 1;
    exports.a = 2;
    log(exports.a);
    var b = exports.a;
    export {b as a};
  `))
})

test('(convert) it keeps the exports object when nothing is assigned to it', () => {
  const result = converter('define(["exports"], function (exports) { register(exports); });')
  assert.equal(normalize(result), normalize('var exports = {}; register(exports);'))
})

test('(convert) it keeps the exports object in a callback without a block', () => {
  const result = converter('define(["exports"], exports => register(exports));')
  assert.equal(normalize(result), normalize('var exports = {}; export default register(exports);'))
})

test('(convert) it prefers the returned value over exports.default when exports is used as a value', () => {
  const result = converter('define(["exports"], function (exports) { exports.default = 1; exports.a = 2; register(exports); return 5; });')
  assert.equal(normalize(result), normalize(`
    var exports = {};
    exports.default = 1;
    exports.a = 2;
    register(exports);
    export default 5;
    var b = exports.a;
    export {b as a};
  `))
})

test('(convert) it exports default from the exports object when there is no return', () => {
  const result = converter('define(["exports"], function (exports) { exports.default = 1; register(exports); });')
  assert.equal(normalize(result), normalize(`
    var exports = {};
    exports.default = 1;
    register(exports);
    var a = exports.default;
    export {a as default};
  `))
})

test('(convert) it does not keep the exports object for the __esModule definition', () => {
  const result = converter('define(["exports"], function (exports) { Object.defineProperty(exports, "__esModule", { value: true }); exports.a = 1; });')
  assert.equal(normalize(result), normalize('var b = 1; export {b as a};'))
})

test('(convert) it keeps the exports object when other properties are defined on it', () => {
  const result = converter('define(["exports"], function (exports) { Object.defineProperty(exports, "a", { value: 1 }); });')
  assert.equal(normalize(result), normalize('var exports = {}; Object.defineProperty(exports, "a", { value: 1 });'))
})

// https://github.com/buxlabs/amd-to-es6/issues/111
test('(convert) it replaces the top level this with globalThis', () => {
  assert.ok(convert('define/issue-111'))
})

test('(convert) it replaces this in an arrow function callback', () => {
  const result = converter('define(["a"], (a) => { var self = this; return self; });')
  assert.equal(normalize(result), normalize('import a from "a"; var self = globalThis; export default self;'))
})

test('(convert) it replaces this in an arrow function callback without a block', () => {
  const result = converter('define(() => this);')
  assert.equal(normalize(result), normalize('export default globalThis;'))
})

test('(convert) it replaces this in a strict arrow function callback', () => {
  const result = converter('"use strict"; define(() => { return this; });')
  assert.equal(normalize(result), normalize('export default globalThis;'))
})

test('(convert) it replaces this only where it belongs to the callback', () => {
  const result = converter(`
    define(function () {
      var a = () => this.x;
      function b () { return this; }
      var c = { d () { return this; }, e: function () { return this; } };
      class F { g = this; h () { return this; } }
      var i = class { j () { return this; } };
      return [a, b, c, F, i, this];
    });
  `)
  assert.equal(normalize(result), normalize(`
    var a = () => globalThis.x;
    function b () { return this; }
    var c = { d () { return this; }, e: function () { return this; } };
    class F { g = this; h () { return this; } }
    var i = class { j () { return this; } };
    export default [a, b, c, F, i, globalThis];
  `))
})

test('(convert) it does not replace this in a strict callback', () => {
  const result = converter('define(function () { "use strict"; return this; });')
  assert.equal(normalize(result), normalize('export default this;'))
})

test('(convert) it does not replace this in a callback of a strict script', () => {
  const result = converter('"use strict"; define(function () { return this; });')
  assert.equal(normalize(result), normalize('export default this;'))
})

test('(convert) it treats this as the exports object when the callback asks for exports', () => {
  const result = converter('define(["exports"], function (exports) { "use strict"; this.a = 1; exports.b = 2; });')
  assert.equal(normalize(result), normalize('var c = 1; var d = 2; export {c as a, d as b};'))
})

test('(convert) it replaces this with globalThis in an arrow function callback that asks for exports', () => {
  const result = converter('define(["exports"], (exports) => { exports.a = this; });')
  assert.equal(normalize(result), normalize('var b = globalThis; export {b as a};'))
})

// https://github.com/buxlabs/amd-to-es6/issues/114
test('(convert) it converts a require assigned to a variable declared earlier', () => {
  assert.ok(convert('define/issue-114'))
})

test('(convert) it removes the declaration when every variable becomes an import', () => {
  const result = converter('define(function (require) { var Foo, Bar; Foo = require("foo"); Bar = require("bar"); return Foo(Bar); });')
  assert.equal(normalize(result), normalize('import Foo from "foo"; import Bar from "bar"; export default Foo(Bar);'))
})

test('(convert) it keeps the assignment when the variable is assigned more than once', () => {
  const result = converter('define(function (require) { var Foo; Foo = require("foo"); Foo = 2; return Foo; });')
  assert.equal(normalize(result), normalize('import a from "foo"; var Foo; Foo = a; Foo = 2; export default Foo;'))
})

test('(convert) it keeps the assignment when the variable is updated', () => {
  const result = converter('define(function (require) { var Foo; Foo = require("foo"); Foo++; return Foo; });')
  assert.equal(normalize(result), normalize('import a from "foo"; var Foo; Foo = a; Foo++; export default Foo;'))
})

test('(convert) it keeps the assignment when the name is used for a parameter', () => {
  const result = converter('define(function (require) { var Foo; Foo = require("foo"); return function (Foo) { return Foo; }; });')
  assert.equal(normalize(result), normalize('import a from "foo"; var Foo; Foo = a; export default function (Foo) { return Foo; }'))
})

test('(convert) it keeps the assignment when the name is used in a pattern', () => {
  const result = converter('define(function (require) { var Foo; Foo = require("foo"); [Foo] = [1]; return Foo; });')
  assert.equal(normalize(result), normalize('import a from "foo"; var Foo; Foo = a; [Foo] = [1]; export default Foo;'))
})

test('(convert) it keeps the assignment when the require is conditional', () => {
  const result = converter('define(function (require) { var Foo; if (bar) { Foo = require("foo"); } return Foo; });')
  assert.equal(normalize(result), normalize('import a from "foo"; var Foo; if (bar) { Foo = a; } export default Foo;'))
})

test('(convert) it keeps the assignment when the variable is not declared in the callback', () => {
  const result = converter('define(function (require) { Foo = require("foo"); });')
  assert.equal(normalize(result), normalize('import a from "foo"; Foo = a;'))
})

test('(convert) it keeps the assignment when the variable is declared with a value', () => {
  const result = converter('define(function (require) { var Foo = 1; Foo = require("foo"); return Foo; });')
  assert.equal(normalize(result), normalize('import a from "foo"; var Foo = 1; Foo = a; export default Foo;'))
})

test('(convert) it keeps the assignment in a callback without a block', () => {
  const result = converter('define(require => Foo = require("foo"));')
  assert.equal(normalize(result), normalize('import a from "foo"; export default Foo = a;'))
})

// https://github.com/buxlabs/amd-to-es6/issues/121
const quotes = 'define(["a"], function (a) { var b = "double"; var c = \'single\'; var d = "it\'s"; var e = \'say "hi"\'; return [a, b, c, d, e]; });'

test('(convert) it generates single quotes when asked to', () => {
  const result = converter(quotes, { quotes: 'single' })
  assert.equal(normalize(result), normalize(`
    import a from 'a';
    var b = 'double';
    var c = 'single';
    var d = 'it\\'s';
    var e = 'say "hi"';
    export default [a, b, c, d, e];
  `))
})

test('(convert) it generates double quotes when asked to', () => {
  const result = converter(quotes, { quotes: 'double' })
  assert.equal(normalize(result), normalize(`
    import a from "a";
    var b = "double";
    var c = "single";
    var d = "it's";
    var e = "say \\"hi\\"";
    export default [a, b, c, d, e];
  `))
})

test('(convert) it generates double quotes by default', () => {
  assert.equal(converter(quotes), converter(quotes, { quotes: 'double' }))
  assert.equal(converter(quotes, { quotes: 'auto' }), converter(quotes, { quotes: 'double' }))
})

test('(convert) it generates a source map together with the requested quotes', () => {
  const result = converter('define(["a"], function (a) { return "b"; });', { quotes: 'single', sourceMap: true })
  assert.equal(normalize(result.source), normalize("import a from 'a'; export default 'b';"))
  assert.equal(typeof result.map, 'string')
})
