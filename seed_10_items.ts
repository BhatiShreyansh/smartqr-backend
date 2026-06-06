import mongoose from 'mongoose';
import { Product } from './src/models/Product.model';
import { Category } from './src/models/Category.model';
import { Shop } from './src/models/Shop.model';
import dotenv from 'dotenv';

dotenv.config();

const dummyItems = [
  { name: 'Maggi 2-Minute Noodles 70g', categoryName: 'Snacks', costPrice: 12, price: 14, mrp: 14, unit: 'packet', stock: 100 },
  { name: 'Tata Salt 1kg', categoryName: 'Grocery', costPrice: 18, price: 24, mrp: 28, unit: 'kg', stock: 50 },
  { name: 'Aashirvaad Atta 5kg', categoryName: 'Grocery', costPrice: 200, price: 235, mrp: 260, unit: 'packet', stock: 20 },
  { name: 'Amul Butter 100g', categoryName: 'Dairy', costPrice: 48, price: 54, mrp: 56, unit: 'piece', stock: 30 },
  { name: 'Surf Excel Matic Liquid 1L', categoryName: 'Household', costPrice: 180, price: 210, mrp: 220, unit: 'litre', stock: 15 },
  { name: 'Dettol Handwash 200ml', categoryName: 'Personal Care', costPrice: 75, price: 89, mrp: 99, unit: 'piece', stock: 25 },
  { name: 'Parle-G Gold Biscuits', categoryName: 'Snacks', costPrice: 16, price: 20, mrp: 20, unit: 'packet', stock: 80 },
  { name: 'India Gate Basmati Rice 1kg', categoryName: 'Grocery', costPrice: 110, price: 135, mrp: 150, unit: 'kg', stock: 40 },
  { name: 'Lays Classic Salted 50g', categoryName: 'Snacks', costPrice: 15, price: 20, mrp: 20, unit: 'packet', stock: 60 },
  { name: 'Colgate MaxFresh 150g', categoryName: 'Personal Care', costPrice: 85, price: 95, mrp: 110, unit: 'piece', stock: 35 },
];

async function seedItems() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/smartqr_erp');
    console.log('Connected to DB');
    
    const shop = await Shop.findOne();
    if (!shop) {
      console.log('No shop found.');
      process.exit(1);
    }

    const categoriesCache: Record<string, string> = {};

    for (const item of dummyItems) {
      let categoryId = categoriesCache[item.categoryName];
      
      if (!categoryId) {
        let category = await Category.findOne({ shopId: shop._id, name: item.categoryName });
        if (!category) {
          category = new Category({ shopId: shop._id, name: item.categoryName, color: '#6C63FF' });
          await category.save();
        }
        categoryId = category._id.toString();
        categoriesCache[item.categoryName] = categoryId;
      }

      const product = new Product({
        shopId: shop._id,
        name: item.name,
        sku: item.name.substring(0, 3).toUpperCase() + '-' + Date.now().toString().slice(-4) + Math.floor(Math.random() * 1000),
        barcode: '890' + Math.floor(Math.random() * 1000000000).toString().padStart(10, '0'),
        category: categoryId,
        price: item.price,
        mrp: item.mrp,
        costPrice: item.costPrice,
        unit: item.unit,
        stock: item.stock,
        minStock: 5,
        isActive: true,
        gstRate: 0,
        description: `Premium quality ${item.name}`,
      });

      await product.save();
      console.log(`Added: ${item.name}`);
    }
    
    console.log('Successfully seeded 10 items!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding items:', error);
    process.exit(1);
  }
}

seedItems();
