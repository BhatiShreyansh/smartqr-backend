import mongoose from 'mongoose';
import { Order } from './src/models/Order.model';
import dotenv from 'dotenv';
dotenv.config();

mongoose.connect(process.env.MONGODB_URI as string).then(async () => {
  try {
    const shopId = (await Order.findOne())?.shopId;
    if (!shopId) {
      console.log('No orders found at all');
      process.exit(0);
    }
    const today = new Date();
    today.setHours(0,0,0,0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const orders = await Order.find({ shopId, createdAt: { $gte: today, $lt: tomorrow } });
    console.log('Today (Server Time):', today.toISOString());
    console.log('Tomorrow:', tomorrow.toISOString());
    console.log('Orders found:', orders.length);
    console.log('Total Revenue:', orders.reduce((s,o)=>s+o.total, 0));
    
    // Check past 7 days logic in dashboard
    const weekAgo = new Date(today);
    weekAgo.setDate(weekAgo.getDate() - 7);
    const weekOrders = await Order.find({ shopId, createdAt: { $gte: weekAgo } });
    console.log('Week orders:', weekOrders.length);
    
  } catch (err) {
    console.error(err);
  } finally {
    process.exit(0);
  }
});
