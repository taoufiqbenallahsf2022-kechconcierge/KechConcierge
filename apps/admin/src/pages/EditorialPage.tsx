import { useEffect, useState } from "react";
import { API_BASE_URL } from "../store/api";
import type { EditorEntry, EditorialPage, Language, PageText } from "../../../website/src/content/editorial-types";
import "./editorial.css";

const languages = { en: "English", fr: "French", es: "Spanish", it: "Italian", pt: "Portuguese", de: "German" };
const codes = Object.keys(languages) as Language[];
const categories = { villas: "Villas", beachclubs: "Beach clubs", restaurants: "Restaurants", nightclubs: "Nightclubs", experiences: "Experiences", transportation: "Transportation" };
type Options = Record<string, { uniqueCode: string; titleEN: string | null }[]>;
type Action = "save" | "publish" | "withdraw";

async function request<T>(path: string, method = "GET", body?: unknown): Promise<T> {
  const response = await fetch(`${API_BASE_URL}/website-configuration${path}`, {
    method, credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
  });
  if (response.status === 401) window.dispatchEvent(new Event("admin:unauthorized"));
  const data = await response.json().catch(() => null);
  if (!response.ok || !data) throw new Error(data?.message || "Unable to reach the editorial service.");
  return data;
}

function blank(): EditorEntry {
  const locales = Object.fromEntries(codes.map(code => [code, {
    title: "", intro: "", category: "", photo: "", tip: "", seoTitle: "", seoDescription: "",
    sections: [{ title: "", text: "" }],
  }])) as EditorialPage["locales"];
  return {
    builtin: false, live: false, changed: true, publishedAt: null, updatedAt: null, revision: 0,
    draft: { kind: "blog", slug: "", topic: "experiences", cover: "", plan: "itinerary", sources: [], products: [], locales },
  };
}
const status = (entry: EditorEntry) => !entry.live ? "Draft" : entry.changed ? "Unpublished edits" : "Published";
const slugify = (title: string) => title.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase()
  .replace(/[^a-z0-9]+/g, "-").slice(0, 100).replace(/^-|-$/g, "");

function TextField({ label, value, change, rows, hint }: {
  label: string; value: string; change: (value: string) => void; rows?: number; hint?: string;
}) {
  return <label><span>{label}</span>
    {rows ? <textarea rows={rows} value={value} onChange={e => change(e.target.value)} />
      : <input value={value} onChange={e => change(e.target.value)} />}
    {hint && <small>{hint}</small>}
  </label>;
}

export function EditorialStudio() {
  const [entries, setEntries] = useState<EditorEntry[]>([]);
  const [options, setOptions] = useState<Options>({});
  const [selected, setSelected] = useState<EditorEntry | null>(null);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    request<EditorEntry[]>("/editorial").then(setEntries).catch(e => setError(e.message)).finally(() => setLoading(false));
    request<Options>("/editorial/products").then(setOptions).catch(() => setOptions({}));
  }, []);
  if (selected) return <Editor entry={selected} options={options} close={() => setSelected(null)}
    plans={entries.filter(entry => entry.draft.kind === "service").map(entry => entry.draft)}
    onSave={saved => {
      setSelected(saved);
      setEntries(prev => [saved, ...prev.filter(e => e.draft.slug !== saved.draft.slug)]);
    }} />;
  const filtered = entries.filter(({ draft, changed }) =>
    (filter === "all" || filter === draft.kind || (filter === "draft" && changed)) &&
    [draft.slug, ...codes.map(key => draft.locales[key].title)].join(" ").toLowerCase().includes(query.trim().toLowerCase()));
  return <section className="editorial">
    <header className="studio-hero">
      <div><div className="eyebrow">Website</div><h1>SEO &amp; travel guides</h1><p>Manage service pages and publish travel guides in six languages.</p></div>
      <button className="primary" disabled={loading || !!error} onClick={() => setSelected(blank())}>+ New guide</button>
    </header>
    {error && <p className="alert error" role="alert">{error}</p>}
    <div className="ed-tools">
      <input type="search" aria-label="Search pages" placeholder="Search by title or URL" value={query} onChange={e => setQuery(e.target.value)} />
      <select aria-label="Filter pages" value={filter} onChange={e => setFilter(e.target.value)}>
        <option value="all">All pages</option><option value="blog">Travel guides</option>
        <option value="service">Service pages</option><option value="draft">Drafts &amp; edits</option>
      </select>
    </div>
    <div className="ed-panel ed-list">
      {loading ? <p>Loading pages…</p> : !filtered.length && !error && <p>No matching pages.</p>}
      {filtered.map(entry => {
        const p = entry.draft;
        return <button className="ed-row" key={p.slug} onClick={() => { setSelected(entry); window.scrollTo(0, 0); }}>
          {p.cover ? <img alt="" src={p.cover} /> : <span className="ed-monogram">M.</span>}
          <span><strong>{p.locales.en.title}</strong><small>/{p.kind === "blog" ? "blog" : "services"}/{p.slug}</small></span>
          <span className={entry.changed ? "ed-state" : "ed-state live"}>{status(entry)}</span>
          <span className="ed-edit">Edit →</span>
        </button>;
      })}
    </div>
  </section>;
}

