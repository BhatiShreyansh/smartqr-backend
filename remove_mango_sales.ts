import mongoose from 'mongoose';
import { Order } from './src/models/Order.model';
import dotenv from 'dotenv';

dotenv.config();

async function removeMangoSales() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/smartqr_erp');
    console.log('Connected to DB');
    
    // Find orders that have an item whose name contains "mango" (case-insensitive)
    const orders = await Order.find({ 'items.name': { $regex: /mango/i } });
    
    if (orders.length === 0) {
      console.log('No orders found containing mango items.');
      process.exit(0);
    }
    
    for (const order of orders) {
      // If the order ONLY contains mango, delete the whole order
      if (order.items.length === 1) {
        await Order.findByIdAndDelete(order._id);
        console.log(`Deleted order ${order.orderNumber} entirely as it only contained mango.`);
      } else {
        // If it contains other items, filter out mango and recalculate
        const newItems = order.items.filter(item => !/mango/i.test(item.name));
        
        let subtotal = 0;
        let taxAmount = 0;
        
        for (const item of newItems) {
          subtotal += item.total;
          taxAmount += item.gstAmount;
        }
        
        const total = subtotal - order.discountAmount + taxAmount;
        
        order.items = newItems;
        order.subtotal = subtotal;
        order.taxAmount = taxAmount;
        order.total = total;
        
        await order.save();
        console.log(`Removed mango from order ${order.orderNumber} and recalculated totals.`);
      }
    }
    
    console.log('Mango sales removed successfully.');
    process.exit(0);
  } catch (error) {
    console.error('Error removing mango sales:', error);
    process.exit(1);
  }
}

removeMangoSales();
