require('dotenv').config();

const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');

const seedAdmin = async () => {
  try {
    console.log("Seed started");

    await connectDB();
    console.log("MongoDB Connected");

    console.log("Admin Email:", process.env.ADMIN_EMAIL);

    const existing = await User.findOne({
      email: process.env.ADMIN_EMAIL,
    });

    if (existing) {
      console.log("✅ Admin already exists");
    } else {
      const admin = await User.create({
        name: process.env.ADMIN_NAME,
        email: process.env.ADMIN_EMAIL,
        password: process.env.ADMIN_PASSWORD,
        role: "admin",
        isVerified: true,
      });

      console.log("✅ Admin Created:", admin.email);
    }

    await mongoose.disconnect();
    process.exit(0);

  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

seedAdmin();