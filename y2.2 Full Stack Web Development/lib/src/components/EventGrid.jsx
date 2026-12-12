import EventCard from "./EventCard";
import "../styles/EventGrid.css";

const EventGrid = ({ events, getOrganizerName, bookmarked, toggleBookmark, registeredEventIds = [] }) => {
    return (
        <div className="event-grid">
            {events.map(event => (
                <EventCard
                    key={event._id}
                    event={event}
                    organizer={getOrganizerName(event)}
                    bookmarked={bookmarked.includes(event._id)}
                    toggleBookmark={toggleBookmark}
                    isRegistered={registeredEventIds.includes(event._id)}
                />
            ))}
        </div>
    );
};

export default EventGrid;
