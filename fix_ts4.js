const fs = require('fs');
const path = require('path');

const replaceInFile = (filePath, replacements) => {
  const fullPath = path.join(__dirname, filePath);
  if (!fs.existsSync(fullPath)) return;
  let content = fs.readFileSync(fullPath, 'utf8');
  for (const { search, replace } of replacements) {
    content = content.replace(search, replace);
  }
  fs.writeFileSync(fullPath, content);
};

const filesToFixError = [
  'src/controllers/invoice.controller.ts',
  'src/controllers/category.controller.ts',
  'src/controllers/notification.controller.ts'
];

for (const file of filesToFixError) {
  replaceInFile(file, [
    { search: /new Error\([^)]*\)/g, replace: "new Error('An error occurred')" }
  ]);
}

console.log('Fixed TS files round 4');
