import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useContext, useState } from 'react';
import AuthContext from '../context/AuthContext';
import { Search, Bell, User, LogOut, ChevronDown } from 'lucide-react';

const Navbar = () => {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();
    const location = useLocation();
    const [searchQuery, setSearchQuery] = useState('');

    const onLogout = () => {
        logout();
        navigate('/login');
    };

    const navItems = [
        { name: 'Dashboard', path: '/' },
        { name: 'Trade', path: '/trade' },
        { name: 'Portfolio', path: '/portfolio' },
        { name: 'Markets', path: '/markets' },
        { name: 'News', path: '/news' },
    ];

    return (
        <nav className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-slate-200">
            <div className="max-w-[1600px] mx-auto px-6 h-16 flex justify-between items-center">
                {/* Left Side: Logo & Navigation */}
                <div className="flex items-center space-x-10">
                    <Link to="/" className="flex items-center space-x-2">
                        <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                            <div className="w-4 h-4 bg-white rounded-sm transform rotate-45"></div>
                        </div>
                        <span className="text-xl font-bold font-heading tracking-tight text-slate-900">StockMarketPro</span>
                    </Link>

                    <div className="hidden lg:flex items-center space-x-8">
                        {navItems.map((item) => (
                            <Link
                                key={item.name}
                                to={item.path}
                                className={`relative py-2 text-sm font-medium transition-colors hover:text-primary ${location.pathname === item.path ? 'text-primary' : 'text-slate-500'
                                    }`}
                            >
                                {item.name}
                                {location.pathname === item.path && (
                                    <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-full" />
                                )}
                            </Link>
                        ))}
                    </div>
                </div>

                {/* Right Side: Search & Profile */}
                <div className="flex items-center space-x-6">
                    <div className="hidden md:flex items-center bg-slate-100 rounded-full px-4 py-2 w-64 border border-transparent focus-within:border-primary/30 focus-within:bg-white transition-all">
                        <Search size={16} className="text-slate-400 mr-2" />
                        <input
                            type="text"
                            placeholder="Search markets..."
                            className="bg-transparent border-none outline-none text-sm w-full text-slate-900 placeholder:text-slate-400"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>

                    <button className="p-2 text-slate-500 hover:text-primary hover:bg-slate-100 rounded-full transition-all relative">
                        <Bell size={20} />
                        <span className="absolute top-2 right-2 w-2 h-2 bg-danger rounded-full border-2 border-white"></span>
                    </button>

                    {user ? (
                        <div className="flex items-center space-x-3 pl-4 border-l border-slate-200">
                            <div className="w-9 h-9 bg-slate-200 rounded-full flex items-center justify-center text-slate-600 font-bold overflow-hidden border border-slate-300">
                                {user.avatar ? <img src={user.avatar} alt="Avatar" /> : user.name[0]}
                            </div>
                            <div className="hidden sm:block">
                                <p className="text-sm font-bold text-slate-900 leading-tight">{user.name}</p>
                                <p className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">Premium Member</p>
                            </div>
                            <button onClick={onLogout} className="p-1 text-slate-400 hover:text-danger">
                                <LogOut size={16} />
                            </button>
                        </div>
                    ) : (
                        <Link to="/login" className="text-sm font-bold text-primary hover:text-primary/80">
                            Sign In
                        </Link>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;

