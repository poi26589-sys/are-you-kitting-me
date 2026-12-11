// Level content lives in src/levels.json; the build inlines it as this script. Tests evaluate the same text.
const fs=require('node:fs'),path=require('node:path');
module.exports='window.KittingLevels = '+fs.readFileSync(path.join(__dirname,'..','src','levels.json'),'utf8')+';';
