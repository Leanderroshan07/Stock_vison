import { useContext, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import StockContext from '../context/StockContext';
import TradeForm from '../components/TradeForm';
import CandlestickChart from '../components/CandlestickChart';
import AIPatternAssistant from '../components/trade/AIPatternAssistant';
import { ArrowUp, ArrowDown } from 'lucide-react';

const StockDetail = () => {
    const { symbol } = useParams();
    const { stocks, loading } = useContext(StockContext);
    const [stock, setStock] = useState(null);

    useEffect(() => {
        if (stocks.length > 0) {
            const found = stocks.find(s => s.symbol === symbol);
            setStock(found);
        }
    }, [stocks, symbol]);

    if (loading || !stock) return <p className="pt-24 text-center">Loading...</p>;

    return (
        <div className="container mx-auto pt-24 px-6 flex flex-col lg:flex-row gap-8">
            {/* Left: Chart and Details */}
            <div className="flex-1 space-y-6">
                <div className="glass p-6 rounded-2xl">
                    <div className="flex justify-between items-center mb-6">
                        <div>
                            <h1 className="text-4xl font-bold">{stock.name}</h1>
                            <p className="text-gray-400">Stock Market Simulation</p>
                        </div>
                        <div className={`text-right ${stock.change >= 0 ? 'text-primary' : 'text-accent'}`}>
                            <h2 className="text-4xl font-bold">₹{stock.price.toFixed(2)}</h2>
                            <div className="flex items-center justify-end space-x-1 text-lg">

                                {stock.change >= 0 ? <ArrowUp size={20} /> : <ArrowDown size={20} />}
                                <span>{stock.changePercent}%</span>
                            </div>
                        </div>
                    </div>

                    <div className="h-96 w-full bg-dark-800/50 rounded-xl mb-6 p-4">
                        <CandlestickChart stockData={stock} pattern={stock.pattern} />
                    </div>

                    <div className="grid grid-cols-4 gap-4 text-center">
                        <div className="glass p-4 rounded-lg">
                            <p className="text-gray-400 text-sm">Open</p>
                            <p className="font-bold">₹{stock.open.toFixed(2)}</p>
                        </div>

                        <div className="glass p-4 rounded-lg">
                            <p className="text-gray-400 text-sm">High</p>
                            <p className="font-bold">₹{stock.high.toFixed(2)}</p>
                        </div>

                        <div className="glass p-4 rounded-lg">
                            <p className="text-gray-400 text-sm">Low</p>
                            <p className="font-bold">₹{stock.low.toFixed(2)}</p>
                        </div>

                        <div className="glass p-4 rounded-lg">
                            <p className="text-gray-400 text-sm">Close</p>
                            <p className="font-bold">₹{stock.price.toFixed(2)}</p>
                        </div>

                    </div>
                </div>
            </div>

            {/* Right: Trading Form */}
            <div className="w-full lg:w-1/3 space-y-4">
                <TradeForm stockSymbol={stock.name} currentPrice={stock.price} />
                <AIPatternAssistant symbol={stock.symbol} />
            </div>
        </div>
    );
};

export default StockDetail;
