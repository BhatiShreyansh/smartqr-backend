import { Server as SocketIOServer, Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import { logger } from '../utils/logger';

interface SocketUser {
  _id: string;
  shopId: string;
  role: string;
}

export const initializeSocket = (io: SocketIOServer): void => {
  // Auth middleware for socket connections
  io.use((socket: Socket, next) => {
    const token = socket.handshake.auth.token || socket.handshake.headers.authorization;

    if (!token) {
      return next(new Error('Authentication token required'));
    }

    try {
      const cleanToken = token.startsWith('Bearer ') ? token.split(' ')[1] : token;
      const decoded = jwt.verify(cleanToken, process.env.JWT_SECRET!) as SocketUser;
      (socket as Socket & { user: SocketUser }).user = decoded;
      next();
    } catch {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket: Socket) => {
    const user = (socket as Socket & { user: SocketUser }).user;
    logger.info(`🔌 Socket connected: ${socket.id} | User: ${user._id} | Shop: ${user.shopId}`);

    // Join shop-specific room
    socket.join(`shop-${user.shopId}`);

    // Join user-specific room
    socket.join(`user-${user._id}`);

    // Handle joining shop room explicitly
    socket.on('join-shop', (shopId: string) => {
      if (shopId === user.shopId) {
        socket.join(`shop-${shopId}`);
        socket.emit('joined-shop', { shopId, message: 'Joined shop room' });
      }
    });

    // Handle real-time stock check
    socket.on('check-stock', async (productId: string) => {
      try {
        const { Product } = await import('../models/Product.model');
        const product = await Product.findOne({ _id: productId, shopId: user.shopId });
        socket.emit('stock-update', { productId, stock: product?.stock || 0 });
      } catch (error) {
        socket.emit('error', { message: 'Failed to check stock' });
      }
    });

    // Handle typing in billing (for multi-device awareness)
    socket.on('billing-start', (data: { staffName: string }) => {
      socket.to(`shop-${user.shopId}`).emit('billing-active', {
        staffId: user._id,
        staffName: data.staffName,
      });
    });

    socket.on('disconnect', () => {
      logger.info(`🔌 Socket disconnected: ${socket.id}`);
      socket.to(`shop-${user.shopId}`).emit('staff-offline', { staffId: user._id });
    });
  });

  logger.info('✅ Socket.IO initialized');
};
