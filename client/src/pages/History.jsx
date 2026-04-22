import { useState, useEffect } from 'react';
import axios from 'axios';

const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '');

const History = () => {
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchTransactions = async () => {
            try {
                const res = await axios.get(`${API_BASE_URL}/api/transactions`);
                setTransactions(res.data);
                setLoading(false);
            } catch (err) {
                console.error(err);
                setLoading(false);
            }
        };
        fetchTransactions();
    }, []);

    if (loading) return <p className="pt-24 text-center">Loading History...</p>;

    return (
        <div className="container mx-auto pt-24 px-6">
            <h1 className="text-4xl font-bold mb-8">Transaction History</h1>
            <div className="glass rounded-2xl overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-white/10">
                        <tr>
                            <th className="p-4">Date</th>
                            <th className="p-4">Stock</th>
                            <th className="p-4">Type</th>
                            <th className="p-4">Price</th>
                            <th className="p-4">Quantity</th>
                            <th className="p-4">Total Amount</th>
                        </tr>
                    </thead>
                    <tbody>
                        {transactions.map(item => (
                            <tr key={item._id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                                <td className="p-4 text-gray-400">{new Date(item.date).toLocaleString()}</td>
                                <td className="p-4 font-bold">{item.stockSymbol}</td>
                                <td className={`p-4 font-bold ${item.type === 'BUY' ? 'text-primary' : 'text-accent'}`}>{item.type}</td>
                                <td className="p-4">₹{item.price.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                                <td className="p-4">{item.quantity}</td>
                                <td className="p-4 font-bold">₹{item.totalAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>

                            </tr>
                        ))}
                    </tbody>
                </table>
                {transactions.length === 0 && <p className="p-8 text-center text-gray-400">No transactions found.</p>}
            </div>
        </div>
    );
};

export default History;
