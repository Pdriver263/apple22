const express = require('express');
const router = express.Router();
const { verifyToken, verifyHost } = require('../middlewares/auth');
const propertyController = require('../controllers/propertyController');
const bookingController = require('../controllers/bookingController');
const earningsController = require('../controllers/earningsController');

// Property management routes
router.get('/properties', verifyToken, verifyHost, propertyController.getHostProperties);
router.post('/properties', verifyToken, verifyHost, propertyController.createProperty);
router.put('/properties/:id', verifyToken, verifyHost, propertyController.updateProperty);
router.delete('/properties/:id', verifyToken, verifyHost, propertyController.deleteProperty);
router.patch('/properties/:id/availability', verifyToken, verifyHost, propertyController.updateAvailability);

// Booking management routes
router.get('/bookings', verifyToken, verifyHost, bookingController.getHostBookings);
router.patch('/bookings/:id/status', verifyToken, verifyHost, bookingController.updateBookingStatus);

// Earnings routes
router.get('/earnings', verifyToken, verifyHost, earningsController.getHostEarnings);
router.get('/earnings/overview', verifyToken, verifyHost, earningsController.getEarningsOverview);

module.exports = router;