import { useState, useContext } from 'react';
import axios from 'axios';
import AuthContext from '../context/AuthContext';
import { ChevronDown, Info } from 'lucide-react';

const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '');

const TradeForm = ({ stockSymbol, currentPrice, holdingQuantity = 0, onTradeComplete }) => {
    const { user, refreshUser } = useContext(AuthContext);
    const [type, setType] = useState('BUY');
    const [orderType, setOrderType] = useState('Market');
    const [amount, setAmount] = useState('');
    const [msg, setMsg] = useState('');
    const [loading, setLoading] = useState(false);

    const quantity = Number(amount);
    const parsedQty = Number.isInteger(quantity) ? quantity : 0;
    const tradeValue = currentPrice * (parsedQty || 0);
    const fee = tradeValue * 0.001;
    const estimatedSettlement = type === 'BUY' ? (tradeValue + fee) : (tradeValue - fee);
    const buyingPower = user?.balance || 0;

    const handlePercentage = (pct) => {
        if (!currentPrice || currentPrice <= 0) return;

        let targetQuantity = 0;
        if (type === 'BUY') {
            const factor = pct === 'Max' ? 1 : parseFloat(pct) / 100;
            const effectiveBuyingPower = pct === 'Max' ? buyingPower / 1.001 : (buyingPower * factor) / 1.001;
            targetQuantity = Math.floor(effectiveBuyingPower / currentPrice);
        } else {
            const factor = pct === 'Max' ? 1 : parseFloat(pct) / 100;
            targetQuantity = Math.floor(holdingQuantity * factor);
        }
        setAmount(targetQuantity > 0 ? targetQuantity.toString() : '');
    };

    const onSubmit = async (e) => {
        e.preventDefault();
        const submitQuantity = Number(amount);

        if (!Number.isInteger(submitQuantity) || submitQuantity <= 0) {
            setMsg('Quantity must be a positive whole number');
            return;
        }

        if (type === 'SELL' && submitQuantity > holdingQuantity) {
            setMsg(`You only have ${holdingQuantity} shares available to sell`);
            return;
        }

        setLoading(true);
        setMsg('');
        try {
            const endpoint = type === 'BUY' ? `${API_BASE_URL}/api/portfolio/buy` : `${API_BASE_URL}/api/portfolio/sell`;
            const res = await axios.post(endpoint, { stockSymbol, quantity: submitQuantity });
            setMsg(res.data.msg);
            setAmount('');

            // Sync user data immediately
            await refreshUser();

            if (onTradeComplete) onTradeComplete();
        } catch (err) {
            setMsg(err?.response?.data?.msg || 'Transaction failed. Please check API server and login state.');
        } finally {
            setLoading(false);
        }
    };



    return (
        <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-xl shadow-slate-200/50">
            {/* Buy/Sell Toggles */}
            <div className="flex p-1 bg-slate-100 rounded-2xl mb-6">
                <button
                    onClick={() => setType('BUY')}
                    className={`flex-1 py-3 rounded-xl font-bold text-sm transition-all ${type === 'BUY' ? 'bg-white text-success shadow-md' : 'text-slate-400 hover:text-slate-600'
                        }`}
                >
                    Buy
                </button>
                <button
                    onClick={() => setType('SELL')}
                    className={`flex-1 py-3 rounded-xl font-bold text-sm transition-all ${type === 'SELL' ? 'bg-white text-danger shadow-md' : 'text-slate-400 hover:text-slate-600'
                        }`}
                >
                    Sell
                </button>
            </div>

            <form onSubmit={onSubmit} className="space-y-5">
                {/* Order Type Dropdown */}
                <div className="relative">
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-2">Order Type</label>
                    <div className="flex items-center justify-between w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 cursor-pointer hover:bg-slate-100 transition-colors">
                        <span className="text-sm font-bold text-slate-700">{orderType} Order</span>
                        <ChevronDown size={16} className="text-slate-400" />
                    </div>
                </div>

                {/* Price (Read-only for Market) */}
                <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-2">Price (INR)</label>
                    <div className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 flex justify-between items-center">
                        <span className="text-sm font-bold text-slate-900">₹{currentPrice?.toFixed(2)}</span>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Market</span>
                    </div>
                </div>


                {/* Amount Input */}
                <div>
                    <div className="flex justify-between items-center mb-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Quantity</label>
                        <span className="text-[10px] font-bold text-primary">
                            {type === 'BUY'
                                ? `Available: ₹${buyingPower.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`
                                : `Holdings: ${holdingQuantity} shares`}
                        </span>
                    </div>

                    <div className="relative">
                        <input
                            type="number"
                            min="1"
                            step="1"
                            placeholder="0.00"
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:bg-white transition-all outline-none"
                        />
                        <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-400 uppercase">Shares</span>
                    </div>
                </div>

                {/* Quick Selection */}
                <div className="grid grid-cols-4 gap-2">
                    {['25%', '50%', '75%', 'Max'].map(pct => (
                        <button
                            key={pct}
                            type="button"
                            onClick={() => handlePercentage(pct)}
                            className="py-1.5 bg-slate-100 hover:bg-slate-200 rounded-lg text-[10px] font-bold text-slate-500 transition-colors uppercase"
                        >
                            {pct}
                        </button>
                    ))}
                </div>

                {/* Summary */}
                <div className="pt-4 border-t border-slate-50 space-y-2">
                    <div className="flex justify-between items-center text-xs">
                        <span className="text-slate-400 font-medium">Fee (0.1%)</span>
                        <span className="text-slate-900 font-bold">₹{fee.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between items-center mb-4">
                        <span className="text-slate-400 text-sm font-bold uppercase tracking-tight">
                            {type === 'BUY' ? 'Estimated Cost' : 'Estimated Credit'}
                        </span>
                        <span className="text-lg font-black text-slate-900">₹{estimatedSettlement.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                    </div>
                </div>


                {msg && (
                    <div className={`p-3 rounded-xl text-xs font-bold text-center leading-tight animate-in slide-in-from-top duration-300 ${msg.includes('success') ? 'bg-success/10 text-success border border-success/10' : 'bg-danger/10 text-danger border border-danger/10'
                        }`}>
                        {msg}
                    </div>
                )}

                <button
                    type="submit"
                    disabled={loading || (type === 'SELL' && holdingQuantity <= 0)}
                    className={`w-full py-4 rounded-2xl font-bold text-white transition-all transform active:scale-95 shadow-lg ${loading ? 'bg-slate-300 cursor-not-allowed' : (type === 'BUY'
                        ? 'bg-success hover:bg-success/90 shadow-success/20'
                        : 'bg-danger hover:bg-danger/90 shadow-danger/20')
                        }`}
                >
                    {loading ? 'Processing...' : (type === 'SELL' && holdingQuantity <= 0 ? 'No Shares Available to Sell' : `Place ${type === 'BUY' ? 'Buy' : 'Sell'} Order`)}
                </button>

            </form>

            <div className="mt-6 flex items-start space-x-2 p-3 bg-primary/5 rounded-xl border border-primary/10">
                <Info size={14} className="text-primary mt-0.5 shrink-0" />
                <p className="text-[10px] text-slate-500 leading-relaxed font-medium">
                    Trading involves risk. Ensure you have sufficient collateral before placing large orders.
                </p>
            </div>
        </div>
    );
};

export default TradeForm;


