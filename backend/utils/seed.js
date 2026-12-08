require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const Hub = require('../models/Hub');
const Customer = require('../models/Customer');

const seedData = async () => {
  try {
    if (!process.env.MONGO_URI) throw new Error('MONGO_URI is required. Configure backend/.env first.');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB for seeding...');

    const hubData = [
      {
        name: 'Ahmedabad Central Hub',
        city: 'Ahmedabad',
        pincode: '380001',
        isOperational: true,
      },
      {
        name: 'Anand Charusat Hub',
        city: 'Anand',
        pincode: '388421',
        isOperational: true,
      },
      {
        name: 'Vadodara Express Hub',
        city: 'Vadodara',
        pincode: '390001',
        isOperational: true,
      },
      {
        name: 'Surat South Hub',
        city: 'Surat',
        pincode: '395001',
        isOperational: false,
      },
    ];
    // Upsert named hubs so reseeding never removes operational data.
    for (const hub of hubData) {
      await Hub.updateOne({ name: hub.name }, { $setOnInsert: hub }, { upsert: true });
    }
    console.log(`Ensured ${hubData.length} hubs exist (including 1 non-operational hub).`);

    // Seed a default agent account if it does not already exist
    const agentEmail = 'agent@swiftparcel.in';
    const existingAgent = await Customer.findOne({ email: agentEmail });
    if (!existingAgent) {
      const hashedPassword = await bcrypt.hash('Agent@123', 10);
      await Customer.create({
        name: 'SwiftParcel Operations Agent',
        email: agentEmail,
        password: hashedPassword,
        phone: '9876543210',
        role: 'agent',
      });
      console.log(`Seeded agent account: ${agentEmail} / Agent@123`);
    } else {
      console.log(`Agent account already exists: ${agentEmail}`);
    }

    // Seed a default customer account if it does not already exist
    const customerEmail = 'customer@swiftparcel.in';
    const existingCustomer = await Customer.findOne({ email: customerEmail });
    if (!existingCustomer) {
      const hashedPassword = await bcrypt.hash('Customer@123', 10);
      await Customer.create({
        name: 'Kunj Patel',
        email: customerEmail,
        password: hashedPassword,
        phone: '9876501234',
        role: 'customer',
      });
      console.log(`Seeded customer account: ${customerEmail} / Customer@123`);
    } else {
      console.log(`Customer account already exists: ${customerEmail}`);
    }

    await mongoose.connection.close();
    console.log('Seeding completed and MongoDB connection closed.');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error.message);
    process.exit(1);
  }
};

seedData();
