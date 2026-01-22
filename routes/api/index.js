const router = require('express').Router();
const userRoutes = require('./userRoutes');
const noteRoutes = require('./noteRoutes');

// Prefix these routes
router.use('/users', userRoutes);
router.use('/notes', noteRoutes);

module.exports = router;