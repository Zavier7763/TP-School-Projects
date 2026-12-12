import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

import AppHeader from "../components/AppHeader";
import AuthCard from "../components/AuthCard";

const API = "http://localhost:5050";

const LoginPage = () => {
    const navigate = useNavigate();
    const { login } = useAuth();

    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");

    async function handleSubmit(event) {
        event.preventDefault();
        setError("");

        try {
            const res = await fetch(`${API}/auth/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ username: username.trim(), password })
            });
            const data = await res.json();
            if (!res.ok) {
                throw new Error(data?.error || "Login failed.");
            }

            const { token, user } = data;
            if (!token || !user?._id) throw new Error("Invalid server response.");

            login(user._id, token);
            navigate("/home");
        } catch (e2) {
            setError(e2.message || "Login failed.");
        }
    }

    return (
        <>
            <AppHeader showAccountMenu={false} />

            <AuthCard
                title="Login"
                footer={
                    <>
                        Don&apos;t have an account?{" "}
                        <a href="/register" onClick={(event) => { event.preventDefault(); navigate("/register"); }}>
                            Register
                        </a>
                    </>
                }
            >
                <form className="auth-form" onSubmit={handleSubmit}>
                    <label htmlFor="username">Username</label>
                    <input
                        id="username"
                        type="text"
                        value={username}
                        onChange={(event) => setUsername(event.target.value)}
                        required
                    />

                    <label htmlFor="password">Password</label>
                    <input
                        id="password"
                        type="password"
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        required
                    />

                    <button className="auth-btn primary" type="submit">
                        Login
                    </button>

                    {error ? <div className="auth-error">{error}</div> : null}
                </form>
            </AuthCard>
        </>
    );
};

export default LoginPage;
