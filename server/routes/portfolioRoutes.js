const express = require('express');
const router = express.Router();
const { getPortfolio, buyStock, sellStock, depositFunds } = require('../controllers/portfolioController');
const auth = require('../middleware/authMiddleware');

// @route   GET api/portfolio
// @desc    Get user portfolio
// @access  Private
router.get('/', auth, getPortfolio);

// @route   POST api/portfolio/buy
// @desc    Buy stock
// @access  Private
router.post('/buy', auth, buyStock);

// @route   POST api/portfolio/sell
// @desc    Sell stock
// @access  Private
router.post('/sell', auth, sellStock);

// @route   POST api/portfolio/deposit
// @desc    Deposit funds
// @access  Private
router.post('/deposit', auth, depositFunds);


module.exports = router;
