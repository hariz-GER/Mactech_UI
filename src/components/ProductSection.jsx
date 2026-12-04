import { useState } from 'react'
import { ArrowUpRight, SlidersHorizontal, X } from 'lucide-react'
import ProductCard from './ProductCard'
import ProductDetailDialog from './ProductDetailDialog'
import { industryApplications, products } from '../data/products'
import Reveal from './Reveal'
export default function ProductSection({ query, active, industry, setActive, onClearIndustry, onAdd, addedIds }) {
  const [sort, setSort] = useState('featured')
  const [detailProduct, setDetailProduct] = useState(null)
  const industryCategories = industryApplications[industry]
  const filtered = products.filter(p => (!active || p.category === active) && (!industryCategories || industryCategories.includes(p.category)) && `${p.name} ${p.category} ${p.brand} ${p.code}`.toLowerCase().includes(query.toLowerCase()))
  const shown = [...filtered].sort((a, b) => sort === 'price-low' ? Number(a.price.replace(/[^\d]/g, '')) - Number(b.price.replace(/[^\d]/g, '')) : sort === 'price-high' ? Number(b.price.replace(/[^\d]/g, '')) - Number(a.price.replace(/[^\d]/g, '')) : sort === 'name' ? a.name.localeCompare(b.name) : a.id - b.id)
  return <section className="section products-section" id="products"><div className="wrap"><Reveal as="div" className="section-head"><div><div className="eyebrow"><span/> FEATURED CATALOG</div><h2>Precision. Quality.<br className="desktop-break"/> Performance.</h2><p className="section-sub">Explore featured products and request current specifications from our team.</p></div><a className="under-link" href="#contact">Need sourcing help? <ArrowUpRight size={16}/></a></Reveal><div className="product-toolbar"><div className="filter-label"><SlidersHorizontal size={16}/> Showing <b>{shown.length}</b> products{active && <button className="active-filter" onClick={() => setActive('')}>{active}<X size={13}/></button>}{industry && <button className="active-filter" onClick={onClearIndustry}>{industry}<X size={13}/></button>}</div><label className="sort-label">Sort by <select value={sort} onChange={event => setSort(event.target.value)} aria-label="Sort products"><option value="featured">Featured</option><option value="name">Name</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option></select></label></div>
  {shown.length ? <div className="product-grid">{shown.map((p, i) => <Reveal as="div" key={p.id} delay={i * 80} className="product-reveal"><ProductCard product={p} onAdd={onAdd} onExplore={setDetailProduct} added={addedIds.includes(p.id)}/></Reveal>)}</div> : <div className="no-results">No featured items match these filters. Clear a filter or ask our team about sourcing the product you need.</div>}
  <div className="demo-note">Demo product names and brand labels are illustrative. Prices are also illustrative; confirm current specifications and availability with Mactech.</div></div>{detailProduct && <ProductDetailDialog product={detailProduct} onClose={() => setDetailProduct(null)} onAdd={product => { setDetailProduct(null); onAdd(product) }}/>}</section>
}
