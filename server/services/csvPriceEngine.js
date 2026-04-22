const fs = require('fs');
const csv = require('csv-parser');
const path = require('path');

let stocks = [];
let stockPatterns = {}; // Store all rows per stock
let stockIndices = {};  // Track current row index per stock
let livePatternHistory = {}; // Rolling live records per stock for time-window analysis
let patternAlerts = []; // Recent pattern-change notifications
// Store price history for sparkline
let priceHistory = {};
let sectorSentiments = {
    'Technology': 1.0,
    'Finance': 1.0,
    'Energy': 1.0,
    'Healthcare': 1.0,
    'Consumer': 1.0,
    'Other': 1.0
};
let currentAINews = [];

const getRecentDatasetCandles = (symbol, windowSize = 24) => {
    const rows = stockPatterns[symbol] || [];
    if (!rows.length) {
        return [];
    }

    const currentIndex = stockIndices[symbol] || 0;
    const safeIndex = Math.min(Math.max(currentIndex, 0), rows.length - 1);
    const count = Math.min(windowSize, rows.length);

    const segment = safeIndex < count - 1
        ? rows.slice(0, safeIndex + 1)
        : rows.slice(safeIndex - count + 1, safeIndex + 1);

    return segment.map((row) => ({
        time: row.timestamp,
        open: row.open,
        high: row.high,
        low: row.low,
        close: row.close,
        pattern: row.pattern,
        volume: row.volume
    }));
};


const loadStocks = () => {
    return new Promise((resolve, reject) => {
        const stocksDir = path.join(__dirname, '../data/stocks');

        fs.readdir(stocksDir, (err, files) => {
            if (err) return reject(err);

            const csvFiles = files.filter(f => f.endsWith('.csv'));
            let processedCount = 0;

            if (csvFiles.length === 0) {
                console.warn('No CSV files found in', stocksDir);
                return resolve();
            }

            csvFiles.forEach(file => {
                const patterns = [];
                fs.createReadStream(path.join(stocksDir, file))
                    .pipe(csv())
                    .on('data', (data) => {
                        patterns.push({
                            symbol: data.symbol,
                            name: data.name,
                            open: parseFloat(data.open),
                            high: parseFloat(data.high),
                            low: parseFloat(data.low),
                            close: parseFloat(data.close),
                            volume: parseInt(data.volume),
                            sector: data.sector || 'General',
                            timestamp: data.timestamp,
                            pattern: data.pattern || 'Unknown'
                        });
                    })
                    .on('end', () => {
                        const symbol = patterns[0].symbol;
                        stockPatterns[symbol] = patterns;
                        stockIndices[symbol] = 0;

                        // Initial stock object
                        const first = patterns[0];
                        const stock = {
                            ...first,
                            price: first.close,
                            history: [first.close],
                            candles: [{
                                time: first.timestamp,
                                open: first.open,
                                high: first.high,
                                low: first.low,
                                close: first.close,
                                pattern: first.pattern,
                                volume: first.volume
                            }],
                            change: 0,
                            changePercent: 0
                        };

                        // Push to active stocks list
                        stocks.push(stock);
                        priceHistory[symbol] = [first.close];
                        livePatternHistory[symbol] = [];

                        processedCount++;
                        if (processedCount === csvFiles.length) {
                            console.log('Stocks patterns loaded from individual files:', Object.keys(stockPatterns).length);
                            resolve();
                        }
                    })
                    .on('error', (err) => reject(err));
            });
        });
    });
};

