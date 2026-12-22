
import getDisplayPrice from "./getDisplayPrice.js";
import { useNavigate } from "react-router-dom";

function VenueCard({ venue }) {
  const photo = venue.photos?.[0];
  const venueId = venue._id || venue.id;
  const navigate = useNavigate()

  return (
    // <Link className="venue-card-link" to={`/venues/${venueId}`}>
      <article className="venue-card" onClick={() => {navigate(`/venues/${venueId}`)}}>
        <div className="venue-card__photo">
          {photo ? (
            <img src={photo} alt={venue.name || "Venue"} />
          ) : (
            <div
              className="venue-card__photo-fallback"
              aria-label="Venue photo unavailable"
            >
              <span aria-hidden="true">BMV</span>
            </div>
          )}
        </div>

        <div className="venue-card__body">
          <h2 className="venue-card__name">{venue.name}</h2>
          <p className="venue-card__location">
            {[venue.location, venue.state].filter(Boolean).join(", ")}
          </p>
          <p className="venue-card__description">{venue.description}</p>
          <p className="venue-card__price">{getDisplayPrice(venue)}</p>
        </div>
      </article>
    // </Link>
  );
}

export default VenueCard;
