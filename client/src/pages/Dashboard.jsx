import { useContext, useState, useMemo } from 'react';
import StockContext from '../context/StockContext';
import AuthContext from '../context/AuthContext';
import StockCard from '../components/dashboard/StockCard';
import StockTable from '../components/dashboard/StockTable';
import { ArrowUpRight, ArrowDownRight, Zap, TrendingUp, Activity, BarChart2, Briefcase, Heart, ShoppingBag, Globe, CreditCard } from 'lucide-react';

const Dashboard = () => {
    const { stocks, loading } = useContext(StockContext);
    const { user } = useContext(AuthContext);
    const [selectedSector, setSelectedSector] = useState('All');

    const sectors = useMemo(() => {
        if (!stocks.length) return [];

        const sectorMap = {};
        stocks.forEach(stock => {
            const s = stock.sector || 'Other';
            if (!sectorMap[s]) sectorMap[s] = { name: s, change: 0, count: 0 };
            sectorMap[s].change += stock.changePercent;
            sectorMap[s].count++;
        });

        const iconMap = {
            'Technology': Zap,
            'Finance': Briefcase,
            'Energy': Activity,
            'Healthcare': Heart,
            'Consumer': ShoppingBag,
            'Other': Globe
        };

        return Object.values(sectorMap).map(s => {
            const avgChange = s.change / s.count;
            return {
                name: s.name,
                icon: iconMap[s.name] || Globe,
                change: `${avgChange >= 0 ? '+' : ''}${avgChange.toFixed(2)}%`,
                color: avgChange >= 0 ? 'text-success' : 'text-danger'
            };
        });
    }, [stocks]);


    const indices = [
        { name: 'S&P 500', value: '5,137.08', change: '+1.24%', trend: 'up', color: '#22C55E' },
        { name: 'NASDAQ', value: '16,274.94', change: '-0.42%', trend: 'down', color: '#EF4444' },
        { name: 'DOW JONES', value: '38,722.69', change: '+0.15%', trend: 'up', color: '#22C55E' },
    ];

    const mostTraded = [...stocks].sort((a, b) => b.volume - a.volume).slice(0, 6);

    if (loading) {
        return (
            <div className="flex items-center justify-center h-[calc(100vh-100px)]">
                <div className="w-10 h-10 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
            </div>
        );
    }

    return (
        <div className="space-y-8 animate-in fade-in duration-700">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold font-heading text-slate-900 mb-1">Market Overview</h1>
                <p className="text-slate-400 font-medium">Welcome back, {user?.name || 'User'}. Here's what's happening in the markets today.</p>
            </div>


            {/* 1. Market Indices */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {indices.map((idx) => (
                    <div key={idx.name} className="glass-card flex flex-col justify-between h-40">
                        <div className="flex justify-between items-start">
                            <div>
                                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">{idx.name}</p>
                                <h2 className="text-2xl font-bold text-slate-900 tracking-tight">{idx.value}</h2>
                            </div>
                            <div className={`flex items-center space-x-1 font-bold text-sm ${idx.trend === 'up' ? 'text-success' : 'text-danger'}`}>
                                {idx.trend === 'up' ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
                                <span>{idx.change}</span>
                            </div>
                        </div>
                        <div className="h-12 w-full">
                            <svg className="w-full h-full" viewBox="0 0 400 100" preserveAspectRatio="none">
                                <path
                                    d={idx.trend === 'up'
                                        ? "M0,80 Q50,70 100,85 T200,60 T300,75 T400,40"
                                        : "M0,20 Q100,30 200,50 T400,80"}
                                    fill="none"
                                    stroke={idx.color}
                                    strokeWidth="3"
                                    strokeLinecap="round"
                                />
                            </svg>
                        </div>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-12 gap-8">
                {/* Left Side: Sector Performance & Leaders */}
                <div className="col-span-12 lg:col-span-8 space-y-8">

                    {/* 2. Sector Performance */}
                    <section>
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-lg font-bold text-slate-900">Sector Performance</h2>
                            <button className="text-sm font-bold text-primary hover:underline">View Heatmap</button>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                            {sectors.map((sector) => (
                                <div key={sector.name} className="p-4 bg-white border border-slate-200 rounded-2xl hover:border-primary/30 transition-all group cursor-pointer hover:shadow-md">
                                    <div className="flex items-center space-x-3 mb-3">
                                        <div className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center text-slate-400 group-hover:bg-primary/5 group-hover:text-primary transition-colors">
                                            <sector.icon size={18} />
                                        </div>
                                        <span className="text-sm font-bold text-slate-700">{sector.name}</span>
                                    </div>
                                    <p className={`text-sm font-bold ${sector.color}`}>{sector.change}</p>
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* 3. Market Leaders Table */}
                    <section>
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-lg font-bold text-slate-900">Market Leaders</h2>
                            <div className="flex space-x-2">
                                {['All', 'Stocks', 'Crypto'].map(tab => (
                                    <button
                                        key={tab}
                                        onClick={() => setSelectedSector(tab)}
                                        className={`px-3 py-1 rounded-full text-xs font-bold transition-all ${selectedSector === tab ? 'bg-primary text-white' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                                            }`}
                                    >
                                        {tab}
                                    </button>
                                ))}
                            </div>
                        </div>
                        <div className="glass-card p-0 overflow-hidden">
                            <StockTable stocks={stocks.slice(0, 8)} />
                        </div>
                    </section>
                </div>

                {/* Right Side: Quick Actions */}
                <div className="col-span-12 lg:col-span-4 space-y-8">

                    {/* 4. Quick Wallet Card */}
                    <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-[32px] p-8 text-white relative overflow-hidden group shadow-xl shadow-slate-900/20">
                        <div className="relative z-10">
                            <div className="flex items-center space-x-2 mb-4 text-primary">
                                <CreditCard size={20} />
                                <span className="text-[10px] font-black uppercase tracking-widest">Active Wallet</span>
                            </div>
                            <h3 className="text-2xl font-bold mb-1">₹{(user?.balance || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</h3>
                            <p className="text-slate-400 text-xs mb-6 font-medium">Buying Power Available</p>


                            <button className="w-full bg-primary text-white font-bold py-3 rounded-2xl hover:bg-primary/90 transition-all shadow-lg shadow-primary/20 text-sm">
                                Manage Funds
                            </button>
                        </div>
                        <Activity className="absolute right-[-10px] bottom-[-10px] text-white/5 w-24 h-24 -rotate-12 group-hover:rotate-0 transition-transform duration-500" />
                    </div>

                    {/* 6. High Volume Stocks (Simplified for Sidebar) */}
                    <section className="bg-white border border-slate-100 rounded-[32px] p-6 shadow-sm overflow-hidden">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-sm font-black uppercase tracking-widest text-slate-400">High Volume</h2>
                            <Activity size={16} className="text-slate-300" />
                        </div>
                        <div className="space-y-3">
                            {mostTraded.slice(0, 3).map((stock) => (
                                <div key={stock.symbol} className="flex items-center justify-between group cursor-pointer">
                                    <div className="flex items-center space-x-3">
                                        <div className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center text-[10px] font-bold text-slate-400 group-hover:bg-primary/5 group-hover:text-primary transition-colors">
                                            {stock.symbol.substring(0, 2)}
                                        </div>
                                        <span className="text-sm font-bold text-slate-900">{stock.symbol}</span>
                                    </div>
                                    <span className="text-xs font-bold text-slate-400">{(stock.volume / 1000000).toFixed(1)}M</span>
                                </div>
                            ))}
                        </div>
                    </section>

                </div>

            </div>
        </div>
    );
};


export default Dashboard;

