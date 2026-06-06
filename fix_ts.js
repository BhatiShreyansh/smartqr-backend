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

// 1. category.controller.ts
replaceInFile('src/controllers/category.controller.ts', [
  { search: /import Category from/g, replace: "import { Category } from" },
  { search: /import Product from/g, replace: "import { Product } from" },
  { search: /apiResponse/g, replace: "ApiResponse" },
  { search: /ApiError/g, replace: "AppError" },
  { search: /cat =>/g, replace: "(cat: any) =>" }
]);

// 2. invoice.controller.ts
replaceInFile('src/controllers/invoice.controller.ts', [
  { search: /import Order from/g, replace: "import { Order } from" },
  { search: /import Shop from/g, replace: "import { Shop } from" },
  { search: /apiResponse/g, replace: "ApiResponse" },
  { search: /ApiError/g, replace: "AppError" },
  { search: /CONSTANTS/g, replace: "APP_CONSTANTS" },
  { search: /item =>/g, replace: "(item: any) =>" },
  { search: /\(item\)/g, replace: "(item: any)" }
]);

// 3. notification.controller.ts
replaceInFile('src/controllers/notification.controller.ts', [
  { search: /import Notification from/g, replace: "import { Notification } from" },
  { search: /apiResponse/g, replace: "ApiResponse" },
  { search: /ApiError/g, replace: "AppError" }
]);

// 4. analytics.routes.ts
replaceInFile('src/routes/analytics.routes.ts', [
  { search: /CONSTANTS/g, replace: "APP_CONSTANTS" },
  { search: /getDashboardSummary/g, replace: "getDashboard" },
  { search: /router\.get\('\/dashboard', getDashboardSummary\);/g, replace: "router.get('/dashboard', getDashboard);" },
  { search: /.*getPaymentBreakdown.*\n/g, replace: "" },
  { search: /.*getInventoryReport.*\n/g, replace: "" },
  { search: /.*getGSTReport.*\n/g, replace: "" },
  { search: /.*getStaffReport.*\n/g, replace: "" },
  { search: /, getPaymentBreakdown/g, replace: "" },
  { search: /, getInventoryReport/g, replace: "" },
  { search: /, getGSTReport/g, replace: "" },
  { search: /, getStaffReport/g, replace: "" }
]);

// 5. customer.routes.ts
replaceInFile('src/routes/customer.routes.ts', [
  { search: /CONSTANTS/g, replace: "APP_CONSTANTS" },
  { search: /addKhataTransaction/g, replace: "addKhataPayment" },
  { search: /getKhataByCustomer/g, replace: "getKhata" },
  { search: /.*getOutstanding.*\n/g, replace: "" },
  { search: /, getOutstanding/g, replace: "" }
]);

// 6. order.routes.ts
replaceInFile('src/routes/order.routes.ts', [
  { search: /CONSTANTS/g, replace: "APP_CONSTANTS" },
  { search: /getDailyOrders/g, replace: "getTodayOrders" },
  { search: /.*updateOrderStatus.*\n/g, replace: "" },
  { search: /.*getOrdersByCustomer.*\n/g, replace: "" },
  { search: /.*processReturn.*\n/g, replace: "" },
  { search: /, updateOrderStatus/g, replace: "" },
  { search: /, getOrdersByCustomer/g, replace: "" },
  { search: /, processReturn/g, replace: "" }
]);

// 7. staff.routes.ts
replaceInFile('src/routes/staff.routes.ts', [
  { search: /CONSTANTS/g, replace: "APP_CONSTANTS" },
  { search: /.*getStaffSales.*\n/g, replace: "" },
  { search: /.*getStaffActivity.*\n/g, replace: "" },
  { search: /, getStaffSales/g, replace: "" },
  { search: /, getStaffActivity/g, replace: "" }
]);

// 8. order.schema.ts
replaceInFile('src/schemas/order.schema.ts', [
  { search: /CONSTANTS/g, replace: "APP_CONSTANTS" }
]);

console.log('Fixed TS files');
