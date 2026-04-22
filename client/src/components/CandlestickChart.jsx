import { useMemo, useState } from 'react';

const CandlestickChart = ({ stockData, pattern = 'Unknown' }) => {
    const [hoveredCandle, setHoveredCandle] = useState(null);

    const formatTimeLabel = (raw, idx) => {
        if (!raw) return `${idx + 1}`;
        const text = String(raw);
        const timePart = text.includes('T') ? text.split('T')[1] : text.split(' ')[1];
        if (!timePart) return `${idx + 1}`;
        return timePart.slice(0, 5);
    };

    if (!stockData || stockData.open === undefined) {
        return (
            <div className="flex flex-col items-center justify-center h-full text-slate-400 bg-slate-50/50 rounded-2xl border border-dashed border-slate-200">
                <div className="w-12 h-12 border-2 border-slate-200 border-t-primary rounded-full animate-spin mb-4"></div>
                <p className="text-sm font-medium">Synchronizing with exchange...</p>
            </div>
        );
    }

    const candles = useMemo(() => {
        const datasetCandles = Array.isArray(stockData?.candles) ? stockData.candles : [];
        if (datasetCandles.length > 1) {
            return datasetCandles.map((c, idx) => ({
                time: formatTimeLabel(c.time, idx),
                open: Number(c.open),
                high: Number(c.high),
                low: Number(c.low),
                close: Number(c.close),
                pattern: c.pattern || 'Unknown',
                volume: Number(c.volume || stockData.volume || 0)
            }));
        }

        const history = Array.isArray(stockData?.history) ? stockData.history.slice(-22) : [];

        const closes = history.length > 1
            ? history
            : [
                stockData.open,
                (stockData.open + stockData.close) / 2,
                stockData.close
            ];

        const generated = closes.map((close, idx) => {
            const previousClose = idx === 0 ? close * 0.996 : closes[idx - 1];
            const open = previousClose;
            const movement = Math.abs(close - open);
            const baseSpread = Math.max(close * 0.0028, movement * 0.9 + close * 0.0012);

            return {
                time: `${idx + 1}`,
                open,
                high: Math.max(open, close) + baseSpread,
                low: Math.min(open, close) - baseSpread,
                close,
                pattern,
                volume: stockData.volume
            };
        });

        const lastIndex = generated.length - 1;
        if (lastIndex >= 0) {
            const latestOpen = Number.isFinite(stockData.open) ? stockData.open : generated[lastIndex].open;
            const latestClose = Number.isFinite(stockData.close) ? stockData.close : generated[lastIndex].close;
            const latestHigh = Number.isFinite(stockData.high) ? stockData.high : generated[lastIndex].high;
            const latestLow = Number.isFinite(stockData.low) ? stockData.low : generated[lastIndex].low;

            generated[lastIndex] = {
                ...generated[lastIndex],
                open: latestOpen,
                close: latestClose,
                high: Math.max(latestHigh, latestOpen, latestClose),
                low: Math.min(latestLow, latestOpen, latestClose)
            };
        }

        return generated;
    }, [stockData, pattern]);

    // Get price range for scaling
    const allPrices = candles.flatMap(c => [c.open, c.high, c.low, c.close]);
    const minPrice = Math.min(...allPrices);
    const maxPrice = Math.max(...allPrices);
    const priceRange = maxPrice - minPrice;
    const padding = Math.max(priceRange * 0.12, 0.5);

    // Dimensions
    const width = 960;
    const height = 360;
    const margin = 28;
    const chartWidth = width - margin * 2;
    const chartHeight = height - margin * 2;

    // Scale function
    const scalePrice = (price) => {
        return (
            margin + ((maxPrice + padding - price) / (priceRange + padding * 2)) * chartHeight
        );
    };

    const candleWidth = Math.min(22, Math.max(8, (chartWidth / candles.length) * 0.62));
    const spacing = chartWidth / candles.length;
    const yTicks = [0, 0.25, 0.5, 0.75, 1];

    return (
        <div className="w-full h-full relative rounded-xl overflow-hidden border border-slate-200 bg-white">
            <svg width="100%" height="100%" viewBox={`0 0 ${width} ${height}`}>
                <defs>
                    <linearGradient id="chartBg" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#f8fafc" />
                        <stop offset="100%" stopColor="#ffffff" />
                    </linearGradient>
                </defs>

                <rect x="0" y="0" width={width} height={height} fill="url(#chartBg)" />

                {yTicks.map((ratio, i) => {
                    const y = margin + chartHeight * ratio;
                    const price = (maxPrice + padding) - (ratio * (priceRange + padding * 2));
                    return (
                        <g key={`grid-h-${i}`}>
                            <line
                                x1={margin}
                                y1={y}
                                x2={width - margin}
                                y2={y}
                                stroke="#e2e8f0"
                                strokeDasharray="3 6"
                                strokeWidth="1"
                            />
                            <text
                                x={width - margin + 6}
                                y={y + 4}
                                fontSize="10"
                                fill="#94a3b8"
                                fontWeight="600"
                            >
                                ₹{price.toFixed(2)}
                            </text>
                        </g>
                    );
                })}

                {/* Candlesticks */}
                {candles.map((candle, idx) => {
                    const xPos = margin + spacing * idx + spacing / 2 - candleWidth / 2;
                    const openY = scalePrice(candle.open);
                    const closeY = scalePrice(candle.close);
                    const highY = scalePrice(candle.high);
                    const lowY = scalePrice(candle.low);

                    const isUp = candle.close >= candle.open;
                    const candleColor = isUp ? '#16a34a' : '#dc2626';
                    const wickColor = isUp ? '#15803d' : '#b91c1c';

                    const bodyTop = Math.min(openY, closeY);
                    const bodyHeight = Math.max(Math.abs(closeY - openY), 2.4);

                    return (
                        <g
                            key={`candle-${idx}`}
                            onMouseEnter={() => setHoveredCandle(idx)}
                            onMouseLeave={() => setHoveredCandle(null)}
                            className="cursor-pointer"
                        >
                            {/* Wick (shadow) */}
                            <line
                                x1={xPos + candleWidth / 2}
                                y1={highY}
                                x2={xPos + candleWidth / 2}
                                y2={lowY}
                                stroke={wickColor}
                                strokeWidth="1.5"
                                opacity="0.9"
                            />

                            {/* Body */}
                            <rect
                                x={xPos}
                                y={bodyTop}
                                width={candleWidth}
                                height={bodyHeight}
                                fill={candleColor}
                                stroke={candleColor}
                                strokeWidth="1"
                                opacity={hoveredCandle === idx ? 1 : 0.96}
                                className="transition-all duration-150"
                            />

                            {/* Hover effect */}
                            {hoveredCandle === idx && (
                                <rect
                                    x={xPos - 2}
                                    y={Math.min(openY, closeY, highY) - 2}
                                    width={candleWidth + 4}
                                    height={Math.max(Math.abs(closeY - openY), Math.abs(highY - lowY)) + 4}
                                    fill="none"
                                    stroke={candleColor}
                                    strokeWidth="1.5"
                                    opacity="0.35"
                                />
                            )}
                        </g>
                    );
                })}

                {candles.map((candle, idx) => {
                    if (idx % 5 !== 0 && idx !== candles.length - 1) return null;
                    const xPos = margin + spacing * idx + spacing / 2;
                    return (
                        <text
                            key={`x-tick-${idx}`}
                            x={xPos}
                            y={height - 8}
                            textAnchor="middle"
                            fontSize="10"
                            fill="#94a3b8"
                            fontWeight="600"
                        >
                            {candle.time}
                        </text>
                    );
                })}

                {/* Tooltip background */}
                {hoveredCandle !== null && (
                    <g>
                        <rect
                            x="18"
                            y="14"
                            width="200"
                            height="126"
                            fill="rgba(255, 255, 255, 0.97)"
                            stroke="#cbd5e1"
                            strokeWidth="1"
                            rx="8"
                        />
                        <text x="32" y="36" fontSize="10" fill="#64748b" fontWeight="700">
                            CANDLESTICK DATA
                        </text>
                        <text x="32" y="56" fontSize="11" fill="#0f172a" fontWeight="600">
                            O: ₹{candles[hoveredCandle].open.toFixed(2)}
                        </text>
                        <text x="32" y="74" fontSize="11" fill="#0f172a" fontWeight="600">
                            H: ₹{candles[hoveredCandle].high.toFixed(2)}
                        </text>
                        <text x="32" y="92" fontSize="11" fill="#0f172a" fontWeight="600">
                            L: ₹{candles[hoveredCandle].low.toFixed(2)}
                        </text>
                        <text x="32" y="110" fontSize="11" fill="#0f172a" fontWeight="600">
                            C: ₹{candles[hoveredCandle].close.toFixed(2)}
                        </text>
                        <text x="32" y="124" fontSize="10" fill="#475569" fontWeight="700">
                            Pattern: {candles[hoveredCandle].pattern || pattern}
                        </text>
                    </g>
                )}
            </svg>

            {/* Pattern Badge */}
            <div className="absolute top-4 left-4 flex space-x-2">
                <div className="bg-white text-slate-700 text-[10px] font-black px-2.5 py-1 rounded-full border border-slate-200 shadow-sm flex items-center space-x-1 uppercase tracking-wider">
                    <span className="w-1.5 h-1.5 bg-primary rounded-full animate-pulse"></span>
                    <span>{pattern}</span>
                </div>
            </div>
        </div>
    );
};

export default CandlestickChart;

