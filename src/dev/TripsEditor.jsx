import { useState } from "react";
import { ArrowDown, ArrowUp, Check, Copy, LoaderCircle, Plus, Trash2 } from "lucide-react";
import EditorBar from "./EditorBar";
import { useDraftList } from "./useDraftList";
import { DEFAULT_TRIPS, TRIPS_KEY } from "../siteData";
import "./StudioEditors.css";

function prepare(items) {
  for (const trip of items) {
    if (!trip.dates.trim()) return { error: "Every trip needs its dates. Fill them in or remove the trip." };
    if (!(trip.price > 0)) return { error: `Enter the cost per volunteer for ${trip.dates}.` };
    if (!(trip.deposit >= 0)) return { error: `Enter the deposit for ${trip.dates} (0 if there isn’t one).` };
  }
  const dates = items.map((t) => t.dates.trim().toLowerCase());
  if (new Set(dates).size !== dates.length) return { error: "Two trips have the same dates. Change one so volunteers can tell them apart." };
  return { items: items.map((t) => ({ ...t, dates: t.dates.trim(), details: (t.details ?? "").trim() })) };
}

// Whole dollars only; an empty box stays empty while typing
const dollars = (value) => (value === "" ? "" : Math.max(0, Math.round(Number(value))));

export default function TripsEditor() {
  const draft = useDraftList(TRIPS_KEY, DEFAULT_TRIPS, prepare);
  const [copied, setCopied] = useState(false);
  const link = window.location.origin + "/register";

  if (!draft.items) {
    return (
      <section className="studio-editor">
        {draft.error ? <p role="alert">{draft.error}</p> : <p className="studio-editor-loading"><LoaderCircle size={18} className="studio-spin" /> Loading trips…</p>}
      </section>
    );
  }

  const trips = draft.items;
  const update = (i, field, value) => draft.change(trips.map((t, n) => (n === i ? { ...t, [field]: value } : t)));

  function move(i, step) {
    const next = [...trips];
    [next[i], next[i + step]] = [next[i + step], next[i]];
    draft.change(next);
  }

  function remove(i) {
    if (!window.confirm(`Remove ${trips[i].dates || "this trip"}? When you publish, it comes off the Volunteer page and out of the registration form. Registrations already sent in aren’t affected.`)) return;
    draft.change(trips.filter((_, n) => n !== i));
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Copy this link:", link);
    }
  }

  return (
    <section className="studio-editor">
      <div className="studio-page-heading compact">
        <span className="studio-eyebrow">SERVICE TRIPS</span>
        <h1>Trips.</h1>
        <p>The trips here are shown on the Volunteer page and are the choices in the registration form. Tick “This trip is full” when there are no spots left, and remove a trip once it’s over. Then publish.</p>
      </div>

      <div className="studio-editor-link">
        <div>
          <strong>Registration link to send volunteers</strong>
          <span>{link}</span>
        </div>
        <button type="button" onClick={copy}>{copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />} {copied ? "Copied" : "Copy link"}</button>
      </div>

      <EditorBar draft={draft} />

      <div className="studio-trips">
        {trips.map((trip, i) => (
          <fieldset className="studio-trip" key={trip.id}>
            <legend>{trip.dates || "New trip"}</legend>
            <label>Dates <small>Written the way volunteers should see them</small>
              <input value={trip.dates} placeholder="July 10–19, 2027" onChange={(e) => update(i, "dates", e.target.value)} />
            </label>
            <div className="studio-editor-row">
              <label>Cost per volunteer ($)
                <input type="number" min="1" step="1" inputMode="numeric" value={trip.price} onChange={(e) => update(i, "price", dollars(e.target.value))} />
              </label>
              <label>Deposit to hold a spot ($)
                <input type="number" min="0" step="1" inputMode="numeric" value={trip.deposit} onChange={(e) => update(i, "deposit", dollars(e.target.value))} />
              </label>
            </div>
            <label>What the cost covers <small>Optional</small>
              <textarea rows={2} value={trip.details ?? ""} onChange={(e) => update(i, "details", e.target.value)} />
            </label>
            <label className="studio-trip-full">
              <input type="checkbox" checked={!!trip.full} onChange={(e) => update(i, "full", e.target.checked)} />
              This trip is full <small>Shows FULL next to the dates</small>
            </label>
            <div className="studio-editor-tools">
              <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Move ${trip.dates || "trip"} up`}><ArrowUp size={16} /></button>
              <button type="button" onClick={() => move(i, 1)} disabled={i === trips.length - 1} aria-label={`Move ${trip.dates || "trip"} down`}><ArrowDown size={16} /></button>
              <button type="button" className="is-danger" onClick={() => remove(i)}><Trash2 size={16} aria-hidden="true" /> Remove trip</button>
            </div>
          </fieldset>
        ))}
        {trips.length === 0 && <p className="studio-editor-empty">No trips. Until you add one, the Volunteer page says dates are coming soon and the registration form is closed.</p>}
        <button type="button" className="studio-editor-add" onClick={() => draft.change([...trips, { id: crypto.randomUUID(), dates: "", price: trips.at(-1)?.price ?? 2000, deposit: trips.at(-1)?.deposit ?? 500, details: trips.at(-1)?.details ?? "" }])}>
          <Plus size={17} aria-hidden="true" /> Add a trip
        </button>
      </div>
    </section>
  );
}
