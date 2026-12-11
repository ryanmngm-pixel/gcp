import { ArrowRight } from "lucide-react";
import InteriorPage from "../components/InteriorPage";
import InquiryForm from "../components/InquiryForm";
import TripDates from "../components/TripDates";
import { usePublishedTrips } from "../siteData";

export default function Volunteer() {
  const trips = usePublishedTrips();

  return (
    <InteriorPage
      eyebrow="VOLUNTEER IN GUATEMALA"
      title="Come build with us."
      description="Join a service trip and help build homes, bunk beds, and playgrounds alongside local communities."
      photo={{ id: "volunteer_hero", url: "/gcp/volunteer.jpg", alt: "Photograph from a GCP volunteer service trip" }}
    >
      <div className="gcp-contact-layout">
        <article className="interior-card">
          <h2>Interested in a trip?</h2>
          <p>Tell us a little about yourself and any questions you have. The team will get back to you with trip details and a link to register.</p>
          <InquiryForm kind="volunteer" />
        </article>
        <aside className="interior-card gcp-field-note">
          <TripDates trips={trips} />
          <a className="interior-link" href="/news/what-we-tell-you-before-day-one">What to expect before you go <ArrowRight size={17} /></a>
        </aside>
      </div>
    </InteriorPage>
  );
}
