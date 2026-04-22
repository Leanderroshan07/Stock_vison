import { useContext, useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { Bot, BrainCircuit, RefreshCw, Search, Bell } from 'lucide-react';
import StockContext from '../../context/StockContext';

const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '');
const AUTO_MINUTES = 15;

const AIPatternAssistant = ({ symbol }) => {
    const { patternAlerts = [], aiSnapshots = {} } = useContext(StockContext);
    const [question, setQuestion] = useState('In 15 min what pattern formed?');
    const [answer, setAnswer] = useState('');
    const [loading, setLoading] = useState(false);
    const [prediction, setPrediction] = useState(null);
    const [formed, setFormed] = useState(null);
    const [signal, setSignal] = useState(null);
    const [history, setHistory] = useState([]);

    const symbolAlerts = useMemo(() => (
        patternAlerts.filter((item) => item.symbol === symbol).slice(0, 3)
    ), [patternAlerts, symbol]);

    const historyKey = symbol ? `ai-chat-history-${symbol}` : null;
    const liveSnapshot = symbol ? aiSnapshots[symbol] : null;

    const appendHistory = (entry) => {
        setHistory((prev) => {
            const next = [...prev, { id: Date.now() + Math.random(), ...entry }].slice(-25);
            if (historyKey) {
                localStorage.setItem(historyKey, JSON.stringify(next));
            }
            return next;
        });
    };

    const fetchQuickInsights = async () => {
        if (!symbol) return;
        try {
            const [predictRes, formedRes, signalRes] = await Promise.all([
                axios.get(`${API_BASE_URL}/api/ai/predict/${symbol}`),
                axios.get(`${API_BASE_URL}/api/ai/formed/${symbol}?minutes=15`),
                axios.get(`${API_BASE_URL}/api/ai/signal/${symbol}?minutes=15`)
            ]);

            setPrediction(predictRes?.data?.data || null);
            setFormed(formedRes?.data?.data || null);
            setSignal(signalRes?.data?.data || predictRes?.data?.signal || formedRes?.data?.signal || null);
        } catch (err) {
            console.error('Failed to load AI insights', err);
            const status = err?.response?.status;
            if (status === 404) {
                setAnswer('AI API route not found. Restart backend from server folder (npm run dev).');
            } else {
                setAnswer('Could not load AI insights. Check if backend API is running.');
            }
        }
    };

    useEffect(() => {
        if (!liveSnapshot) return;
        setPrediction(liveSnapshot.prediction || null);
        setFormed(liveSnapshot.formed || null);
        setSignal(liveSnapshot.signal || null);
    }, [liveSnapshot]);

    useEffect(() => {
        fetchQuickInsights();
    }, [symbol]);

    useEffect(() => {
        if (!historyKey) return;
        try {
            const raw = localStorage.getItem(historyKey);
            if (!raw) {
                setHistory([]);
                return;
            }
            const parsed = JSON.parse(raw);
            setHistory(Array.isArray(parsed) ? parsed : []);
        } catch (err) {
            setHistory([]);
        }
    }, [historyKey]);

    const submitQuestion = async ({ questionText, source = 'manual', saveUserQuestion = true }) => {
        if (!symbol || !questionText.trim()) return;

        setLoading(true);
        try {
            const res = await axios.post(`${API_BASE_URL}/api/ai/ask`, {
                symbol,
                question: questionText
            });

            const nextAnswer = res?.data?.answer || 'No answer available.';
            setAnswer(nextAnswer);

            if (saveUserQuestion) {
                appendHistory({
                    role: 'user',
                    text: questionText,
                    source,
                    timestamp: new Date().toISOString()
                });
            }
            appendHistory({
                role: 'assistant',
                text: nextAnswer,
                source,
                timestamp: new Date().toISOString()
            });

            if (res?.data?.type === 'prediction') {
                setPrediction(res?.data?.data || null);
            }
            if (res?.data?.type === 'formed-pattern') {
                setFormed(res?.data?.data || null);
            }
            if (res?.data?.signal) {
                setSignal(res.data.signal);
            }
        } catch (err) {
            const msg = err?.response?.data?.msg || 'Unable to get AI answer right now.';
            setAnswer(msg);
        } finally {
            setLoading(false);
        }
    };

    const askAI = async () => {
        await submitQuestion({ questionText: question, source: 'manual', saveUserQuestion: true });
    };

    useEffect(() => {
        if (!symbol) return undefined;

        const interval = setInterval(() => {
            submitQuestion({
                questionText: `In ${AUTO_MINUTES} min what pattern formed?`,
                source: 'auto-15m',
                saveUserQuestion: false
            });
        }, AUTO_MINUTES * 60 * 1000);

        return () => clearInterval(interval);
    }, [symbol]);

    return (
        <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                        <Bot size={16} />
                    </div>
                    <div>
                        <h3 className="text-xs font-black uppercase tracking-wider text-slate-500">AI Pattern Assistant</h3>
                        <p className="text-[11px] text-slate-400">Using live data + CSV pattern history for {symbol}</p>
                        <p className="text-[10px] text-success">Live update: every 2s</p>
                    </div>
                </div>
                <button
                    onClick={fetchQuickInsights}
                    className="p-2 rounded-lg text-slate-400 hover:text-primary hover:bg-primary/5 transition-colors"
                    title="Refresh"
                >
                    <RefreshCw size={14} />
                </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl border border-slate-100 p-3 bg-slate-50/60">
                    <p className="text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1">Predicted Next</p>
                    <p className="text-sm font-bold text-slate-900">{prediction?.predictedPattern || 'Unknown'}</p>
                    <p className="text-[11px] text-slate-500">
                        Confidence: {prediction ? `${(prediction.confidence * 100).toFixed(1)}%` : '--'}
                    </p>
                </div>
                <div className="rounded-2xl border border-slate-100 p-3 bg-slate-50/60">
                    <p className="text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1">Previous Pattern (15 Min)</p>
                    <p className="text-sm font-bold text-slate-900">{formed?.previousPattern || 'Unknown'}</p>
                    <p className={`text-[11px] ${formed?.priceChangePercent >= 0 ? 'text-success' : 'text-danger'}`}>
                        {formed?.priceChangePercent >= 0 ? '+' : ''}
                        {Number.isFinite(formed?.priceChangePercent) ? formed.priceChangePercent.toFixed(2) : '--'}%
                    </p>
                    {formed?.source && (
                        <p className="text-[10px] text-slate-400 mt-1 uppercase tracking-wider">{formed.source}</p>
                    )}
                </div>
            </div>

            <div className="rounded-2xl border border-slate-100 p-3 bg-slate-50/60">
                <p className="text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1">Buy/Sell Signal</p>
                <p className={`text-sm font-bold ${signal?.action === 'BUY' ? 'text-success' : signal?.action === 'SELL' ? 'text-danger' : 'text-slate-900'}`}>
                    {signal?.action || 'HOLD'}
                </p>
                <p className="text-[11px] text-slate-500">
                    Confidence: {signal ? `${(signal.confidence * 100).toFixed(1)}%` : '--'}
                </p>
                <p className="text-[11px] text-slate-600 mt-1">{signal?.reason || 'Waiting for enough signal data.'}</p>
            </div>

            <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-wider text-slate-400">Ask AI</label>
                <div className="flex space-x-2">
                    <input
                        value={question}
                        onChange={(e) => setQuestion(e.target.value)}
                        placeholder="In 15 min what pattern formed?"
                        className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary/20"
                    />
                    <button
                        onClick={askAI}
                        disabled={loading}
                        className="px-3 py-2 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary/90 disabled:opacity-60 transition-colors"
                    >
                        <Search size={14} />
                    </button>
                </div>
            </div>

            <div className="rounded-2xl border border-primary/10 bg-primary/5 p-3">
                <div className="flex items-center space-x-2 mb-1 text-primary">
                    <BrainCircuit size={14} />
                    <span className="text-[10px] font-black uppercase tracking-wider">AI Answer</span>
                </div>
                <p className="text-xs text-slate-700 leading-relaxed">
                    {loading ? 'Analyzing live pattern data...' : (answer || 'Try asking: "Predict next pattern" or "In 15 min what pattern formed?"')}
                </p>
            </div>

            <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-3">
                <div className="flex items-center space-x-2 mb-2 text-slate-600">
                    <Bell size={14} />
                    <span className="text-[10px] font-black uppercase tracking-wider">Pattern Alerts</span>
                </div>
                <div className="space-y-2">
                    {symbolAlerts.length === 0 ? (
                        <p className="text-[11px] text-slate-500">No recent pattern changes for {symbol}.</p>
                    ) : (
                        symbolAlerts.map((alert) => (
                            <div key={alert.id} className="text-[11px] text-slate-700 border border-slate-100 rounded-xl p-2 bg-white/80">
                                <span className="font-bold text-slate-900">{alert.symbol}</span> changed from {alert.fromPattern} to {alert.toPattern}
                            </div>
                        ))
                    )}
                </div>
            </div>

            <div className="rounded-2xl border border-slate-100 p-3">
                <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">Chat History</span>
                    <span className="text-[10px] text-slate-400">Auto update every {AUTO_MINUTES} min</span>
                </div>
                <div className="max-h-36 overflow-y-auto space-y-2 pr-1">
                    {history.length === 0 ? (
                        <p className="text-[11px] text-slate-500">No questions yet.</p>
                    ) : (
                        history.map((entry) => (
                            <div
                                key={entry.id}
                                className={`text-[11px] rounded-xl px-2 py-1.5 ${entry.role === 'user' ? 'bg-slate-100 text-slate-700' : 'bg-primary/10 text-slate-800'}`}
                            >
                                <span className="font-bold uppercase text-[10px] mr-1">{entry.role === 'user' ? 'You' : 'AI'}</span>
                                {entry.text}
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
};

export default AIPatternAssistant;