const updatePrices = () => {
    stocks = stocks.map(stock => {
        const symbol = stock.symbol;
        const patterns = stockPatterns[symbol];
        let index = stockIndices[symbol];

        // Advance index and loop
        index = (index + 1) % patterns.length;
        stockIndices[symbol] = index;

        const nextData = patterns[index];

        // Apply sector sentiment multiplier
        const sector = nextData.sector || 'Other';
        const sentimentMultiplier = sectorSentiments[sector] || 1.0;

        const newPrice = nextData.close * sentimentMultiplier;

        // Update history
        if (!priceHistory[symbol]) {
            priceHistory[symbol] = [];
        }
        priceHistory[symbol].push(newPrice);
        if (priceHistory[symbol].length > 20) {
            priceHistory[symbol].shift();
        }

        // Calculate Day Change relative to the FIRST row's open (or current row's open)
        const dayChange = newPrice - (nextData.open * sentimentMultiplier);
        const dayChangePercent = (dayChange / (nextData.open * sentimentMultiplier)) * 100;

        if (!livePatternHistory[symbol]) {
            livePatternHistory[symbol] = [];
        }
        livePatternHistory[symbol].push({
            simulatedAt: new Date().toISOString(),
            symbol,
            pattern: nextData.pattern || 'Unknown',
            close: parseFloat(newPrice.toFixed(2)),
            csvTimestamp: nextData.timestamp
        });
        if (livePatternHistory[symbol].length > 1000) {
            livePatternHistory[symbol].shift();
        }

        const previousPattern = stock.pattern || 'Unknown';
        const currentPattern = nextData.pattern || 'Unknown';

        if (previousPattern !== currentPattern) {
            patternAlerts = [{
                id: Date.now() + Math.random(),
                simulatedAt: new Date().toISOString(),
                symbol,
                fromPattern: previousPattern,
                toPattern: currentPattern,
                close: parseFloat(newPrice.toFixed(2))
            }, ...patternAlerts].slice(0, 50);
        }

        return {
            ...stock,
            ...nextData,
            price: parseFloat(newPrice.toFixed(2)),
            change: parseFloat(dayChange.toFixed(2)),
            changePercent: parseFloat(dayChangePercent.toFixed(2)),
            history: [...priceHistory[symbol]],
            candles: getRecentDatasetCandles(symbol, 26),
            pattern: nextData.pattern
        };
    });
};

const generateAINews = () => {
    const sectors = Object.keys(sectorSentiments);
    const selectedSector = sectors[Math.floor(Math.random() * sectors.length)];
    const isBullish = Math.random() > 0.4; // 60% chance of bullish news

    const multiplier = isBullish ? 1.0 + (Math.random() * 0.05) : 0.95 + (Math.random() * 0.05);
    sectorSentiments[selectedSector] = multiplier;

    const templates = {
        bullish: [
            { title: `${selectedSector} Breakthrough`, desc: `New efficiency standards in ${selectedSector} are driving record adoption.` },
            { title: `${selectedSector} M&A Heat`, desc: `Consolidation in the ${selectedSector} space is expected to unlock massive value.` },
            { title: `Institutional Inflow in ${selectedSector}`, desc: `Large hedge funds are rotating capital into ${selectedSector} assets.` }
        ],
        bearish: [
            { title: `${selectedSector} Regulatory Risk`, desc: `Increased scrutiny on ${selectedSector} practices is causing short-term caution.` },
            { title: `${selectedSector} Supply Constraints`, desc: `Bottlenecks in the ${selectedSector} supply chain are impacting quarterly outlooks.` },
            { title: `Profit Taking in ${selectedSector}`, desc: `Markets see heavy rotation out of ${selectedSector} after recent peaks.` }
        ]
    };

    const newsPool = isBullish ? templates.bullish : templates.bearish;
    const randomNews = newsPool[Math.floor(Math.random() * newsPool.length)];

    const newInsight = {
        id: Date.now(),
        type: isBullish ? 'bullish' : 'bearish',
        title: randomNews.title,
        description: randomNews.desc,
        sector: selectedSector,
        sentiment: isBullish ? `+${((multiplier - 1) * 100).toFixed(1)}%` : `${((multiplier - 1) * 100).toFixed(1)}%`
    };

    currentAINews = [newInsight, ...currentAINews].slice(0, 3);
};


const startPriceEngine = async (io) => {
    await loadStocks();

    // Generate initial news
    generateAINews();

    setInterval(() => {
        updatePrices();
        io.emit('stockUpdate', {
            stocks,
            aiNews: currentAINews,
            patternAlerts,
            aiSnapshots: getAllAISnapshots(15)
        });
    }, 2000); // Update every 2 seconds

    // Change AI news every 30 seconds
    setInterval(() => {
        generateAINews();
    }, 30000);
};

const getStocks = () => stocks;
const getAINews = () => currentAINews;
const getPatternAlerts = () => patternAlerts;

