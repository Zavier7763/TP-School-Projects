import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import CreateAccountPage from "./pages/CreateAccountPage.jsx";
import HomePage from "./pages/HomePage.jsx";
import ViewEventPage from "./pages/ViewEventPage.jsx";
import RegistrationPage from "./pages/RegistrationPage.jsx";
import SearchProfilePage from "./pages/SearchProfilePage.jsx";
import ProfilePage from "./pages/ProfilePage.jsx";
import OrganizerDashboardPage from "./pages/OrganizerDashboardPage.jsx";
import OrganizerViewEventPage from "./pages/OrganizerViewEventPage.jsx";
import CreateEventPage from "./pages/CreateEventPage.jsx";
import EditEventPage from "./pages/EditEventPage.jsx";
import CreateFormPage from "./pages/CreateFormPage.jsx";
import EditFormPage from "./pages/EditFormPage.jsx";
import SendNotificationPage from "./pages/SendNotificationPage.jsx";
import EditNotificationPage from "./pages/EditNotificationPage.jsx";
import RecommendationsPage from "./pages/RecommendationsPage.jsx";

const App = () => {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/" element={<LoginPage />} />
          <Route path="/home" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<CreateAccountPage />} />
          <Route path="/event/:eventId" element={<ViewEventPage />} />
          <Route path="/registration/:eventId" element={<RegistrationPage />} />
          <Route path="/search-profiles" element={<SearchProfilePage />} />
          <Route path="/profile/:userId" element={<ProfilePage />} />
          <Route path="/recommendations" element={<RecommendationsPage />} />
          <Route path="/organizer" element={<OrganizerDashboardPage />} />
          <Route path="/organizer/event/:eventId" element={<OrganizerViewEventPage />} />
          <Route path="/events/create" element={<CreateEventPage />} />
          <Route path="/events/create/form" element={<CreateFormPage />} />
          <Route path="/events/edit/:eventId" element={<EditEventPage />} />
          <Route path="/events/:eventId/form/edit" element={<EditFormPage />} />
          <Route path="/notifications/send/:eventId" element={<SendNotificationPage />} />
          <Route path="/notifications/edit/:notificationId" element={<EditNotificationPage />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;