import { ArrowRight } from "lucide-react";
import InteriorPage from "../components/InteriorPage";
import RegistrationForm from "../components/RegistrationForm";
import "./Registration.css";

// Not in the menu or the sitemap: the team sends this link to volunteers who have been in touch
export default function Register() {
  return (
    <InteriorPage
      eyebrow="TRIP REGISTRATION"
      title="Register for a service trip."
      description="Complete this form to hold your spot on the next Guatemala Children’s Project service trip."
      photo={{ id: "register_hero", url: "/gcp/volunteer.jpg", alt: "Photograph from a GCP volunteer service trip" }}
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
