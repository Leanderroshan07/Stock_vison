import { createContext, useState, useEffect } from 'react';
import io from 'socket.io-client';

const StockContext = createContext();

export const StockProvider = ({ children }) => {
    const [stocks, setStocks] = useState([]);
    const [loading, setLoading] = useState(true);

    const [aiNews, setAiNews] = useState([]);
    const [patternAlerts, setPatternAlerts] = useState([]);
    const [aiSnapshots, setAiSnapshots] = useState({});

    useEffect(() => {
        const socket = io('http://localhost:5000');

        socket.on('stockUpdate', (data) => {
            if (data.stocks) {
                setStocks(data.stocks);
                setAiNews(data.aiNews || []);
                setPatternAlerts(data.patternAlerts || []);
                setAiSnapshots(data.aiSnapshots || {});
            } else {
                // Fallback for old structure if any
                setStocks(data);
            }
            setLoading(false);
        });

        return () => socket.close();
    }, []);

    return (
        <StockContext.Provider value={{ stocks, aiNews, patternAlerts, aiSnapshots, loading }}>
            {children}
        </StockContext.Provider>
    );

};

export default StockContext;
