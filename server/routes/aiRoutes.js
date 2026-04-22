const express = require('express');
const router = express.Router();
const { getPrediction, getAllPredictions, getFormedPattern, getTradeSignal, askAI } = require('../controllers/aiController');

// @route   GET api/ai/predict
// @desc    Predict next pattern for all symbols
// @access  Public
router.get('/predict', getAllPredictions);

// @route   GET api/ai/predict/:symbol
// @desc    Predict next chart pattern for symbol using CSV transitions
// @access  Public
router.get('/predict/:symbol', getPrediction);

// @route   GET api/ai/formed/:symbol?minutes=15
// @desc    Analyze pattern formed in last N minutes from live simulation records
// @access  Public
router.get('/formed/:symbol', getFormedPattern);

// @route   GET api/ai/signal/:symbol?minutes=15
// @desc    Buy/Sell/Hold signal from predicted + previous pattern context
// @access  Public
router.get('/signal/:symbol', getTradeSignal);

// @route   POST api/ai/ask
// @desc    Ask AI-style question about symbol patterns
// @access  Public
router.post('/ask', askAI);

module.exports = router;
