const jwt = require('jsonwebtoken');
const User = require('../models/User');

// সাধারণ টোকেন ভেরিফিকেশন মিডলওয়্যার
const verifyToken = async (req, res, next) => {
  try {
    // টোকেন পাওয়ার বিভিন্ন উপায় চেক করা
    let token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token && req.cookies) {
      token = req.cookies.token;
    }
    
    if (!token) {
      return res.status(401).json({ 
        success: false,
        message: 'Access denied. No token provided.' 
      });
    }
    
    // টোকেন ভেরিফাই করা
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // ডাটাবেস থেকে ইউজার খুঁজে বের করা
    const user = await User.findById(decoded.userId).select('-password');
    
    if (!user) {
      return res.status(401).json({ 
        success: false,
        message: 'Invalid token. User not found.' 
      });
    }
    
    // ইউজার অ্যাক্টিভ আছে কিনা চেক করা
    if (!user.isActive) {
      return res.status(401).json({ 
        success: false,
        message: 'Account is deactivated. Please contact support.' 
      });
    }
    
    // রিকোয়েস্টে ইউজার তথ্য সংযুক্ত করা
    req.user = user;
    next();
  } catch (error) {
    console.error('Auth middleware error:', error);
    
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ 
        success: false,
        message: 'Token expired. Please login again.' 
      });
    }
    
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ 
        success: false,
        message: 'Invalid token.' 
      });
    }
    
    res.status(500).json({ 
      success: false,
      message: 'Server error in authentication.' 
    });
  }
};

// শুধুমাত্র হোস্টদের জন্য অ্যাক্সেস
const verifyHost = (req, res, next) => {
  if (!req.user || req.user.role !== 'host') {
    return res.status(403).json({ 
      success: false,
      message: 'Host privileges required.' 
    });
  }
  next();
};

// শুধুমাত্র গেস্টদের জন্য অ্যাক্সেস
const verifyGuest = (req, res, next) => {
  if (!req.user || req.user.role !== 'guest') {
    return res.status(403).json({ 
      success: false,
      message: 'Guest privileges required.' 
    });
  }
  next();
};

// শুধুমাত্র অ্যাডমিনদের জন্য অ্যাক্সেস
const verifyAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ 
      success: false,
      message: 'Admin privileges required.' 
    });
  }
  next();
};

// হোস্ট বা অ্যাডমিনদের জন্য অ্যাক্সেস
const verifyHostOrAdmin = (req, res, next) => {
  if (!req.user || (req.user.role !== 'host' && req.user.role !== 'admin')) {
    return res.status(403).json({ 
      success: false,
      message: 'Host or Admin privileges required.' 
    });
  }
  next();
};

// গেস্ট বা অ্যাডমিনদের জন্য অ্যাক্সেস
const verifyGuestOrAdmin = (req, res, next) => {
  if (!req.user || (req.user.role !== 'guest' && req.user.role !== 'admin')) {
    return res.status(403).json({ 
      success: false,
      message: 'Guest or Admin privileges required.' 
    });
  }
  next();
};

// যেকোনো অথেন্টিকেটেড ইউজারের জন্য অ্যাক্সেস
const verifyAnyUser = (req, res, next) => {
  if (!req.user) {
    return res.status(403).json({ 
      success: false,
      message: 'Authentication required.' 
    });
  }
  next();
};

module.exports = { 
  verifyToken, 
  verifyHost, 
  verifyGuest,
  verifyAdmin, 
  verifyHostOrAdmin,
  verifyGuestOrAdmin,
  verifyAnyUser
};