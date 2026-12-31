import { useEffect } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { ArticleCard } from "./News";
import { bodyToBlocks, formatDate, readingMinutes, usePublishedArticles } from "../siteData";
import "./News.css";

function setMeta(title, description, index) {
  document.title = title + " | Guatemala Children's Project";
  document.querySelector('meta[name="description"]')?.setAttribute("content", description);
  document.querySelector('meta[name="robots"]')?.setAttribute("content", index ? "index, follow, max-image-preview:large" : "noindex");
}

export default function Article() {
  const slug = window.location.pathname.split("/")[2];
  const articles = usePublishedArticles();
  const article = articles?.find((a) => a.slug === slug);

  useEffect(() => {
    if (!articles) return;
    if (article) setMeta(article.title, article.dek || article.title, true);
    else setMeta("Page not found", "This article doesn’t exist or has been removed.", false);
  }, [articles, article]);

  if (!articles) return <div className="gcp-article-loading" aria-busy="true" />;

  if (!article) {
    return (
      <section className="not-found container">
        <span className="eyebrow">ARTICLE NOT FOUND</span>
        <h1>This article isn’t here anymore.</h1>
        <p>It may have been removed or renamed.</p>
        <a className="button button-dark" href="/news">Back to the Journal</a>
      </section>
    );
  }

  const isGuide = article.section === "guide";
  const more = articles.filter((a) => a !== article && (a.section === "guide") === isGuide).slice(0, 3);

  return (
    <>
      <article className="gcp-article">
        <header className="gcp-article-head">
          <a className="interior-link gcp-article-back" href="/news">
            <ArrowLeft size={17} aria-hidden="true" /> Journal
          </a>
          <p className="gcp-news-meta">
            {article.category && <span>{article.category}</span>}
            {article.date && <span><time dateTime={article.date}>{formatDate(article.date)}</time></span>}
            <span>{readingMinutes(article.body)} min read</span>
          </p>
          <h1>{article.title}</h1>
          {article.dek && <p className="gcp-article-dek">{article.dek}</p>}
          <p className="gcp-article-byline">By {article.author || "Guatemala Children’s Project"}</p>
        </header>

        {article.image && (
          <div className="gcp-article-photo">
            <img src={article.image} alt={article.imageAlt || ""} />
          </div>
        )}

        <div className="gcp-article-body">
          {bodyToBlocks(article.body).map((block, index) =>
            block.h ? <h2 key={index}>{block.h}</h2> : <p key={index}>{block}</p>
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

      {more.length > 0 && (
        <section className="gcp-news-section gcp-article-more" aria-labelledby="more-title">
          <header className="gcp-news-section-head">
            <h2 id="more-title">{isGuide ? "More before your trip" : "More from past trips"}</h2>
          </header>
          <div className="gcp-news-grid">
            {more.map((a) => <ArticleCard key={a.slug} article={a} />)}
          </div>
        </section>
      )}
    </>
  );
}
