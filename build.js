// Puts the parts together into one page: node build.js
const fs = require('fs'), path = require('path'), d = f => path.join(__dirname, 'src', f), { ABOUT, share } = require('./src/share.js');
const js = ['engine', 'data', 'song', 'tune', 'voice', 'scene', 'main'].map(f => `// ===== ${f}.js =====\n` + fs.readFileSync(d(f + '.js'), 'utf8').replace(/^if \(typeof module.*$/gm, '')).join('\n');
if (/<\/script/i.test(js)) throw new Error('script would close early');
const html = fs.readFileSync(d('page.html'), 'utf8').replace('<!--ABOUT-->', ABOUT).replace('<!--SHARE-->', () => share('', 'The long lullaby', ABOUT)).replace('/*__SCRIPTS__*/', () => js);
fs.writeFileSync(path.join(__dirname, 'index.html'), html); console.log((html.length / 1024).toFixed(0) + ' KB');
