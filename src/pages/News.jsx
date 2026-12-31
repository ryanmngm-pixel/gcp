import { ArrowRight } from "lucide-react";
import InteriorPage from "../components/InteriorPage";
import { formatDate, readingMinutes, usePublishedArticles } from "../siteData";
import "./News.css";

export function ArticleCard({ article, featured = false }) {
  return (
    <article className={`gcp-news-card${featured ? " is-featured" : ""}`}>
      <div className="gcp-news-image">
        {article.image && <img src={article.image} alt={article.imageAlt || ""} loading="lazy" />}
      </div>
      <div className="gcp-news-text">
        <p className="gcp-news-meta">
          <span>{article.category}</span>
          <span>{article.date ? formatDate(article.date) : readingMinutes(article.body) + " min read"}</span>
        </p>
        <h3>
          <a href={"/news/" + article.slug}>{article.title}</a>
        </h3>
        <p>{article.dek}</p>
        <span className="interior-link" aria-hidden="true">
          Read more <ArrowRight size={17} />
        </span>
      </div>
    </article>
  );
}

export default function News() {
  const articles = usePublishedArticles();
  const guides = articles?.filter((a) => a.section === "guide") ?? [];
  const reports = articles?.filter((a) => a.section !== "guide") ?? [];
  const [lead, ...rest] = guides;

  return (
    <InteriorPage
      eyebrow="JOURNAL"
      title="Know what to expect."
      description="Guides for your first service trip, plus reports and fundraisers from past years in Guatemala."
      photo={{ id: "news_hero", url: "/gcp/gallery.jpg", alt: "Volunteers building a home on a GCP service trip" }}
    >
      {/* Articles come from the Studio's News editor, so they're left out of the page text editor */}
      <div className="gcp-news-list" aria-busy={!articles}>
        {lead && (
          <section className="gcp-news-section" aria-labelledby="guides-title">
            <header className="gcp-news-section-head">
              <h2 id="guides-title">Before your trip</h2>
              <p>Short reads from the team for anyone thinking about joining a service trip: how we prepare you, what to pack, and what the week is really like.</p>
            </header>
            <ArticleCard article={lead} featured />
            {rest.length > 0 && (
              <div className="gcp-news-grid">
                {rest.map((article) => <ArticleCard key={article.slug} article={article} />)}
              </div>
            )}
          </section>
        )}

        {reports.length > 0 && (
          <section className="gcp-news-section" aria-labelledby="reports-title">
            <header className="gcp-news-section-head">
              <h2 id="reports-title">From past trips</h2>
              <p>Trip reports and fundraisers from the Guatemala Children’s Project archive.</p>
            </header>
            <div className="gcp-news-grid">
              {reports.map((article) => <ArticleCard key={article.slug} article={article} />)}
            </div>
          </section>
        )}

        {articles?.length === 0 && <p className="gcp-news-empty">New articles are on the way. Check back soon.</p>}
      </div>
    </InteriorPage>
  );
}
