const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');

const inputFilePath = path.join(__dirname, '../stock_data.csv');
const outputDirPath = path.join(__dirname, '../data/stocks');

if (!fs.existsSync(outputDirPath)) {
    fs.mkdirSync(outputDirPath, { recursive: true });
}

console.log('Starting Pattern-based CSV split...');

const results = [];

fs.createReadStream(inputFilePath)
    .pipe(csv())
    .on('data', (row) => {
        results.push(row);
    })
    .on('end', () => {
        results.forEach(row => {
            const symbol = row.symbol;
            const name = row.stock_name;
            const sector = row.sector || 'General';
            const basePrice = parseFloat(row.price);

            const rows = [];
            let currentPrice = basePrice;
            const numPoints = 100; // Generate 100 points for a pattern

            // Random trend and volatility
            const trend = (Math.random() * 0.002) - 0.001;
            const volatility = 0.01;

            for (let i = 0; i < numPoints; i++) {
                const change = currentPrice * (trend + (Math.random() * volatility - volatility / 2));
                currentPrice = Math.max(0.01, currentPrice + change);

                // Add some cyclical pattern (sine wave)
                const cycles = 2;
                const cyclePrice = currentPrice + (basePrice * 0.05 * Math.sin((i / numPoints) * Math.PI * 2 * cycles));

                const open = cyclePrice * (1 + (Math.random() * 0.005 - 0.0025));
                const high = Math.max(open, cyclePrice) * (1 + Math.random() * 0.005);
                const low = Math.min(open, cyclePrice) * (1 - Math.random() * 0.005);
                const close = cyclePrice;

                const timestamp = new Date(Date.now() - (numPoints - i) * 60000).toISOString();

                rows.push(`${symbol},"${name}","${sector}",${open.toFixed(2)},${high.toFixed(2)},${low.toFixed(2)},${close.toFixed(2)},${row.volume},${timestamp}`);
            }

            const csvHeader = `symbol,name,sector,open,high,low,close,volume,timestamp\n`;
            const csvContent = csvHeader + rows.join('\n');

            const fileName = `${symbol}.csv`;
            const filePath = path.join(outputDirPath, fileName);

            fs.writeFileSync(filePath, csvContent);
            console.log(`Created pattern for: ${fileName}`);
        });
        console.log('Pattern CSV generation completed successfully.');
    })
    .on('error', (err) => {
        console.error('Error processing CSV:', err);
    });
