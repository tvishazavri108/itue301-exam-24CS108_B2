require('dotenv').config();
const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const Doctor = require('./models/Doctor');
const User = require('./models/User');

const SEED_DOCTORS = [
  {
    name: 'Dr. Ananya Mehta',
    specialization: 'Cardiology',
    consultationFee: 800,
    isAvailable: true,
  },
  {
    name: 'Dr. Rohan Deshmukh',
    specialization: 'Dermatology',
    consultationFee: 500,
    isAvailable: true,
  },
  {
    name: 'Dr. Priya Nair',
    specialization: 'General Medicine',
    consultationFee: 400,
    isAvailable: true,
  },
  {
    name: 'Dr. Vikram Patel',
    specialization: 'Orthopedics',
    consultationFee: 700,
    isAvailable: false,
  },
];

async function seedDatabase() {
  try {
    await connectDB();

    for (const doc of SEED_DOCTORS) {
      await Doctor.findOneAndUpdate(
        { name: doc.name, specialization: doc.specialization },
        doc,
        { upsert: true, new: true, runValidators: true }
      );
    }
    console.log(`Seeded ${SEED_DOCTORS.length} doctors (including 1 unavailable doctor).`);

    // Create a default doctor account directly in MongoDB for testing role-protected routes
    const existingDoctorUser = await User.findOne({ email: 'doctor@medislot.com' });
    if (!existingDoctorUser) {
      const hashedPassword = await bcrypt.hash('Doctor@123', 10);
      await User.create({
        name: 'Dr. Ananya Mehta',
        email: 'doctor@medislot.com',
        password: hashedPassword,
        phone: '9876543210',
        role: 'doctor',
      });
      console.log('Seeded default doctor user: doctor@medislot.com / Doctor@123');
    } else {
      console.log('Default doctor user already exists.');
    }
  } catch (err) {
    console.error('Seeding failed:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
}

seedDatabase();
