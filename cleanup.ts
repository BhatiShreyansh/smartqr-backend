import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { Shop } from './src/models/Shop.model';
import { User } from './src/models/User.model';

dotenv.config();

const cleanDb = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/smartqr_erp');
    console.log('Connected to DB');

    // Find all shops
    const allShops = await Shop.find({});
    
    // We want to KEEP strictly "chai aur cafe"
    const shopsToKeep = allShops.filter(s => s.name.toLowerCase().includes('chai aur cafe'));
    
    console.log('Shops to keep:', shopsToKeep.map(s => s.name));

    const shopIdsToKeep = shopsToKeep.map(s => s._id.toString());
    const ownerIdsToKeep = shopsToKeep.map(s => s.ownerId.toString());

    // Find shops to delete
    const shopsToDelete = allShops.filter(s => !shopIdsToKeep.includes(s._id.toString()));
    console.log('Shops to delete:', shopsToDelete.map(s => s.name));

    // Delete shops
    if (shopsToDelete.length > 0) {
      const idsToDelete = shopsToDelete.map(s => s._id);
      await Shop.deleteMany({ _id: { $in: idsToDelete } });
      console.log(`Deleted ${idsToDelete.length} shops.`);
      
      // Delete users associated with these deleted shops OR users not in ownerIdsToKeep
      // Note: Some users might not have shops yet if registration failed halfway
      const usersToDelete = await User.find({ _id: { $nin: ownerIdsToKeep } });
      const userIdsToDelete = usersToDelete.map(u => u._id);
      
      await User.deleteMany({ _id: { $in: userIdsToDelete } });
      console.log(`Deleted ${userIdsToDelete.length} users.`);
    } else {
      console.log('No shops to delete.');
      // Still cleanup orphan users
      const usersToDelete = await User.find({ _id: { $nin: ownerIdsToKeep } });
      if(usersToDelete.length > 0){
        const userIdsToDelete = usersToDelete.map(u => u._id);
        await User.deleteMany({ _id: { $in: userIdsToDelete } });
        console.log(`Deleted ${userIdsToDelete.length} orphan users.`);
      }
    }

    console.log('Cleanup complete!');
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
};

cleanDb();
