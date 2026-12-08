import { useEffect, useRef, useState } from 'react'
import { Bot, ArrowUpRight, ArrowUp, MessageCircle, Plus, Sparkles, X } from 'lucide-react'
import { industryApplications } from '../data/products'

const quickPrompts = ['What products do you have?', 'Find a product by SKU', 'How do I request a quote?']

function findCategory(text) {
  const value = text.toLowerCase()
  const matches = [
    ['Cutting Tools', /cutting|cutter|end mill|machin|milling/i],
    ['Power Tools', /power tool|drill|driver|grinder|cordless/i],
    ['Storage Systems', /storage|workbench|shelf|cabinet|toolbox/i],
    ['Material Handling', /conveyor|conveying|material handling|warehouse/i],
    ['Industrial Adhesives', /adhesive|glue|bonding/i],
    ['Safety Equipment', /safety|helmet|protective|ppe/i],
  ]
  return matches.find(([, pattern]) => pattern.test(value))?.[0]
}

function answerFor(text, products) {
  const value = text.toLowerCase()
  const wantsQuote = /quote|quotation|enquir|request|buy|purchase|order/.test(value)
  const category = findCategory(value)
  const terms = value.split(/[^a-z0-9-]+/).filter(word => word.length > 2 && !['what', 'which', 'tell', 'about', 'show', 'find', 'need', 'want', 'have', 'with', 'from', 'does', 'this', 'that', 'your', 'please', 'product', 'details'].includes(word))
  const product = products.map(item => {
    const searchable = `${item.name} ${item.brand} ${item.code}`.toLowerCase()
    const score = terms.reduce((total, term) => total + (searchable.includes(term) ? (item.code.toLowerCase() === term ? 5 : 1) : 0), 0)
    return { item, score }
  }).sort((a, b) => b.score - a.score)[0]
  const matchedProduct = product?.score ? product.item : null

  if (/\b(hello|hi|hey|good morning|good afternoon)\b/.test(value)) return { text: 'Hi! I can help you explore Mactech’s products, categories, brands, indicative prices, and quote request process. Ask about a product name or SKU, or tell me what you need.' }
  if (/\b(thanks|thank you|thx)\b/.test(value)) return { text: 'You’re welcome. Ask me about a product, category, or how to request a quotation anytime.' }
  if (/\b(who are you|what is mactech|what does mactech do|about mactech)\b/.test(value)) return { text: 'Mactech Industrial is a product discovery and enquiry site for industrial tools, equipment, and engineering needs. Browse the catalog by category or industry, then send an enquiry for a quote or product guidance.' }
  if (/what (products|categories|do you sell)|product catalog|browse products|all products/.test(value)) {
    const categories = [...new Set(products.map(item => item.category))]
    return { text: `The catalog currently has ${products.length} products across ${categories.length} categories: ${categories.join(', ')}. Ask me for a category or product name to see details.` }
  }
  if (/\b(brand|brands)\b/.test(value) && !matchedProduct) {
    const brands = [...new Set(products.map(item => item.brand))]
    return { text: `Brands currently listed in the catalog: ${brands.join(', ')}. Ask for a brand or product name and I’ll look for a match.` }
  }
  const industry = Object.keys(industryApplications).find(name => value.includes(name.toLowerCase()))
  if (industry && !matchedProduct) {
    const categories = industryApplications[industry]
    const matches = products.filter(item => categories.includes(item.category))
    const options = matches.slice(0, 4).map(item => `${item.name} (${item.category}, ${item.price})`).join('; ')
    return { text: `${industry} applications may use ${categories.join(', ')}. Catalog options include: ${options || 'no featured products are listed right now'}. Tell me your task or desired category and I can narrow it down.` }
  }
  if (/\b(check|track|status|submitted|my quote|my quotation)\b/.test(value) && /\b(quote|quotation|request|enquir)\b/.test(value)) return { text: 'Open the Quotations page to see request references and their current statuses. For help with a specific request, contact the Mactech team through an enquiry.', action: 'track' }
  if (/\b(navigate|navigation|menu|sections|pages|website)\b/.test(value) && !matchedProduct) return { text: 'Use Products to browse the catalog, Solutions and Brands to explore the site, the search box to find items by name or SKU, and Enquiry to request a quote. The Quotations page shows request references and statuses.' }
  if (matchedProduct) {
    const details = [matchedProduct.category, `SKU ${matchedProduct.code}`, matchedProduct.price ? `indicative price ${matchedProduct.price}` : 'price available on request'].join(' · ')
    const description = matchedProduct.description?.trim()
    const descriptionText = description && !/confirmed by our team on request/i.test(description) ? ` ${description}` : ''
    const priceNote = /price|cost|how much|pricing/.test(value) ? ' The displayed price is indicative; our team confirms the current quote and availability.' : ' Add it to an enquiry and our team can confirm specifications, current pricing, and availability.'
    return { text: `${matchedProduct.name} by ${matchedProduct.brand}. ${details}.${descriptionText}${priceNote}`, product: matchedProduct }
  }
  if (category) {
    const matches = products.filter(item => item.category === category)
    if (!matches.length) return { text: `The catalog has no listed ${category.toLowerCase()} products right now. You can still send a general enquiry and the team can help.` }
    const list = matches.slice(0, 4).map(item => `${item.name} (${item.brand}, SKU ${item.code}, ${item.price})`).join('; ')
    return { text: `${category}: ${list}. Prices are indicative. Ask about a specific item for more details, or browse the category on the storefront.`, product: matches[0], category }
  }
  if (/how (do i|can i) (find|search|browse)|search the site|website sections|where (is|are)/.test(value)) return { text: 'Use the Products menu or catalog to browse items, the search box to find a product or SKU, and the Enquiry list to prepare a quote request. The Quotations page shows request references and statuses.' }
  if (wantsQuote) return { text: 'To request a quote, add catalog items to your enquiry list, open the list, then submit your name, company, work email, and any optional project notes. For a general project request, open the enquiry form without adding products.', action: 'quote' }
  if (/\b(price|pricing|cost|availability|in stock|stock)\b/.test(value)) return { text: 'Tell me the product name or SKU and I can show its catalog price. Prices are indicative, and the team confirms current pricing and availability in a quotation.' }
  if (/engineer|technical|specification|\bspecs?\b|support|human|person|contact/.test(value)) return { text: 'For technical specifications or product selection help, submit an enquiry with the product or SKU and your application. The Mactech team can confirm the details.', action: 'quote' }
  if (/delivery|shipping|payment|return|warranty|refund/.test(value)) return { text: 'Those terms aren’t listed on this demo catalog. Please include your question in an enquiry so the Mactech team can confirm the current details.', action: 'quote' }
  if (/admin|administrator|login|password/.test(value)) return { text: 'The admin area is for authorized store staff. For customer product questions or quotations, use the enquiry form.' }
  return { text: 'I can answer questions about products, categories, brands, catalog prices, and how to submit an enquiry. I only use information available on this Mactech website, so I’ll say when a detail isn’t listed. Try a product name or SKU, or tell me what kind of equipment you need.' }
}

