import { Link } from 'react-router-dom';
import { ArrowUpRight, ArrowDownRight, Bookmark } from 'lucide-react';
import Sparkline from './Sparkline';

const StockCard = ({ stock }) => {
    const isPositive = stock.changePercent >= 0;
    const color = isPositive ? '#22C55E' : '#EF4444';
    const symbol = stock.symbol || stock.name || 'UNK';

    return (
        <Link to={`/stock/${symbol}`} className="block group h-full">
            <div className="glass-card h-full flex flex-col justify-between">
                <div className="flex justify-between items-start mb-6">
                    <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center text-sm font-bold text-slate-400 group-hover:bg-primary/5 group-hover:text-primary transition-colors">
                            {symbol.substring(0, 2)}
                        </div>
                        <div>
                            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-tight leading-none mb-1">{symbol}</h3>
                            <p className="text-[11px] font-medium text-slate-400 uppercase truncate max-w-[100px]">{stock.name}</p>
                        </div>
                    </div>
                    <div className={`text-[11px] font-bold px-2 py-1 rounded-lg ${isPositive ? 'bg-success/10 text-success' : 'bg-danger/10 text-danger'}`}>
                        {isPositive ? '+' : ''}{stock.changePercent?.toFixed(2)}%
                    </div>
                </div>

                <div className="flex items-end justify-between mt-auto">
                    <div>
                        <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">Price</p>
                        <p className="text-2xl font-bold text-slate-900 tracking-tight leading-none">
                            ₹{stock.price?.toFixed(2)}
                        </p>

                    </div>

                    <div className="h-10 w-24">
                        {stock.history && (
                            <Sparkline data={stock.history} color={color} />
                        )}
                    </div>
                </div>
            </div>
        </Link>
    );
};

export default StockCard;

