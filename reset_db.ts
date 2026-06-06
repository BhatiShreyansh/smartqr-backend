import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { Product } from './src/models/Product.model';
import { Order } from './src/models/Order.model';
import { KhataTransaction } from './src/models/KhataTransaction.model';
import { Shop } from './src/models/Shop.model';

dotenv.config();

const resetAndSeed = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || '');
    console.log('Connected to MongoDB');

    const shop = await Shop.findOne();
    if (!shop) {
      console.error('No shop found! Cannot create products.');
      process.exit(1);
    }
    const shopId = shop._id;

    console.log('Clearing old data...');
    // Delete all products
    await Product.deleteMany({ shopId });
    // Delete all orders
    await Order.deleteMany({ shopId });
    // Delete all Khata transactions
    await KhataTransaction.deleteMany({ shopId });
    console.log('Old data cleared successfully.');

    console.log('Inserting fresh test products...');
    const products = [
      {
        shopId,
        name: 'Loose Sugar 1kg',
        sku: 'SUGAR-1KG-LOOSE',
        barcode: '1000000000001',
        categoryName: 'Grocery',
        price: 45,
        mrp: 50,
        costPrice: 40,
        unit: 'kg',
        stock: 100,
        minStock: 10,
        isActive: true,
        gstRate: 0,
        maxDiscountPercent: 0,
        description: 'Premium quality loose sugar.',
      },
      {
        shopId,
        name: 'Fortune Sunflower Oil 1L',
        sku: 'FORTUNE-OIL-1L',
        barcode: '1000000000002',
        categoryName: 'Grocery',
        price: 135,
        mrp: 145,
        costPrice: 120,
        unit: 'piece',
        stock: 50,
        minStock: 5,
        isActive: true,
        gstRate: 5,
        maxDiscountPercent: 2,
        description: 'Light and healthy cooking oil.',
      },
      {
        shopId,
        name: 'Maggi Masala Noodles 70g',
        sku: 'MAGGI-70G',
        barcode: '1000000000003',
        categoryName: 'Snacks',
        price: 14,
        mrp: 14,
        costPrice: 12,
        unit: 'piece',
        stock: 200,
        minStock: 20,
        isActive: true,
        gstRate: 12,
        maxDiscountPercent: 5,
        description: '2-minute instant noodles.',
      },
      {
        shopId,
        name: 'Dove Intense Repair Shampoo 340ml',
        sku: 'DOVE-SHAMPOO-340',
        barcode: '1000000000004',
        categoryName: 'Personal Care',
        price: 320,
        mrp: 340,
        costPrice: 280,
        unit: 'piece',
        stock: 30,
        minStock: 5,
        isActive: true,
        gstRate: 18,
        maxDiscountPercent: 10,
        description: 'Shampoo for damaged hair.',
      },
      {
        shopId,
        name: 'Cadbury Dairy Milk Silk 150g',
        sku: 'DAIRY-MILK-SILK',
        barcode: '1000000000005',
        categoryName: 'Chocolates',
        price: 175,
        mrp: 175,
        costPrice: 150,
        unit: 'piece',
        stock: 40,
        minStock: 5,
        isActive: true,
        gstRate: 18,
        maxDiscountPercent: 0, // No discount allowed
        description: 'Smooth chocolate.',
      }
    ];

    await Product.insertMany(products);
    console.log('Successfully inserted 5 fresh products!');

    process.exit(0);
  } catch (err) {
    console.error('Reset and Seeding failed:', err);
    process.exit(1);
  }
};

resetAndSeed();
