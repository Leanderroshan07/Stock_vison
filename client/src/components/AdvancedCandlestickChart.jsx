import { useState } from 'react';

/**
 * Advanced Candlestick Chart for displaying multiple candlesticks
 * Used when you have historical OHLC data
 */
const AdvancedCandlestickChart = ({ candleData = [], timeframe = '5m', pattern = 'Unknown' }) => {
    const [hoveredCandle, setHoveredCandle] = useState(null);

    // Default candle data if none provided
    const defaultCandle = {
        time: '0',
        open: 100,
        high: 105,
        low: 95,
        close: 102,
        volume: 1000000
    };

    const data = candleData.length > 0 ? candleData : [defaultCandle];

    if (data.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center h-full text-slate-400 bg-slate-50/50 rounded-2xl border border-dashed border-slate-200">
                <div className="w-12 h-12 border-2 border-slate-200 border-t-primary rounded-full animate-spin mb-4"></div>
                <p className="text-sm font-medium">Loading candlestick data...</p>
            </div>
        );
    }

    // Calculate price range
    const allPrices = data.flatMap(c => [c.open, c.high, c.low, c.close]);
    const minPrice = Math.min(...allPrices);
    const maxPrice = Math.max(...allPrices);
    const priceRange = maxPrice - minPrice;
    const padding = Math.max(priceRange * 0.1, 0.5);

    // SVG dimensions
    const width = 1000;
    const height = 350;
    const marginLeft = 80;
    const marginRight = 40;
    const marginTop = 30;
    const marginBottom = 40;
    const chartWidth = width - marginLeft - marginRight;
    const chartHeight = height - marginTop - marginBottom;

    // Price scaling function
    const scalePrice = (price) => {
        return (
            marginTop + 
            ((maxPrice + padding - price) / (priceRange + padding * 2)) * chartHeight
        );
    };

    // Candle dimensions
    const candleWidth = Math.max(5, Math.min(20, chartWidth / (data.length * 1.5)));
    const spacing = chartWidth / data.length;

    // Volume scaling
    const maxVolume = Math.max(...data.map(c => c.volume || 0));

    return (
        <div className="w-full h-full relative group bg-gradient-to-br from-slate-50/50 to-white rounded-xl">
            <svg width="100%" height="100%" viewBox={`0 0 ${width} ${height}`} className="drop-shadow-sm">
                {/* Grid Background */}
                <defs>
                    <linearGradient id="gridGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stopColor="#f8fafc" />
                        <stop offset="100%" stopColor="#e2e8f0" />
                    </linearGradient>
                </defs>

                {/* Grid lines and price labels */}
                {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => {
                    const price = minPrice - padding + (priceRange + padding * 2) * ratio;
                    const y = scalePrice(price);
                    return (
                        <g key={`grid-${i}`}>
                            <line
                                x1={marginLeft}
                                y1={y}
                                x2={width - marginRight}
                                y2={y}
                                stroke="#e2e8f0"
                                strokeDasharray="4 4"
                                strokeWidth="1"
                                opacity="0.5"
                            />
                            <text
                                x={marginLeft - 15}
                                y={y + 5}
                                fontSize="12"
                                fill="#64748b"
                                fontWeight="700"
                                textAnchor="end"
                                className="font-mono"
                            >
                                ₹{price.toFixed(1)}
                            </text>
                        </g>
                    );
                })}

                {/* Y-axis */}
                <line 
                    x1={marginLeft} 
                    y1={marginTop} 
                    x2={marginLeft} 
                    y2={height - marginBottom} 
                    stroke="#cbd5e1" 
                    strokeWidth="2" 
                />

                {/* X-axis */}
                <line 
                    x1={marginLeft} 
                    y1={height - marginBottom} 
                    x2={width - marginRight} 
                    y2={height - marginBottom} 
                    stroke="#cbd5e1" 
                    strokeWidth="2" 
                />

                {/* Candlesticks */}
                {data.map((candle, idx) => {
                    const xPos = marginLeft + spacing * idx + spacing / 2;
                    const openY = scalePrice(candle.open);
                    const closeY = scalePrice(candle.close);
                    const highY = scalePrice(candle.high);
                    const lowY = scalePrice(candle.low);

                    const isUp = candle.close >= candle.open;
                    const bodyColor = isUp ? '#22C55E' : '#EF4444';
                    const wickColor = isUp ? '#16A34A' : '#DC2626';

                    const bodyTop = Math.min(openY, closeY);
                    const bodyHeight = Math.max(Math.abs(closeY - openY), 1);

                    return (
                        <g
                            key={`candle-${idx}`}
                            onMouseEnter={() => setHoveredCandle(idx)}
                            onMouseLeave={() => setHoveredCandle(null)}
                            className="cursor-pointer"
                        >
                            {/* Wick (high-low) */}
                            <line
                                x1={xPos}
                                y1={highY}
                                x2={xPos}
                                y2={lowY}
                                stroke={wickColor}
                                strokeWidth="1.5"
                                opacity={hoveredCandle === idx ? 1 : 0.7}
                            />

                            {/* Body (open-close) */}
                            <rect
                                x={xPos - candleWidth / 2}
                                y={bodyTop}
                                width={candleWidth}
                                height={bodyHeight}
                                fill={bodyColor}
                                stroke={bodyColor}
                                strokeWidth="0.5"
                                rx="1"
                                opacity={hoveredCandle === idx ? 1 : 0.85}
                                className="transition-all duration-150"
                            />

                            {/* Hover highlight */}
                            {hoveredCandle === idx && (
                                <circle
                                    cx={xPos}
                                    cy={scalePrice(candle.close)}
                                    r="3"
                                    fill={bodyColor}
                                    opacity="0.6"
                                />
                            )}

                            {/* X-axis label */}
                            {idx % Math.ceil(data.length / 8) === 0 && (
                                <text
                                    x={xPos}
                                    y={height - marginBottom + 20}
                                    fontSize="10"
                                    fill="#64748b"
                                    textAnchor="middle"
                                >
                                    {candle.time || idx}
                                </text>
                            )}
                        </g>
                    );
                })}

                {/* Hover tooltip */}
                {hoveredCandle !== null && data[hoveredCandle] && (
                    <g>
                        <rect
                            x="10"
                            y="10"
                            width="200"
                            height="120"
                            fill="#1E293B"
                            stroke="#475569"
                            strokeWidth="1"
                            rx="8"
                            opacity="0.98"
                        />
                        <text 
                            x="25" 
                            y="30" 
                            fontSize="11" 
                            fill="#94A3B8" 
                            fontWeight="700"
                        >
                            {data[hoveredCandle].time || `Candle ${hoveredCandle + 1}`}
                        </text>
                        <text 
                            x="25" 
                            y="50" 
                            fontSize="12" 
                            fill="#22C55E" 
                            fontWeight="600"
                        >
                            O: ₹{data[hoveredCandle].open.toFixed(2)}
                        </text>
                        <text 
                            x="25" 
                            y="70" 
                            fontSize="12" 
                            fill="#3B82F6" 
                            fontWeight="600"
                        >
                            H: ₹{data[hoveredCandle].high.toFixed(2)}
                        </text>
                        <text 
                            x="25" 
                            y="90" 
                            fontSize="12" 
                            fill="#F59E0B" 
                            fontWeight="600"
                        >
                            L: ₹{data[hoveredCandle].low.toFixed(2)}
                        </text>
                        <text 
                            x="25" 
                            y="110" 
                            fontSize="12" 
                            fill={data[hoveredCandle].close >= data[hoveredCandle].open ? '#22C55E' : '#EF4444'} 
                            fontWeight="600"
                        >
                            C: ₹{data[hoveredCandle].close.toFixed(2)}
                        </text>
                    </g>
                )}
            </svg>

            {/* Pattern Badge and Timeframe */}
            <div className="absolute top-4 left-4 flex space-x-2">
                <div className="bg-primary/10 text-primary text-[10px] font-black px-2.5 py-1 rounded-full border border-primary/20 flex items-center space-x-1 uppercase tracking-wider">
                    <span className="w-1.5 h-1.5 bg-primary rounded-full animate-pulse"></span>
                    <span>{pattern}</span>
                </div>
                <div className="bg-slate-100 text-slate-600 text-[10px] font-black px-2.5 py-1 rounded-full border border-slate-200 uppercase tracking-wider">
                    {timeframe}
                </div>
            </div>

            {/* Legend */}
            <div className="absolute bottom-4 right-4 flex space-x-4 text-[10px] font-bold">
                <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-green-500 rounded"></div>
                    <span className="text-slate-600">Bullish</span>
                </div>
                <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-red-500 rounded"></div>
                    <span className="text-slate-600">Bearish</span>
                </div>
            </div>
        </div>
    );
};

export default AdvancedCandlestickChart;
