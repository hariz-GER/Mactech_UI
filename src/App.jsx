import { useEffect, useState } from 'react'
import { Check, X } from 'lucide-react'
import Header from './components/Header'
import Hero from './components/Hero'
import CategorySection from './components/CategorySection'
import ProductSection from './components/ProductSection'
import BrandsSection from './components/BrandsSection'
import WhyChooseUs from './components/WhyChooseUs'
import IndustrySolutions from './components/IndustrySolutions'
import QuoteDrawer from './components/QuoteDrawer'
import AssistantWidget from './components/AssistantWidget'
import IndustrySelector from './components/IndustrySelector'
import LeadChannelsWidget from './components/LeadChannelsWidget'
import Footer from './components/Footer'
import { products } from './data/products'

const ENQUIRY_STORAGE_KEY = 'mactech-enquiry-v1'
function readSavedEnquiry() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(ENQUIRY_STORAGE_KEY) || '[]')
    if (!Array.isArray(saved)) return []
    return saved.filter(item => products.some(product => product.id === item.id) && Number.isInteger(item.quantity) && item.quantity > 0)
  } catch {
    return []
  }
}

export default function App() {
  const [query, setQuery] = useState('')
  const [active, setActive] = useState('')
  const [industry, setIndustry] = useState('')
  const [enquiry, setEnquiry] = useState(readSavedEnquiry)
  const [enquiryOpen, setEnquiryOpen] = useState(false)
  const [notice, setNotice] = useState('')
  useEffect(() => {
    try { window.localStorage.setItem(ENQUIRY_STORAGE_KEY, JSON.stringify(enquiry)) } catch { /* Browser storage may be disabled. */ }
  }, [enquiry])

  function openEnquiry() {
    window.dispatchEvent(new Event('mactech-close-assistant-widget'))
    window.dispatchEvent(new Event('mactech-close-lead-widget'))
    setEnquiryOpen(true)
  }

  function addToEnquiry(product) {
    setEnquiry(current => current.some(item => item.id === product.id)
      ? current.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item)
      : [...current, { id: product.id, quantity: 1 }])
    openEnquiry()
    setNotice(`${product.name} added to your enquiry list`)
    window.setTimeout(() => setNotice(''), 2600)
  }
  function browseCategory(category) {
    setIndustry('')
    setActive(category)
    setQuery('')
    window.setTimeout(() => document.querySelector('#products')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80)
  }
  function browseIndustry(name) {
    setIndustry(name)
    setActive('')
    setQuery('')
    window.setTimeout(() => document.querySelector('#products')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80)
  }
  const selectedProducts = enquiry.map(item => ({ ...products.find(product => product.id === item.id), quantity: item.quantity })).filter(Boolean)
  return <><Header query={query} setQuery={setQuery} enquiryCount={enquiry.reduce((total, item) => total + item.quantity, 0)} onOpenEnquiry={openEnquiry} onBrowseCategory={browseCategory}/><main><Hero onRequestQuote={openEnquiry}/><IndustrySelector activeIndustry={industry} onSelectIndustry={browseIndustry} onClear={() => setIndustry('')}/><CategorySection active={active} onSelectCategory={browseCategory}/><ProductSection query={query} active={active} industry={industry} setActive={setActive} onClearIndustry={() => setIndustry('')} onAdd={addToEnquiry} addedIds={enquiry.map(item => item.id)}/><IndustrySolutions onSelectIndustry={browseIndustry}/><BrandsSection/><WhyChooseUs/><Footer onOpenEnquiry={openEnquiry}/></main><LeadChannelsWidget onOpenEnquiry={openEnquiry}/><AssistantWidget onAddToEnquiry={addToEnquiry} onOpenEnquiry={openEnquiry} onBrowseCategory={browseCategory}/>{enquiryOpen && <QuoteDrawer products={selectedProducts} onClose={() => setEnquiryOpen(false)} onRemove={id => setEnquiry(current => current.filter(item => item.id !== id))} onUpdateQuantity={(id, delta) => setEnquiry(current => current.map(item => item.id === id ? { ...item, quantity: item.quantity + delta } : item))} />}{notice && <div className="toast" role="status"><Check size={18}/>{notice}<button onClick={() => setNotice('')} aria-label="Dismiss"><X size={16}/></button></div>}</>
}
