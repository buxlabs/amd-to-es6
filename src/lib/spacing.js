'use strict'

// With the whitespace option the parser keeps whitespace and comments in the
// spacing of every node. The trivia that precedes an item of a list, e.g.
// a statement of a block, is kept in the spacing of the parent, by the index
// of the item. The converter moves and removes items, so each item remembers
// its entry and the lists are restored from the items before the code is generated.

const LINE_END = '\\r\\n|[\\n\\r\\u2028\\u2029]'

function isNode (value) {
  return value !== null && typeof value === 'object' && typeof value.type === 'string'
}

function eachNode (node, callback) {
  callback(node)
  Object.keys(node).forEach(key => {
    const value = node[key]
    if (Array.isArray(value)) {
      value.filter(isNode).forEach(item => eachNode(item, callback))
    } else if (isNode(value)) {
      eachNode(value, callback)
    }
  })
}

function eachNodeWithSpacing (tree, callback) {
  eachNode(tree, node => {
    if (node.spacing) callback(node)
  })
}

function getLists (node) {
  return Object.keys(node.spacing).filter(key => {
    return Array.isArray(node.spacing[key]) && Array.isArray(node[key])
  })
}

function isComment (trivia) {
  return trivia.type === 'Comment'
}

function hasComment (section) {
  return section.some(isComment)
}

function hasLineEnd (section) {
  return section.some(trivia => new RegExp(LINE_END).test(trivia.value))
}

function clone (section) {
  return section.map(trivia => ({ ...trivia }))
}

function trimStart (section) {
  const index = section.findIndex(trivia => trivia.type !== 'Whitespace')
  return index === -1 ? [] : section.slice(index)
}

function trimEnd (section) {
  return trimStart(section.slice().reverse()).reverse()
}

function remember (tree) {
  eachNodeWithSpacing(tree, node => {
    node.heads = {}
    getLists(node).forEach(key => {
      const entries = node.spacing[key]
      node.heads[key] = entries[0]
      node[key].filter(isNode).forEach(item => {
        item.leading = entries[node[key].indexOf(item)]
        // an expression can outlive its statement, e.g. exports.foo = bar
        if (item.type === 'ExpressionStatement') {
          item.expression.leading = item.leading
        }
      })
    })
  })
}

function restore (tree) {
  eachNodeWithSpacing(tree, node => {
    getLists(node).forEach(key => {
      const head = node.heads[key]
      node.spacing[key] = node[key].map((item, index) => {
        const entry = isNode(item) ? item.leading : undefined
        // an item that became the first one starts where the first one used to
        if (index === 0 && entry && entry !== head && !hasComment(entry.before)) {
          return { ...entry, before: clone(head.before) }
        }
        return entry
      })
    })
  })
}

// places the statements of the program, the first one follows the trivia that
// used to start the file, a statement that follows a new one starts in a new line
function placeStatements (program) {
  const head = program.heads.body
  program.spacing.body = program.body.map((item, index) => {
    const entry = item.leading
    if (index === 0) {
      return { before: [...clone(head.before), ...trimStart(entry ? entry.before : [])] }
    }
    // the trivia that used to start the file has already been written
    if (entry === head) {
      return { ...entry, before: [{ type: 'Whitespace', value: '\n' }] }
    }
    // statements written in one line stay together
    if (!entry || hasLineEnd(entry.before) || program.body[index - 1].leading) return entry
    return { ...entry, before: [{ type: 'Whitespace', value: '\n' }, ...trimStart(entry.before)] }
  })
}

// makes the item start with the trivia that precedes the given statement
function inherit (item, statement) {
  if (!item || !item.leading || !statement.leading) return
  item.leading = {
    ...item.leading,
    before: [...clone(statement.leading.before), ...trimStart(item.leading.before)]
  }
}

// keeps the comments placed after the last statement of the given block
function appendTrailingComments (program, block) {
  const section = block.spacing.beforeClose
  if (hasComment(section)) {
    program.spacing.end = [...trimEnd(section), ...program.spacing.end]
  }
}

// returns the indentation of the item that follows the given entry
function getIndentation (entry) {
  if (!entry) return ''
  const last = entry.before[entry.before.length - 1]
  const match = last && last.value.match(new RegExp(`(?:${LINE_END})([ \\t]+)$`))
  return match ? match[1] : ''
}

function eachTrivia (value, callback) {
  if (Array.isArray(value)) {
    value.forEach(item => eachTrivia(item, callback))
  } else if (isNode(value)) {
    callback(value)
  } else if (value) {
    Object.keys(value).forEach(key => eachTrivia(value[key], callback))
  }
}

// removes the given indentation from the start of every line
function dedent (tree, indentation) {
  if (!indentation) return
  const pattern = new RegExp(`(${LINE_END})${indentation}`, 'g')
  eachNodeWithSpacing(tree, node => {
    eachTrivia(node.spacing, trivia => {
      trivia.value = trivia.value.replace(pattern, '$1')
    })
  })
}

module.exports = {
  remember,
  restore,
  placeStatements,
  inherit,
  appendTrailingComments,
  getIndentation,
  dedent
}
