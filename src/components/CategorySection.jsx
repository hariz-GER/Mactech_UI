import { ArrowUpRight } from 'lucide-react'
import { categories, imageUrl } from '../data/products'
import Reveal from './Reveal'
export default function CategorySection({ active, onSelectCategory }) {
  return <section className="section categories-section" id="categories"><div className="wrap"><Reveal as="div" className="section-head"><div><div className="eyebrow"><span/> PRODUCT COLLECTIONS</div><h2>Choose your direction.</h2></div><a className="under-link" href="#products">Explore the catalog <ArrowUpRight size={16}/></a></Reveal><div className="category-grid">{categories.map((c, i) => <Reveal as="button" delay={i * 75} className={`category-card ${active === c.name ? 'selected' : ''}`} key={c.name} aria-pressed={active === c.name} onClick={() => onSelectCategory(active === c.name ? '' : c.name)}><img src={imageUrl(c.image, 600)} alt="" loading="lazy"/><span className="category-overlay"/><span className="category-number">0{i + 1}</span><span className="category-info"><span className="category-icon">{c.icon}</span><b>{c.name}</b><small>{c.description}</small></span><span className="category-arrow"><ArrowUpRight size={18}/></span></Reveal>)}</div></div></section>
}
