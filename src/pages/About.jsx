import { ArrowRight } from "lucide-react";
import InteriorPage from "../components/InteriorPage";
import EditableImage from "../components/EditableImage";

const board = [
  ["Ken Mangum", "President", "ken-mangum"],
  ["Gordon Wade", "Vice President", "gordon-wade"],
  ["Mike Mangum", "Vice President", "mike-mangum"],
  ["Hugo Zamora Galves", "Board Member", "hugo-zamora"],
  ["Marci Thompson", "Board Member", "marci-thompson"],
];

const faq = [
  ["Do volunteers need to speak Spanish?", "Speaking Spanish is a plus, but it's not required. Our experienced guides are fluent in Spanish, so you can focus on serving others and enjoying the experience without worrying about language barriers."],
  ["What areas of Guatemala will we be serving in?", "Our mission comes to life in the breathtaking Western Highlands, right in the heart of communities surrounding the stunning Lake Atitlán!"],
  ["What should I bring?", "Travel stress-free! All food, accommodations, and program essentials are fully covered by the Guatemala Children's Project. You only need to bring your personal belongings. A custom packing list will be sent to you once you book."],
  ["What will the weather be like?", "The weather in the Lake Atitlán area features beautiful, spring-like conditions year-round, characterized by warm, pleasant days and cool, refreshing evenings, divided primarily into two distinct seasons: the dry season (November to April) and the rainy season (May to October)."],
  ["Who can participate in these volunteer trips?", "Absolutely everyone! Our service trips are designed to be inclusive and accessible across generations. We warmly welcome independent individuals aged 14 and up, as well as families of all ages looking to experience the joy of giving back together."],
];

export default function About() {
  return (
    <InteriorPage
      eyebrow="OUR STORY"
      title="Building a future one child at a time."
      description="Guatemala Children’s Project is a Utah-based nonprofit serving children and families in rural Guatemala."
      photo={{ id: "about_hero", url: "/gcp/story.jpg", alt: "Community life in Guatemala from the GCP archive" }}
    >
      <section className="gcp-about-story">
        <h2>Where every journey begins.</h2>
        <div>
          <p>Guatemala Children’s Project began with a simple desire to make a difference in the lives of others. What started as a small group of friends and family traveling to Guatemala to serve those in need has grown into a community of volunteers united by a passion for helping others.</p>
          <p>Over the years, we’ve built more than homes, bunk beds, and playgrounds. We’ve built lasting relationships, strengthened communities, and created life-changing experiences for both the families we serve and the volunteers who join us.</p>
          <p>Today, our mission remains simple: bring people together through meaningful service, improve lives, and create opportunities for lasting change. Every trip is guided by the same belief that started it all: ordinary people working together can make an extraordinary difference.</p>
        </div>
      </section>

      <section className="gcp-about-story">
        <h2>What sets us apart from the others.</h2>
        <div>
          <p>Meaningful service experiences that bring people together, build lasting connections, and create a positive impact on the lives of Guatemalan families and communities.</p>
        </div>
      </section>

      <div className="interior-grid">
        <article className="interior-card">
          <h2>What we build</h2>
          <p>GCP volunteers join local communities to build homes, bunk beds, and playgrounds. The organization brings groups to Guatemala for hands-on service trips throughout the year.</p>
          <a className="interior-link" href="/galleries">Explore the galleries <ArrowRight size={17} /></a>
        </article>
        <article className="interior-card gcp-field-note">
          <h2>A new home for the Sanchez family</h2>
          <p>After an injury left the family’s father unable to work, their home began to deteriorate. Donations from the St. George community and the work of GCP volunteers helped build them a new one.</p>
          <a className="interior-link" href="/news/sanchez-family-home">Read the project update <ArrowRight size={17} /></a>
        </article>
      </div>

      <section className="gcp-board" id="board">
        <span className="eyebrow">LEADERSHIP</span>
        <h2>Meet the board.</h2>
        <p>Meet the dedicated people behind Guatemala Children’s Project, united by a passion for service, building meaningful connections, and making a lasting difference in the lives of Guatemalan families and communities.</p>
        <div className="gcp-board-grid">
          {board.map(([name, role, slug]) => (
            <article key={slug}>
              <EditableImage id={"board_" + slug} label={name + " portrait"} fallback={[{ url: "/gcp/" + slug + ".jpg", alt: name }]} className="gcp-board-photo" parallax={false} />
              <h3>{name}</h3>
              <p>{role}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="gcp-about-story gcp-faq">
        <div>
          <h2>Good to know before you go.</h2>
          <p>Here’s everything you need to feel prepared.</p>
          <a className="interior-link" href="/contact">Get in touch <ArrowRight size={17} /></a>
        </div>
        <div>
          {faq.map(([question, answer]) => (
            <details key={question}>
              <summary>{question}</summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </section>
    </InteriorPage>
  );
}
