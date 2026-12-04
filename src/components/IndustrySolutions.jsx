import { ArrowUpRight } from 'lucide-react'
import { imageUrl } from '../data/products'
import Reveal from './Reveal'

const solutions = [
  { name: 'Manufacturing', tag: '01 / PRODUCTION', image: 'photo-1567789884554-0b844b597180', className: 'solution-large' },
  { name: 'Automotive', tag: '02 / MOBILITY', image: 'photo-1486262715619-67b85e0b08d3' },
  { name: 'Warehousing', tag: '03 / LOGISTICS', image: 'photo-1586528116311-ad8dd3c8310d' },
  { name: 'Construction', tag: '04 / INFRASTRUCTURE', image: 'photo-1504307651254-35680f356dfd' },
  { name: 'Engineering', tag: '05 / PRECISION', image: 'photo-1581092160562-40aa08e78837' },
]

export default function IndustrySolutions({ onSelectIndustry }) {
  return <section className="section solutions-section" id="solutions"><div className="wrap"><Reveal as="div" className="section-head"><div><div className="eyebrow"><span/> BUILT AROUND YOUR INDUSTRY</div><h2>Solutions for the<br className="desktop-break"/> work ahead.</h2></div><p className="solutions-intro">From the factory floor to the final mile, discover tools and equipment matched to your application.</p></Reveal><div className="solutions-grid">{solutions.map((item, i) => <Reveal as="button" type="button" delay={i * 85} className={`solution-card ${item.className || ''}`} onClick={() => onSelectIndustry(item.name)} key={item.name}><img src={imageUrl(item.image, 1000)} alt="" loading="lazy"/><span className="solution-scrim"/><span className="solution-tag">{item.tag}</span><span className="solution-name">{item.name}<ArrowUpRight/></span></Reveal>)}</div></div></section>
}
