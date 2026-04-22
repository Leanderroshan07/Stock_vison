import { Link, useLocation } from 'react-router-dom';
import {
    LayoutDashboard,
    BarChart3,
    PieChart,
    Wallet,
    Bell,
    Settings,
    User,
    LogOut,
    Zap,
    Newspaper
} from 'lucide-react';
import { useContext } from 'react';
import AuthContext from '../context/AuthContext';

const Sidebar = () => {
    const location = useLocation();
    const { logout } = useContext(AuthContext);

    const menuItems = [
        { icon: LayoutDashboard, label: 'Dashboard', path: '/' },
        { icon: Zap, label: 'Trade', path: '/trade' },
        { icon: BarChart3, label: 'Markets', path: '/markets' },
        { icon: PieChart, label: 'Portfolio', path: '/portfolio' },
        { icon: Newspaper, label: 'News', path: '/news' },
        { icon: Wallet, label: 'History', path: '/history' },
    ];

    const bottomItems = [
        { icon: Settings, label: 'Settings', path: '/settings' },
    ];

    return (
        <aside className="fixed left-0 top-0 h-screen w-20 flex flex-col items-center py-6 bg-white border-r border-slate-200 z-50">
            {/* Logo Part */}
            <div className="mb-8">
                <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center shadow-lg shadow-primary/20">
                    <div className="w-5 h-5 bg-white rounded-sm transform rotate-45"></div>
                </div>
            </div>

            {/* Main Menu */}
            <nav className="flex-1 flex flex-col space-y-2">
                {menuItems.map((item) => {
                    const isActive = location.pathname === item.path;
                    return (
                        <Link
                            key={item.label}
                            to={item.path}
                            className={`p-3 rounded-xl transition-all duration-200 relative group ${isActive
                                ? 'bg-primary/10 text-primary'
                                : 'text-slate-400 hover:text-slate-600 hover:bg-slate-50'
                                }`}
                        >
                            <item.icon size={22} strokeWidth={isActive ? 2.5 : 2} />

                            {/* Tooltip */}
                            <span className="absolute left-full ml-4 px-3 py-1.5 bg-slate-900 text-white text-[11px] font-bold rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all whitespace-nowrap z-50 shadow-xl">
                                {item.label}
                            </span>

                            {/* Active Indicator Dot */}
                            {isActive && (
                                <span className="absolute -left-1 top-1/2 -translate-y-1/2 w-1.5 h-6 bg-primary rounded-r-full" />
                            )}
                        </Link>
                    );
                })}
            </nav>

            {/* Bottom Menu */}
            <div className="flex flex-col space-y-2 mt-auto">
                {bottomItems.map((item) => (
                    <Link
                        key={item.label}
                        to={item.path}
                        className="p-3 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-xl transition-all group relative"
                    >
                        <item.icon size={22} />
                        <span className="absolute left-full ml-4 px-3 py-1.5 bg-slate-900 text-white text-[11px] font-bold rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all whitespace-nowrap z-50 shadow-xl">
                            {item.label}
                        </span>
                    </Link>
                ))}

                <button
                    onClick={logout}
                    className="p-3 text-slate-400 hover:text-danger hover:bg-danger/5 rounded-xl transition-all group relative"
                >
                    <LogOut size={22} />
                    <span className="absolute left-full ml-4 px-3 py-1.5 bg-slate-900 text-white text-[11px] font-bold rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all whitespace-nowrap z-50 shadow-xl">
                        Logout
                    </span>
                </button>
            </div>
        </aside>
    );
};

export default Sidebar;

