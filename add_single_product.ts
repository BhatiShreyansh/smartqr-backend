import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { Product } from './src/models/Product.model';
import { Shop } from './src/models/Shop.model';

dotenv.config();

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || '');
    console.log('Connected to MongoDB');

    const shop = await Shop.findOne();
    if (!shop) {
      console.error('No shop found! Cannot create product.');
      process.exit(1);
    }

    const newProduct = await Product.create({
      shopId: shop._id,
      name: 'Test Atta 5kg (For Edit Check)',
      sku: 'TEST-ATTA-5KG',
      barcode: '999999999999',
      categoryName: 'Grocery',
      price: 250, 
      mrp: 260,
      costPrice: 220,
      unit: 'piece',
      stock: 10,
      minStock: 2,
      isActive: true,
      gstRate: 5,
      description: 'A special test product created just to test the Edit Button.',
      maxDiscountPercent: 10,
    });

    console.log('Test product created successfully!');
    
    process.exit(0);
  } catch (err) {
    console.error('Failed:', err);
    process.exit(1);
  }
};

seed();
