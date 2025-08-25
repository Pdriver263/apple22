const express = require('express');
const router = express.Router();
const { verifyToken, verifyGuest } = require('../middlewares/auth');
const bookingController = require('../controllers/bookingController');
const wishlistController = require('../controllers/wishlistController');
const reviewController = require('../controllers/reviewController');

// Booking routes
router.post('/bookings', verifyToken, verifyGuest, bookingController.createBooking);
router.get('/bookings', verifyToken, verifyGuest, bookingController.getUserBookings);
router.get('/bookings/:id', verifyToken, bookingController.getBookingDetails);
router.put('/bookings/:id/cancel', verifyToken, bookingController.cancelBooking);

// Wishlist routes
router.post('/wishlist/:propertyId', verifyToken, verifyGuest, wishlistController.addToWishlist);
router.delete('/wishlist/:propertyId', verifyToken, verifyGuest, wishlistController.removeFromWishlist);
router.get('/wishlist', verifyToken, verifyGuest, wishlistController.getWishlist);

// Review routes
router.post('/reviews', verifyToken, verifyGuest, reviewController.createReview);
router.get('/reviews/user', verifyToken, verifyGuest, reviewController.getUserReviews);
router.put('/reviews/:id', verifyToken, reviewController.updateReview);
router.delete('/reviews/:id', verifyToken, reviewController.deleteReview);

module.exports = router;