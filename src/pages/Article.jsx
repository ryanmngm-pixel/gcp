import { ArrowLeft, ArrowRight } from "lucide-react";
import EditableImage from "../components/EditableImage";
import { ArticleCard } from "./News";
import { findArticle, formatDate, guides, readingMinutes, reports } from "../news";
import "./News.css";

export default function Article() {
  const article = findArticle(window.location.pathname.split("/")[2]);
  const isGuide = !article.date;
  const more = (isGuide ? guides : reports).filter((a) => a !== article).slice(0, 3);

  return (
    <>
      <article className="gcp-article">
        <header className="gcp-article-head">
          <a className="interior-link gcp-article-back" href="/news">
            <ArrowLeft size={17} aria-hidden="true" /> All news
          </a>
          <p className="gcp-news-meta">
            <span>{article.category}</span>
            {article.date && <span><time dateTime={article.date}>{formatDate(article.date)}</time></span>}
            <span>{readingMinutes(article)} min read</span>
          </p>
          <h1>{article.title}</h1>
          <p className="gcp-article-dek">{article.dek}</p>
          <p className="gcp-article-byline">By {article.author ?? "Guatemala Children’s Project"}</p>
        </header>

        <EditableImage
          id={"news_" + article.slug}
          label={article.title + " photograph"}
          fallback={[{ url: article.image, alt: article.imageAlt ?? article.title }]}
          className="gcp-article-photo"
          parallax={false}
        />

        <div className="gcp-article-body">
          {article.body.map((block) =>
            block.h ? <h2 key={block.h}>{block.h}</h2> : <p key={block}>{block}</p>
          )}
        </div>

        <aside className="gcp-article-cta">
          {isGuide ? (
            <>
              <h2>Ready to come build with us?</h2>
              <p>See the next trip dates and send us a message. We’ll get back to you with everything you need to join.</p>
              <a className="button" href="/volunteer">Ask about a trip <ArrowRight size={17} aria-hidden="true" /></a>
            </>
          ) : (
            <>
              <h2>Help fund the next build.</h2>
              <p>Donations buy the materials for homes, bunk beds, and playgrounds.</p>
              <a className="button" href="/donate">Donate <ArrowRight size={17} aria-hidden="true" /></a>
            </>
          )}
          <a className="interior-link" href="/contact">Ask the team a question <ArrowRight size={17} aria-hidden="true" /></a>
        </aside>
      </article>

      <section className="gcp-news-section gcp-article-more" aria-labelledby="more-title">
        <header className="gcp-news-section-head">
          <h2 id="more-title">{isGuide ? "More before your trip" : "More from past trips"}</h2>
        </header>
        <div className="gcp-news-grid">
          {more.map((a) => <ArticleCard key={a.slug} article={a} />)}
        </div>
      </section>
    </>
  );
}
