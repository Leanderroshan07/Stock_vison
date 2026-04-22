const express = require('express');
const router = express.Router();
const { getTransactions } = require('../controllers/transactionController');
const auth = require('../middleware/authMiddleware');

// @route   GET api/transactions
// @desc    Get user transactions
// @access  Private
router.get('/', auth, getTransactions);

module.exports = router;
