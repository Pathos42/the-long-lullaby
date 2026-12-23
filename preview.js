// Draws the picture that goes with a shared link, from the same scene as the page: node preview.js [folder with the Averia fonts as .ttf]
// Needs @resvg/resvg-js on NODE_PATH.
const fs = require('fs'), path = require('path'), { Resvg } = require('@resvg/resvg-js'), LP = require(path.join(__dirname, 'src/scene.js')), { PICTURE } = require(path.join(__dirname, 'src/share.js'));
const W = 1280, H = 640, dir = process.argv[2] || '.', fontFiles = fs.readdirSync(dir).filter(f => f.endsWith('.ttf')).map(f => path.join(dir, f));
const text = (y, size, face, s) => `<text x="${W / 2}" y="${y}" text-anchor="middle" font-family="${face}" font-size="${size}" fill="#3a1a20">${s}</text>`;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="${LP.wall(0)}"/>${LP.draw({ year: 0, side: 'both', n: 1, big: 1.12, w: W, h: H })}`
  + text(168, 108, 'Averia Serif Libre', 'The long lullaby') + text(222, 34, 'Averia Sans Libre', 'One song, handed on for a thousand years') + '</svg>';
const png = new Resvg(svg, { font: { fontFiles, loadSystemFonts: false } }).render().asPng();
fs.writeFileSync(path.join(__dirname, PICTURE), png); console.log(PICTURE, (png.length / 1024).toFixed(0) + ' KB');
