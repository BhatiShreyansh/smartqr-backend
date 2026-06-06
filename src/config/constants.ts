export const APP_CONSTANTS = {
  APP_NAME: 'SmartQR ERP',
  VERSION: '1.0.0',

  // User Roles
  ROLES: {
    OWNER: 'owner',
    MANAGER: 'manager',
    CASHIER: 'cashier',
  } as const,

  // Subscription Plans
  PLANS: {
    FREE: 'free',
    STARTER: 'starter',
    PRO: 'pro',
    ENTERPRISE: 'enterprise',
  } as const,

  // Plan Limits
  PLAN_LIMITS: {
    free: { devices: 1, products: 100, staff: 1 },
    starter: { devices: 2, products: -1, staff: 3 },
    pro: { devices: 5, products: -1, staff: 10 },
    enterprise: { devices: -1, products: -1, staff: -1 },
  },

  // Payment Methods
  PAYMENT_METHODS: {
    CASH: 'cash',
    UPI: 'upi',
    CARD: 'card',
    CREDIT: 'credit',
    SPLIT: 'split',
  } as const,

  // Payment Status
  PAYMENT_STATUS: {
    PENDING: 'pending',
    COMPLETED: 'completed',
    FAILED: 'failed',
    REFUNDED: 'refunded',
  } as const,

  // Order Status
  ORDER_STATUS: {
    PENDING: 'pending',
    COMPLETED: 'completed',
    CANCELLED: 'cancelled',
    RETURNED: 'returned',
  } as const,

  // GST Rates in India
  GST_RATES: [0, 5, 12, 18, 28],

  // Default Units
  UNITS: ['piece', 'kg', 'gram', 'litre', 'ml', 'box', 'dozen', 'packet', 'meter', 'other'],

  // Khata Transaction Types
  KHATA_TYPES: {
    CREDIT: 'credit', // Customer owes money (we gave goods/credit)
    DEBIT: 'debit',   // Customer paid money
  } as const,

  // Expense Categories
  EXPENSE_CATEGORIES: {
    INVENTORY: 'inventory',
    SALARY: 'salary',
    BILLS: 'bills',
    MAINTENANCE: 'maintenance',
    PERSONAL: 'personal',
    OTHER: 'other',
  } as const,

  // Notification Types
  NOTIFICATION_TYPES: {
    LOW_STOCK: 'low_stock',
    PAYMENT_DUE: 'payment_due',
    DAILY_REPORT: 'daily_report',
    SUBSCRIPTION_EXPIRY: 'subscription_expiry',
    STAFF_LOGIN: 'staff_login',
    SYSTEM: 'system',
  } as const,

  // Pagination Defaults
  PAGINATION: {
    DEFAULT_PAGE: 1,
    DEFAULT_LIMIT: 20,
    MAX_LIMIT: 100,
  },

  // Invoice prefix default
  DEFAULT_INVOICE_PREFIX: 'INV',
} as const;

export type UserRole = typeof APP_CONSTANTS.ROLES[keyof typeof APP_CONSTANTS.ROLES];
export type SubscriptionPlan = typeof APP_CONSTANTS.PLANS[keyof typeof APP_CONSTANTS.PLANS];
export type PaymentMethod = typeof APP_CONSTANTS.PAYMENT_METHODS[keyof typeof APP_CONSTANTS.PAYMENT_METHODS];
export type PaymentStatus = typeof APP_CONSTANTS.PAYMENT_STATUS[keyof typeof APP_CONSTANTS.PAYMENT_STATUS];
export type OrderStatus = typeof APP_CONSTANTS.ORDER_STATUS[keyof typeof APP_CONSTANTS.ORDER_STATUS];
export type KhataType = typeof APP_CONSTANTS.KHATA_TYPES[keyof typeof APP_CONSTANTS.KHATA_TYPES];
export type ExpenseCategory = typeof APP_CONSTANTS.EXPENSE_CATEGORIES[keyof typeof APP_CONSTANTS.EXPENSE_CATEGORIES];
export type NotificationType = typeof APP_CONSTANTS.NOTIFICATION_TYPES[keyof typeof APP_CONSTANTS.NOTIFICATION_TYPES];
