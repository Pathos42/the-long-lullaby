// What a shared link shows, and the one true address of each page
const SITE = 'https://pathos42.github.io/the-long-lullaby/', PICTURE = 'upload-6ba4a69647ff7076.png';
const ALT = 'A woman sits in a doorway at dusk with a child on her shoulder. Outside are salt heaps and four boats with lamps, and one far out.';
const ABOUT = 'An invented lullaby, handed on for a thousand years until its village speaks two languages. Hear it sung in any century, and see where every word has been.';
const share = (file, title, about) => `<link rel="canonical" href="${SITE}${file}">
<meta property="og:type" content="website">
<meta property="og:url" content="${SITE}${file}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${about}">
<meta property="og:image" content="${SITE}${PICTURE}">
<meta property="og:image:width" content="1280">
<meta property="og:image:height" content="640">
<meta property="og:image:alt" content="${ALT}">
<meta name="twitter:card" content="summary_large_image">`;
module.exports = { SITE, ABOUT, PICTURE, share };
