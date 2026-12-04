import { ArrowUpRight, Boxes, CarFront, DraftingCompass, HardHat, Warehouse, X } from 'lucide-react'
import { industryApplications } from '../data/products'
import Reveal from './Reveal'

const iconByIndustry = {
  Manufacturing: Boxes,
  Automotive: CarFront,
  Warehousing: Warehouse,
  Construction: HardHat,
  Engineering: DraftingCompass,
}

const descriptions = {
  Manufacturing: 'Production & machining',
  Automotive: 'Assembly & service',
  Warehousing: 'Storage & movement',
  Construction: 'Site & infrastructure',
  Engineering: 'Design & precision work',
}

export default function IndustrySelector({ activeIndustry, onSelectIndustry, onClear }) {
  return <section className="industry-finder" id="discover"><div className="wrap"><Reveal as="div" className="finder-heading"><div><div className="eyebrow"><span/> PRODUCT DISCOVERY</div><h2>Find the right fit.</h2><p>Start with your industry. We’ll surface relevant catalog categories.</p></div>{activeIndustry && <button className="finder-clear" onClick={onClear}>Clear selection <X size={14}/></button>}</Reveal><div className="industry-choices">{Object.entries(industryApplications).map(([industry, related], index) => {
    const Icon = iconByIndustry[industry]
    const selected = activeIndustry === industry
    return <Reveal as="button" delay={index * 65} className={`industry-choice ${selected ? 'is-selected' : ''}`} key={industry} aria-pressed={selected} onClick={() => onSelectIndustry(selected ? '' : industry)}><span className="industry-choice-number">0{index + 1}</span><Icon className="industry-choice-icon" size={22}/><b>{industry}</b><small>{descriptions[industry]}</small><span className="industry-choice-arrow"><ArrowUpRight size={16}/></span><span className="industry-choice-categories">{related.length} related categories</span></Reveal>
  })}</div>{activeIndustry && <div className="finder-feedback" role="status"><span>Showing applications for <b>{activeIndustry}</b></span><span>{industryApplications[activeIndustry].join(' · ')}</span></div>}</div></section>
}
