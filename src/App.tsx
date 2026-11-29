import { useEffect, useMemo, useState } from "react";

type StoreVariant = { id: number; title: string; price: number; is_default: boolean };
type StoreProduct = { id: string; title: string; description: string; images: { src: string; is_default: boolean }[]; variants: StoreVariant[] };
type CartLine = { product: StoreProduct; variant: StoreVariant; quantity: number };
type ShippingOption = { method: string; price: number };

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
const money = (cents: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100);

function PreviewArtwork({ shape }: { shape: string }) {
  return <div className={`preview-art art-${shape}`} aria-hidden="true"><span /><i /><b /></div>;
}

export default function App() {
  const [activeFilter, setActiveFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<(typeof previews)[number] | null>(null);
  const [products, setProducts] = useState<StoreProduct[]>([]);
  const [catalogState, setCatalogState] = useState<"loading" | "ready" | "setup" | "error">("loading");
  const [chosenProduct, setChosenProduct] = useState<StoreProduct | null>(null);
  const [chosenVariantId, setChosenVariantId] = useState<number | null>(null);
  const [cart, setCart] = useState<CartLine[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [shippingAddress, setShippingAddress] = useState({ first_name: "", last_name: "", country: "US", address1: "", city: "", zip: "" });
  const [shippingOptions, setShippingOptions] = useState<ShippingOption[]>([]);
  const [selectedShipping, setSelectedShipping] = useState<string | null>(null);
  const [shippingError, setShippingError] = useState("");
  const [shippingLoading, setShippingLoading] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/products?limit=50")
      .then(async (response) => {
        const body = await response.json();
        if (!response.ok) {
          if (body.code === "PRINTIFY_NOT_CONFIGURED") return { setup: true, products: [] as StoreProduct[] };
          throw new Error(body.message || "Could not load products");
        }
        return { setup: false, products: (body.products || []) as StoreProduct[] };
      })
      .then((result) => {
        if (!active) return;
        setProducts(result.products);
        setCatalogState(result.setup ? "setup" : "ready");
      })
      .catch(() => { if (active) setCatalogState("error"); });
    return () => { active = false; };
  }, []);

  const visible = useMemo(() => previews.filter((item) => {
    const matchesFilter = activeFilter === "All" || item.category === activeFilter;
    const query = search.trim().toLowerCase();
    const matchesSearch = !query || `${item.name} ${item.category} ${item.kind}`.toLowerCase().includes(query);
    return matchesFilter && matchesSearch;
  }), [activeFilter, search]);

  const cartCount = cart.reduce((total, line) => total + line.quantity, 0);
  const cartSubtotal = cart.reduce((total, line) => total + line.variant.price * line.quantity, 0);
  const chosenVariant = chosenProduct?.variants.find((variant) => variant.id === chosenVariantId) || chosenProduct?.variants.find((variant) => variant.is_default) || chosenProduct?.variants[0];
  const selectedShippingOption = shippingOptions.find((option) => option.method === selectedShipping);

  function openProduct(product: StoreProduct) {
    setChosenProduct(product);
    setChosenVariantId(product.variants.find((variant) => variant.is_default)?.id ?? product.variants[0]?.id ?? null);
  }
  function addToCart() {
    if (!chosenProduct || !chosenVariant) return;
    setShippingOptions([]); setSelectedShipping(null); setShippingError("");
    setCart((current) => {
      const existing = current.find((line) => line.product.id === chosenProduct.id && line.variant.id === chosenVariant.id);
      if (existing) return current.map((line) => line === existing ? { ...line, quantity: line.quantity + 1 } : line);
      return [...current, { product: chosenProduct, variant: chosenVariant, quantity: 1 }];
    });
    setChosenProduct(null);
    setCartOpen(true);
  }
  function changeQuantity(productId: string, variantId: number, delta: number) {
    setShippingOptions([]); setSelectedShipping(null); setShippingError("");
    setCart((current) => current.map((line) => line.product.id === productId && line.variant.id === variantId ? { ...line, quantity: line.quantity + delta } : line).filter((line) => line.quantity > 0));
  }
  async function requestShippingQuote(event: { preventDefault(): void }) {
    event.preventDefault(); setShippingLoading(true); setShippingError(""); setShippingOptions([]); setSelectedShipping(null);
    try {
      const response = await fetch("/api/shipping", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ line_items: cart.map((line) => ({ product_id: line.product.id, variant_id: line.variant.id, quantity: line.quantity })), address_to: shippingAddress }) });
      const body = await response.json();
      if (!response.ok) throw new Error(body.message || "Could not calculate shipping.");
      const options = body.options as ShippingOption[];
      setShippingOptions(options); setSelectedShipping(options[0]?.method ?? null);
    } catch (error) { setShippingError(error instanceof Error ? error.message : "Shipping quote unavailable. Please try again."); }
    finally { setShippingLoading(false); }
  }

  return <main className="min-h-screen bg-[#f7f5f0] text-[#20211e]">
    <div className="announcement">A little more creativity in the everyday · Worldwide collection</div>
    <header className="site-header mx-auto flex max-w-7xl items-center justify-between px-6 py-6 md:px-10">
      <a className="wordmark" href="#">mosaiva<span>®</span></a>
      <nav className="hidden items-center gap-8 text-sm md:flex"><a href="#collections">Collections</a><a href="#shop">Shop</a><a href="#story">Our story</a><a href="#contact">Contact</a></nav>
      <button type="button" className="rounded-full border border-[#20211e] px-5 py-2.5 text-sm hover:bg-[#20211e] hover:text-white" onClick={() => setCartOpen(true)}>Bag ({cartCount})</button>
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
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end"><div><p className="eyebrow">THE MOSAIVA SHOP</p><h2 className="mt-4 text-4xl tracking-[-0.05em] md:text-6xl">Made to be yours.</h2><p className="mt-4 max-w-lg text-sm leading-6 text-[#66665f]">Products published in the connected Printify shop appear here automatically.</p></div>
        <label className="search-wrap"><span aria-hidden="true">⌕</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search the collection" aria-label="Search the collection" /></label>
      </div>
      <div className="filter-row mt-9" aria-label="Filter products">{filters.map(filter=><button key={filter} type="button" onClick={() => setActiveFilter(filter)} className={`filter-chip ${activeFilter===filter?"active":""}`} aria-pressed={activeFilter===filter}>{filter}</button>)}</div>

      {catalogState === "loading" && <p className="py-14 text-center text-sm text-[#77766e]">Loading the store catalogue…</p>}
      {catalogState === "setup" && <div className="catalog-notice mt-8"><strong>The Printify catalogue is ready to connect.</strong><p>Add the store owner's Printify API token and shop ID to Vercel's server-side environment variables to display real products here. Keep those credentials private.</p></div>}
      {catalogState === "error" && <div className="catalog-notice mt-8"><strong>We couldn't load the catalogue.</strong><p>Please try again shortly. The store is not accepting orders while the catalogue connection is unavailable.</p><button className="view-link mt-3" onClick={() => window.location.reload()}>Try again ↗</button></div>}
      {catalogState === "ready" && products.length === 0 && <p className="py-14 text-center text-sm text-[#77766e]">No visible products are published in the connected Printify shop yet.</p>}
      {catalogState === "ready" && products.length > 0 && <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{products.filter((product) => {
        const query = search.trim().toLowerCase();
        return !query || `${product.title} ${product.description}`.toLowerCase().includes(query);
      }).map(product=><article key={product.id} className="product-preview">
        <button type="button" className="art-button" onClick={() => openProduct(product)} aria-label={`View ${product.title}`}>
          {product.images[0]?.src ? <img className="live-product-image" src={product.images[0].src} alt={product.title} loading="lazy"/> : <div className="live-product-placeholder">M</div>}
        </button>
        <div className="flex items-start justify-between gap-4 pt-4"><div><h3 className="text-xl tracking-[-.035em]">{product.title}</h3><p className="mt-1 text-xs text-[#8a897f]">{product.variants.length} available option{product.variants.length===1?"":"s"}</p></div><button type="button" className="view-link" onClick={() => openProduct(product)}>Details ↗</button></div>
        <p className="mt-2 text-sm">{money(Math.min(...product.variants.map((variant) => variant.price)))}</p>
      </article>)}</div>}
    </section>

    <section className="bg-[#eae8e0] px-6 py-16 md:px-10"><div className="mx-auto max-w-7xl"><p className="eyebrow">A LITTLE INSPIRATION</p><h2 className="mt-3 text-3xl tracking-[-.05em]">Design directions</h2><p className="mt-2 text-sm text-[#66665f]">These are concept studies, not products for sale.</p>
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{visible.map(item=><article key={item.id} className="product-preview"><button type="button" className="art-button" onClick={() => setSelected(item)} aria-label={`View ${item.name} concept`}><PreviewArtwork shape={item.shape}/></button><div className="flex items-start justify-between gap-4 pt-4"><div><p className="text-[10px] uppercase tracking-[.18em] text-[#8a897f]">{item.kind}</p><h3 className="mt-1 text-xl tracking-[-.035em]">{item.name}</h3></div><button type="button" className="view-link" onClick={() => setSelected(item)}>View ↗</button></div></article>)}</div>
      {visible.length===0 && <p className="py-10 text-sm text-[#77766e]">No matching concepts.</p>}
    </div></section>

    <section id="story" className="mx-auto grid max-w-7xl gap-8 px-6 py-20 md:grid-cols-2 md:px-10 md:py-28"><p className="eyebrow">A CREATIVE POINT OF VIEW</p><div><h2 className="text-4xl leading-tight tracking-[-0.05em] md:text-5xl">Different tastes.<br/><em>One curious world.</em></h2><p className="mt-6 max-w-lg leading-7 text-[#66665f]">Mosaiva is a working brand concept for a store that celebrates variety, imagination, and personal expression. The name and identity remain provisional until approved by the store owner.</p></div></section>
    <footer id="contact" className="bg-[#20211e] px-6 py-12 text-[#f7f5f0] md:px-10"><div className="mx-auto flex max-w-7xl flex-col justify-between gap-8 md:flex-row md:items-end"><div><a className="wordmark" href="#">mosaiva<span>®</span></a><p className="mt-3 text-sm text-[#b9b8af]">Imagine. Create. Express.</p></div><div className="text-sm text-[#b9b8af]"><p>Customer support details will be added before launch.</p><p className="mt-2">© {new Date().getFullYear()} Mosaiva. All rights reserved.</p></div></div></footer>

    {selected && <div className="modal-backdrop" role="presentation" onClick={() => setSelected(null)}><section className="preview-modal" role="dialog" aria-modal="true" aria-labelledby="preview-title" onClick={(event) => event.stopPropagation()}><button className="modal-close" type="button" onClick={() => setSelected(null)} aria-label="Close preview">×</button><PreviewArtwork shape={selected.shape}/><p className="eyebrow mt-6">{selected.kind}</p><h2 id="preview-title" className="mt-2 text-3xl tracking-[-.04em]">{selected.name}</h2><p className="mt-3 text-sm leading-6 text-[#66665f]">{selected.description}</p><button type="button" className="mt-6 rounded-full bg-[#20211e] px-6 py-3 text-sm text-white" onClick={() => setSelected(null)}>Close preview</button></section></div>}

    {chosenProduct && <div className="modal-backdrop" role="presentation" onClick={() => setChosenProduct(null)}><section className="preview-modal product-modal" role="dialog" aria-modal="true" aria-labelledby="live-product-title" onClick={(event) => event.stopPropagation()}><button className="modal-close" type="button" onClick={() => setChosenProduct(null)} aria-label="Close product">×</button>{chosenProduct.images[0]?.src ? <img className="live-product-image modal-image" src={chosenProduct.images[0].src} alt={chosenProduct.title}/> : <div className="live-product-placeholder modal-image">M</div>}<p className="eyebrow mt-6">PRINTIFY PRODUCT</p><h2 id="live-product-title" className="mt-2 text-3xl tracking-[-.04em]">{chosenProduct.title}</h2><p className="mt-3 max-h-28 overflow-auto text-sm leading-6 text-[#66665f]">{chosenProduct.description}</p><label className="mt-5 block text-xs font-semibold uppercase tracking-wider">Choose an option<select className="variant-select mt-2" value={chosenVariantId ?? ""} onChange={(event) => setChosenVariantId(Number(event.target.value))}>{chosenProduct.variants.map((variant)=><option key={variant.id} value={variant.id}>{variant.title} — {money(variant.price)}</option>)}</select></label><p className="mt-5 text-xl">{chosenVariant ? money(chosenVariant.price) : "—"}</p><button type="button" disabled={!chosenVariant} className="mt-5 w-full rounded-full bg-[#20211e] px-6 py-3.5 text-sm text-white disabled:opacity-40" onClick={addToCart}>Add to bag</button><p className="mt-3 text-xs leading-5 text-[#8a897f]">Shipping and final checkout totals will be calculated after the destination is entered. Checkout is not enabled yet.</p></section></div>}

    {cartOpen && <div className="cart-backdrop" role="presentation" onClick={() => setCartOpen(false)}><aside className="cart-drawer" role="dialog" aria-modal="true" aria-labelledby="cart-title" onClick={(event) => event.stopPropagation()}><div className="flex items-center justify-between border-b border-[#e7e4dc] pb-5"><div><p className="eyebrow">YOUR SELECTION</p><h2 id="cart-title" className="mt-1 text-2xl">Shopping bag ({cartCount})</h2></div><button type="button" className="modal-close inline-static" onClick={() => setCartOpen(false)} aria-label="Close bag">×</button></div>
      {cart.length===0 ? <p className="py-12 text-sm text-[#77766e]">Your bag is empty. Explore the shop to find something you love.</p> : <><div className="cart-lines">{cart.map((line)=><div key={`${line.product.id}-${line.variant.id}`} className="cart-line"><div className="min-w-0 flex-1"><h3 className="font-medium">{line.product.title}</h3><p className="mt-1 text-xs text-[#8a897f]">{line.variant.title} · {money(line.variant.price)}</p><div className="quantity-control mt-3"><button type="button" onClick={() => changeQuantity(line.product.id,line.variant.id,-1)} aria-label="Decrease quantity">−</button><span>{line.quantity}</span><button type="button" onClick={() => changeQuantity(line.product.id,line.variant.id,1)} aria-label="Increase quantity">+</button></div></div><strong className="text-sm">{money(line.variant.price*line.quantity)}</strong></div>)}</div><div className="mt-auto border-t border-[#e7e4dc] pt-5"><div className="flex justify-between text-sm"><span>Items subtotal</span><strong>{money(cartSubtotal)}</strong></div><form className="shipping-form mt-5" onSubmit={requestShippingQuote}><p className="eyebrow">DELIVERY DESTINATION</p><div className="mt-3 grid grid-cols-2 gap-2"><input required placeholder="First name" value={shippingAddress.first_name} onChange={(event) => setShippingAddress({ ...shippingAddress, first_name: event.target.value })}/><input required placeholder="Last name" value={shippingAddress.last_name} onChange={(event) => setShippingAddress({ ...shippingAddress, last_name: event.target.value })}/></div><input required placeholder="Street address" className="mt-2" value={shippingAddress.address1} onChange={(event) => setShippingAddress({ ...shippingAddress, address1: event.target.value })}/><div className="mt-2 grid grid-cols-2 gap-2"><input required placeholder="City" value={shippingAddress.city} onChange={(event) => setShippingAddress({ ...shippingAddress, city: event.target.value })}/><input required placeholder="Postal / ZIP code" value={shippingAddress.zip} onChange={(event) => setShippingAddress({ ...shippingAddress, zip: event.target.value })}/></div><input required minLength={2} maxLength={2} className="mt-2 uppercase" placeholder="Country code (e.g. US)" value={shippingAddress.country} onChange={(event) => setShippingAddress({ ...shippingAddress, country: event.target.value.toUpperCase() })}/><button type="submit" disabled={shippingLoading} className="mt-3 w-full rounded-full border border-[#20211e] px-5 py-3 text-sm disabled:opacity-50">{shippingLoading ? "Calculating…" : "Calculate shipping"}</button></form>{shippingError && <p role="alert" className="mt-3 text-xs text-red-700">{shippingError}</p>}{shippingOptions.length>0 && <div className="mt-4"><p className="eyebrow">AVAILABLE SHIPPING</p>{shippingOptions.map((option)=><label key={option.method} className="shipping-choice mt-2"><input type="radio" name="shipping-method" checked={selectedShipping===option.method} onChange={() => setSelectedShipping(option.method)}/><span className="flex-1 capitalize">{option.method.replaceAll("_"," ")}</span><strong>{money(option.price)}</strong></label>)}<div className="mt-4 flex justify-between border-t border-[#e7e4dc] pt-4 text-sm"><span>Estimated total before taxes</span><strong>{money(cartSubtotal+(selectedShippingOption?.price||0))}</strong></div></div>}<p className="mt-3 text-xs leading-5 text-[#8a897f]">A live Printify shipping quote is not a completed order. Taxes and payment checkout are still being integrated.</p><button type="button" disabled className="mt-4 w-full rounded-full bg-[#20211e] px-6 py-3.5 text-sm text-white opacity-40">Secure checkout — coming next</button></div></>}
    </aside></div>}
  </main>;
}
