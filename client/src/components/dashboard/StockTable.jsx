import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ArrowDownRight, MoreHorizontal, Zap } from 'lucide-react';

const StockTable = ({ stocks }) => {
    const [activeTab, setActiveTab] = useState('gainers');

    const getFilteredStocks = () => {
        const sorted = [...stocks];
        switch (activeTab) {
            case 'gainers':
                return sorted.sort((a, b) => b.changePercent - a.changePercent);
            case 'losers':
                return sorted.sort((a, b) => a.changePercent - b.changePercent);
            case 'volume':
                return sorted.sort((a, b) => b.volume - a.volume);
            default:
                return sorted;
        }
    };

    const displayStocks = getFilteredStocks().slice(0, 8);

    return (
        <div className="bg-white rounded-2xl overflow-hidden">
            {/* Tabs */}
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                <div className="flex space-x-6">
                    {['gainers', 'losers', 'volume'].map((tab) => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`pb-4 text-xs font-bold uppercase tracking-wider transition-all relative ${activeTab === tab ? 'text-primary' : 'text-slate-400 hover:text-slate-600'
                                }`}
                        >
                            {tab}
                            {activeTab === tab && (
                                <span className="absolute bottom-0 left-0 w-full h-0.5 bg-primary rounded-full"></span>
                            )}
                        </button>
                    ))}
                </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
                <table className="w-full">
                    <thead>
                        <tr className="text-[11px] text-slate-400 uppercase font-bold tracking-wider border-b border-slate-50">
                            <th className="px-6 py-4 text-left">Asset</th>
                            <th className="px-6 py-4 text-right">Price</th>
                            <th className="px-6 py-4 text-right">Change</th>
                            <th className="px-6 py-4 text-right hidden md:table-cell">Volume</th>
                            <th className="px-6 py-4 text-right">Action</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                        {displayStocks.map((stock) => {
                            const isPositive = stock.changePercent >= 0;
                            const symbol = stock.symbol || stock.name || 'UNK';
                            return (
                                <tr key={symbol} className="hover:bg-slate-50/50 transition-colors group cursor-pointer">
                                    <td className="px-6 py-4">
                                        <Link to={`/stock/${symbol}`} className="flex items-center space-x-3">
                                            <div className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center text-[10px] font-bold text-slate-400 group-hover:bg-primary/5 group-hover:text-primary transition-colors">
                                                {symbol.substring(0, 2)}
                                            </div>
                                            <div>
                                                <div className="font-bold text-slate-900 text-sm">{symbol}</div>
                                                <div className="text-[10px] font-medium text-slate-400 uppercase truncate max-w-[100px]">{stock.name}</div>
                                            </div>
                                        </Link>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="font-bold text-slate-900 text-sm leading-none">₹{stock.price.toFixed(2)}</div>
                                    </td>

                                    <td className="px-6 py-4 text-right">
                                        <div className={`text-[10px] font-bold inline-flex items-center space-x-1 px-2 py-1 rounded-lg ${isPositive ? 'bg-success/10 text-success' : 'bg-danger/10 text-danger'}`}>
                                            {isPositive ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
                                            <span>{Math.abs(stock.changePercent).toFixed(2)}%</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-right text-[11px] font-medium text-slate-400 hidden md:table-cell">
                                        {(stock.volume / 1000000).toFixed(2)}M
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <Link to={`/trade?symbol=${symbol}`}>
                                            <button className="px-4 py-1.5 bg-primary text-white text-[11px] font-bold rounded-lg hover:bg-primary/90 transition-all shadow-sm shadow-primary/10">
                                                Trade
                                            </button>
                                        </Link>
                                    </td>

                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default StockTable;

