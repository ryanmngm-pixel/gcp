import { useCallback, useEffect, useState } from "react";
import { getContentRow, publishContent, saveDraft } from "./contentApi";
import { forgetPublished } from "../siteData";

// One shared flag, so the Studio can warn before leaving a section with unsaved edits
let unsaved = false;
export const hasUnsavedChanges = () => unsaved;

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/*
  Edits a list stored under one gcp_content key.
  seed: what the list starts as before it has ever been saved (the site's built-in defaults).
  prepare(items): runs before saving; returns { items } or { error } to stop the save.
*/
export function useDraftList(key, seed, prepare = (items) => ({ items })) {
  const [items, setItems] = useState(null);
  const [published, setPublished] = useState(null);
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let live = true;
    getContentRow(key)
      .then((row) => {
        if (!live) return;
        setItems(structuredClone(Array.isArray(row?.draft) ? row.draft : seed));
        setPublished(Array.isArray(row?.published) ? row.published : null);
      })
      .catch((err) => live && setError(err.message || "Couldn’t load this section. Refresh to try again."));
    return () => { live = false; };
  }, [key, seed]);

  useEffect(() => {
    unsaved = dirty;
    if (!dirty) return;
    const warn = (event) => { event.preventDefault(); event.returnValue = ""; };
    window.addEventListener("beforeunload", warn);
    return () => { window.removeEventListener("beforeunload", warn); unsaved = false; };
  }, [dirty]);

  const change = useCallback((next) => {
    setItems(next);
    setDirty(true);
    setMessage("");
    setError("");
  }, []);

  async function run(publish) {
    if (busy || !items) return;
    const result = prepare(items);
    if (result.error) {
      setError(result.error);
      setMessage("");
      return;
    }
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await saveDraft(key, result.items);
      setItems(result.items);
      if (publish) {
        await publishContent(key);
        setPublished(result.items);
        forgetPublished(key);
      }
      setDirty(false);
      setMessage(publish ? "Published. The website now shows these changes." : "Draft saved. Publish when you’re ready for it to go on the website.");
    } catch (err) {
      setError(err.message || "Couldn’t save. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  return {
    items,
    change,
    dirty,
    busy,
    message,
    error,
    // True when the website shows something different from this draft
    // (before the first publish, the website shows the seed)
    unpublished: items !== null && !same(items, published ?? seed),
    save: () => run(false),
    publish: () => run(true),
  };
}