const getAvailableSymbols = () => Object.keys(stockPatterns);

const BULLISH_PATTERNS = new Set([
    'Ascending Triangle',
    'Bullish Flag',
    'Pennant'
]);

const BEARISH_PATTERNS = new Set([
    'Descending Triangle',
    'Double Top'
]);

const getPatternBias = (pattern = '') => {
    if (BULLISH_PATTERNS.has(pattern)) return 1;
    if (BEARISH_PATTERNS.has(pattern)) return -1;
    return 0;
};

const getPatternPrediction = (symbol) => {
    const rows = stockPatterns[symbol] || [];
    const currentIndex = stockIndices[symbol] || 0;

    if (!rows.length) {
        return null;
    }

    const safeIndex = Math.min(Math.max(currentIndex, 0), rows.length - 1);
    const currentRow = rows[safeIndex];
    const currentPattern = currentRow?.pattern || 'Unknown';
    const nextRow = rows[(safeIndex + 1) % rows.length];

    // Primary prediction: the next labeled row in your CSV sequence.
    const csvPredictedPattern = nextRow?.pattern || currentPattern;

    const transitionCounts = {};
    for (let i = 0; i < rows.length - 1; i++) {
        const from = rows[i].pattern || 'Unknown';
        const to = rows[i + 1].pattern || 'Unknown';
        if (!transitionCounts[from]) {
            transitionCounts[from] = {};
        }
        transitionCounts[from][to] = (transitionCounts[from][to] || 0) + 1;
    }

    const nextCandidates = transitionCounts[currentPattern] || {};
    const sortedCandidates = Object.entries(nextCandidates).sort((a, b) => b[1] - a[1]);

    let transitionPredictedPattern = 'Unknown';
    let transitionConfidence = 0;

    if (sortedCandidates.length > 0) {
        transitionPredictedPattern = sortedCandidates[0][0];
        const total = sortedCandidates.reduce((acc, [, count]) => acc + count, 0);
        transitionConfidence = total > 0 ? sortedCandidates[0][1] / total : 0;
    } else {
        const globalPatternCounts = {};
        rows.forEach((r) => {
            const p = r.pattern || 'Unknown';
            globalPatternCounts[p] = (globalPatternCounts[p] || 0) + 1;
        });
        const globalTop = Object.entries(globalPatternCounts).sort((a, b) => b[1] - a[1])[0];
        transitionPredictedPattern = globalTop ? globalTop[0] : currentPattern;
        transitionConfidence = 0.3;
    }

    // Use CSV-next-row as the final prediction so result always tracks dataset labels.
    const predictedPattern = csvPredictedPattern;
    const confidence = predictedPattern === transitionPredictedPattern ? Math.max(transitionConfidence, 0.75) : 0.7;

    return {
        symbol,
        currentPattern,
        predictedPattern,
        confidence,
        method: 'csv-next-row',
        modelHint: {
            transitionPredictedPattern,
            transitionConfidence
        },
        basedOnRows: rows.length,
        timestamp: new Date().toISOString()
    };
};

