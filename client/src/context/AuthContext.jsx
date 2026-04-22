import { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';

const AuthContext = createContext();
const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '');

const getErrorMessage = (err, fallback) => {
    if (err?.response?.data?.msg) return err.response.data.msg;
    if (err?.code === 'ERR_NETWORK') return 'Cannot reach API server. Please ensure backend is running.';
    if (err?.message) return err.message;
    return fallback;
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadUser = async () => {
            if (localStorage.token) {
                setAuthToken(localStorage.token);
            }
            try {
                const res = await axios.get(`${API_BASE_URL}/api/auth/user`);
                setUser(res.data);
            } catch (err) {
                localStorage.removeItem('token');
                setAuthToken(null);
            }
            setLoading(false);
        };
        loadUser();
    }, []);

    const login = async (email, password) => {
        const config = {
            headers: {
                'Content-Type': 'application/json'
            }
        };
        const body = JSON.stringify({ email, password });
        try {
            const res = await axios.post(`${API_BASE_URL}/api/auth/login`, body, config);
            localStorage.setItem('token', res.data.token);
            setUser(res.data.user);
            setAuthToken(res.data.token);
            return { success: true };
        } catch (err) {
            return { success: false, msg: getErrorMessage(err, 'Login failed') };
        }
    };

    const register = async (name, email, password) => {
        const config = {
            headers: {
                'Content-Type': 'application/json'
            }
        };
        const body = JSON.stringify({ name, email, password });
        try {
            const res = await axios.post(`${API_BASE_URL}/api/auth/register`, body, config);
            localStorage.setItem('token', res.data.token);
            setUser(res.data.user);
            setAuthToken(res.data.token);
            return { success: true };
        } catch (err) {
            return { success: false, msg: getErrorMessage(err, 'Registration failed') };
        }
    };

    const refreshUser = async () => {
        try {
            const res = await axios.get(`${API_BASE_URL}/api/auth/user`);
            setUser(res.data);
            return res.data;
        } catch (err) {
            console.error('Failed to refresh user', err);
        }
    };

    const logout = () => {
        localStorage.removeItem('token');
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, loading, login, register, logout, refreshUser, isAuthenticated: !!user }}>
            {children}
        </AuthContext.Provider>
    );

};

const setAuthToken = token => {
    if (token) {
        axios.defaults.headers.common['x-auth-token'] = token;
    } else {
        delete axios.defaults.headers.common['x-auth-token'];
    }
};

export const useAuth = () => {
    return useContext(AuthContext);
};

export default AuthContext;
