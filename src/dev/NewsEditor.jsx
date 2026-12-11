import { useState } from "react";
import { ArrowDown, ArrowUp, ExternalLink, ImagePlus, LoaderCircle, Plus, Trash2 } from "lucide-react";
import EditorBar from "./EditorBar";
import { useDraftList } from "./useDraftList";
import { uploadPhotos } from "./uploadPhotos";
import { ARTICLES_KEY, DEFAULT_ARTICLES, slugify } from "../siteData";
import "./StudioEditors.css";

const SECTIONS = [
  ["guide", "Before your trip"],
  ["report", "From past trips"],
];

// New articles get their web address from the title the first time they're saved, and keep it after that
function prepare(items) {
  const missing = items.findIndex((a) => !(a.title ?? "").trim());
  if (missing >= 0) return { error: "Every article needs a title. Add one or delete the empty article." };
  const taken = items.map((a) => a.slug).filter(Boolean);
  return {
    items: items.map((a) => {
      if (a.slug) return a;
      const slug = slugify(a.title, taken);
      taken.push(slug);
      return { ...a, slug };
    }),
  };
}

export default function NewsEditor() {
  const draft = useDraftList(ARTICLES_KEY, DEFAULT_ARTICLES, prepare);
  const [selected, setSelected] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");

  if (!draft.items) {
    return (
      <section className="studio-editor">
        {draft.error ? <p role="alert">{draft.error}</p> : <p className="studio-editor-loading"><LoaderCircle size={18} className="studio-spin" /> Loading articles…</p>}
      </section>
    );
  }

  const items = draft.items;
  const index = Math.min(selected, items.length - 1);
  const article = items[index];

  function update(field, value) {
    draft.change(items.map((a, i) => (i === index ? { ...a, [field]: value } : a)));
  }

  function add() {
    const fresh = { slug: "", section: "guide", category: "", date: "", title: "", dek: "", author: "", image: "", imageAlt: "", body: "" };
    draft.change([fresh, ...items]);
    setSelected(0);
  }

  function remove() {
    if (!window.confirm(`Delete “${article.title || "Untitled article"}”? It comes off the website when you publish.`)) return;
    draft.change(items.filter((_, i) => i !== index));
    setSelected(Math.max(0, index - 1));
  }

  // Moves within the list; the News page shows each section in this order
  function move(step) {
    const target = index + step;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    [next[index], next[target]] = [next[target], next[index]];
    draft.change(next);
    setSelected(target);
  }

  async function upload(event) {
    const file = event.target.files[0];
    event.target.value = "";
    if (!file) return;
    setUploading(true);
    setUploadError("");
    try {
      const [photo] = await uploadPhotos([file]);
      update("image", photo.url);
    } catch (err) {
      setUploadError(err.message || "That photo couldn’t be uploaded.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <section className="studio-editor">
      <div className="studio-page-heading compact">
        <span className="studio-eyebrow">NEWS</span>
        <h1>Articles.</h1>
        <p>Write, edit, and remove the articles on the News page. Save a draft any time; Publish puts your changes on the website.</p>
      </div>

      <EditorBar draft={draft} />

      <div className="studio-editor-layout">
        <nav className="studio-editor-list" aria-label="Articles">
          <button type="button" className="studio-editor-add" onClick={add}><Plus size={17} aria-hidden="true" /> New article</button>
          {SECTIONS.map(([section, label]) => (
            <div key={section}>
              <h2>{label}</h2>
              {items.map((a, i) => a.section === section && (
                <button type="button" key={i} className={i === index ? "is-active" : ""} aria-current={i === index ? "true" : undefined} onClick={() => setSelected(i)}>
                  <strong>{a.title || "Untitled article"}</strong>
                  <span>{a.slug ? "/news/" + a.slug : "Not saved yet"}</span>
                </button>
              ))}
            </div>
          ))}
          {items.length === 0 && <p>No articles. Select New article to write one.</p>}
        </nav>

        {article && (
          <div className="studio-editor-form" key={index}>
            <div className="studio-editor-tools">
              <button type="button" onClick={() => move(-1)} disabled={index === 0} aria-label="Move up"><ArrowUp size={16} /></button>
              <button type="button" onClick={() => move(1)} disabled={index === items.length - 1} aria-label="Move down"><ArrowDown size={16} /></button>
              {article.slug && (
                <a href={"/news/" + article.slug} target="_blank" rel="noopener noreferrer">View on website <ExternalLink size={14} aria-hidden="true" /></a>
              )}
              <button type="button" className="is-danger" onClick={remove}><Trash2 size={16} aria-hidden="true" /> Delete</button>
            </div>

            <label>Title
              <input value={article.title ?? ""} onChange={(e) => update("title", e.target.value)} placeholder="What to expect on your first trip" required />
            </label>

            <div className="studio-editor-row">
              <label>Section
                <select value={article.section ?? ""} onChange={(e) => update("section", e.target.value)}>
                  {SECTIONS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                </select>
              </label>
              <label>Label <small>Shown above the title, like “Trip report”</small>
                <input value={article.category ?? ""} onChange={(e) => update("category", e.target.value)} />
              </label>
            </div>

            <div className="studio-editor-row">
              <label>Date <small>Optional. Leave empty for guides that don’t go out of date.</small>
                <input type="date" value={article.date ?? ""} onChange={(e) => update("date", e.target.value)} />
              </label>
              <label>Author <small>Optional. Leave empty to credit Guatemala Children’s Project.</small>
                <input value={article.author ?? ""} onChange={(e) => update("author", e.target.value)} />
              </label>
            </div>

            <label>Summary <small>One or two sentences. Shown on the News page and in Google results.</small>
              <textarea rows={3} value={article.dek ?? ""} onChange={(e) => update("dek", e.target.value)} />
            </label>

            <div className="studio-editor-photo">
              <span className="studio-editor-label">Photo</span>
              {article.image ? <img src={article.image} alt="" /> : <div className="studio-editor-photo-empty">No photo</div>}
              <div className="studio-editor-photo-actions">
                <label className="studio-editor-upload">
                  {uploading ? <LoaderCircle size={16} className="studio-spin" aria-hidden="true" /> : <ImagePlus size={16} aria-hidden="true" />}
                  {article.image ? "Replace photo" : "Upload photo"}
                  <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" onChange={upload} disabled={uploading} />
                </label>
                {article.image && <button type="button" onClick={() => update("image", "")}>Remove photo</button>}
              </div>
              {uploadError && <p className="studio-editor-note is-error" role="alert">{uploadError}</p>}
              <label>Photo description <small>For people using screen readers, like “Volunteers building bunk beds”</small>
                <input value={article.imageAlt ?? ""} onChange={(e) => update("imageAlt", e.target.value)} />
              </label>
            </div>

            <label>Article <small>Leave a blank line between paragraphs. Start a line with ## and a space to make a section heading.</small>
              <textarea className="studio-editor-body" rows={22} value={article.body ?? ""} onChange={(e) => update("body", e.target.value)} />
            </label>
          </div>
        )}
      </div>
    </section>
  );
}
