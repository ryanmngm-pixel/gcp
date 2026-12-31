import { usd } from "../siteData";

// Upcoming trips from the Studio's Trips editor. Kept out of the page text editor (see PageTextLayer).
export default function TripDates({ trips }) {
  if (!trips) return <div className="gcp-trip-dates" aria-busy="true" />;

  if (!trips.length) {
    return (
      <div className="gcp-trip-dates">
        <span className="eyebrow">NEXT SERVICE TRIP</span>
        <h2>Dates coming soon</h2>
        <p>The next trip hasn’t been scheduled yet. Send us a message and we’ll let you know when it is.</p>
      </div>
    );
  }

  return (
    <div className="gcp-trip-dates">
      <span className="eyebrow">{trips.length > 1 ? "UPCOMING SERVICE TRIPS" : "NEXT SERVICE TRIP"}</span>
      {trips.map((trip) => (
        <div className="gcp-trip" key={trip.id}>
          <h2>{trip.dates}{trip.full && <> <span className="gcp-trip-full">Full</span></>}</h2>
          <p>
            {usd(trip.price)} per volunteer.{trip.details ? " " + trip.details : ""}
            {!trip.full && trip.deposit > 0 && ` A ${usd(trip.deposit)} deposit holds your spot.`}
          </p>
        </div>
      ))}
    </div>
  );
}
