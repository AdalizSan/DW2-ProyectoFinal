import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User';

dotenv.config();

const seedAdmin = async (): Promise<void> => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/arcadestore');
    
    console.log('Conección a MongoDB exitosa para admin');
    const existingAdmin = await User.findOne({ email: 'admin@arcadestore.com' });
    
    if (existingAdmin) {
      console.log('Usuario | Admin ya existe');
      console.log('Email: admin@arcadestore.com');
      console.log('Contraseña: (use the one set in environment variables)');
    } else {
      const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';
      
      const admin = new User({
        fullName: 'ARCADESTORE Admin',
        email: 'admin@arcadestore.com',
        password: adminPassword,
        role: 'admin'
      });
      
      await admin.save();
      
      console.log('Admin user created successfully!');
      console.log('Email: admin@arcadestore.com');
      console.log('Password: (the one you set in ADMIN_PASSWORD)');
    }
    
  } catch (error) {
    console.error('Error creando usuario | Admin:', error);
    process.exit(1);
  } finally {
    await mongoose.connection.close();
    console.log('Conección a MongoDB cerrada exitosamente');
  }
};

if (require.main === module) {
  seedAdmin();
}

export default seedAdmin;