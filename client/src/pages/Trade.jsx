import { useContext, useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import StockContext from '../context/StockContext';
import AuthContext from '../context/AuthContext';
import CandlestickChart from '../components/CandlestickChart';
import TradeForm from '../components/TradeForm';
import OrderBook from '../components/trade/OrderBook';
import AIPatternAssistant from '../components/trade/AIPatternAssistant';
import { ArrowUpRight, ArrowDownRight, Clock, Shield, Zap } from 'lucide-react';
import axios from 'axios';

const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '');

const Trade = () => {
    const { stocks, loading: stocksLoading } = useContext(StockContext);
    const { user } = useContext(AuthContext);
    const location = useLocation();
    const queryParams = new URLSearchParams(location.search);
    const symbolFromQuery = queryParams.get('symbol');

    const [selectedSymbol, setSelectedSymbol] = useState(symbolFromQuery || 'BTC');
    const [selectedStock, setSelectedStock] = useState(null);
    const [portfolio, setPortfolio] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchPortfolio = async () => {
        try {
            const res = await axios.get(`${API_BASE_URL}/api/portfolio`);
            setPortfolio(res.data || []);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPortfolio();
    }, []);


    useEffect(() => {
        if (stocks.length > 0) {
            const stock = stocks.find(s => s.symbol === selectedSymbol) || stocks[0];
            setSelectedStock(stock);
            setSelectedSymbol(stock.symbol);
        }
    }, [stocks, selectedSymbol]);


    if (stocksLoading || loading || !selectedStock) {

        return (
            <div className="flex items-center justify-center h-[calc(100vh-100px)]">
                <div className="w-10 h-10 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
            </div>
        );
    }

    const selectedHolding = portfolio.find(item => item.stockSymbol === selectedStock.symbol)?.quantity || 0;

    return (
        <div className="grid grid-cols-12 gap-4 h-[calc(100vh-120px)] animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Left Column: Order Book (2 cols) */}
            <div className="col-span-12 lg:col-span-2 hidden xl:block overflow-hidden">
                <OrderBook />
            </div>

            {/* Center Column: Charts & Market Info (7 cols) */}
            <div className="col-span-12 lg:col-span-8 xl:col-span-7 flex flex-col space-y-4">

                {/* Market Info Bar */}
                <div className="bg-white border border-slate-200 rounded-2xl px-6 py-4 flex items-center justify-between shadow-sm">
                    <div className="flex items-center space-x-6">
                        <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-white font-bold">
                                {selectedStock.symbol.substring(0, 2)}
                            </div>
                            <div>
                                <h1 className="text-lg font-bold text-slate-900 leading-none mb-1">{selectedStock.symbol}/INR</h1>
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{selectedStock.name}</p>
                            </div>
                        </div>
                        <div className="hidden sm:block h-8 w-px bg-slate-100"></div>
                        <div className="hidden sm:block">
                            <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Price</p>
                            <p className="text-lg font-bold text-slate-900">₹{selectedStock.price.toFixed(2)}</p>

                        </div>
                        <div className="hidden sm:block">
                            <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">24h Change</p>
                            <p className={`text-sm font-bold ${selectedStock.changePercent >= 0 ? 'text-success' : 'text-danger'}`}>
                                {selectedStock.changePercent >= 0 ? '+' : ''}{selectedStock.changePercent.toFixed(2)}%
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center space-x-2">
                        {['1M', '5M', '15M', '1H', '4H', '1D'].map(time => (
                            <button key={time} className={`px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all ${time === '1H' ? 'bg-primary/10 text-primary' : 'text-slate-400 hover:bg-slate-50'}`}>
                                {time}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Main Chart */}
                <div className="flex-1 bg-white border border-slate-200 rounded-3xl p-6 shadow-sm overflow-hidden min-h-[400px]">
                    <CandlestickChart stockData={selectedStock} pattern={selectedStock?.pattern} />
                </div>

                {/* Account Overview Grid */}
                {(() => {
                    const walletBalance = user?.balance || 0;
                    const totalPortfolioValue = portfolio.reduce((acc, item) => {
                        const stock = stocks.find(s => s.symbol === item.stockSymbol);
                        return acc + ((stock?.price || item.avgBuyPrice) * item.quantity);
                    }, 0);
                    const netWorth = walletBalance + totalPortfolioValue;

                    return (
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <div className="bg-slate-900 rounded-2xl p-5 flex flex-col justify-between h-24 relative overflow-hidden group">
                                <p className="text-[10px] font-bold text-primary uppercase tracking-widest z-10">Total Balance</p>
                                <h4 className="text-2xl font-bold text-white z-10">₹{netWorth.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</h4>
                                <div className="absolute right-[-10px] bottom-[-10px] text-primary/10 rotate-12 transition-transform group-hover:rotate-0">
                                    <Shield size={60} />
                                </div>
                            </div>
                            <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between h-24">
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Buying Power</p>
                                <h4 className="text-2xl font-bold text-slate-900">₹{walletBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</h4>
                            </div>
                            <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between h-24">
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Total Equity</p>
                                <div className="flex items-end justify-between">
                                    <h4 className="text-2xl font-bold text-slate-900">₹{totalPortfolioValue.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</h4>
                                    <span className={`text-[10px] font-bold mb-1 ${totalPortfolioValue >= 0 ? 'text-success' : 'text-danger'}`}>LIVE</span>
                                </div>
                            </div>

                        </div>
                    );
                })()}

            </div>

            {/* Right Column: Trading Panel (3 cols) */}
            <div className="col-span-12 lg:col-span-4 xl:col-span-3 flex flex-col space-y-4">
                <TradeForm
                    stockSymbol={selectedStock.symbol}
                    currentPrice={selectedStock.price}
                    holdingQuantity={selectedHolding}
                    onTradeComplete={fetchPortfolio}
                />

                <AIPatternAssistant symbol={selectedStock.symbol} />

                {/* Symbol Selector / Quick Access */}
                <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm flex-1 overflow-hidden">
                    <h3 className="text-xs font-black uppercase tracking-wider text-slate-400 mb-4">Quick Trade</h3>
                    <div className="space-y-2 overflow-y-auto h-[200px] pr-2 custom-scrollbar">
                        {stocks.map(s => (
                            <button
                                key={s.symbol}
                                onClick={() => setSelectedSymbol(s.symbol)}
                                className={`w-full flex items-center justify-between p-3 rounded-xl transition-all border ${selectedSymbol === s.symbol ? 'bg-primary/5 border-primary/20 shadow-sm' : 'bg-slate-50 border-transparent hover:bg-slate-100'
                                    }`}
                            >
                                <div className="flex items-center space-x-3">
                                    <span className="text-xs font-bold text-slate-900">{s.symbol}/INR</span>
                                </div>

                                <span className={`text-[10px] font-bold ${s.changePercent >= 0 ? 'text-success' : 'text-danger'}`}>
                                    {s.changePercent >= 0 ? '+' : ''}{s.changePercent.toFixed(2)}%
                                </span>
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Trade;

