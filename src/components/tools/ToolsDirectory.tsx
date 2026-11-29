import { useMemo, useState } from "react";
import { ArrowUpRight, Search, Wrench } from "lucide-react";
import { tools, toolCategories } from "../../features/tools/tools";

export default function ToolsDirectory() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string>("All");
  const filtered = useMemo(() => tools.filter(tool => {
    const matchesCategory = category === "All" || tool.category === category;
    const haystack = [tool.name, tool.description, tool.category, ...tool.keywords].join(" ").toLowerCase();
    return matchesCategory && haystack.includes(query.toLowerCase().trim());
  }), [category, query]);

  return <section className="section-space">
    <div className="strix-container space-y-12">
      <header className="max-w-4xl space-y-6">
        <p className="editorial-meta text-primary">Strix / Free tools</p>
        <h1 className="editorial-serif type-display-lg">Small utilities.<br /><span className="italic text-primary">Useful work.</span></h1>
        <p className="body-large max-w-3xl text-muted-foreground">Practical browser-based tools for developers, product teams and people building for the web. Work with your data locally, without creating an account.</p>
        <div className="flex flex-wrap gap-3 font-mono text-[10px] uppercase tracking-[.16em] text-muted-foreground">
          <span className="border border-border px-3 py-2">{tools.length} tools</span><span className="border border-border px-3 py-2">Browser-based</span><span className="border border-border px-3 py-2">No account required</span>
        </div>
      </header>
      <div className="grid gap-10 lg:grid-cols-[15rem_1fr]">
        <aside className="space-y-5">
          <label className="block text-xs font-semibold uppercase tracking-[.16em]" htmlFor="tool-search">Find a tool</label>
          <div className="flex items-center gap-2 border border-border bg-card px-3">
            <Search className="size-4 text-muted-foreground" />
            <input id="tool-search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search tools..." className="min-h-12 w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground" />
          </div>
          <div className="space-y-1">
            <p className="mb-3 font-mono text-[10px] uppercase tracking-[.2em] text-muted-foreground">Categories</p>
            {toolCategories.map(item => <button key={item} type="button" onClick={() => setCategory(item)} aria-pressed={category === item} className={"flex min-h-10 w-full items-center justify-between border px-3 text-left text-sm transition-colors " + (category === item ? "border-primary bg-primary/10 text-foreground" : "border-transparent text-muted-foreground hover:border-border hover:text-foreground")}>
              <span>{item}</span><span className="font-mono text-[10px]">{item === "All" ? tools.length : tools.filter(tool => tool.category === item).length}</span>
            </button>)}
          </div>
          <div className="border border-border bg-surface-warm p-4">
            <Wrench className="mb-3 size-4 text-primary" />
            <p className="text-sm font-semibold">Built to be useful.</p>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">Most tools process your input in this browser. Files and values are not sent to a Strix application server.</p>
          </div>
        </aside>
        <div className="space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-3 border-b border-border pb-4">
            <div><p className="font-mono text-[10px] uppercase tracking-[.2em] text-primary">Tool directory</p><h2 className="editorial-serif mt-1 text-3xl">{category === "All" ? "Explore the collection" : category}</h2></div>
            <p className="font-mono text-xs text-muted-foreground">{filtered.length} / {tools.length} tools</p>
          </div>
          {filtered.length ? <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {filtered.map((tool, index) => <a key={tool.slug} href={"/tools/" + tool.slug + "/"} className="group flex min-h-56 flex-col border border-border bg-card p-5 transition-all duration-200 hover:-translate-y-1 hover:border-primary hover:shadow-[0_12px_30px_rgb(17_17_17_/_.07)]">
              <div className="flex items-center justify-between"><span className="font-mono text-[10px] tracking-[.18em] text-primary">{String(index + 1).padStart(2,"0")}</span><ArrowUpRight className="size-4 text-muted-foreground transition-transform group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-primary" /></div>
              <h3 className="editorial-serif mt-7 text-2xl">{tool.name}</h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">{tool.description}</p>
              <div className="mt-5 flex items-center justify-between border-t border-border pt-3"><span className="font-mono text-[9px] uppercase tracking-[.15em] text-muted-foreground">{tool.category}</span><span className="text-xs font-semibold text-primary">Open tool ↗</span></div>
            </a>)}
          </div> : <div className="border border-dashed border-border p-10 text-center"><p className="editorial-serif text-2xl">No matching tools</p><p className="mt-2 text-sm text-muted-foreground">Try a different search or category.</p><button onClick={() => { setQuery(""); setCategory("All"); }} className="mt-5 text-sm text-primary underline underline-offset-4">Clear filters</button></div>}
        </div>
      </div>
    </div>
  </section>;
}
