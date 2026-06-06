# SmartQR Billing ERP - Backend

Production-quality Node.js + Express + TypeScript backend for SmartQR Billing ERP system.

## 🚀 Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Language**: TypeScript
- **Database**: MongoDB (via Mongoose)
- **Authentication**: JWT (Access + Refresh tokens)
- **Real-time**: Socket.IO
- **Validation**: Zod
- **Security**: Helmet, CORS, Rate Limiting
- **Logging**: Winston

## 📁 Project Structure

```
src/
├── config/
│   ├── database.ts        # MongoDB connection with retry
│   └── constants.ts       # App-wide constants & types
├── controllers/
│   ├── auth.controller.ts
│   ├── product.controller.ts
│   ├── category.controller.ts
│   ├── order.controller.ts
│   ├── customer.controller.ts
│   ├── staff.controller.ts
│   ├── analytics.controller.ts
│   ├── notification.controller.ts
│   └── invoice.controller.ts
├── middlewares/
│   ├── auth.middleware.ts     # JWT verify + role-based access
│   ├── tenant.middleware.ts   # Shop isolation
│   ├── error.middleware.ts    # Global error handler
│   └── validate.middleware.ts # Zod validation
├── models/
│   ├── User.model.ts
│   ├── Shop.model.ts
│   ├── Product.model.ts
│   ├── Category.model.ts
│   ├── Order.model.ts
│   ├── Customer.model.ts
│   ├── KhataTransaction.model.ts
│   └── Notification.model.ts
├── routes/
│   ├── index.ts             # Main router
│   ├── auth.routes.ts
│   ├── product.routes.ts
│   ├── category.routes.ts
│   ├── order.routes.ts
│   ├── customer.routes.ts
│   ├── staff.routes.ts
│   ├── analytics.routes.ts
│   ├── notification.routes.ts
│   └── invoice.routes.ts
├── schemas/
│   ├── auth.schema.ts
│   ├── product.schema.ts
│   └── order.schema.ts
├── sockets/
│   └── index.ts             # Socket.IO with shop rooms
├── utils/
│   ├── apiResponse.ts
│   ├── asyncHandler.ts
│   ├── generateToken.ts
│   └── logger.ts
└── server.ts                # Entry point
```

## ⚙️ Setup

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment
```bash
cp .env.example .env
```
Edit `.env` with your values:
- `MONGODB_URI` - MongoDB connection string
- `JWT_SECRET` - Strong random secret (min 32 chars)
- `JWT_REFRESH_SECRET` - Different strong random secret
- `FRONTEND_URL` - Your frontend URL

### 3. Run in development
```bash
npm run dev
```

### 4. Build for production
```bash
npm run build
npm start
```

## 🔑 API Endpoints

### Auth
| Method | Endpoint | Access |
|--------|----------|--------|
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| POST | `/api/auth/refresh` | Public |
| POST | `/api/auth/logout` | Authenticated |
| GET | `/api/auth/me` | Authenticated |
| PUT | `/api/auth/change-password` | Authenticated |

### Products
| Method | Endpoint | Access |
|--------|----------|--------|
| GET | `/api/products` | All roles |
| POST | `/api/products` | Owner/Manager |
| GET | `/api/products/low-stock` | All roles |
| GET | `/api/products/qr/:qrCode` | All roles |
| POST | `/api/products/import` | Owner/Manager |
| GET | `/api/products/:id` | All roles |
| PUT | `/api/products/:id` | Owner/Manager |
| DELETE | `/api/products/:id` | Owner/Manager |
| PATCH | `/api/products/:id/stock` | Owner/Manager |

### Orders
| Method | Endpoint | Access |
|--------|----------|--------|
| GET | `/api/orders` | All roles |
| POST | `/api/orders` | All roles |
| GET | `/api/orders/daily` | All roles |
| GET | `/api/orders/customer/:customerId` | All roles |
| GET | `/api/orders/:id` | All roles |
| PATCH | `/api/orders/:id/status` | Owner/Manager |
| POST | `/api/orders/:id/return` | Owner/Manager |
| DELETE | `/api/orders/:id` | Owner/Manager |

### Customers & Khata
| Method | Endpoint | Access |
|--------|----------|--------|
| GET | `/api/customers` | All roles |
| POST | `/api/customers` | All roles |
| GET | `/api/customers/outstanding` | All roles |
| GET | `/api/customers/:id` | All roles |
| PUT | `/api/customers/:id` | All roles |
| DELETE | `/api/customers/:id` | Owner/Manager |
| POST | `/api/customers/:id/khata` | All roles |
| GET | `/api/customers/:id/khata` | All roles |

### Analytics
| Method | Endpoint | Access |
|--------|----------|--------|
| GET | `/api/analytics/dashboard` | All roles |
| GET | `/api/analytics/sales` | Owner/Manager |
| GET | `/api/analytics/top-products` | Owner/Manager |
| GET | `/api/analytics/payment-breakdown` | Owner/Manager |
| GET | `/api/analytics/inventory` | Owner/Manager |
| GET | `/api/analytics/gst` | Owner only |
| GET | `/api/analytics/staff` | Owner/Manager |

### Staff
| Method | Endpoint | Access |
|--------|----------|--------|
| GET | `/api/staff` | Owner/Manager |
| POST | `/api/staff` | Owner only |
| PUT | `/api/staff/:id` | Owner only |
| PATCH | `/api/staff/:id/deactivate` | Owner only |
| GET | `/api/staff/:id/sales` | Owner/Manager |
| GET | `/api/staff/:id/activity` | Owner/Manager |

### Invoices
| Method | Endpoint | Access |
|--------|----------|--------|
| GET | `/api/invoices/history` | All roles |
| GET | `/api/invoices/orders/:id/invoice` | All roles |

## 🔌 Socket.IO Events

Connect with Bearer token in auth:
```js
const socket = io('http://localhost:5000', {
  auth: { token: 'your_access_token' }
});
```

| Event | Direction | Description |
|-------|-----------|-------------|
| `newOrder` | Server → Client | New order created |
| `stockUpdate` | Server → Client | Stock level changed |
| `staffLogin` | Server → Client | Staff member logged in |
| `staffLogout` | Server → Client | Staff member disconnected |
| `joinRoom` | Client → Server | Join a room |
| `orderCreated` | Client → Server | Broadcast new order |

## 🛡️ Security Features

- JWT Access Token (15 min) + Refresh Token (7 days)
- Role-based access: **owner** > **manager** > **cashier**
- Tenant isolation: All data scoped to `shopId`
- Rate limiting: 500 req/15min general, 20 req/15min for auth
- Helmet security headers
- Bcrypt password hashing (10 rounds)
- MongoDB indexes for performance

## 📊 Response Format

All API responses follow this format:
```json
{
  "success": true,
  "message": "Operation successful",
  "data": {},
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 100,
    "totalPages": 5,
    "hasNext": true,
    "hasPrev": false
  }
}
```
