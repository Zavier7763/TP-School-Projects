import React from "react";
import "../styles/SearchProfilePage.css";

const SearchProfileCard = ({ username, onView }) => {
    return (
        <div className="search-profile-card">
            <div className="search-profile-name">{username}</div>
            <button className="search-profile-view-btn" type="button" onClick={onView}>
                View Profile
            </button>
        </div>
    );
};

export default SearchProfileCard;