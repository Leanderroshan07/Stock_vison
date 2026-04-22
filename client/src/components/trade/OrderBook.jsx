import React, { useState, useEffect } from 'react';

const OrderBook = () => {
    const [bids, setBids] = useState([]);
    const [asks, setAsks] = useState([]);

    useEffect(() => {
        // Simulate real-time order book data
        const generateData = () => {
            const basePrice = 42500.50;
            const newAsks = Array.from({ length: 8 }, (_, i) => ({
                price: basePrice + (i + 1) * 0.5,
                size: (Math.random() * 2).toFixed(4),
                total: 0
            })).reverse();

            const newBids = Array.from({ length: 8 }, (_, i) => ({
                price: basePrice - (i + 1) * 0.5,
                size: (Math.random() * 2).toFixed(4),
                total: 0
            }));

            // Calc totals
            let askTotal = 0;
            newAsks.slice().reverse().forEach(a => {
                askTotal += parseFloat(a.size);
                a.total = askTotal.toFixed(4);
            });

            let bidTotal = 0;
            newBids.forEach(b => {
                bidTotal += parseFloat(b.size);
                b.total = bidTotal.toFixed(4);
            });

            setAsks(newAsks);
            setBids(newBids);
        };

        generateData();
        const interval = setInterval(generateData, 2000);
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="flex flex-col h-full bg-white rounded-2xl border border-slate-100 overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-50 flex justify-between items-center">
                <h3 className="text-[11px] font-black uppercase tracking-wider text-slate-400">Order Book</h3>
                <div className="flex space-x-1">
                    <div className="w-2 h-2 rounded-full bg-success"></div>
                    <div className="w-2 h-2 rounded-full bg-danger"></div>
                </div>
            </div>

            <div className="flex-1 flex flex-col p-2 overflow-hidden">
                {/* Asks (Sells) */}
                <div className="flex-1 flex flex-col-reverse justify-end space-y-px space-y-reverse overflow-hidden">
                    {asks.map((ask, i) => (
                        <div key={i} className="relative flex justify-between text-[10px] py-1 px-2 group hover:bg-slate-50 transition-colors">
                            <div className="absolute right-0 top-0 bottom-0 bg-danger/5 transition-all" style={{ width: `${Math.min(ask.size * 50, 100)}%` }}></div>
                            <span className="text-danger font-bold z-10">{ask.price.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                            <span className="text-slate-600 font-medium z-10">{ask.size}</span>

                        </div>
                    ))}
                </div>

                {/* Spread */}
                <div className="py-3 px-2 flex justify-between items-center bg-slate-50 my-1 rounded-lg">
                    <span className="text-lg font-bold text-slate-900 leading-none">42,500.50</span>
                    <span className="text-[10px] font-bold text-slate-400 uppercase">Spread: 0.50</span>
                </div>


                {/* Bids (Buys) */}
                <div className="flex-1 flex flex-col space-y-px overflow-hidden">
                    {bids.map((bid, i) => (
                        <div key={i} className="relative flex justify-between text-[10px] py-1 px-2 group hover:bg-slate-50 transition-colors">
                            <div className="absolute right-0 top-0 bottom-0 bg-success/5 transition-all" style={{ width: `${Math.min(bid.size * 50, 100)}%` }}></div>
                            <span className="text-success font-bold z-10">{bid.price.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                            <span className="text-slate-600 font-medium z-10">{bid.size}</span>

                        </div>
                    ))}
                </div>
            </div>

            <div className="px-4 py-2 border-t border-slate-50 text-[9px] text-slate-400 font-bold uppercase tracking-widest flex justify-between">
                <span>Price (INR)</span>
                <span>Amount (BTC)</span>
            </div>

        </div>
    );
};

export default OrderBook;
