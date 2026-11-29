import { useMemo, useState } from "react";

const collections = [
  { name: "Wearable art", note: "Everyday pieces with personality", mark: "01", category: "Wearable" },
  { name: "Home & living", note: "Small details that make a space yours", mark: "02", category: "Home" },
  { name: "Gifts & keepsakes", note: "Thoughtful finds for every occasion", mark: "03", category: "Gifts" }
];

const previews = [
  { id: 1, name: "Sunroom Study", category: "Home", kind: "Art print concept", shape: "sunroom", description: "Warm shapes and a quiet afternoon-inspired palette." },
  { id: 2, name: "Everyday Orbit", category: "Wearable", kind: "Apparel concept", shape: "orbit", description: "A playful graphic direction designed for everyday expression." },
  { id: 3, name: "Little Wonder", category: "Gifts", kind: "Gift concept", shape: "wonder", description: "A cheerful keepsake concept for thoughtful moments." },
  { id: 4, name: "Soft Geometry", category: "Home", kind: "Home concept", shape: "geometry", description: "Simple forms, earthy colors, and a little visual balance." },
  { id: 5, name: "Color in Motion", category: "Wearable", kind: "Apparel concept", shape: "motion", description: "An energetic abstract pattern study." },
  { id: 6, name: "Made of Moments", category: "Gifts", kind: "Gift concept", shape: "moments", description: "A bright, optimistic direction for personal gifting." }
];

const filters = ["All", "Wearable", "Home", "Gifts"];

function PreviewArtwork({ shape }: { shape: string }) {
  return <div className={`preview-art art-${shape}`} aria-hidden="true"><span /><i /><b /></div>;
}

