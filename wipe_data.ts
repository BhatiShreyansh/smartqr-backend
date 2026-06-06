import mongoose from 'mongoose';
import { Product } from './src/models/Product.model';
import { Order } from './src/models/Order.model';
import dotenv from 'dotenv';

dotenv.config();

async function wipeData() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/smartqr_erp');
    console.log('Connected to DB');
    
    await Product.deleteMany({});
    console.log('Cleared all Products');
    
    await Order.deleteMany({});
    console.log('Cleared all Orders');
    
    console.log('Data wiped successfully');
    process.exit(0);
  } catch (error) {
    console.error('Error wiping data:', error);
    process.exit(1);
  }
}

wipeData();
