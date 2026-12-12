import React, { createContext, useContext, useState, useEffect, useRef } from "react";

const AuthContext = createContext();

const AuthProvider = ({ children }) => {
    const [currentUserId, setCurrentUserId] = useState(() => {
        return localStorage.getItem("currentUserId") || null;
    });
    const [token, setToken] = useState(() => {
        return localStorage.getItem("authToken") || null;
    });
    const [role, setRole] = useState(null);
    const [isInitializing, setIsInitializing] = useState(true);
    const logoutTimerRef = useRef(null);

    const decodeJwt = (token) => {
        try {
            const parts = String(token).split(".");
            if (parts.length !== 3) return null;
            const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
            const json = atob(base64);
            return JSON.parse(json);
        } catch (_) {
            return null;
        }
    };

    const getExpiryMs = (token) => {
        const payload = decodeJwt(token);
        if (!payload || !payload.exp) return null;
        return payload.exp * 1000;
    };

    const scheduleLogoutFromToken = (token) => {
        if (logoutTimerRef.current) {
            clearTimeout(logoutTimerRef.current);
            logoutTimerRef.current = null;
        }
        if (!token) return;
        const expMs = getExpiryMs(token);
        if (!expMs) return;
        const delay = expMs - Date.now();
        if (delay <= 0) {
            logout();
            try {
                window.location.replace("/login");
            } catch (_) { }
            return;
        }
        logoutTimerRef.current = setTimeout(() => {
            logout();
            try {
                window.location.replace("/login");
            } catch (_) { }
        }, delay);
    }

    useEffect(() => {
        if (currentUserId) {
            localStorage.setItem("currentUserId", currentUserId);
        } else {
            localStorage.removeItem("currentUserId");
        }
    }, [currentUserId]);

    useEffect(() => {
        if (token) {
            localStorage.setItem("authToken", token);
        } else {
            localStorage.removeItem("authToken");
        }
        scheduleLogoutFromToken(token);
        if (token) {
            const payload = decodeJwt(token);
            setRole(payload?.role || null);
        } else {
            setRole(null);
        }
    }, [token]);

    useEffect(() => {
        if (token && currentUserId) {
            const payload = decodeJwt(token);
            const tokenUserId = payload?.userId || payload?.sub;

            if (tokenUserId && tokenUserId !== currentUserId) {
                console.warn("Token/userId mismatch detected. Logging out.");
                logout();
                setIsInitializing(false);
                return;
            }

            const expMs = getExpiryMs(token);
            if (expMs && expMs <= Date.now()) {
                logout();
                try {
                    window.location.replace("/login");
                } catch (_) { }
                setIsInitializing(false);
                return;
            }
        }

        setIsInitializing(false);

        return () => {
            if (logoutTimerRef.current) {
                clearTimeout(logoutTimerRef.current);
                logoutTimerRef.current = null;
            }
        };
    }, []);

    const login = (userId, jwtToken) => {
        setCurrentUserId(userId);
        setToken(jwtToken || null);
        if (jwtToken) {
            const payload = decodeJwt(jwtToken);
            setRole(payload?.role || null);
        } else {
            setRole(null);
        }
    };

    const logout = () => {
        setCurrentUserId(null);
        setToken(null);
        setRole(null);
        if (logoutTimerRef.current) {
            clearTimeout(logoutTimerRef.current);
            logoutTimerRef.current = null;
        }
    };

    return (
        <AuthContext.Provider value={{ currentUserId, token, role, isInitializing, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error("useAuth must be used within AuthProvider");
    }
    return context;
}

export { AuthProvider, useAuth };
