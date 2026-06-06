import { Response, NextFunction } from 'express';
import { AuthRequest } from './auth.middleware';
import { ApiResponse } from '../utils/apiResponse';

/**
 * Tenant isolation middleware.
 * Ensures shopId from JWT is always added to query params.
 * Prevents cross-tenant data access.
 */
export const tenantMiddleware = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): void => {
  if (!req.user || !req.user.shopId) {
    res.status(401).json(ApiResponse.error('Shop context missing. Please login again.', 401));
    return;
  }

  // Inject shopId into all operations
  if (!req.body) req.body = {};
  req.body.shopId = req.user.shopId;

  // Attach to query as well for GET requests
  if (!req.query) req.query = {};
  req.query.shopId = req.user.shopId;

  next();
};
