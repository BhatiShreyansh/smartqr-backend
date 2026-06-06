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
      name: 'Premium Aashirvaad Atta 10kg',
      sku: 'ATTA-10KG-PREM',
      barcode: '8901234567890',
      categoryName: 'Grocery',
      price: 450, // Selling price
      mrp: 500,
      costPrice: 400,
      unit: 'piece',
      stock: 50,
      minStock: 5,
      isActive: true,
      gstRate: 5,
      description: 'Premium quality whole wheat flour for soft rotis.',
      maxDiscountPercent: 10, // 10% discount allowed
    });

    console.log('Product created successfully:');
    console.log(JSON.stringify(newProduct, null, 2));
    
    process.exit(0);
  } catch (err) {
    console.error('Seeding failed:', err);
    process.exit(1);
  }
};

seed();
