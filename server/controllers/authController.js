const User = require('../models/User');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

// রেজিস্ট্রেশন কন্ট্রোলার
exports.register = async (req, res) => {
  try {
    const { name, email, password, phone, role, propertyType } = req.body;
    
    // চেক যদি ইউজার already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ error: 'User already exists' });
    }
    
    // পাসওয়ার্ড হ্যাশ করা
    const hashedPassword = await bcrypt.hash(password, 12);
    
    // হোস্ট প্রোফাইল ডেটা
    const hostProfile = role === 'host' ? {
      propertyType,
      hostingSince: new Date()
    } : null;
    
    // নতুন ইউজার তৈরি
    const user = new User({
      name,
      email,
      password: hashedPassword,
      phone,
      role,
      hostProfile
    });
    
    await user.save();
    
    // JWT টোকেন জেনারেট করা
    const token = jwt.sign(
      { userId: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );
    
    res.status(201).json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// লগইন কন্ট্রোলার
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    
    // ইউজার খুঁজে বের করা
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }
    
    // পাসওয়ার্ড মিলানো
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }
    
    // JWT টোকেন জেনারেট করা
    const token = jwt.sign(
      { userId: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );
    
    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};