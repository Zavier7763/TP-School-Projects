import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

import AppHeader from "../components/AppHeader";
import SearchProfileCard from "../components/SearchProfileCard";

import "../styles/SearchProfilePage.css";

const API = "http://localhost:5050";

const SearchProfilesPage = () => {
    const navigate = useNavigate();
    const { currentUserId, role, isInitializing } = useAuth();

    const [users, setUsers] = useState([]);
    const [search, setSearch] = useState("");

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        if (isInitializing) return;
        if (!currentUserId || !role) {
            navigate("/login");
            return;
        }
    }, [isInitializing, currentUserId, role, navigate]);

    useEffect(() => {
        let isMounted = true;

        async function load() {
            setLoading(true);
            setError("");

            try {
                const res = await fetch(`${API}/users`);
                if (!res.ok) throw new Error("Failed to load users.");

                const data = await res.json();
                if (!isMounted) return;

                setUsers(data);
            } catch (error) {
                if (!isMounted) return;
                setError(error.message || "Something went wrong.");
            } finally {
                if (!isMounted) return;
                setLoading(false);
            }
        }

        load();
        return () => {
            isMounted = false;
        };
    }, []);

    const filteredPublicUsers = useMemo(() => {
        const q = search.trim().toLowerCase();

        return users
            .filter((user) => user.profileVisibility === "public")
            .filter((user) => (q ? (user.username || "").toLowerCase().includes(q) : true));
    }, [users, search]);

    if (!currentUserId || !role) {
        return null;
    }

    return (
        <>
            <AppHeader showBack backTo="/home" backLabel="Back to main page" />

            <div className="page-bg">
                <div className="search-profile-container">
                    <h1 className="search-profile-title">Search Public Profiles</h1>

                    <input
                        className="search-profile-search"
                        type="text"
                        placeholder="Search by name..."
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                    />

                    {loading && <div className="search-profile-message">Loading profiles…</div>}

                    {!loading && error && (
                        <div className="search-profile-message search-profile-error">
                            <strong>Error:</strong> {error}
                        </div>
                    )}

                    {!loading && !error && filteredPublicUsers.length === 0 && (
                        <div className="search-profile-message">No public profiles found.</div>
                    )}

                    {!loading && !error && filteredPublicUsers.map((user) => (
                        <SearchProfileCard
                            key={user._id}
                            username={user.username}
                            userId={user._id}
                            onView={() => navigate(`/profile/${user._id}`)}
                        />
                    ))}
                </div>
            </div>
        </>
    );
};

export default SearchProfilesPage;
