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

// 1. Casing of apiResponse
const filesToFixCase = [
  'src/controllers/invoice.controller.ts',
  'src/controllers/category.controller.ts',
  'src/controllers/notification.controller.ts'
];
for (const file of filesToFixCase) {
  replaceInFile(file, [
    { search: /\/ApiResponse/g, replace: "/apiResponse" },
    { search: /AppError/g, replace: "Error" },
    { search: /new Error\(\d+,/g, replace: "new Error(" },
    { search: /\.paginated/g, replace: ".paginate" }
  ]);
}

// 2. Invoice Controller order properties
replaceInFile('src/controllers/invoice.controller.ts', [
  { search: /order\.discount/g, replace: "order.discountAmount" },
  { search: /order\.tax/g, replace: "order.taxAmount" }
]);

// 3. Order Schema PAID
replaceInFile('src/schemas/order.schema.ts', [
  { search: /APP_CONSTANTS\.PAYMENT_STATUS\.PAID/g, replace: "APP_CONSTANTS.PAYMENT_STATUS.COMPLETED" }
]);

console.log('Fixed TS files round 2');