function Editor({ entry, options, plans, close, onSave }: {
  entry: EditorEntry; options: Options; plans: EditorialPage[]; close: () => void; onSave: (saved: EditorEntry) => void;
}) {
  const [page, setPage] = useState(entry.draft);
  const [lang, setLang] = useState<Language>("en");
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [preview, setPreview] = useState(false);
  const [manualSlug, setManualSlug] = useState(false);
  const [source, setSource] = useState({ name: "", url: "" });
  const blog = page.kind === "blog";
  const isNew = !entry.builtin && entry.revision === 0;
  const copy = page.locales[lang];
  const path = (lang === "en" ? "" : "/" + lang) + (blog ? "/blog/" : "/services/") + page.slug;
  const dirty = page !== entry.draft || !!(source.name || source.url);
  const incomplete = codes.filter(code => {
    const text = page.locales[code];
    return !text.title.trim() || !text.intro.trim() || !text.category.trim() ||
      ((blog || page.cover) && !text.photo.trim()) ||
      text.sections.some(s => !s.title.trim() || !s.text.trim());
  });
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = true; };
    const guard = (event: MouseEvent) => {
      if (!(event.target instanceof Element) || event.ctrlKey || event.metaKey || event.shiftKey || event.button !== 0) return;
      const link = event.target.closest("a");
      if (!link || link.target === "_blank" || link.href === window.location.href) return;
      if (!window.confirm("Leave this page and discard unsaved edits?")) {
        event.preventDefault();
        event.stopPropagation();
      }
    };
    window.addEventListener("beforeunload", warn);
    document.addEventListener("click", guard, true);
    return () => {
      window.removeEventListener("beforeunload", warn);
      document.removeEventListener("click", guard, true);
    };
  }, [dirty]);
  function update(patch: Partial<EditorialPage>) {
    setMessage(""); setError(""); setPage(prev => ({ ...prev, ...patch }));
  }
  function edit(patch: Partial<PageText>) {
    update({ ...((isNew && !manualSlug && lang === "en" && patch.title !== undefined) ? { slug: slugify(patch.title) } : {}),
      locales: { ...page.locales, [lang]: { ...copy, ...patch } } });
  }
  async function run(label: string, task: () => Promise<void>) {
    setBusy(label); setError(""); setMessage("");
    try { await task(); }
    catch (reason) { setError(reason instanceof Error ? reason.message : "Unable to complete this action."); }
    finally { setBusy(""); window.scrollTo(0, 0); }
  }
  function save(action: Action) {
    if (action !== "withdraw" && !page.slug) { setError("Enter the page URL first."); return; }
    if (action !== "withdraw" && (source.name || source.url)) { setError("Add the pending source or clear its fields first."); return; }
    if (action === "publish" && incomplete.length) {
      setLang(incomplete[0]); setPreview(false);
      setError("Complete the required fields in " + incomplete.map(code => languages[code]).join(", ") + " before publishing.");
      window.scrollTo(0, 0); return;
    }
    if (action === "publish" && !window.confirm("Publish all six languages on the website?")) return;
    if (action === "withdraw" && !window.confirm(entry.builtin ? "Restore the original public page and keep this draft?" : "Remove the guide from the public site and keep its draft?")) return;
    void run("Saving…", async () => {
      const saved = await request<EditorEntry>("/editorial/" + encodeURIComponent(page.slug), "PUT",
        { page, action, revision: entry.revision, builtin: entry.builtin });
      setPage(saved.draft); onSave(saved);
      setMessage(action === "publish" ? "All six languages published." : action === "save" ? "Draft saved. The public page is unchanged." : "Publication withdrawn. Your draft is saved.");
    });
  }
  function translate() {
    if (copy.title && !window.confirm(`Replace the ${languages[lang]} text with a new translation of the English version?`)) return;
    void run("Translating…", async () => {
      edit(await request<PageText>("/editorial/translate", "POST", { kind: page.kind, text: page.locales.en, target: lang }));
      setMessage("Translation ready. Review the wording and names before publishing.");
    });
  }
  function upload(file: File) {
    void run("Uploading…", async () => {
      const direct = await request<{ uploadURL: string; deliveryURL: string }>("/media/direct-upload", "POST", { filename: file.name, contentType: file.type });
      const form = new FormData(); form.append("file", file);
      const result = await fetch(direct.uploadURL, { method: "POST", body: form });
      if (!result.ok) throw new Error("Cover upload failed.");
      update({ cover: direct.deliveryURL });
    });
  }
  function move(index: number, delta: number) {
    const sections = [...copy.sections];
    const [section] = sections.splice(index, 1);
    sections.splice(index + delta, 0, section);
    edit({ sections });
  }
  return <section className="editorial">
    <header className="ed-actions">
      <button className="secondary" disabled={!!busy} onClick={() => { if (!dirty || window.confirm("Discard unsaved edits?")) close(); }}>← Pages</button>
      <strong>{busy || (dirty ? "Unsaved edits" : status(entry))}</strong>
      <button className="secondary" disabled={!!busy} onClick={() => setPreview(!preview)}>{preview ? "Edit" : "Preview"}</button>
      <button className="secondary" disabled={!!busy || !dirty} onClick={() => save("save")}>Save draft</button>
      <button className="primary" disabled={!!busy || (!dirty && !entry.changed)} onClick={() => save("publish")}>Publish</button>
    </header>
    {error && <p className="alert error" role="alert">{error}</p>}
    {message && <p className="alert success" role="status">{message}</p>}
    <fieldset disabled={!!busy} className="ed-fieldset">
      <div className="ed-languages">
        {codes.map(code => <button key={code} aria-pressed={lang === code} onClick={() => setLang(code)}>{languages[code]}{incomplete.includes(code) && " ·"}</button>)}
        {lang !== "en" && !preview && <button onClick={translate}>Translate from English</button>}
      </div>
      {incomplete.length > 0 && <p className="ed-hint">Languages marked with a dot need more text. Save a draft at any time after adding the English title and URL.</p>}
      {preview ? <article className="ed-panel ed-preview" lang={lang}>
        <small>{copy.category}</small><h1>{copy.title}</h1><p>{copy.intro}</p>
        {page.cover && <img src={page.cover} alt={copy.photo} />}
        {copy.sections.map((s, i) => <div key={i}><h2>{s.title}</h2><p>{s.text}</p></div>)}
        {copy.tip && <blockquote>{copy.tip}</blockquote>}
      </article> : <div className="ed-columns">
        <div className="ed-stack">
          <div className="ed-panel">
            <div className="eyebrow">{blog ? "Travel guide" : "Service page"} · {languages[lang]}</div>
            <TextField label="Page heading" value={copy.title} change={title => edit({ title })} />
            <TextField label={blog ? "Topic label" : "Short link label"} value={copy.category} change={category => edit({ category })} />
            <TextField label="Introduction" value={copy.intro} rows={4} change={intro => edit({ intro })} />
          </div>
          {copy.sections.map((s, i) => <div key={i} className="ed-panel">
            <div className="ed-section-head"><b>{page.kind === "service" && page.plan === "itinerary" ? "Day" : "Section"} {i + 1}</b>
              <button aria-label="Move up" disabled={!i} onClick={() => move(i, -1)}>↑</button>
              <button aria-label="Move down" disabled={i === copy.sections.length - 1} onClick={() => move(i, 1)}>↓</button>
              <button disabled={copy.sections.length === 1} onClick={() => { if (window.confirm("Remove this section in this language?")) edit({ sections: copy.sections.filter((_, n) => n !== i) }); }}>Remove</button>
            </div>
            <TextField label="Heading" value={s.title} change={title => edit({ sections: copy.sections.map((item, n) => n === i ? { ...s, title } : item) })} />
            <TextField label="Text" rows={6} value={s.text} change={text => edit({ sections: copy.sections.map((item, n) => n === i ? { ...s, text } : item) })} />
          </div>)}
          <button className="secondary" disabled={copy.sections.length >= 20} onClick={() => edit({ sections: [...copy.sections, { title: "", text: "" }] })}>+ Add section</button>
          {blog && <div className="ed-panel"><TextField label="Concierge tip (optional)" rows={3} value={copy.tip} change={tip => edit({ tip })} /></div>}
        </div>
        <div className="ed-stack">
          <div className="ed-panel">
            <h2>Search preview</h2>
            <div className="ed-search"><small>moorishconcierge.com{path}</small><strong>{copy.seoTitle || copy.title + " | Moorish Concierge"}</strong><p>{copy.seoDescription || copy.intro}</p></div>
            {isNew && <TextField label="URL slug" value={page.slug} change={slug => { setManualSlug(true); update({ slug }); }} hint="Shared by all languages. Locked after the first save." />}
            <TextField label="Search title" value={copy.seoTitle} change={seoTitle => edit({ seoTitle })} hint={copy.seoTitle ? copy.seoTitle.length + " characters" : "Defaults to the page heading and brand."} />
            <TextField label="Meta description" value={copy.seoDescription} rows={4} change={seoDescription => edit({ seoDescription })} hint={copy.seoDescription ? copy.seoDescription.length + " characters" : "Defaults to the introduction."} />
          </div>
          <div className="ed-panel">
            <h2>Cover image</h2>
            {page.cover && <img className="ed-cover" src={page.cover} alt={copy.photo} />}
            <label><span>Upload for all languages</span><input type="file" accept="image/*" onChange={e => { const file = e.target.files?.[0]; if (file) upload(file); e.target.value = ""; }} /></label>
            {!blog && page.cover && <button className="secondary" onClick={() => update({ cover: "" })}>Use catalog image</button>}
            {(blog || page.cover) && <TextField label="Image description" value={copy.photo} change={photo => edit({ photo })} />}
          </div>
          {blog && <div className="ed-panel">
            <h2>Related links</h2>
            <label><span>Service page</span><select value={page.plan} onChange={e => update({ plan: e.target.value })}>
              {plans.map(plan => <option key={plan.plan} value={plan.plan}>{plan.locales.en.title}</option>)}
            </select></label>
            <label><span>Catalog category</span><select value={page.topic} onChange={e => update({ topic: e.target.value, products: [] })}>
              {Object.entries(categories).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
            </select></label>
            <small>Featured products for all languages</small>
            {options[page.topic]?.map(item => <label className="ed-check" key={item.uniqueCode}>
              <input type="checkbox" checked={page.products.includes(item.uniqueCode)} onChange={e => update({ products: e.target.checked ? [...page.products, item.uniqueCode] : page.products.filter(p => p !== item.uniqueCode) })} />
              {item.titleEN || item.uniqueCode}
            </label>) ?? <small>Product choices are unavailable.</small>}
            <h2>Sources</h2>
            {page.sources.map(([name, href], i) => <div className="ed-section-head" key={i}><a href={href} target="_blank" rel="noreferrer">{name}</a><button onClick={() => update({ sources: page.sources.filter((_, n) => n !== i) })}>Remove</button></div>)}
            <TextField label="Source name" value={source.name} change={name => setSource({ ...source, name })} />
            <TextField label="Source URL" value={source.url} change={url => setSource({ ...source, url })} />
            <button className="secondary" disabled={!source.name.trim() || !/^https:\/\//i.test(source.url)} onClick={() => { update({ sources: [...page.sources, [source.name, source.url]] }); setSource({ name: "", url: "" }); }}>+ Add source</button>
          </div>}
          {entry.publishedAt && <div className="ed-panel">
            <small>Published {new Date(entry.publishedAt).toLocaleString()}</small>
            <button disabled={dirty} className="secondary" onClick={() => save("withdraw")}>{entry.builtin ? "Restore original public page" : "Unpublish guide"}</button>
          </div>}
        </div>
      </div>}
    </fieldset>
  </section>;
}
