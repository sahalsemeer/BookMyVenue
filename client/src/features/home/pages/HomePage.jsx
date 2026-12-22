import { useEffect, useState } from "react";
import VenueCard from "../../../components/venue/VenueCard.jsx";
import { Spinner } from "../../../components/ui/index.js";
import SiteNavbar from "../../../components/layout/SiteNavbar.jsx";
import api from "../../../services/api.js";

function HomePage() {
  const [venues, setVenues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadVenues() {
      try {
        const response = await api.get("/venues");
        const venueList = Array.isArray(response.data)
          ? response.data
          : response.data?.venue;

        if (!Array.isArray(venueList)) {
          throw new Error("The venues response did not contain a venue list.");
        }

        setVenues(venueList);
      } catch (err) {
        console.error("Error fetching venues:", err);
        setError("Failed to load venues. Please try again later.");
      } finally {
        setLoading(false);
      }
    }

    loadVenues();
  }, []);

  return (
    <div className="app-shell">
      <SiteNavbar />

      <main className="content-container venues-main">
        <div className="venues-heading">
          <div>
            <p className="eyebrow">Find your perfect space</p>
            <h1>Venues</h1>
          </div>
        </div>
        {loading && (
          <div className="status-panel">
            <Spinner label="Loading venues" />
            <p>Loading venues…</p>
          </div>
        )}
        {!loading && error && (
          <p className="venues-error" role="alert">
            {error}
          </p>
        )}
        {!loading && !error && venues.length === 0 && (
          <p>No venues are available yet.</p>
        )}
        {!loading && venues.length > 0 && (
          <div className="venue-grid">
            {venues.map((venue) => (
              <VenueCard key={venue._id || venue.id} venue={venue} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default HomePage;
