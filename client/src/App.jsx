import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Register from './pages/Register';
import StockDetail from './pages/StockDetail';
import { AuthProvider } from './context/AuthContext';
import { StockProvider } from './context/StockContext';

import Portfolio from './pages/Portfolio';
import History from './pages/History';

import Trade from './pages/Trade';
import Markets from './pages/Markets';
import News from './pages/News';
import Sidebar from './components/Sidebar';

function MainLayout() {
  const location = useLocation();
  const hideNavbar = ['/login', '/register'].includes(location.pathname);

  return (
    <div className="min-h-screen bg-bg-main text-slate-900 flex font-sans">
      {!hideNavbar && <Sidebar />}
      <div className={`flex-1 flex flex-col ${!hideNavbar ? 'pl-20' : ''}`}>
        {!hideNavbar && <Navbar />}
        <main className={`flex-1 ${!hideNavbar ? 'p-6' : ''}`}>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/trade" element={<Trade />} />
            <Route path="/markets" element={<Markets />} />
            <Route path="/news" element={<News />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/portfolio" element={<Portfolio />} />
            <Route path="/history" element={<History />} />
            <Route path="/stock/:symbol" element={<StockDetail />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <StockProvider>
        <Router>
          <MainLayout />
        </Router>
      </StockProvider>
    </AuthProvider>
  );
}

export default App;
