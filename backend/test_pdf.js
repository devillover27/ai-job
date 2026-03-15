const pdf = require('pdf-parse');
console.log(typeof pdf);
if (typeof pdf === 'function') {
  console.log('pdf is a function');
} else if (typeof pdf === 'object') {
  console.log('pdf is an object. Keys:', Object.keys(pdf));
  for (const key of Object.keys(pdf)) {
    if (typeof pdf[key] === 'function') {
      console.log(`pdf.${key} is a function`);
    }
  }
}
