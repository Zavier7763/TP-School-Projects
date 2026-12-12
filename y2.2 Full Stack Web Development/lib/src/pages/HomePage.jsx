import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

import AppHeader from "../components/AppHeader";
import SidePanel from "../components/SidePanel";
import EventGrid from "../components/EventGrid";
import "../styles/HomePage.css";

const API = "http://localhost:5050";

const HomePage = () => {
  const navigate = useNavigate();
  const { currentUserId, role, token, isInitializing } = useAuth();
  const [events, setEvents] = useState([]);
  const [users, setUsers] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [registrations, setRegistrations] = useState([]);

  const [search, setSearch] = useState("");
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [appliedCategories, setAppliedCategories] = useState([]);

  const searchTimeoutRef = useRef(null);

  const [bookmarked, setBookmarked] = useState([]);

  // Track search queries with debounce
  useEffect(() => {
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    if (search.trim() && currentUserId) {
      searchTimeoutRef.current = setTimeout(() => {
        fetch(`${API}/analytics/search`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ userId: currentUserId, query: search.trim() })
        }).catch(err => console.warn("Failed to track search:", err));
      }, 1000); // Wait 1 second after user stops typing
    }

    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, [search, currentUserId]);

  useEffect(() => {
    if (isInitializing) return;
    if (!currentUserId || !role) {
      navigate("/login");
      return;
    }
  }, [isInitializing, currentUserId, role, navigate]);

  useEffect(() => {
    Promise.all([
      fetch(`${API}/events`).then(response => response.json()),
      fetch(`${API}/users`).then(response => response.json()),
      fetch(`${API}/notifications`).then(response => response.json()),
      fetch(`${API}/registrations`).then(response => response.json()),
    ]).then(([events, users, notifications, regs]) => {
      setEvents(events);
      setUsers(users);
      setNotifications(notifications);
      setRegistrations(regs);

      const currentUser = users.find(user => user._id === currentUserId);
      if (currentUser) {
        setBookmarked(currentUser.interestedEvents || []);
      } else {
        setBookmarked([]);
      }
    });
  }, [currentUserId]);

  const getOrganizerName = (event) => {
    if (event?.organisedBy) return event.organisedBy;
    const user = users.find(user => user._id === event?.createdBy);
    return user ? user.username : "Unknown";
  };

  const toggleBookmark = async (eventId) => {
    const isInterested = bookmarked.includes(eventId);

    const updatedInterestedEvents = isInterested
      ? bookmarked.filter(id => id !== eventId)
      : [...bookmarked, eventId];

    setBookmarked(updatedInterestedEvents);

    if (!currentUserId) return;

    await fetch(`${API}/users/${currentUserId}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({
        interestedEvents: updatedInterestedEvents,
      }),
    });
  };

  const applyFilters = () => {
    setAppliedCategories(selectedCategories);

    // Track category clicks
    if (currentUserId && selectedCategories.length > 0) {
      selectedCategories.forEach(category => {
        fetch(`${API}/analytics/category`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ userId: currentUserId, category })
        }).catch(err => console.warn("Failed to track category:", err));
      });
    }
  };

  const filteredEvents = events.filter(event => {
    // Don't show unpublished events to users
    if (event.status === "unpublished") {
      return false;
    }

    const matchesSearch =
      event.title.toLowerCase().includes(search.toLowerCase());

    const interestedFilterOn = appliedCategories.includes("Interested");
    const matchesInterested =
      !interestedFilterOn || bookmarked.includes(event._id);

    const eventCategories = Array.isArray(event.categoryTags)
      ? event.categoryTags
      : [event.categoryTags];

    const realCategories = appliedCategories.filter(
      cat => cat !== "Interested"
    );

    const matchesCategory =
      realCategories.length === 0 ||
      realCategories.some(cat => eventCategories.includes(cat));

    return matchesSearch && matchesInterested && matchesCategory;
  });

  const registeredEventIds = currentUserId
    ? registrations
      .filter(registration => registration.userId === currentUserId)
      .map(registration => registration.eventId)
    : [];

  const filteredNotifications = notifications.filter(notification =>
    registeredEventIds.includes(notification.eventId)
  );

  return (
    <>
      <AppHeader />

      <div className="container">
        <SidePanel
          search={search}
          setSearch={setSearch}
          selectedCategories={selectedCategories}
          setSelectedCategories={setSelectedCategories}
          onApplyFilters={applyFilters}
          notifications={filteredNotifications}
          events={events}
        />

        <div className="main">
          <EventGrid
            events={filteredEvents}
            getOrganizerName={getOrganizerName}
            bookmarked={bookmarked}
            toggleBookmark={toggleBookmark}
            registeredEventIds={registeredEventIds}
          />
        </div>
      </div>
    </>
  );
}

export default HomePage;
