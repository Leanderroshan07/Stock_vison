import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import StockContext from '../context/StockContext';
import AuthContext from '../context/AuthContext';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, AreaChart, Area, XAxis, YAxis, CartesianGrid } from 'recharts';
import { ArrowUpRight, ArrowDownRight, Wallet, PieChart as PieIcon, Activity, TrendingUp, Plus, CreditCard, History as HistoryIcon } from 'lucide-react';

const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '');

const Portfolio = () => {
    const { stocks } = useContext(StockContext);
    const { user, refreshUser } = useContext(AuthContext);
    const [portfolio, setPortfolio] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showAddFunds, setShowAddFunds] = useState(false);
    const [addAmount, setAddAmount] = useState('');
    const [historyRange, setHistoryRange] = useState('1Y');
    const [depositStatus, setDepositStatus] = useState({ loading: false, error: null, success: false });

    // Use balance from AuthContext user if available, otherwise fallback to local/zero
    const walletBalance = user?.balance || 0;

    useEffect(() => {
        const fetchPortfolio = async () => {
            try {
                const res = await axios.get(`${API_BASE_URL}/api/portfolio`);
                setPortfolio(res.data);
                setLoading(false);
            } catch (err) {
                console.error(err);
                setLoading(false);
            }
        };
        fetchPortfolio();
    }, []);

    const handleAddFunds = async (e) => {
        e.preventDefault();
        const amount = parseFloat(addAmount);
        if (!isNaN(amount) && amount > 0) {
            setDepositStatus({ loading: true, error: null, success: false });
            try {
                await axios.post(`${API_BASE_URL}/api/portfolio/deposit`, { amount });

                // Refresh global user state
                await refreshUser();

                setDepositStatus({ loading: false, error: null, success: true });

                // Clear and close after delay
                setTimeout(() => {
                    setAddAmount('');
                    setShowAddFunds(false);
                    setDepositStatus({ loading: false, error: null, success: false });
                }, 1500);
            } catch (err) {
                console.error('Deposit failed', err);
                setDepositStatus({
                    loading: false,
                    error: err.response?.data?.msg || 'Deposit failed. Please try again.',
                    success: false
                });
            }
        } else {
            setDepositStatus({ loading: false, error: 'Please enter a valid amount', success: false });
        }
    };



    if (loading) {
        return (
            <div className="flex items-center justify-center h-[calc(100vh-200px)]">
                <div className="w-10 h-10 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
            </div>
        );
    }

    const enrichedPortfolio = portfolio.map(item => {
        const currentStock = stocks.find(s => s.symbol === item.stockSymbol || s.name === item.stockSymbol);
        const currentPrice = currentStock ? currentStock.price : item.avgBuyPrice;
        const currentValue = currentPrice * item.quantity;
        const investment = item.avgBuyPrice * item.quantity;
        const profitLoss = currentValue - investment;
        const profitLossPercent = investment > 0 ? (profitLoss / investment) * 100 : 0;

        return {
            ...item,
            currentPrice,
            currentValue,
            profitLoss,
            profitLossPercent
        };
    });

    const totalInvestment = enrichedPortfolio.reduce((acc, item) => acc + (item.avgBuyPrice * item.quantity), 0);
    const totalCurrentValue = enrichedPortfolio.reduce((acc, item) => acc + item.currentValue, 0);
    const totalProfitLoss = totalCurrentValue - totalInvestment;
    const totalProfitLossPercent = totalInvestment > 0 ? (totalProfitLoss / totalInvestment) * 100 : 0;
    const netWorth = totalCurrentValue + walletBalance;

    const COLORS = ['#2563EB', '#22C55E', '#F59E0B', '#EF4444', '#8B5CF6'];

    // Generated 6-year history data
    const generateHistory = (range) => {
        const years = range === '6Y' ? 6 : (range === 'ALL' ? 10 : 1);
        const points = years * 12;
        const baseValue = netWorth * 0.4;
        const data = [];

        for (let i = points; i >= 0; i--) {
            const date = new Date();
            date.setMonth(date.getMonth() - i);
            const monthLabel = date.toLocaleString('default', { month: 'short' });
            const yearLabel = date.getFullYear();

            // Random walk with upward bias
            const trend = (points - i) / points;
            const volatility = 0.05;
            const random = 1 + (Math.random() - 0.4) * volatility;
            const value = baseValue * (1 + trend) * random;

            data.push({
                label: years > 1 ? `${monthLabel} ${yearLabel}` : monthLabel,
                value: parseFloat(value.toFixed(2))
            });
        }
        return data;
    };

    const performanceData = generateHistory(historyRange);

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-12">
            {/* Header */}
            <div className="flex items-end justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 mb-1">Portfolio & Wallet</h1>
                    <p className="text-sm font-medium text-slate-400">Manage your capital and track long-term performance</p>
                </div>
                <button
                    onClick={() => setShowAddFunds(true)}
                    className="flex items-center space-x-2 px-6 py-3 bg-primary text-white font-bold rounded-2xl hover:bg-primary/90 transition-all shadow-lg shadow-primary/20 group"
                >
                    <Plus size={18} className="group-hover:rotate-90 transition-transform" />
                    <span>Add Funds</span>
                </button>
            </div>

            {/* Top Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-slate-900 rounded-[32px] p-8 text-white relative overflow-hidden group shadow-2xl shadow-slate-900/20">
                    <div className="relative z-10">
                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-primary/60 mb-2 font-heading">Total Net Worth</p>
                        <h2 className="text-3xl font-bold mb-1">₹{netWorth.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</h2>
                        <div className={`flex items-center text-xs font-bold ${totalProfitLoss >= 0 ? 'text-success' : 'text-danger'}`}>
                            {totalProfitLoss >= 0 ? <ArrowUpRight size={14} className="mr-1" /> : <ArrowDownRight size={14} className="mr-1" />}
                            {Math.abs(totalProfitLossPercent).toFixed(2)}% Growth
                        </div>
                    </div>
                    <Activity size={80} className="absolute right-[-10px] bottom-[-10px] text-white/5 -rotate-12 group-hover:rotate-0 transition-transform duration-500" />
                </div>

                <div className="bg-white rounded-[32px] p-8 border border-slate-100 shadow-sm relative overflow-hidden group">
                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-2 font-heading">Wallet Balance</p>
                    <h2 className="text-3xl font-bold mb-1 text-slate-900">₹{walletBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</h2>
                    <p className="text-xs font-bold text-primary uppercase tracking-tighter">Liquid Cash</p>
                    <Wallet size={60} className="absolute right-[-10px] bottom-[-10px] text-slate-50 group-hover:text-primary/5 transition-colors duration-500" />
                </div>

                <div className="bg-white rounded-[32px] p-8 border border-slate-100 shadow-sm">
                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-2 font-heading">Invested Capital</p>
                    <h2 className="text-3xl font-bold mb-1 text-slate-900">₹{totalCurrentValue.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</h2>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-tighter">Market Value</p>
                </div>

                <div className="bg-white rounded-[32px] p-8 border border-slate-100 shadow-sm">
                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-2 font-heading">Total P/L</p>
                    <h2 className={`text-3xl font-bold mb-1 ${totalProfitLoss >= 0 ? 'text-success' : 'text-danger'}`}>
                        {totalProfitLoss >= 0 ? '+' : '-'}₹{Math.abs(totalProfitLoss).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </h2>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-tighter">Realized & Unrealized</p>
                </div>
            </div>

            {/* Main Content Grid */}
            <div className="grid grid-cols-12 gap-8">
                {/* Left: Performance History (8 cols) */}
                <div className="col-span-12 lg:col-span-8 space-y-8">
                    <div className="bg-white rounded-[40px] p-8 border border-slate-100 shadow-sm">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                            <div className="flex items-center space-x-3">
                                <div className="p-3 bg-primary/10 rounded-2xl text-primary">
                                    <TrendingUp size={20} />
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-slate-900">Wealth Performance</h3>
                                    <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Total Gains over {historyRange}</p>
                                </div>
                            </div>
                            <div className="flex bg-slate-50 p-1 rounded-2xl">
                                {['1Y', '3Y', '6Y', 'ALL'].map(t => (
                                    <button
                                        key={t}
                                        onClick={() => setHistoryRange(t)}
                                        className={`px-4 py-2 rounded-xl text-[10px] font-black transition-all ${t === historyRange ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                                    >
                                        {t}
                                    </button>
                                ))}
                            </div>
                        </div>
                        <div className="h-[400px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={performanceData}>
                                    <defs>
                                        <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#2563EB" stopOpacity={0.15} />
                                            <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="#f1f5f9" />
                                    <XAxis
                                        dataKey="label"
                                        axisLine={false}
                                        tickLine={false}
                                        tick={{ fill: '#94A3B8', fontSize: 10, fontWeight: 700 }}
                                        interval={historyRange === '1Y' ? 1 : 11}
                                        dy={10}
                                    />
                                    <YAxis
                                        axisLine={false}
                                        tickLine={false}
                                        domain={['auto', 'auto']}
                                        tickFormatter={(val) => `₹${(val / 1000).toFixed(0)}k`}
                                    />
                                    <Tooltip
                                        contentStyle={{ backgroundColor: '#0F172A', border: 'none', borderRadius: '16px', color: '#fff' }}
                                        itemStyle={{ color: '#fff', fontWeight: 'bold' }}
                                        labelStyle={{ color: '#94A3B8', marginBottom: '4px' }}
                                        formatter={(val) => [`₹${val.toLocaleString('en-IN')}`, 'Net Worth']}
                                    />
                                    <Area
                                        type="monotone"
                                        dataKey="value"
                                        stroke="#2563EB"
                                        strokeWidth={4}
                                        fillOpacity={1}
                                        fill="url(#colorValue)"
                                        animationDuration={1500}
                                    />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Holdings List */}
                    <div className="bg-white rounded-[40px] border border-slate-100 shadow-sm overflow-hidden">
                        <div className="px-8 py-6 border-b border-slate-50 flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                                <div className="p-3 bg-success/10 rounded-2xl text-success">
                                    <HistoryIcon size={20} />
                                </div>
                                <h3 className="text-lg font-bold text-slate-900">Current Positions</h3>
                            </div>
                            <span className="px-3 py-1 bg-slate-100 text-[10px] font-black rounded-full text-slate-500 uppercase tracking-widest">{portfolio.length} Assets</span>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead>
                                    <tr className="text-[10px] font-black text-slate-400 uppercase tracking-widest bg-slate-50/50">
                                        <th className="px-8 py-5">Asset</th>
                                        <th className="px-8 py-5">Shares</th>
                                        <th className="px-8 py-5">Price</th>
                                        <th className="px-8 py-5">Market Value</th>
                                        <th className="px-8 py-5">Profit/Loss</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-50">
                                    {enrichedPortfolio.map(item => (
                                        <tr key={item._id} className="hover:bg-slate-50/50 transition-colors group cursor-pointer">
                                            <td className="px-8 py-5">
                                                <div className="flex items-center space-x-3">
                                                    <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-[10px] font-black text-slate-400">
                                                        {item.stockSymbol.substring(0, 2)}
                                                    </div>
                                                    <div>
                                                        <div className="text-sm font-bold text-slate-900">{item.stockSymbol}</div>
                                                        <div className="text-[10px] font-black text-slate-400">USDT MARKET</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-8 py-5 text-sm font-bold text-slate-600">{item.quantity}</td>
                                            <td className="px-8 py-5 text-sm font-bold text-slate-900">₹{item.currentPrice.toFixed(2)}</td>
                                            <td className="px-8 py-5 text-sm font-bold text-slate-900 font-heading">₹{item.currentValue.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                                            <td className="px-8 py-5 text-right">
                                                <div className={`flex flex-col items-end ${item.profitLoss >= 0 ? 'text-success' : 'text-danger'}`}>
                                                    <span className="text-sm font-bold">{item.profitLoss >= 0 ? '+' : '-'}₹{Math.abs(item.profitLoss).toFixed(2)}</span>
                                                    <span className="text-[10px] font-bold">({item.profitLossPercent.toFixed(2)}%)</span>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                            {portfolio.length === 0 && (
                                <div className="p-16 text-center text-slate-400 italic text-sm">No active positions</div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Right: Allocation & Wallet (4 cols) */}
                <div className="col-span-12 lg:col-span-4 space-y-8">
                    {/* Allocation */}
                    <div className="bg-white rounded-[40px] p-8 border border-slate-100 shadow-sm relative overflow-hidden">
                        <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center">
                            <PieIcon size={18} className="mr-2 text-warning" />
                            Asset Allocation
                        </h3>
                        <div className="h-[240px] w-full relative mb-6">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={[...enrichedPortfolio, { stockSymbol: 'CASH', currentValue: walletBalance }]}
                                        innerRadius={70}
                                        outerRadius={95}
                                        paddingAngle={5}
                                        dataKey="currentValue"
                                        nameKey="stockSymbol"
                                        stroke="none"
                                    >
                                        {[...enrichedPortfolio, { stockSymbol: 'CASH' }].map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.stockSymbol === 'CASH' ? '#cbd5e1' : COLORS[index % COLORS.length]} cornerRadius={8} />
                                        ))}
                                    </Pie>
                                    <Tooltip />
                                </PieChart>
                            </ResponsiveContainer>
                            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Safety</span>
                                <span className="text-2xl font-bold text-slate-900">{(walletBalance / netWorth * 100).toFixed(0)}%</span>
                            </div>
                        </div>
                        <div className="space-y-4">
                            <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 transition-all hover:shadow-md border border-transparent hover:border-slate-100">
                                <div className="flex items-center space-x-3">
                                    <div className="w-3 h-3 rounded-full bg-slate-300"></div>
                                    <span className="text-xs font-bold text-slate-700">Cash Balance</span>
                                </div>
                                <span className="text-xs font-bold text-slate-900">₹{walletBalance.toLocaleString('en-IN')}</span>
                            </div>
                            {enrichedPortfolio.map((item, idx) => (
                                <div key={item.stockSymbol} className="flex items-center justify-between p-3 rounded-2xl transition-all hover:bg-slate-50">
                                    <div className="flex items-center space-x-3">
                                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></div>
                                        <span className="text-xs font-bold text-slate-700">{item.stockSymbol}</span>
                                    </div>
                                    <span className="text-xs font-bold text-slate-900">₹{item.currentValue.toLocaleString('en-IN')}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Quick Deposit Promo (Replacing the one removed from Dashboard) */}
                    <div className="bg-primary rounded-[40px] p-8 text-white relative overflow-hidden group shadow-xl shadow-primary/20">
                        <div className="relative z-10">
                            <CreditCard className="mb-4 text-white/40" size={32} />
                            <h3 className="text-xl font-bold mb-2">Automated Savings</h3>
                            <p className="text-primary-light/80 text-sm mb-6 leading-relaxed">Deposit funds automatically every month and earn 4.5% APY on idle cash.</p>
                            <button className="w-full bg-white text-primary font-bold py-3 rounded-2xl hover:bg-slate-50 transition-all">
                                Setup Auto-Deposit
                            </button>
                        </div>
                        <div className="absolute right-[-20px] top-[-20px] w-40 h-40 bg-white/5 rounded-full blur-2xl"></div>
                        <div className="absolute left-[-20px] bottom-[-20px] w-40 h-40 bg-white/5 rounded-full blur-2xl"></div>
                    </div>
                </div>
            </div>

            {/* Add Funds Modal */}
            {showAddFunds && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300 p-4">
                    <div className="bg-white rounded-[32px] w-full max-w-md p-8 shadow-2xl animate-in zoom-in duration-300">
                        <div className="flex items-center justify-between mb-8">
                            <h3 className="text-2xl font-bold text-slate-900">Add Funds</h3>
                            <button onClick={() => setShowAddFunds(false)} className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-400">
                                <Plus size={24} className="rotate-45" />
                            </button>
                        </div>

                        <form onSubmit={handleAddFunds} className="space-y-6">
                            <div>
                                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Amount to Deposit</label>
                                <div className="relative">
                                    <span className="absolute left-6 top-1/2 -translate-y-1/2 text-2xl font-bold text-slate-300">₹</span>
                                    <input
                                        type="number"
                                        placeholder="0.00"
                                        value={addAmount}
                                        onChange={(e) => setAddAmount(e.target.value)}
                                        className="w-full bg-slate-50 border-none rounded-2xl py-5 pl-12 pr-6 text-2xl font-bold text-slate-900 focus:ring-2 focus:ring-primary/20 transition-all outline-none"
                                        autoFocus
                                    />
                                </div>
                            </div>

                            <div className="p-4 bg-primary/5 rounded-2xl border border-primary/10 flex items-start space-x-3">
                                <Activity size={18} className="text-primary mt-1 shrink-0" />
                                <p className="text-xs text-slate-600 leading-relaxed font-medium">Funds will be available instantly for trading. Note that bank transfers may take 1-3 business days to settle.</p>
                            </div>

                            <button
                                type="submit"
                                disabled={depositStatus.loading}
                                className={`w-full font-bold py-4 rounded-2xl transition-all shadow-lg text-white ${depositStatus.loading ? 'bg-slate-300 cursor-not-allowed' : 'bg-primary hover:bg-primary/90 shadow-primary/20'
                                    }`}
                            >
                                {depositStatus.loading ? 'Processing...' : 'Confirm Deposit'}
                            </button>

                            {depositStatus.error && (
                                <div className="p-4 bg-danger/10 border border-danger/20 rounded-2xl text-danger text-xs font-bold text-center animate-in slide-in-from-top-2 duration-300">
                                    {depositStatus.error}
                                </div>
                            )}

                            {depositStatus.success && (
                                <div className="p-4 bg-success/10 border border-success/20 rounded-2xl text-success text-xs font-bold text-center animate-in slide-in-from-top-2 duration-300">
                                    Funds deposited successfully!
                                </div>
                            )}
                        </form>

                    </div>
                </div>
            )}
        </div>
    );
};

export default Portfolio;


