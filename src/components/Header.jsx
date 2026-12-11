import { useEffect, useRef, useState } from 'react'
import { Menu, X, Search, UserRound, ShoppingBag, ChevronDown, ArrowUpRight, ClipboardList } from 'lucide-react'
import { categories } from '../data/products'
import './account-menu.css'

export default function Header({ query, setQuery, enquiryCount, onOpenEnquiry, onBrowseCategory }) {
  const [open, setOpen] = useState(false)
  const [productsOpen, setProductsOpen] = useState(false)
  const [accountOpen, setAccountOpen] = useState(false)
  const accountRef = useRef(null)

  useEffect(() => {
    function closeOnOutsideClick(event) {
      if (!accountRef.current?.contains(event.target)) setAccountOpen(false)
    }
    function closeOnEscape(event) {
      if (event.key === 'Escape') setAccountOpen(false)
    }
    document.addEventListener('mousedown', closeOnOutsideClick)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('mousedown', closeOnOutsideClick)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [])

  return <header className="site-header">
    <div className="topline"><div className="wrap topline-inner"><span>Engineering better, together.</span><span>Need help? <a href="#contact">Contact our team</a><i /> Product selection support</span></div></div>
    <div className="wrap header-main">
      <a className="brand" href="#home" aria-label="Mactech Industrial home"><span className="brand-mark"><span /></span><span className="brand-copy"><b>MACTECH</b><small>INDUSTRIAL</small></span></a>
      <div className="searchbox"><Search size={18}/><input aria-label="Search products" placeholder="Search tools, equipment & more..." value={query} onChange={e => setQuery(e.target.value)} /><kbd>⌘ K</kbd></div>
      <div className="header-actions"><div className="account-menu-wrap" ref={accountRef}><button className="action-link account" aria-label="Account" aria-expanded={accountOpen} aria-controls="account-menu" onClick={() => setAccountOpen(value => !value)}><UserRound/><span>Account</span></button>{accountOpen && <section className="account-menu" id="account-menu" aria-label="Account options"><div className="account-menu-heading"><span className="account-menu-icon"><UserRound size={17}/></span><div><b>Welcome to Mactech</b><small>Browsing as a guest</small></div></div><p>Send an enquiry to the team, or view quotation request updates.</p><a href="/quotations" onClick={() => setAccountOpen(false)}><ClipboardList size={16}/> View quotations <ArrowUpRight size={14}/></a><button onClick={() => { setAccountOpen(false); onOpenEnquiry() }}><ShoppingBag size={16}/> Start an enquiry <ArrowUpRight size={14}/></button></section>}</div><button className="action-link enquiry-link" onClick={onOpenEnquiry} aria-label={`Enquiry list, ${enquiryCount} items`}><span className="bag-wrap"><ShoppingBag/><em>{enquiryCount}</em></span><span>Enquiry</span></button><button className="menu-toggle" onClick={() => setOpen(!open)} aria-label={open ? 'Close menu' : 'Open menu'}>{open ? <X/> : <Menu/>}</button></div>
    </div>
    <div className={`nav-row ${open ? 'nav-open' : ''}`}><nav className="wrap nav-inner"><div className="nav-products"><button className="nav-current nav-products-trigger" aria-expanded={productsOpen} onClick={() => setProductsOpen(value => !value)}>Products <ChevronDown size={14}/></button><div className={`products-dropdown ${productsOpen ? 'dropdown-open' : ''}`}><span className="dropdown-label">EXPLORE COLLECTIONS</span>{categories.map((category, index) => <button key={category.name} onClick={() => { onBrowseCategory(category.name); setOpen(false); setProductsOpen(false) }}><span>0{index + 1}</span>{category.name}<ArrowUpRight size={14}/></button>)}<a href="#products" onClick={() => { setOpen(false); setProductsOpen(false) }}>View all featured products <ArrowUpRight size={14}/></a></div></div><a href="#discover" onClick={() => setOpen(false)}>Solutions</a><a href="#brands" onClick={() => setOpen(false)}>Brands</a><a href="#about" onClick={() => setOpen(false)}>About us</a><a href="#contact" onClick={() => setOpen(false)}>Support</a><a className="nav-quote" href="/quotations" onClick={() => setOpen(false)}>Quotations <span>↗</span></a></nav></div>
  </header>
}
