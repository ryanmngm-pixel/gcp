import { ArrowRight } from "lucide-react";
import InteriorPage from "../components/InteriorPage";
import { projectIncludes, projects } from "../projects";
import "./News.css";
import "./Projects.css";

export default function Projects() {
  return (
    <InteriorPage
      eyebrow="OUR PROJECTS"
      title="Discover what awaits beyond the path."
      description="From remote mountain villages to life-changing service projects, discover meaningful adventures that inspire connection, create lasting memories, and change lives, one person at a time."
      photo={{ id: "projects_hero", url: "/gcp/home-kids.jpg", alt: "A volunteer with smiling children" }}
    >
      {projects.map(({ slug, photo, title, intro, alt, body }) => (
        <article className="gcp-project" id={slug} key={slug} aria-labelledby={slug + "-title"}>
          <img src={"/gcp/home-" + photo + ".jpg"} alt={alt} />
          <header>
            <h2 id={slug + "-title"}>{title}</h2>
            <p className="gcp-article-dek">{intro}</p>
          </header>
          <div className="gcp-article-body">
            {body.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            <a className="interior-link" href="/galleries">See it in the gallery <ArrowRight size={17} aria-hidden="true" /></a>
          </div>
        </article>
      ))}

      <div className="interior-grid gcp-project-end">
        <section className="interior-card">
          <h2>What’s included</h2>
          <ul>{projectIncludes.map((item) => <li key={item}>{item}</li>)}</ul>
        </section>
        <section className="interior-card gcp-field-note">
          <h2>Ready to come build with us?</h2>
          <p>See the next trip dates and send us a message. We’ll get back to you with everything you need to join.</p>
          <a className="interior-link" href="/volunteer">Ask about a trip <ArrowRight size={17} aria-hidden="true" /></a>
        </section>
      </div>
    </InteriorPage>
  );
}
