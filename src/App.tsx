const collections = [
  {name:"Wearable art",note:"Everyday pieces with personality",mark:"01"},
  {name:"Home & living",note:"Small details that make a space yours",mark:"02"},
  {name:"Gifts & keepsakes",note:"Thoughtful finds for every occasion",mark:"03"}
];
export default function App() {
 return <main className="min-h-screen bg-[#f7f5f0] text-[#20211e]">
  <div className="announcement">A little more creativity in the everyday · Worldwide collection</div>
  <header className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6 md:px-10">
   <a className="wordmark" href="#">mosaiva<span>®</span></a>
   <nav className="hidden items-center gap-8 text-sm md:flex"><a href="#collections">Collections</a><a href="#story">Our story</a><a href="#contact">Contact</a></nav>
   <a className="rounded-full border border-[#20211e] px-5 py-2.5 text-sm hover:bg-[#20211e] hover:text-white" href="#collections">Explore</a>
  </header>
  <section className="mx-auto grid max-w-7xl items-center gap-12 px-6 pb-20 pt-12 md:grid-cols-[1.02fr_.98fr] md:px-10 md:pb-28 md:pt-16">
   <div><p className="eyebrow">A WORLD OF CREATIVE EXPRESSION</p><h1 className="mt-6 max-w-2xl text-6xl font-medium leading-[0.98] tracking-[-0.065em] md:text-8xl">Make room<br/>for <em>wonder.</em></h1>
    <p className="mt-7 max-w-md text-base leading-7 text-[#66665f] md:text-lg">Thoughtful designs for the things you wear, the spaces you make, and the moments you share.</p>
    <a className="mt-9 inline-flex gap-4 rounded-full bg-[#20211e] px-7 py-4 text-sm text-white hover:bg-[#55564d]" href="#collections">Discover the collection <span>↗</span></a>
    <p className="mt-12 text-xs uppercase tracking-[0.18em] text-[#8a897f]">Imagine. Create. Express.</p>
   </div>
   <div className="art-panel" aria-label="Abstract colorful artistic shapes"><div className="art-sun"/><div className="art-arch"/><div className="art-orbit"/><div className="art-caption">THE ART OF<br/>EVERYDAY</div><div className="art-number">M / 001</div></div>
  </section>
  <section id="collections" className="bg-[#eae8e0] px-6 py-20 md:px-10 md:py-28"><div className="mx-auto max-w-7xl">
   <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end"><div><p className="eyebrow">FIND YOUR SOMETHING</p><h2 className="mt-4 text-4xl tracking-[-0.05em] md:text-6xl">A collection of possibilities.</h2></div><p className="max-w-xs text-sm leading-6 text-[#66665f]">A growing mix of creative finds, made to bring a little personality to everyday life.</p></div>
   <div className="mt-12 grid gap-4 md:grid-cols-3">{collections.map(item=><article key={item.mark} className="collection-card"><span className="text-xs tracking-[0.2em] text-[#8a897f]">{item.mark}</span><div className="collection-shape">{item.mark==="01"?"✳":item.mark==="02"?"◒":"✦"}</div><div><h3 className="text-2xl tracking-[-0.04em]">{item.name}</h3><p className="mt-2 text-sm text-[#77766e]">{item.note}</p></div></article>)}</div>
   <p className="mt-6 text-xs text-[#77766e]">Preview categories only — live Printify products will appear after integration.</p>
  </div></section>
  <section id="story" className="mx-auto grid max-w-7xl gap-8 px-6 py-20 md:grid-cols-2 md:px-10 md:py-28"><p className="eyebrow">A CREATIVE POINT OF VIEW</p><div><h2 className="text-4xl leading-tight tracking-[-0.05em] md:text-5xl">Different tastes.<br/><em>One curious world.</em></h2><p className="mt-6 max-w-lg leading-7 text-[#66665f]">Mosaiva is a working brand concept for a store that celebrates variety, imagination, and personal expression. The name and identity remain provisional until approved by the store owner.</p></div></section>
  <footer id="contact" className="bg-[#20211e] px-6 py-12 text-[#f7f5f0] md:px-10"><div className="mx-auto flex max-w-7xl flex-col justify-between gap-8 md:flex-row md:items-end"><div><a className="wordmark" href="#">mosaiva<span>®</span></a><p className="mt-3 text-sm text-[#b9b8af]">Imagine. Create. Express.</p></div><div className="text-sm text-[#b9b8af]"><p>Customer support details will be added before launch.</p><p className="mt-2">© {new Date().getFullYear()} Mosaiva. All rights reserved.</p></div></div></footer>
 </main>;
}