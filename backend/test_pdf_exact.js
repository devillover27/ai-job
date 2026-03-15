const pdf = require('pdf-parse');
console.log('Keys:', Object.keys(pdf));
if (typeof pdf.default === 'function') console.log('Found default function');
if (typeof pdf.pdfParse === 'function') console.log('Found pdfParse function');
if (typeof pdf === 'function') console.log('Root is function');
