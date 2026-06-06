import mongoose from 'mongoose';
import { Product } from './src/models/Product.model';
import { Category } from './src/models/Category.model';
import { Shop } from './src/models/Shop.model';
import dotenv from 'dotenv';

dotenv.config();

async function createItem() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/smartqr_erp');
    console.log('Connected to DB');
    
    const shop = await Shop.findOne();
    if (!shop) {
      console.log('No shop found. Please register/login first in the frontend.');
      process.exit(1);
    }
    
    let category = await Category.findOne({ shopId: shop._id });
    if (!category) {
      category = new Category({
        shopId: shop._id,
        name: 'Dairy',
        color: '#43E97B'
      });
      await category.save();
    }
    
    const product = new Product({
      shopId: shop._id,
      name: 'Amul Taaza Milk 1L',
      sku: 'AM-MLK-1L',
      barcode: '1234567890123',
      category: category._id,
      price: 68,
      mrp: 68,
      costPrice: 55, // Cost is 55, Profit will be 68 - 55 = 13 per item
      unit: 'piece',
      stock: 50,
      minStock: 10,
      isActive: true,
      gstRate: 0,
      description: 'Fresh toned milk',
    });
    
    await product.save();
    console.log('Successfully created test product:', product.name);
    
    process.exit(0);
  } catch (error) {
    console.error('Error creating product:', error);
    process.exit(1);
  }
}

createItem();
