import intents from "@/data/search/intents.json";

const localQueryParam = "lookup";
const storagePrefix = "osint-hub-lookup:";
const localQueries = new Map<string, string>();
const publicQueries = new Set([
  "website history",
  "網站歷史",
  ...intents.flatMap(({ id, label, aliases }) => [id, ...Object.values(label), ...aliases]),
].map(normalize));

function normalize(value: string) {
  return value.normalize("NFKC").toLowerCase().trim();
}

export function setSearchQuery(params: URLSearchParams, query: string) {
  params.delete("q");
  params.delete(localQueryParam);
  if (!query) return;
  if (publicQueries.has(normalize(query))) {
    params.set("q", query);
    return;
  }
  const id = Array.from(crypto.getRandomValues(new Uint32Array(4)), (part) => part.toString(16).padStart(8, "0")).join("");
  const key = storagePrefix + id;
  try {
    sessionStorage.setItem(key, query);
  } catch {
    localQueries.set(key, query);
  }
  params.set(localQueryParam, id);
}

export function getSearchQuery(params: URLSearchParams) {
  const id = params.get(localQueryParam);
  if (!id) return params.get("q") ?? "";
  const key = storagePrefix + id;
  try {
    return sessionStorage.getItem(key) ?? localQueries.get(key) ?? "";
  } catch {
    return localQueries.get(key) ?? "";
  }
}

/** Migrate old query links before loading analytics or reusing their URL. */
export function protectSearchLocation() {
  const url = new URL(window.location.href);
  const queries = url.searchParams.getAll("q");
  if (queries.length === 0) return url;
  const [query] = queries;
  const acceptsQuery = /\/(?:search|directory)\/?$/.test(url.pathname);
  if (acceptsQuery && queries.length === 1 && publicQueries.has(normalize(query))) return url;
  url.searchParams.delete("q");
  if (acceptsQuery) setSearchQuery(url.searchParams, query);
  window.history.replaceState(null, "", url);
  return url;
}
