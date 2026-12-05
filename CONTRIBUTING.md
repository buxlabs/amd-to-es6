Thanks for checking in, all contributions are highly welcome! If you'd like to help please check the issues or the projects tab.

The project setup should be straightforward, git clone, npm install, npm test.

The project requires Node.js 24.12.0 or newer. It uses the test runner and the coverage that come with it.

- `npm test` runs the tests
- `npm run coverage` runs the tests and fails if the code coverage drops below 100%

A change should come with a test. Most of the conversion tests compare a fixture, `test/fixture/<name>/input.js`, with the expected `output.js`. That comparison ignores whitespace, so a test of formatting should compare the exact output instead, see the `(whitespace)` tests in `test/spec/convert.js`.
