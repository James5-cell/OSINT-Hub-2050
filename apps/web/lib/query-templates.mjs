export function queryDomain(domain) {
  const host = String(domain).trim().replace(/^https?:\/\//i, "").replace(/\/$/, "");
  return /^(?:[a-z0-9-]+\.)+[a-z]{2,}$/i.test(host) ? host.toLowerCase() : null;
}

export function buildQueryTemplates(subject, context = "", domain = "", intent = "person") {
  const clean = value => String(value).replace(/["“”\n\r]/g, " ").trim().replace(/\s+/g, " ");
  const name = clean(subject), extra = clean(context);
  if (!name) return [];
  const phrase = `"${name}"`, base = `${phrase}${extra ? ` "${extra}"` : ""}`;
  const host = queryDomain(domain);
  return [
    { id: "exact", query: base },
    ...(host ? [{ id: "site", query: `${base} site:${host}` }] : []),
    ...(["company", "document", "academic", "news", "person"].includes(intent) ? [{ id: "document", query: `${base} filetype:pdf` }] : []),
  ];
}
