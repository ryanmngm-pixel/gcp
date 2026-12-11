import { useRef } from "react";
import { ArrowRight, ArrowUpRight, BedDouble, Bus, Quote, Users, UtensilsCrossed } from "lucide-react";

import Reveal from "../components/Reveal";
import EditableText from "../components/EditableText";
import EditableImage from "../components/EditableImage";
import useAutoScroll from "../components/useAutoScroll";
import { useOptionalVisualEditor } from "../dev/VisualEditorContext";
import "./Home.css";

// Ids start with "gh_" so older Studio edits of the previous homepage don't override this copy.
const T = ({ id, label, children }) => <EditableText id={"gh_" + id} label={label} fallback={children} />;
const Photo = ({ id, label, file, alt, className = "" }) => (
  <EditableImage
    id={"gh_" + id}
    label={label}
    fallback={[{ url: "/gcp/home-" + file + ".jpg", alt }]}
    className={"gh-photo " + className}
    parallax={false}
  />
);

const stats = [
  ["600+", "Volunteers"],
  ["19+", "Years serving"],
  ["1,200+", "Beds built"],
  ["20+", "Homes & playgrounds"],
];

const projects = [
  ["playground", "Schoolyard Adventure Sets", "We're bringing joy and adventure to rural Guatemalan schools by building playgrounds with swings, monkey bars, and climbing structures. These play spaces give children a safe place to laugh, explore, build friendships, and create lasting childhood memories.", "Children playing on a playground built by GCP volunteers"],
  ["house", "Building Homes. Changing Lives. Creating Hope.", "Join Guatemala Children's Project in building more than just a house. We're creating safe, lasting homes for families in need. Working side by side with local families, our volunteers turn hard work into hope, transforming lives and creating memories that last a lifetime.", "Volunteers and a family in front of their new home"],
  ["bunk", "Building Beds, Creating Dreams", "Every child deserves a safe, comfortable place to sleep and dream. Our volunteers build sturdy, handcrafted bunk beds for children in Guatemala, providing more than just a good night's rest. Each bed brings comfort, dignity, and a little more joy into a child's life.", "Volunteers carrying bunk beds up a hillside"],
  ["beyond", "Beyond the Projects", "Beyond our service projects, experience the beauty and culture of Guatemala. Explore colorful markets, discover ancient ruins, enjoy breathtaking scenery, and create unforgettable memories and friendships along the way.", "A family overlooking Lake Atitlán"],
];

const included = [
  [BedDouble, "Housing", "Beds, linens, towels and food, included."],
  [Users, "Small groups", "Never more than 8 volunteers per guide, every time."],
  [UtensilsCrossed, "Meals", "Savor local dinners, team up for breakfast, pack your daily trail lunch, and enjoy snacks anytime."],
  [Bus, "Transportation", "All group airport transfers and project excursions, from the moment you land until departure."],
];

const moments = [
  ["airport", "Volunteers arriving at the airport in Guatemala"],
  ["street-carpet", "A colorful street carpet in Guatemala"],
  ["kids", "A volunteer with smiling children"],
  ["lake", "Volunteers at a lookout over the lake"],
  ["carrying-beds", "Volunteers carrying bunk bed parts through the corn fields"],
  ["boy", "A boy in Guatemala"],
  ["van", "Volunteers riding in the van"],
];

const steps = [
  ["Discover Your Adventure", "Explore our upcoming Guatemala volunteer trips and discover how you can make a lasting difference through meaningful service, cultural experiences, and unforgettable adventures."],
  ["Reserve Your Spot", "Choose your preferred trip dates, complete your registration, and secure your place. We'll guide you through the process and answer any questions along the way."],
  ["Get Ready for Guatemala", "We'll provide everything you need to prepare, including travel details, packing recommendations, project information, and helpful tips to make your trip stress-free."],
  ["Serve, Explore & Connect", "Join our experienced team as we build homes, bunk beds, and playgrounds, connect with local families, and explore Guatemala's incredible beauty and culture."],
];

