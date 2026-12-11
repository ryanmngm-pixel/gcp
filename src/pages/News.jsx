import { ArrowRight } from "lucide-react";
import InteriorPage from "../components/InteriorPage";
import EditableImage from "../components/EditableImage";
import { useOptionalVisualEditor } from "../dev/VisualEditorContext";
import { formatDate, guides, readingMinutes, reports } from "../news";
import "./News.css";

export function ArticleCard({ article, featured = false }) {
  const editor = useOptionalVisualEditor();
  const editing = Boolean(editor && !editor.readOnly);

  return (
    <article className={`gcp-news-card${featured ? " is-featured" : ""}${editing ? " is-editing" : ""}`} id={article.slug}>
      <EditableImage
        id={"news_" + article.slug}
        label={article.title + " photograph"}
        fallback={[{ url: article.image, alt: article.imageAlt ?? article.title }]}
        className="gcp-news-image"
        parallax={false}
      />
      <div className="gcp-news-text">
        <p className="gcp-news-meta">
          <span>{article.category}</span>
          <span>{article.date ? formatDate(article.date) : readingMinutes(article) + " min read"}</span>
        </p>
        <h3>
          <a href={"/news/" + article.slug}>{article.title}</a>
        </h3>
        <p>{article.dek}</p>
        <span className="interior-link" aria-hidden="true">
          Read {article.date ? "the report" : "the guide"} <ArrowRight size={17} />
        </span>
      </div>
    </article>
  );
}

export default function News() {
  const [lead, ...rest] = guides;

  return (
    <InteriorPage
      eyebrow="NEWS"
      title="Know what to expect."
      description="Guides for your first service trip, plus reports and fundraisers from past years in Guatemala."
      photo={{ id: "news_hero", url: "/gcp/gallery.jpg", alt: "Volunteers building a home on a GCP service trip" }}
    >
      <section className="gcp-news-section" aria-labelledby="guides-title">
        <header className="gcp-news-section-head">
          <h2 id="guides-title">Before your trip</h2>
          <p>Short reads from the team for anyone thinking about joining a service trip: how we prepare you, what to pack, and what the week is really like.</p>
        </header>
        <ArticleCard article={lead} featured />
        <div className="gcp-news-grid">
          {rest.map((article) => <ArticleCard key={article.slug} article={article} />)}
        </div>
      </section>

      <section className="gcp-news-section" aria-labelledby="reports-title">
        <header className="gcp-news-section-head">
          <h2 id="reports-title">From past trips</h2>
          <p>Trip reports and fundraisers from the Guatemala Children’s Project archive.</p>
        </header>
        <div className="gcp-news-grid">
          {reports.map((article) => <ArticleCard key={article.slug} article={article} />)}
        </div>
      </section>
    </InteriorPage>
  );
}