export default function AssistantWidget({ products, onAddToEnquiry, onOpenEnquiry, onBrowseCategory }) {
  const [open, setOpen] = useState(false)
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState([{ id: 1, role: 'assistant', text: 'Hi, I’m the Mactech website assistant. Ask me about products, categories, brands, industries, finding items, or requesting a quote.' }])
  const endRef = useRef(null)

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }) }, [messages, open])
  useEffect(() => {
    const close = () => setOpen(false)
    window.addEventListener('mactech-close-assistant-widget', close)
    return () => window.removeEventListener('mactech-close-assistant-widget', close)
  }, [])

  function toggle() {
    if (!open) window.dispatchEvent(new Event('mactech-close-lead-widget'))
    setOpen(value => !value)
  }

  function sendMessage(text = input) {
    const question = text.trim()
    if (!question) return
    const result = answerFor(question, products)
    setMessages(current => [...current, { id: Date.now(), role: 'user', text: question }, { id: Date.now() + 1, role: 'assistant', ...result }])
    setInput('')
  }

  function openQuote() {
    setOpen(false)
    onOpenEnquiry()
  }

  return <div className="assistant-widget">
    {open && <section className="assistant-panel" aria-label="Mactech product assistant">
      <header className="assistant-head"><div className="assistant-avatar"><Sparkles size={17}/></div><div><b>Mactech AI Assistant</b><small><i/> Product guidance & enquiries</small></div><button onClick={() => setOpen(false)} aria-label="Close assistant"><X size={18}/></button></header>
      <div className="assistant-context">Mactech website guide · Catalog, product and enquiry help.</div>
      <div className="assistant-messages" role="log" aria-live="polite" aria-label="Conversation">
        {messages.map(message => <div className={`chat-message ${message.role}`} key={message.id}><div className="message-avatar">{message.role === 'assistant' ? <Bot size={14}/> : 'YOU'}</div><div className="message-body"><p>{message.text}</p>{message.product && <div className="assistant-product"><img src={`https://images.unsplash.com/${message.product.image}?auto=format&fit=crop&w=180&q=75`} alt=""/><div><small>{message.product.brand} · SKU {message.product.code}</small><b>{message.product.name}</b><strong>{message.product.price}</strong></div><button onClick={() => onAddToEnquiry(message.product)} aria-label={`Add ${message.product.name} to enquiry`}><Plus size={16}/></button>{message.category && <button className="assistant-browse" onClick={() => { onBrowseCategory(message.category); setOpen(false) }}>Browse category <ArrowUpRight size={13}/></button>}</div>}{message.action === 'quote' && <button className="assistant-quote-action" onClick={openQuote}>Start an enquiry <ArrowUpRight size={14}/></button>}{message.action === 'track' && <a className="assistant-quote-action" href="/quotations">View quotation requests <ArrowUpRight size={14}/></a>}</div></div>)}
        <div ref={endRef}/>
      </div>
      {messages.length === 1 && <div className="assistant-prompts">{quickPrompts.map(prompt => <button key={prompt} onClick={() => sendMessage(prompt)}>{prompt}<ArrowUpRight size={13}/></button>)}</div>}
      <form className="assistant-input" onSubmit={event => { event.preventDefault(); sendMessage() }}><input aria-label="Ask Mactech Assistant" placeholder="Ask about products or quotes..." value={input} onChange={event => setInput(event.target.value)}/><button aria-label="Send message" disabled={!input.trim()}><ArrowUp size={16}/></button></form>
      <div className="assistant-foot">Catalog-based guidance · Confirm technical specifications with our team</div>
    </section>}
    <button className={`assistant-launcher ${open ? 'active' : ''}`} onClick={toggle} aria-expanded={open} aria-label={open ? 'Close Mactech assistant' : 'Open Mactech assistant'}>{open ? <X size={19}/> : <><MessageCircle size={19}/><span>Ask Mactech</span><i><Sparkles size={11}/></i></>}</button>
  </div>
}
