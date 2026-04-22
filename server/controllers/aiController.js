const {
    getAvailableSymbols,
    getPatternPrediction,
    getRecentPatternAnalysis,
    getTradeSignal
} = require('../services/csvPriceEngine');

const parseMinutesFromQuestion = (question = '') => {
    const match = question.match(/(\d+)\s*(min|mins|minute|minutes)/i);
    if (!match) {
        return 15;
    }
    const mins = Number(match[1]);
    return Number.isFinite(mins) ? Math.max(1, mins) : 15;
};

const resolveSymbol = (symbol = '') => {
    const normalized = String(symbol || '').trim().toUpperCase();
    if (!normalized) {
        return null;
    }

    const symbols = getAvailableSymbols();
    if (symbols.includes(normalized)) {
        return normalized;
    }

    return null;
};

exports.getPrediction = (req, res) => {
    const symbol = resolveSymbol(req.params.symbol || req.query.symbol);
    if (!symbol) {
        return res.status(400).json({
            msg: 'Invalid or missing symbol',
            availableSymbols: getAvailableSymbols()
        });
    }

    const prediction = getPatternPrediction(symbol);
    if (!prediction) {
        return res.status(404).json({ msg: 'No pattern data found for symbol' });
    }

    return res.json({
        ok: true,
        type: 'prediction',
        data: prediction,
        signal: getTradeSignal(symbol, 15),
        note: 'Prediction uses historical pattern transitions from your CSV dataset.'
    });
};

exports.getAllPredictions = (req, res) => {
    const symbols = getAvailableSymbols();
    const predictions = symbols
        .map((symbol) => getPatternPrediction(symbol))
        .filter(Boolean)
        .sort((a, b) => b.confidence - a.confidence);

    return res.json({
        ok: true,
        type: 'prediction-list',
        count: predictions.length,
        data: predictions,
        timestamp: new Date().toISOString()
    });
};

exports.getFormedPattern = (req, res) => {
    const symbol = resolveSymbol(req.params.symbol || req.query.symbol);
    if (!symbol) {
        return res.status(400).json({
            msg: 'Invalid or missing symbol',
            availableSymbols: getAvailableSymbols()
        });
    }

    const minutes = Number(req.query.minutes || 15);
    const analysis = getRecentPatternAnalysis(symbol, minutes);

    return res.json({
        ok: true,
        type: 'formed-pattern',
        data: analysis,
        signal: getTradeSignal(symbol, minutes),
        note: 'This analysis is computed from real live simulation records built from your CSV data.'
    });
};

exports.getTradeSignal = (req, res) => {
    const symbol = resolveSymbol(req.params.symbol || req.query.symbol);
    if (!symbol) {
        return res.status(400).json({
            msg: 'Invalid or missing symbol',
            availableSymbols: getAvailableSymbols()
        });
    }

    const minutes = Number(req.query.minutes || 15);
    const signal = getTradeSignal(symbol, minutes);

    return res.json({
        ok: true,
        type: 'trade-signal',
        data: signal
    });
};

exports.askAI = (req, res) => {
    const { symbol: rawSymbol, question = '' } = req.body || {};
    const symbol = resolveSymbol(rawSymbol);

    if (!symbol) {
        return res.status(400).json({
            msg: 'Please provide a valid stock symbol',
            availableSymbols: getAvailableSymbols()
        });
    }

    const text = String(question || '').toLowerCase();

    if (text.includes('predict') || text.includes('prediction') || text.includes('next pattern')) {
        const prediction = getPatternPrediction(symbol);
        const signal = getTradeSignal(symbol, 15);
        return res.json({
            ok: true,
            type: 'prediction',
            answer: `For ${symbol}, next pattern is ${prediction.predictedPattern}. Suggested action: ${signal?.action || 'HOLD'} (${((signal?.confidence || 0.55) * 100).toFixed(1)}%).`,
            data: prediction,
            signal
        });
    }

    if (text.includes('formed') || text.includes('last') || text.includes('what pattern')) {
        const minutes = parseMinutesFromQuestion(question);
        const analysis = getRecentPatternAnalysis(symbol, minutes);
        const patternLabel = analysis.dominantPattern || 'Unknown';
        const sourceNote = analysis.source === 'csv-fallback' ? ' (from CSV fallback while live buffer warms up)' : '';

        return res.json({
            ok: true,
            type: 'formed-pattern',
            answer: `In last ${analysis.minutes} minutes for ${symbol}, previous pattern was ${analysis.previousPattern || patternLabel}${sourceNote}.`,
            data: analysis,
            signal: getTradeSignal(symbol, minutes)
        });
    }

    const prediction = getPatternPrediction(symbol);
    return res.json({
        ok: true,
        type: 'help',
        answer: 'Ask me things like: "Predict next pattern" or "In 15 min what pattern formed?"',
        data: {
            quickPreview: prediction
        }
    });
};
