// Reads the text list and filter list straight from the site's own files.
const { readFileSync } = require('node:fs');
const { join } = require('node:path');

const read = (file) => readFileSync(join(__dirname, '..', file), 'utf8');
const texts = new Function(`${read('js/data.js')}; return vedasData;`)();
const render = read('js/render.js');
const start = render.indexOf('const filterConfig');
const filters = new Function(`${render.slice(start, render.indexOf('\n};', start) + 3)} return filterConfig;`)();

module.exports = { read, texts, filters };
