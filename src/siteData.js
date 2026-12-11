/*
  Lists the Studio manages (news articles, service trips). Each is stored in gcp_content under one key
  as a JSON array, with a draft the Studio edits and a published copy the website reads.
  Until a list is published for the first time, the website shows the built-in defaults below.
*/
import { useEffect, useState } from "react";
import { supabase } from "./supabase";
import { guides, reports } from "./news";

export const ARTICLES_KEY = "news_articles";
export const TRIPS_KEY = "service_trips";

// ---- Articles ----

// Body text: a blank line between paragraphs; a line starting with "## " is a section heading.
export function bodyToBlocks(body = "") {
  return body
    .split(/\n\s*\n/)
    .map((chunk) => chunk.trim())
    .filter(Boolean)
    .map((chunk) => (chunk.startsWith("## ") ? { h: chunk.slice(3).trim() } : chunk.replace(/\s*\n\s*/g, " ")));
}

const blocksToBody = (blocks) => blocks.map((b) => (b.h ? "## " + b.h : b)).join("\n\n");

export const DEFAULT_ARTICLES = [
  ...guides.map((a) => ({ ...a, section: "guide", date: "", author: "" })),
  ...reports.map((a) => ({ ...a, section: "report", author: a.author ?? "" })),
].map(({ slug, section, category, date, title, dek, author, image, imageAlt, body }) => ({
  slug, section, category, date, title, dek, author, image, imageAlt: imageAlt ?? "", body: blocksToBody(body),
}));

export function slugify(title, taken = []) {
  const base = title.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 70) || "article";
  let slug = base;
  for (let n = 2; taken.includes(slug); n++) slug = base + "-" + n;
  return slug;
}

export const formatDate = (iso) =>
  new Date(iso + "T12:00:00").toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });

// About 230 words a minute, rounded up
export const readingMinutes = (body = "") => Math.max(1, Math.ceil(body.split(/\s+/).filter(Boolean).length / 230));

// ---- Trips ----

export const DEFAULT_TRIPS = [
  {
    id: "2027-02",
    dates: "February 13–22, 2027",
    price: 2000,
    deposit: 500,
    details: "Covers meals, lodging, transportation in Guatemala, and project materials.",
  },
];

export const usd = (n) => "$" + Number(n).toLocaleString("en-US");

// ---- Reading published lists ----

const cache = new Map();

// Resolves to the published array, or the fallback when the list has never been published
export function loadPublished(key, fallback) {
  if (!cache.has(key)) {
    cache.set(key, supabase.rpc("gcp_get_published", { p_key: key }).then(
      ({ data, error }) => {
        if (error) throw error;
        return Array.isArray(data) ? data : fallback;
      },
    ).catch((error) => {
      cache.delete(key);
      console.error(`Unable to load ${key}:`, error);
      return fallback;
    }));
  }
  return cache.get(key);
}

// After publishing, so this tab shows the new version
export const forgetPublished = (key) => cache.delete(key);

// null while loading, then the list
export function usePublished(key, fallback) {
  const [list, setList] = useState(null);
  useEffect(() => {
    let live = true;
    loadPublished(key, fallback).then((value) => live && setList(value));
    return () => { live = false; };
  }, [key, fallback]);
  return list;
}

export const usePublishedArticles = () => usePublished(ARTICLES_KEY, DEFAULT_ARTICLES);
export const usePublishedTrips = () => usePublished(TRIPS_KEY, DEFAULT_TRIPS);
