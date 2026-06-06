import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { Order } from './src/models/Order.model';
import { Product } from './src/models/Product.model';
import { User } from './src/models/User.model';
import { APP_CONSTANTS } from './src/config/constants';

dotenv.config();

const generateDummySales = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI as string);
    console.log('Connected to DB');

    // Get the first shop id
    const firstProduct = await Product.findOne();
    if (!firstProduct) {
      console.log('No products found to generate sales');
      process.exit(0);
    }

    const shopId = firstProduct.shopId;
    const user = await User.findOne({ shopId });
    const products = await Product.find({ shopId }).limit(10); // get up to 10 products

    if (products.length === 0) {
      console.log('No products found for this shop');
      process.exit(0);
    }

    const dummyOrders = [];
    
    // Create 50 fake orders for today
    for (let i = 0; i < 50; i++) {
      // Pick a random product
      const product = products[Math.floor(Math.random() * products.length)];
      const qty = Math.floor(Math.random() * 5) + 1;
      
      const order = {
        shopId,
        staffId: user?._id || shopId,
        orderNumber: `DUMMY-${Date.now()}-${i}`,
        items: [
          {
            productId: product._id,
            name: `${product.name} (Dummy Test ${i})`,
            qty,
            price: product.price,
            costPrice: product.costPrice || (product.price * 0.8),
            discount: 0,
            total: product.price * qty,
          }
        ],
        subtotal: product.price * qty,
        taxAmount: 0,
        discountAmount: 0,
        total: product.price * qty,
        paymentMethod: APP_CONSTANTS.PAYMENT_METHODS.CASH,
        status: APP_CONSTANTS.ORDER_STATUS.COMPLETED,
        createdAt: new Date(), // Today
        isDummy: true // Flag to easily delete later
      };
      dummyOrders.push(order);
    }

    await Order.insertMany(dummyOrders);
    console.log(`✅ Successfully added 50 dummy orders for testing!`);
    
    process.exit(0);
  } catch (error) {
    console.error('Error generating dummy sales:', error);
    process.exit(1);
  }
};

generateDummySales();