const testimonials = [
  ["abby", "Abby A.", "An awesome experience", "This was an awesome experience!! Everyone there was so kind and helpful. I learned so many new skills, and we were able to build bunk beds and a swing set for the kids. It was so much fun to meet the kids and play with them. My group was the best, and I had a great time!!"],
  ["kjirsten", "Kjirsten F.", "It only took a week", "In just one week we built a home for a family without one, 12 triple bunk beds for families who were in desperate need, and a play set for a small school that was trying hard to improve. It was such a rewarding trip and I met truly amazing people. I have been twice and would highly recommend this group to people who want to make a difference."],
];

export default function Home() {
  const strip = useRef(null);
  const editor = useOptionalVisualEditor();
  // Still while editing in the Studio, so photos are easy to click
  useAutoScroll(strip, !(editor && !editor.readOnly));
  return (
    <div className="gh">
      {/* HERO */}
      <section className="gh-hero">
        <Photo id="hero_photo" label="Hero photograph" file="sunrise" alt="Sunrise over the mountains of Guatemala" className="gh-hero-photo" />
        <div className="gh-hero-content">
          <img className="gh-hero-badge" src="/gcp/logo-badge.png" alt="Guatemala Children's Project logo" width="200" height="200" />
          <div>
          <Reveal>
            <span className="gh-eyebrow gh-eyebrow-light"><T id="hero_eyebrow" label="Hero eyebrow">Guatemala Children's Project</T></span>
            <h1>
              <T id="hero_title_1" label="Hero headline, line 1">Building futures</T>
              <br />
              <em><T id="hero_title_2" label="Hero headline, line 2">one child at a time.</T></em>
            </h1>
          </Reveal>
          <Reveal delay={150}>
            <div className="gh-actions">
              <a className="gh-button" href="/volunteer"><T id="hero_button" label="Hero button">Join a service trip</T><ArrowUpRight size={17} /></a>
              <a className="gh-link gh-link-light" href="#who-we-are"><T id="hero_link" label="Hero link">Who we are</T><ArrowRight size={17} /></a>
            </div>
          </Reveal>
          </div>
        </div>
      </section>

      {/* WHO WE ARE */}
      <section className="gh-section gh-who" id="who-we-are">
        <div className="gh-container gh-split">
          <Reveal>
            <span className="gh-eyebrow"><T id="who_eyebrow" label="Who we are eyebrow">Who we are</T></span>
            <h2><T id="who_title" label="Who we are headline">Uncover the stories hidden in every landscape.</T></h2>
            <p className="gh-lead"><T id="who_text_1" label="Who we are paragraph 1">At Guatemala Children's Project, we believe changing the world begins with changing one life at a time. We bring together small groups of volunteers who share a passion for serving others, creating meaningful connections, and making a lasting difference.</T></p>
            <p><T id="who_text_2" label="Who we are paragraph 2">With experienced guides, breathtaking locations, and carefully planned service projects, we make it easy to step outside your everyday life and experience something extraordinary.</T></p>
            <p className="gh-pull"><T id="who_pull" label="Who we are closing line">Come ready to change lives. You may discover that the life most changed is your own.</T></p>
            <a className="gh-link" href="/about"><T id="who_link" label="Who we are link">Our story</T><ArrowRight size={17} /></a>
          </Reveal>
          <Reveal delay={120}>
            <Photo id="who_photo" label="Who we are photograph" file="builder" alt="A volunteer sitting on the frame of a new home above Lake Atitlán" className="gh-tall" />
          </Reveal>
        </div>

        <div className="gh-container">
          <div className="gh-stats">
            {stats.map(([value, label], i) => (
              <Reveal key={label} delay={i * 80}>
                <strong><T id={"stat_value_" + i} label={"Stat " + (i + 1) + " number"}>{value}</T></strong>
                <span><T id={"stat_label_" + i} label={"Stat " + (i + 1) + " label"}>{label}</T></span>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* PROJECTS */}
      <section className="gh-section gh-projects">
        <div className="gh-container">
          <Reveal className="gh-heading">
            <span className="gh-eyebrow"><T id="projects_eyebrow" label="Projects eyebrow">Our projects</T></span>
            <h2><T id="projects_title" label="Projects headline">Discover what awaits beyond the path.</T></h2>
            <p><T id="projects_text" label="Projects description">From remote mountain villages to life-changing service projects, discover meaningful adventures that inspire connection, create lasting memories, and change lives, one person at a time.</T></p>
          </Reveal>

          <div className="gh-project-list">
            {projects.map(([file, title, text, alt], i) => (
              <Reveal key={file} className="gh-project">
                <Photo id={"project_photo_" + i} label={title + " photograph"} file={file} alt={alt} />
                <div className="gh-project-copy">
                  <span className="gh-number">0{i + 1}</span>
                  <h3><T id={"project_title_" + i} label={"Project " + (i + 1) + " title"}>{title}</T></h3>
                  <p><T id={"project_text_" + i} label={"Project " + (i + 1) + " description"}>{text}</T></p>
                  <a className="gh-link" href="/galleries"><T id={"project_link_" + i} label={"Project " + (i + 1) + " link"}>See it in the gallery</T><ArrowRight size={17} /></a>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* WHAT'S INCLUDED */}
      <section className="gh-section gh-included">
        <div className="gh-container">
          <Reveal className="gh-heading">
            <span className="gh-eyebrow gh-eyebrow-light"><T id="included_eyebrow" label="Included eyebrow">What's included</T></span>
            <h2><T id="included_title" label="Included headline">What makes our experience different.</T></h2>
            <p><T id="included_text" label="Included description">More than just a volunteer trip, we offer a fully planned, hands-on experience that combines meaningful service, authentic cultural connections, and unforgettable adventures, all while making a lasting difference in the lives of Guatemalan children and families.</T></p>
          </Reveal>
          <div className="gh-included-grid">
            {included.map(([Icon, title, text], i) => (
              <Reveal key={title} delay={i * 80}>
                <article>
                  <Icon size={26} strokeWidth={1.6} aria-hidden="true" />
                  <h3><T id={"included_title_" + i} label={"Included item " + (i + 1) + " title"}>{title}</T></h3>
                  <p><T id={"included_text_" + i} label={"Included item " + (i + 1) + " text"}>{text}</T></p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* EXPERIENCE */}
      <section className="gh-section gh-moments">
        <div className="gh-container gh-moments-head">
          <Reveal>
            <span className="gh-eyebrow"><T id="moments_eyebrow" label="Experience eyebrow">Experience</T></span>
            <h2><T id="moments_title" label="Experience headline">See what the journey feels like.</T></h2>
          </Reveal>
          <Reveal delay={100}>
            <p><T id="moments_text" label="Experience description">Every photo captures part of the journey: the people, places, and moments that make every project worth remembering.</T></p>
            <a className="gh-link" href="/galleries"><T id="moments_link" label="Experience link">See more moments</T><ArrowRight size={17} /></a>
          </Reveal>
        </div>
        <div className="gh-moments-strip" ref={strip} tabIndex={0} aria-label="Trip photographs, scroll sideways for more">
          {moments.map(([file, alt], i) => (
            <Photo key={file} id={"moment_" + i} label={"Experience photo " + (i + 1)} file={file} alt={alt} className={i % 3 === 1 ? "gh-moment gh-moment-wide" : "gh-moment"} />
          ))}
        </div>
      </section>

      {/* TEAM */}
      <section className="gh-section gh-team">
        <div className="gh-container gh-split gh-split-reverse">
          <Reveal>
            <Photo id="team_photo" label="Team photograph" file="hands" alt="Volunteers and children with their hands together in a circle" className="gh-tall" />
          </Reveal>
          <Reveal delay={120}>
            <span className="gh-eyebrow"><T id="team_eyebrow" label="Team eyebrow">Our team</T></span>
            <h2><T id="team_title" label="Team headline">Meet the people behind the journey.</T></h2>
            <p className="gh-lead"><T id="team_text_1" label="Team paragraph 1">Behind every Guatemala Children's Project journey is a dedicated team of passionate volunteers and leaders who believe in the power of service, connection, and making a difference. From planning each trip to working alongside local families, our team brings experience, compassion, and a genuine love for the people of Guatemala.</T></p>
            <p><T id="team_text_2" label="Team paragraph 2">We come from different backgrounds, but share a common purpose: to improve lives, build lasting friendships, and create meaningful experiences that go far beyond the projects themselves. Together, we're not just building homes, bunk beds, and playgrounds. We're building relationships, strengthening communities, and creating memories that last a lifetime.</T></p>
            <a className="gh-link" href="/about"><T id="team_link" label="Team link">Meet the board</T><ArrowRight size={17} /></a>
          </Reveal>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="gh-section gh-steps">
        <div className="gh-container">
          <Reveal className="gh-heading">
            <span className="gh-eyebrow"><T id="steps_eyebrow" label="How it works eyebrow">How it works</T></span>
            <h2><T id="steps_title" label="How it works headline">From planning to the first step.</T></h2>
            <p><T id="steps_text" label="How it works description">Choose your volunteer trip, and we'll take care of the details, from accommodations and meals to transportation and meaningful service projects. All you need to do is arrive ready to serve, explore, and make unforgettable memories.</T></p>
          </Reveal>
          <ol className="gh-step-list">
            {steps.map(([title, text], i) => (
              <li key={title}>
                <Reveal delay={i * 80}>
                  <span className="gh-number">0{i + 1}</span>
                  <h3><T id={"step_title_" + i} label={"Step " + (i + 1) + " title"}>{title}</T></h3>
                  <p><T id={"step_text_" + i} label={"Step " + (i + 1) + " text"}>{text}</T></p>
                </Reveal>
              </li>
            ))}
          </ol>
          <Reveal className="gh-center">
            <a className="gh-button" href="/volunteer"><T id="steps_button" label="How it works button">Plan your experience</T><ArrowUpRight size={17} /></a>
          </Reveal>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="gh-section gh-voices">
        <div className="gh-container">
          <Reveal className="gh-heading">
            <span className="gh-eyebrow"><T id="voices_eyebrow" label="Testimonials eyebrow">Testimonials</T></span>
            <h2><T id="voices_title" label="Testimonials headline">The memories speak for themselves.</T></h2>
            <p><T id="voices_text" label="Testimonials description">Honest reflections from volunteers who experienced the joy of serving others, built meaningful connections, and discovered how one trip to Guatemala can create memories that last a lifetime.</T></p>
          </Reveal>
          <div className="gh-voice-list">
            {testimonials.map(([file, name, title, quote], i) => (
              <Reveal key={file} delay={i * 100}>
                <figure className="gh-voice">
                  <Photo id={"voice_photo_" + i} label={name + " photograph"} file={file} alt={"Photo from " + name + "'s trip"} />
                  <div className="gh-voice-copy">
                    <Quote size={28} aria-hidden="true" />
                    <h3><T id={"voice_title_" + i} label={"Testimonial " + (i + 1) + " title"}>{title}</T></h3>
                    <blockquote><T id={"voice_quote_" + i} label={"Testimonial " + (i + 1) + " quote"}>{quote}</T></blockquote>
                    <figcaption><T id={"voice_name_" + i} label={"Testimonial " + (i + 1) + " name"}>{name}</T></figcaption>
                  </div>
                </figure>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* CLOSING */}
      <section className="gh-closing">
        <Photo id="closing_photo" label="Closing photograph" file="house" alt="Volunteers and a family celebrating a finished home" className="gh-closing-photo" />
        <div className="gh-container gh-closing-content">
          <Reveal>
            <h2>
              <T id="closing_title_1" label="Closing headline, line 1">Come ready to change lives.</T>
              <br />
              <em><T id="closing_title_2" label="Closing headline, line 2">Leave changed yourself.</T></em>
            </h2>
            <div className="gh-actions gh-center">
              <a className="gh-button" href="/volunteer"><T id="closing_button" label="Closing button">Join a service trip</T><ArrowUpRight size={17} /></a>
              <a className="gh-link gh-link-light" href="/donate"><T id="closing_link" label="Closing link">Support a family</T><ArrowRight size={17} /></a>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
