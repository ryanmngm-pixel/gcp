import { ArrowRight } from "lucide-react";
import InteriorPage from "../components/InteriorPage";
import RegistrationForm from "../components/RegistrationForm";
import "./Registration.css";

export default function Volunteer() {
  return (
    <InteriorPage
      eyebrow="VOLUNTEER IN GUATEMALA"
      title="Come build with us."
      description="Join a service trip and help build homes, bunk beds, and playgrounds alongside local communities."
      photo={{ id: "volunteer_hero", url: "/gcp/volunteer.jpg", alt: "Photograph from a GCP volunteer service trip" }}
    >
      <div className="gr-intro">
        <div className="interior-card gcp-field-note">
          <span className="eyebrow">NEXT SERVICE TRIP</span>
          <h2>February 13–22, 2027</h2>
          <p>$2,000 per volunteer covers meals, lodging, transportation in Guatemala, and project materials. A $500 deposit holds your spot. Another trip is planned for summer 2027, with dates to be announced.</p>
        </div>
        <div className="interior-card">
          <h2>Just have a question?</h2>
          <p>This form is for registering for a trip. For anything else, send the team a message.</p>
          <a className="interior-link" href="/contact">Contact us <ArrowRight size={17} /></a>
        </div>
      </div>
      <RegistrationForm />
    </InteriorPage>
  );
}
