const pdf = require('console');
try {
  const pdfParse = require('pdf-parse');
  console.log("pdfParse typeof:", typeof pdfParse);
  console.log("pdfParse object:", pdfParse);
} catch (e) {
  console.error(e);
}
