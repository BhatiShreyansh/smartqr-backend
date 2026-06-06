import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { User } from '../models/User.model';
import { ApiResponse } from '../utils/apiResponse';
import { UserRole } from '../config/constants';

export interface AuthRequest extends Request {
  user?: {
    _id: string;
    shopId: string;
    role: UserRole;
    name: string;
    phone: string;
  };
}

export const authenticate = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json(ApiResponse.error('Access token is required', 401));
      return;
    }

    const token = authHeader.split(' ')[1];
    const jwtSecret = process.env.JWT_SECRET;

    if (!jwtSecret) {
      res.status(500).json(ApiResponse.error('JWT secret not configured', 500));
      return;
    }

    const decoded = jwt.verify(token, jwtSecret) as {
      _id: string;
      shopId: string;
      role: UserRole;
    };

    const user = await User.findById(decoded._id).select('-password -refreshToken');

    if (!user) {
      res.status(401).json(ApiResponse.error('User not found. Token invalid.', 401));
      return;
    }

    if (!user.isActive) {
      res.status(403).json(ApiResponse.error('Account is deactivated. Contact shop owner.', 403));
      return;
    }

    req.user = {
      _id: user._id.toString(),
      shopId: user.shopId.toString(),
      role: user.role as UserRole,
      name: user.name,
      phone: user.phone,
    };

    next();
  } catch (error: unknown) {
    if (error instanceof jwt.TokenExpiredError) {
      res.status(401).json(ApiResponse.error('Token expired. Please login again.', 401));
      return;
    }
    if (error instanceof jwt.JsonWebTokenError) {
      res.status(401).json(ApiResponse.error('Invalid token.', 401));
      return;
    }
    res.status(500).json(ApiResponse.error('Authentication error', 500));
  }
};

export const authorize = (...roles: UserRole[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json(ApiResponse.error('Unauthorized', 401));
      return;
    }

    if (!roles.includes(req.user.role)) {
      res.status(403).json(
        ApiResponse.error(
          `Access denied. Required roles: ${roles.join(', ')}. Your role: ${req.user.role}`,
          403
        )
      );
      return;
    }

    next();
  };
};

// Shorthand role guards
export const ownerOnly = authorize('owner');
export const managerOrOwner = authorize('owner', 'manager');
export const allStaff = authorize('owner', 'manager', 'cashier');
