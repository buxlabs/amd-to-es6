# AMD to ES converter

![npm](https://img.shields.io/npm/v/@buxlabs/amd-to-es6.svg)

> AMD (Asynchronous Module Definition) to ES (EcmaScript) Module converter

## Table of Contents

- [Background](#background)
- [Install](#install)
- [Usage](#usage)
- [What gets converted](#what-gets-converted)
- [Examples](#examples)
- [Maintainers](#maintainers)
- [Contributing](#contributing)
- [Credits](#credits)
- [License](#license)

## Background

AMD was very popular and used in many big applications worldwide. ES Module standard was created much later and with the rise of various bundlers and transpilers it became possible to write modern code with more concise syntax. This tool was created to fill the migration gap, as other tools were not handling some of the edge cases. It should handle most of existing code out of the box.

This tool exposes both a cli and a programmatic interface.

## Install

`npm install -g @buxlabs/amd-to-es6`

Requires Node.js 24.12.0 or newer.

Version 1.0.0 changes the output of the converter, see the [changelog](CHANGELOG.md) for the list of breaking changes.

## Usage

### cli

Convert a single file with:

`amdtoes6 app.js > app-es6.js`

Convert multiple files in given dir with:

`amdtoes6 --src=src --dest=build`

Convert multiple files in given dir recursively with:

`amdtoes6 --src=src --dest=build --recursive`

Convert multiple files and replace them with:

`amdtoes6 --src=src --replace`

Convert files that contain JSX with:

`amdtoes6 --src=src --dest=build --glob=**/*.jsx --jsx`

### Options
```sh

  Usage: amdtoes6 [options] [file]

  Arguments:

    file                    File to convert

  Options:

    -s, --src <dirname>     Directory of the source files
    -d, --dest <dirname>    Directory of the destination files
    -g, --glob [glob]       Glob pattern for the src to match for input files (default: *.js)
    -r, --recursive         Set glob pattern to **/*.js with no hassle
    --replace               Replace the input files with results
    --suffix <string>       Replace suffix of the files
    --jsx                   Support JSX syntax in the source files
    --quotes <type>         Single, double or auto quotes in the output (default: auto)

```

The destination directory is created if it does not exist, including the nested directories of the converted files.

### node

Convert a single file with:

```javascript
const amdtoes6 = require('@buxlabs/amd-to-es6');
const source = 'define({ hello: "world" });';
const result = amdtoes6(source); // export default { hello: "world" };
```

The second parameter is an object with options:

| Option | Default | Description |
| --- | --- | --- |
| `whitespace` | `true` | Keeps the whitespace, comments, semicolons and quotes of the input |
| `quotes` | `'auto'` | `'auto'` keeps the quotes of the input, `'single'` and `'double'` change them |
| `jsx` | `false` | Allows JSX syntax in the input |
| `sourceMap` | `false` | Returns an object with the `source` and the `map` instead of a string |

#### Formatting

The converter keeps the whitespace, comments, semicolons and quotes of the input. Only the code that it has to move or create is formatted, e.g. the code loses the indentation it had inside of the `define` call.

Pass `whitespace: false` to get the code printed in a uniform style instead, without comments:

```javascript
const result = amdtoes6(source, { whitespace: false });
```

The `quotes` option is `auto` by default, which keeps the quotes of the input. Pass `single` or `double` to change them:

```javascript
const result = amdtoes6(source, { quotes: 'single' });
```

#### JSX

```javascript
const result = amdtoes6(source, { jsx: true });
```

#### Source maps

```javascript
const { source, map } = amdtoes6(input, { sourceMap: true });
```

## What gets converted

- `define` calls with a callback, with dependencies and a callback, with a name, or with an object
- dependencies listed in the array and `require('foo')` calls inside of the callback become `import` declarations
- the value returned by the callback and `module.exports = foo` become `export default`
- `exports.foo = bar` becomes a named export, also when the `exports` dependency is bound to a different name, e.g. `define(['exports'], function (_) {})`
- the `exports` object is kept as a local object when the code passes it around, reads from it or returns it
- `require(['foo'], function (foo) {})` calls at the top level of a file become imports followed by the code of the callback, the code around the call stays in place
- `this` at the top level of the callback becomes `globalThis`, or the `exports` object if the module asks for it. It is left as is in a callback that uses strict mode, where it is `undefined` in both module systems
- `'use strict'` directives are removed, ES modules are always strict

A file that does not contain a `define` call or a `require` call with dependencies is returned without changes.

## Examples

**AMD**

```javascript
define([
    'core/view',
    'subapp/hello/template/layout'
], function (View, template) {
    'use strict';

    return View.extend({
        template: template
    });

});
```

**ES**

```javascript
import View from 'core/view';
import template from 'subapp/hello/template/layout';

export default View.extend({
    template: template
});
```

**AMD**

```javascript
define(function (require) {
    'use strict';

    var Marionette = require('marionette');

    return Marionette.Object.extend({
        initialize: function () {
            console.log('hello world');
        }
    });
});
```

**ES**

```javascript
import Marionette from 'marionette';

export default Marionette.Object.extend({
    initialize: function () {
        console.log('hello world');
    }
});
```

**AMD**

```javascript
define(['exports', 'core/storage'], function (exports, storage) {
    // Reads a value
    exports.get = function (key) {
        return storage.read(key);
    };

    exports.version = 2;
});
```

**ES**

```javascript
import storage from 'core/storage';
// Reads a value
var a = function (key) {
    return storage.read(key);
};

var b = 2;
export {a as get, b as version};
```

**AMD**

```javascript
require(['app'], function (app) {
    app.start();
});
```

**ES**

```javascript
import app from 'app';
app.start();
```

**CMD**

```javascript
define(function (require, exports, module) {
    var $ = require('jquery');

    module.exports = {
        find: $
    };
});
```

**ES**

```javascript
import $ from 'jquery';

export default {
    find: $
};
```

There are more examples in the test/fixture directory

## Maintainers

[@emilos](https://github.com/emilos).

## Contributing

All contributions are highly appreciated! Open an issue or a submit PR.

The lib follows the tdd approach. Run the tests with `npm test`. `npm run coverage` also checks the code coverage and fails if it drops below 100%.

## Credits

https://github.com/jonbretman/amd-to-as6

## License

MIT © buxlabs
