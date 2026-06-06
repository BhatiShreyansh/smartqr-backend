import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { Order } from './src/models/Order.model';

dotenv.config();

const removeDummySales = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI as string);
    console.log('Connected to DB');

    const result = await Order.deleteMany({ orderNumber: { $regex: /^DUMMY-/ } });
    
    console.log(`✅ Successfully deleted ${result.deletedCount} dummy orders!`);
    
    process.exit(0);
  } catch (error) {
    console.error('Error removing dummy sales:', error);
    process.exit(1);
  }
};

removeDummySales();