export default function App() {
  const [activeFilter, setActiveFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<(typeof previews)[number] | null>(null);
  const visible = useMemo(() => previews.filter((item) => {
    const matchesFilter = activeFilter === "All" || item.category === activeFilter;
    const query = search.trim().toLowerCase();
    const matchesSearch = !query || `${item.name} ${item.category} ${item.kind}`.toLowerCase().includes(query);
    return matchesFilter && matchesSearch;
  }), [activeFilter, search]);

  return <main className="min-h-screen bg-[#f7f5f0] text-[#20211e]">
    <div className="announcement">A little more creativity in the everyday · Worldwide collection</div>
    <header className="site-header mx-auto flex max-w-7xl items-center justify-between px-6 py-6 md:px-10">
      <a className="wordmark" href="#">mosaiva<span>®</span></a>
      <nav className="hidden items-center gap-8 text-sm md:flex"><a href="#collections">Collections</a><a href="#shop">Discover</a><a href="#story">Our story</a><a href="#contact">Contact</a></nav>
      <a className="rounded-full border border-[#20211e] px-5 py-2.5 text-sm hover:bg-[#20211e] hover:text-white" href="#shop">Explore</a>
    </header>

    <section className="mx-auto grid max-w-7xl items-center gap-12 px-6 pb-20 pt-12 md:grid-cols-[1.02fr_.98fr] md:px-10 md:pb-28 md:pt-16">
      <div><p className="eyebrow">A WORLD OF CREATIVE EXPRESSION</p><h1 className="mt-6 max-w-2xl text-6xl font-medium leading-[0.98] tracking-[-0.065em] md:text-8xl">Make room<br/>for <em>wonder.</em></h1>
        <p className="mt-7 max-w-md text-base leading-7 text-[#66665f] md:text-lg">Thoughtful designs for the things you wear, the spaces you make, and the moments you share.</p>
        <a className="mt-9 inline-flex gap-4 rounded-full bg-[#20211e] px-7 py-4 text-sm text-white hover:bg-[#55564d]" href="#shop">Discover the collection <span>↗</span></a>
        <p className="mt-12 text-xs uppercase tracking-[0.18em] text-[#8a897f]">Imagine. Create. Express.</p>
      </div>
      <div className="art-panel" aria-label="Abstract colorful artistic shapes"><div className="art-sun"/><div className="art-arch"/><div className="hero-orbit"/><div className="art-caption">THE ART OF<br/>EVERYDAY</div><div className="art-number">M / 001</div></div>
    </section>

    <section id="collections" className="bg-[#eae8e0] px-6 py-20 md:px-10 md:py-28"><div className="mx-auto max-w-7xl">
      <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end"><div><p className="eyebrow">FIND YOUR SOMETHING</p><h2 className="mt-4 text-4xl tracking-[-0.05em] md:text-6xl">A collection of possibilities.</h2></div><p className="max-w-xs text-sm leading-6 text-[#66665f]">A growing mix of creative finds, made to bring a little personality to everyday life.</p></div>
      <div className="mt-12 grid gap-4 md:grid-cols-3">{collections.map(item=><a key={item.mark} href="#shop" onClick={() => setActiveFilter(item.category)} className="collection-card group"><span className="text-xs tracking-[0.2em] text-[#8a897f]">{item.mark}</span><div className="collection-shape">{item.mark==="01"?"✳":item.mark==="02"?"◒":"✦"}</div><div><h3 className="text-2xl tracking-[-0.04em]">{item.name}</h3><p className="mt-2 text-sm text-[#77766e]">{item.note}</p><span className="mt-4 inline-block text-xs underline underline-offset-4">Explore collection ↗</span></div></a>)}</div>
    </div></section>

    <section id="shop" className="mx-auto max-w-7xl px-6 py-20 md:px-10 md:py-28">
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end"><div><p className="eyebrow">THE MOSAIVA EDIT</p><h2 className="mt-4 text-4xl tracking-[-0.05em] md:text-6xl">Explore the ideas.</h2><p className="mt-4 max-w-lg text-sm leading-6 text-[#66665f]">A first look at the visual direction for our collections. Real products will appear here once the Printify catalogue is connected.</p></div>
        <label className="search-wrap"><span aria-hidden="true">⌕</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search the collection" aria-label="Search the collection" /></label>
      </div>
      <div className="filter-row mt-9" aria-label="Filter preview designs">{filters.map(filter=><button key={filter} type="button" onClick={() => setActiveFilter(filter)} className={`filter-chip ${activeFilter===filter?"active":""}`} aria-pressed={activeFilter===filter}>{filter}</button>)}</div>
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map(item=><article key={item.id} className="product-preview"><button type="button" className="art-button" onClick={() => setSelected(item)} aria-label={`View ${item.name} preview`}><PreviewArtwork shape={item.shape}/></button><div className="flex items-start justify-between gap-4 pt-4"><div><p className="text-[10px] uppercase tracking-[.18em] text-[#8a897f]">{item.kind}</p><h3 className="mt-1 text-xl tracking-[-.035em]">{item.name}</h3></div><button type="button" className="view-link" onClick={() => setSelected(item)}>View ↗</button></div><p className="mt-2 text-xs text-[#8a897f]">Concept preview · Not for sale yet</p></article>)}
      </div>
      {visible.length===0 && <p className="py-16 text-center text-sm text-[#77766e]">No matching concepts. Try another search or collection.</p>}
    </section>

    <section id="story" className="mx-auto grid max-w-7xl gap-8 px-6 py-20 md:grid-cols-2 md:px-10 md:py-28"><p className="eyebrow">A CREATIVE POINT OF VIEW</p><div><h2 className="text-4xl leading-tight tracking-[-0.05em] md:text-5xl">Different tastes.<br/><em>One curious world.</em></h2><p className="mt-6 max-w-lg leading-7 text-[#66665f]">Mosaiva is a working brand concept for a store that celebrates variety, imagination, and personal expression. The name and identity remain provisional until approved by the store owner.</p></div></section>
    <footer id="contact" className="bg-[#20211e] px-6 py-12 text-[#f7f5f0] md:px-10"><div className="mx-auto flex max-w-7xl flex-col justify-between gap-8 md:flex-row md:items-end"><div><a className="wordmark" href="#">mosaiva<span>®</span></a><p className="mt-3 text-sm text-[#b9b8af]">Imagine. Create. Express.</p></div><div className="text-sm text-[#b9b8af]"><p>Customer support details will be added before launch.</p><p className="mt-2">© {new Date().getFullYear()} Mosaiva. All rights reserved.</p></div></div></footer>

    {selected && <div className="modal-backdrop" role="presentation" onClick={() => setSelected(null)}><section className="preview-modal" role="dialog" aria-modal="true" aria-labelledby="preview-title" onClick={(event) => event.stopPropagation()}><button className="modal-close" type="button" onClick={() => setSelected(null)} aria-label="Close preview">×</button><PreviewArtwork shape={selected.shape}/><p className="eyebrow mt-6">{selected.kind}</p><h2 id="preview-title" className="mt-2 text-3xl tracking-[-.04em]">{selected.name}</h2><p className="mt-3 text-sm leading-6 text-[#66665f]">{selected.description}</p><p className="mt-5 border-t border-[#e7e4dc] pt-4 text-xs text-[#8a897f]">This is a design concept only. Product details, sizes, prices, shipping and checkout will be added after the Printify integration.</p><button type="button" className="mt-6 rounded-full bg-[#20211e] px-6 py-3 text-sm text-white" onClick={() => setSelected(null)}>Back to collection</button></section></div>}
  </main>;
}
