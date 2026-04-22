import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

const SectorPanel = ({ stocks }) => {
    // Calculate sector performance
    const sectors = {};
    stocks.forEach(stock => {
        const sector = stock.sector || 'Other';
        if (!sectors[sector]) {
            sectors[sector] = { name: sector, value: 0, change: 0, count: 0 };
        }
        sectors[sector].value += stock.price * stock.volume; // Market Cap proxy (roughly)
        sectors[sector].change += stock.changePercent;
        sectors[sector].count += 1;
    });

    const sectorData = Object.values(sectors).map(s => ({
        ...s,
        avgChange: s.change / s.count
    })).sort((a, b) => b.value - a.value).slice(0, 5); // Top 5 sectors

    const COLORS = ['#00D1B2', '#3B82F6', '#8B5CF6', '#F59E0B', '#EF4444'];

    return (
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 h-full">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Market Overview</h2>

            <div className="space-y-4">
                {sectorData.map((sector, index) => {
                    const isPositive = sector.avgChange >= 0;
                    return (
                        <div key={sector.name} className="flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }}></span>
                                <span className="text-sm font-medium text-gray-700">{sector.name}</span>
                            </div>
                            <div className="flex items-center space-x-4">
                                {/* Simple progress bar for "Gainers vs Losers" visual feel */}
                                <div className="w-24 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                                    <div
                                        className={`h-full rounded-full ${isPositive ? 'bg-green-500' : 'bg-red-500'}`}
                                        style={{ width: `${Math.min(Math.abs(sector.avgChange) * 10 + 20, 100)}%` }} // Visual representation
                                    ></div>
                                </div>
                                <span className={`text-xs font-bold w-12 text-right ${isPositive ? 'text-green-500' : 'text-red-500'}`}>
                                    {isPositive ? '+' : ''}{sector.avgChange.toFixed(2)}%
                                </span>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default SectorPanel;
