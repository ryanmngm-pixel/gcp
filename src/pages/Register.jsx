import { ArrowRight } from "lucide-react";
import InteriorPage from "../components/InteriorPage";
import RegistrationForm from "../components/RegistrationForm";
import TripDates from "../components/TripDates";
import { usePublishedTrips } from "../siteData";
import "./Registration.css";

// Not in the menu or the sitemap: the team sends this link to volunteers who have been in touch
export default function Register() {
  const trips = usePublishedTrips();

  return (
    <InteriorPage
      eyebrow="TRIP REGISTRATION"
      title="Register for a service trip."
      description="Complete this form to hold your spot on an upcoming Guatemala Children’s Project service trip."
      photo={{ id: "register_hero", url: "/gcp/volunteer.jpg", alt: "Photograph from a GCP volunteer service trip" }}
    >
      <div className="gr-intro">
        <div className="interior-card gcp-field-note">
          <TripDates trips={trips} />
        </div>
        <div className="interior-card">
          <h2>Just have a question?</h2>
          <p>This form is for registering for a trip. For anything else, send the team a message.</p>
          <a className="interior-link" href="/contact">Contact us <ArrowRight size={17} /></a>
        </div>
      </div>
      {trips?.length > 0 && <RegistrationForm trips={trips} />}
      {trips?.length === 0 && (
        <p className="gr-closed">Registration is closed until the next trip is scheduled. <a href="/volunteer">Send us a message</a> and we’ll let you know.</p>
      )}
    </InteriorPage>
  );
}