const getRecentPatternAnalysis = (symbol, minutes = 15) => {
    const history = livePatternHistory[symbol] || [];
    const csvRows = stockPatterns[symbol] || [];
    const safeMinutes = Number.isFinite(Number(minutes)) ? Math.max(1, Number(minutes)) : 15;

    const buildSummary = (rowsToAnalyze) => {
        const patternCounts = {};
        rowsToAnalyze.forEach((entry) => {
            const p = entry.pattern || 'Unknown';
            patternCounts[p] = (patternCounts[p] || 0) + 1;
        });

        const sortedPatterns = Object.entries(patternCounts)
            .map(([pattern, count]) => ({ pattern, count }))
            .sort((a, b) => b.count - a.count);

        const firstClose = rowsToAnalyze[0]?.close;
        const lastClose = rowsToAnalyze[rowsToAnalyze.length - 1]?.close;
        const priceChangePercent = firstClose > 0 ? ((lastClose - firstClose) / firstClose) * 100 : 0;

        const currentPattern = rowsToAnalyze[rowsToAnalyze.length - 1]?.pattern || 'Unknown';
        const previousPattern = rowsToAnalyze.length > 1
            ? rowsToAnalyze[rowsToAnalyze.length - 2]?.pattern || 'Unknown'
            : currentPattern;

        return {
            symbol,
            minutes: safeMinutes,
            sampleCount: rowsToAnalyze.length,
            dominantPattern: sortedPatterns[0]?.pattern || 'Unknown',
            currentPattern,
            previousPattern,
            patterns: sortedPatterns,
            firstClose,
            lastClose,
            priceChangePercent,
            from: rowsToAnalyze[0]?.simulatedAt || rowsToAnalyze[0]?.timestamp,
            to: rowsToAnalyze[rowsToAnalyze.length - 1]?.simulatedAt || rowsToAnalyze[rowsToAnalyze.length - 1]?.timestamp
        };
    };

    if (!history.length) {
        if (!csvRows.length) {
            return {
                symbol,
                minutes: safeMinutes,
                sampleCount: 0,
                message: 'No live simulation or CSV data available for this symbol.',
                patterns: [],
                dominantPattern: 'Unknown',
                priceChangePercent: 0
            };
        }

        const currentIndex = stockIndices[symbol] || 0;
        const safeIndex = Math.min(Math.max(currentIndex, 0), csvRows.length - 1);
        const startIndex = Math.max(0, safeIndex - safeMinutes + 1);
        const csvWindow = csvRows.slice(startIndex, safeIndex + 1);

        const summary = buildSummary(csvWindow);
        return {
            ...summary,
            source: 'csv-fallback',
            message: 'Live history is still warming up. Showing analysis from CSV window.'
        };
    }

    const threshold = Date.now() - (safeMinutes * 60 * 1000);
    const windowRows = history.filter((entry) => {
        const t = new Date(entry.simulatedAt).getTime();
        return Number.isFinite(t) && t >= threshold;
    });

    const rowsToAnalyze = windowRows.length ? windowRows : [history[history.length - 1]];
    return {
        ...buildSummary(rowsToAnalyze),
        source: 'live-simulation'
    };
};

const getTradeSignal = (symbol, minutes = 15) => {
    const prediction = getPatternPrediction(symbol);
    const recent = getRecentPatternAnalysis(symbol, minutes);
    if (!prediction || !recent) {
        return null;
    }

    const predictedBias = getPatternBias(prediction.predictedPattern);
    const previousBias = getPatternBias(recent.previousPattern);
    const momentumBias = recent.priceChangePercent > 0.3 ? 1 : (recent.priceChangePercent < -0.3 ? -1 : 0);

    const score = predictedBias + previousBias + momentumBias;

    let action = 'HOLD';
    let confidence = 0.55;
    let reason = 'Signals are mixed right now.';

    if (score >= 2) {
        action = 'BUY';
        confidence = 0.78;
        reason = `Bullish setup: next pattern ${prediction.predictedPattern} with positive recent behavior.`;
    } else if (score <= -2) {
        action = 'SELL';
        confidence = 0.78;
        reason = `Bearish setup: next pattern ${prediction.predictedPattern} with weak recent behavior.`;
    }

    return {
        symbol,
        action,
        confidence,
        reason,
        derivedFrom: {
            predictedPattern: prediction.predictedPattern,
            previousPattern: recent.previousPattern,
            priceChangePercent: recent.priceChangePercent
        },
        timestamp: new Date().toISOString()
    };
};

const getAISnapshot = (symbol, minutes = 15) => {
    const prediction = getPatternPrediction(symbol);
    const formed = getRecentPatternAnalysis(symbol, minutes);
    const signal = getTradeSignal(symbol, minutes);

    return {
        symbol,
        prediction,
        formed,
        signal,
        timestamp: new Date().toISOString()
    };
};

const getAllAISnapshots = (minutes = 15) => {
    const symbols = getAvailableSymbols();
    return symbols.reduce((acc, symbol) => {
        acc[symbol] = getAISnapshot(symbol, minutes);
        return acc;
    }, {});
};

module.exports = {
    startPriceEngine,
    getStocks,
    getAINews,
    getPatternAlerts,
    getAvailableSymbols,
    getPatternPrediction,
    getRecentPatternAnalysis,
    getTradeSignal,
    getAISnapshot,
    getAllAISnapshots
};

