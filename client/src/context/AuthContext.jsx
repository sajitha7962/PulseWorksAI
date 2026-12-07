import { useCallback, useEffect, useState } from 'react';
import * as authService from '../services/authService';
import { AuthContext } from './useAuth';

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');

    const refreshUser = useCallback(async () => {
        try {
            const data = await authService.getCurrentUser();
            setUser(data.user);
        } catch {
            setUser(null);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        let active = true;
        authService.getCurrentUser()
            .then((data) => {
                if (active) setUser(data.user);
            })
            .catch(() => {
                if (active) setUser(null);
            })
            .finally(() => {
                if (active) setLoading(false);
            });
        return () => {
            active = false;
        };
    }, []);

    const login = async (credentials) => {
        const data = await authService.login(credentials);
        setUser(data.user);
        return data.user;
    };

    const signup = async (payload) => {
        const data = await authService.signup(payload);
        setUser(data.user);
        return data.user;
    };

    const logout = async () => {
        try {
            await authService.logout();
        } finally {
            setUser(null);
            setSearchQuery('');
        }
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                loading,
                isAuthenticated: Boolean(user),
                searchQuery,
                setSearchQuery,
                login,
                signup,
                logout,
                refreshUser
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};
