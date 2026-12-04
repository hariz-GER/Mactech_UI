import { useState } from 'react'
import { Menu, X, Search, UserRound, ShoppingBag, ChevronDown, ArrowUpRight } from 'lucide-react'
import { categories } from '../data/products'

export default function Header({ query, setQuery, enquiryCount, onOpenEnquiry, onBrowseCategory }) {
  const [open, setOpen] = useState(false)
  const [productsOpen, setProductsOpen] = useState(false)
  return <header className="site-header">
    <div className="topline"><div className="wrap topline-inner"><span>Engineering better, together.</span><span>Need help? <a href="#contact">Contact our team</a><i /> Product selection support</span></div></div>
    <div className="wrap header-main">
      <a className="brand" href="#home" aria-label="Mactech Industrial home"><span className="brand-mark"><span /></span><span className="brand-copy"><b>MACTECH</b><small>INDUSTRIAL</small></span></a>
      <div className="searchbox"><Search size={18}/><input aria-label="Search products" placeholder="Search tools, equipment & more..." value={query} onChange={e => setQuery(e.target.value)} /><kbd>⌘ K</kbd></div>
      <div className="header-actions"><button className="action-link account" aria-label="Account"><UserRound/><span>Account</span></button><button className="action-link enquiry-link" onClick={onOpenEnquiry} aria-label={`Enquiry list, ${enquiryCount} items`}><span className="bag-wrap"><ShoppingBag/><em>{enquiryCount}</em></span><span>Enquiry</span></button><button className="menu-toggle" onClick={() => setOpen(!open)} aria-label={open ? 'Close menu' : 'Open menu'}>{open ? <X/> : <Menu/>}</button></div>
    </div>
    <div className={`nav-row ${open ? 'nav-open' : ''}`}><nav className="wrap nav-inner"><div className="nav-products"><button className="nav-current nav-products-trigger" aria-expanded={productsOpen} onClick={() => setProductsOpen(value => !value)}>Products <ChevronDown size={14}/></button><div className={`products-dropdown ${productsOpen ? 'dropdown-open' : ''}`}><span className="dropdown-label">EXPLORE COLLECTIONS</span>{categories.map((category, index) => <button key={category.name} onClick={() => { onBrowseCategory(category.name); setOpen(false); setProductsOpen(false) }}><span>0{index + 1}</span>{category.name}<ArrowUpRight size={14}/></button>)}<a href="#products" onClick={() => { setOpen(false); setProductsOpen(false) }}>View all featured products <ArrowUpRight size={14}/></a></div></div><a href="#discover" onClick={() => setOpen(false)}>Solutions</a><a href="#brands" onClick={() => setOpen(false)}>Brands</a><a href="#about" onClick={() => setOpen(false)}>About us</a><a href="#contact" onClick={() => setOpen(false)}>Support</a><button className="nav-quote" onClick={() => { setOpen(false); onOpenEnquiry() }}>My Enquiry <span>↗</span></button></nav></div>
  </header>
}
