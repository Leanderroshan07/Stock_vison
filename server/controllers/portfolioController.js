const User = require('../models/User');
const Portfolio = require('../models/Portfolio');
const Transaction = require('../models/Transaction');
const { getStocks } = require('../services/csvPriceEngine');

const FEE_RATE = 0.001;

const roundMoney = (value) => Math.round((value + Number.EPSILON) * 100) / 100;

const parseTradeInput = (payload = {}) => {
    const stockSymbol = typeof payload.stockSymbol === 'string' ? payload.stockSymbol.trim().toUpperCase() : '';
    const quantity = Number(payload.quantity);

    if (!stockSymbol) {
        return { error: 'stockSymbol is required' };
    }

    if (!Number.isInteger(quantity) || quantity <= 0) {
        return { error: 'quantity must be a positive integer' };
    }

    return { stockSymbol, quantity };
};

// Get User Portfolio
exports.getPortfolio = async (req, res) => {
    try {
        const portfolio = await Portfolio.find({ userId: req.user.id });
        res.json(portfolio);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

// Buy Stock
exports.buyStock = async (req, res) => {
    const parsed = parseTradeInput(req.body);
    if (parsed.error) {
        return res.status(400).json({ msg: parsed.error });
    }

    const { stockSymbol, quantity } = parsed;

    try {
        // Get current price
        const stocks = getStocks();
        const stock = stocks.find(s => s.symbol === stockSymbol);

        if (!stock) {
            return res.status(404).json({ msg: 'Stock not found' });
        }

        const price = Number(stock.price);
        if (!Number.isFinite(price) || price <= 0) {
            return res.status(400).json({ msg: 'Invalid market price for selected stock' });
        }

        const subtotal = roundMoney(price * quantity);
        const fee = roundMoney(subtotal * FEE_RATE);
        const totalAmount = roundMoney(subtotal + fee);

        // Check balance
        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({ msg: 'User not found' });
        }

        if (user.balance < totalAmount) {
            return res.status(400).json({ msg: 'Insufficient funds (including fee)' });
        }

        // Deduct balance
        user.balance = roundMoney(user.balance - totalAmount);
        await user.save();


        // Update Portfolio
        let portfolioItem = await Portfolio.findOne({ userId: req.user.id, stockSymbol });

        if (portfolioItem) {
            // Calculate new average buy price
            const totalCost = (portfolioItem.avgBuyPrice * portfolioItem.quantity) + subtotal;
            const totalQuantity = portfolioItem.quantity + quantity;

            portfolioItem.avgBuyPrice = roundMoney(totalCost / totalQuantity);
            portfolioItem.quantity = totalQuantity;
            await portfolioItem.save();
        } else {
            portfolioItem = new Portfolio({
                userId: req.user.id,
                stockSymbol,
                quantity,
                avgBuyPrice: roundMoney(price)
            });
            await portfolioItem.save();
        }

        // Create Transaction
        const transaction = new Transaction({
            userId: req.user.id,
            stockSymbol,
            type: 'BUY',
            price,
            quantity,
            totalAmount,
            fee
        });
        await transaction.save();


        res.json({ msg: 'Stock purchased successfully', user, portfolio: portfolioItem });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

// Sell Stock
exports.sellStock = async (req, res) => {
    const parsed = parseTradeInput(req.body);
    if (parsed.error) {
        return res.status(400).json({ msg: parsed.error });
    }

    const { stockSymbol, quantity } = parsed;

    try {
        // Get current price
        const stocks = getStocks();
        const stock = stocks.find(s => s.symbol === stockSymbol);

        if (!stock) {
            return res.status(404).json({ msg: 'Stock not found' });
        }

        const price = Number(stock.price);
        if (!Number.isFinite(price) || price <= 0) {
            return res.status(400).json({ msg: 'Invalid market price for selected stock' });
        }

        const subtotal = roundMoney(price * quantity);
        const fee = roundMoney(subtotal * FEE_RATE);
        const totalReceived = roundMoney(subtotal - fee);

        // Check Portfolio
        const portfolioItem = await Portfolio.findOne({ userId: req.user.id, stockSymbol });

        if (!portfolioItem || portfolioItem.quantity < quantity) {
            return res.status(400).json({ msg: 'Not enough shares to sell' });
        }

        // Update Portfolio
        portfolioItem.quantity -= quantity;
        if (portfolioItem.quantity === 0) {
            await Portfolio.deleteOne({ _id: portfolioItem._id });
        } else {
            await portfolioItem.save();
        }

        // Add Balance
        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({ msg: 'User not found' });
        }

        user.balance = roundMoney(user.balance + totalReceived);
        await user.save();


        // Create Transaction
        const transaction = new Transaction({
            userId: req.user.id,
            stockSymbol,
            type: 'SELL',
            price,
            quantity,
            totalAmount: totalReceived,
            fee
        });
        await transaction.save();


        res.json({ msg: 'Stock sold successfully', user, portfolio: portfolioItem });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

// Deposit Funds
exports.depositFunds = async (req, res) => {
    const { amount } = req.body;

    try {
        const depositAmount = parseFloat(amount);
        if (isNaN(depositAmount) || depositAmount <= 0) {
            return res.status(400).json({ msg: 'Please provide a valid deposit amount' });
        }

        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({ msg: 'User not found' });
        }

        user.balance += depositAmount;
        await user.save();

        res.json({ msg: 'Funds deposited successfully', balance: user.balance });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};


