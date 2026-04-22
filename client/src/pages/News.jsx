import { useState } from 'react';
import { TrendingUp, TrendingDown, Clock, ChevronRight, Share2, Bookmark } from 'lucide-react';

const News = () => {
    const [activeCategory, setActiveCategory] = useState('All');

    const categories = ['All', 'Stocks', 'Crypto', 'Economy', 'DeFi', 'Forex'];

    const featuredStory = {
        title: "Federal Reserve Signals Potential Rate Cut as Inflation Cools Efficiently",
        category: "Economy",
        time: "14m ago",
        impact: "High",
        sentiment: "Positive",
        summary: "In a surprising move, the Federal Reserve Chairman hinted at a possible pivot in monetary policy. Markets reacted positively with the NASDAQ surging 2.4% following the announcement...",
        image: "https://images.unsplash.com/photo-1611974717482-482ec9f24ba2?auto=format&fit=crop&q=80&w=1200"
    };

    const newsItems = [
        {
            id: 1,
            title: "Bitcoin Crosses ₹85 Lakhs: A New Era for Indian Digital Assets?",
            category: "Crypto",
            time: "32m ago",
            sentiment: "Positive",
            source: "Financial Times"
        },
        {
            id: 2,
            title: "Tech Giants Face New Antitrust Regulations in EU",
            category: "Stocks",
            time: "1h ago",
            sentiment: "Negative",
            source: "Reuters"
        },
        {
            id: 3,
            title: "NVIDIA Q3 Earnings: AI Demand Shows No Sign of Slowing",
            category: "Stocks",
            time: "2h ago",
            sentiment: "Positive",
            source: "Bloomberg"
        },
        {
            id: 4,
            title: "Emerging Markets Prepare for Currency Volatility",
            category: "Economy",
            time: "4h ago",
            sentiment: "Neutral",
            source: "Wall Street Journal"
        },
        {
            id: 5,
            title: "Gold Hits All-Time High Amid Global Uncertainty",
            category: "Forex",
            time: "5h ago",
            sentiment: "Positive",
            source: "CNBC"
        }
    ];

    return (
        <div className="space-y-8 animate-in fade-in zoom-in duration-700">
            {/* Header & Categories */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 mb-1">Market Insights</h1>
                    <p className="text-sm font-medium text-slate-400">Curated AI-driven financial news and sentiment analysis</p>
                </div>
                <div className="flex items-center space-x-2 bg-slate-100 p-1.5 rounded-2xl">
                    {categories.map(cat => (
                        <button
                            key={cat}
                            onClick={() => setActiveCategory(cat)}
                            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${activeCategory === cat
                                ? 'bg-white text-primary shadow-sm'
                                : 'text-slate-500 hover:text-slate-700'
                                }`}
                        >
                            {cat}
                        </button>
                    ))}
                </div>
            </div>

            {/* Hero Featured Story */}
            <div className="relative group overflow-hidden rounded-[32px] bg-slate-900 aspect-[21/9] flex items-end p-8 md:p-12 shadow-2xl shadow-slate-200">
                <img
                    src={featuredStory.image}
                    alt="Featured"
                    className="absolute inset-0 w-full h-full object-cover opacity-60 group-hover:scale-105 transition-transform duration-1000"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/40 to-transparent"></div>

                <div className="relative z-10 max-w-3xl space-y-4">
                    <div className="flex items-center space-x-3">
                        <span className="bg-primary/20 text-primary-light backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border border-white/10">
                            {featuredStory.category}
                        </span>
                        <span className="flex items-center text-white/60 text-[10px] font-bold uppercase tracking-wider">
                            <Clock size={12} className="mr-1" /> {featuredStory.time}
                        </span>
                    </div>
                    <h2 className="text-3xl md:text-5xl font-bold text-white leading-[1.1] tracking-tight group-hover:text-primary-light transition-colors">
                        {featuredStory.title}
                    </h2>
                    <p className="text-slate-300 text-sm md:text-base leading-relaxed line-clamp-2 md:line-clamp-none">
                        {featuredStory.summary}
                    </p>
                    <div className="flex items-center space-x-4 pt-4">
                        <button className="bg-white text-slate-900 px-6 py-3 rounded-2xl font-bold text-sm hover:bg-slate-100 transition-all flex items-center space-x-2">
                            <span>Read Full Story</span>
                            <ChevronRight size={16} />
                        </button>
                        <div className="flex items-center space-x-2">
                            <button className="p-3 bg-white/10 hover:bg-white/20 rounded-xl text-white transition-all backdrop-blur-md">
                                <Share2 size={18} />
                            </button>
                            <button className="p-3 bg-white/10 hover:bg-white/20 rounded-xl text-white transition-all backdrop-blur-md">
                                <Bookmark size={18} />
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* News Feed Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {newsItems.map((item, idx) => (
                    <div key={item.id} className="bg-white p-6 rounded-[28px] border border-slate-100 hover:border-primary/20 hover:shadow-xl hover:shadow-primary/5 transition-all group cursor-pointer flex flex-col justify-between">
                        <div>
                            <div className="flex items-center justify-between mb-4">
                                <span className={`flex items-center space-x-1 px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-wider ${item.sentiment === 'Positive' ? 'bg-success/10 text-success' :
                                    item.sentiment === 'Negative' ? 'bg-danger/10 text-danger' : 'bg-slate-100 text-slate-500'
                                    }`}>
                                    {item.sentiment === 'Positive' ? <TrendingUp size={10} /> : item.sentiment === 'Negative' ? <TrendingDown size={10} /> : null}
                                    <span>{item.sentiment} Impact</span>
                                </span>
                                <span className="text-[10px] font-bold text-slate-300">{item.time}</span>
                            </div>
                            <h3 className="text-lg font-bold text-slate-900 leading-snug group-hover:text-primary transition-colors mb-3">
                                {item.title}
                            </h3>
                        </div>
                        <div className="flex items-center justify-between pt-4 border-t border-slate-50">
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{item.source}</span>
                            <span className="text-[10px] font-bold text-primary uppercase flex items-center">
                                Analysis <ChevronRight size={12} className="ml-1" />
                            </span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default News;

