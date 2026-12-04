import { useEffect, useRef, useState } from 'react'
import { Bot, ArrowUpRight, ArrowUp, MessageCircle, Plus, Sparkles, X } from 'lucide-react'
import { products } from '../data/products'

const quickPrompts = ['Help me find a product', 'I need a quote', 'Talk to an engineer']

function findCategory(text) {
  const value = text.toLowerCase()
  const matches = [
    ['Cutting Tools', /cutting|cutter|end mill|machin/i],
    ['Power Tools', /power tool|drill|driver|grinder|cordless/i],
    ['Storage Systems', /storage|workbench|shelf|cabinet/i],
    ['Material Handling', /conveyor|conveying|material handling/i],
    ['Industrial Adhesives', /adhesive|glue|bonding/i],
    ['Safety Equipment', /safety|helmet|protective|ppe/i],
  ]
  return matches.find(([, pattern]) => pattern.test(value))?.[0]
}

function answerFor(text) {
  const value = text.toLowerCase()
  const wantsQuote = /quote|quotation|enquir|price|pricing|availability|buy|purchase/.test(value)
  const category = findCategory(value)
  const product = products.find(item => `${item.name} ${item.brand} ${item.code}`.toLowerCase().split(/\s+/).filter(word => word.length > 3).some(word => value.includes(word)))

  if (product) return { text: `I found ${product.name} from ${product.brand}. It’s listed at ${product.price} as an indicative price. Add it to your enquiry list and our team can confirm current pricing and availability.`, product }
  if (category) {
    const match = products.find(item => item.category === category)
    return { text: `I can help with ${category.toLowerCase()}. Here’s a featured option from that category. Browse the category to see the full selection, or add this item to your enquiry.`, product: match, category }
  }
  if (wantsQuote) return { text: 'Sure. Open an enquiry and tell us a little about your project. You can include products from the catalog or send a general request.', action: 'quote' }
  if (/engineer|technical|specification|spec|support|human|person/.test(value)) return { text: 'Our engineering team can help with specifications and product selection. Share the products you’re considering in an enquiry, and include your application or requirements.', action: 'quote' }
  return { text: 'I can help you find cutting tools, power tools, storage, conveyors, adhesives and safety equipment. Tell me what you’re working on, or name a product or SKU.' }
}

export default function AssistantWidget({ onAddToEnquiry, onOpenEnquiry, onBrowseCategory }) {
  const [open, setOpen] = useState(false)
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState([{ id: 1, role: 'assistant', text: 'Hi, I’m the Mactech product assistant. Tell me what you’re looking for or ask for help with an enquiry.' }])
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
    const result = answerFor(question)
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
      <div className="assistant-context">Catalog assistant preview · For technical specifications, our team can help.</div>
      <div className="assistant-messages" role="log" aria-live="polite" aria-label="Conversation">
        {messages.map(message => <div className={`chat-message ${message.role}`} key={message.id}><div className="message-avatar">{message.role === 'assistant' ? <Bot size={14}/> : 'YOU'}</div><div className="message-body"><p>{message.text}</p>{message.product && <div className="assistant-product"><img src={`https://images.unsplash.com/${message.product.image}?auto=format&fit=crop&w=180&q=75`} alt=""/><div><small>{message.product.brand} · SKU {message.product.code}</small><b>{message.product.name}</b><strong>{message.product.price}</strong></div><button onClick={() => onAddToEnquiry(message.product)} aria-label={`Add ${message.product.name} to enquiry`}><Plus size={16}/></button>{message.category && <button className="assistant-browse" onClick={() => { onBrowseCategory(message.category); setOpen(false) }}>Browse category <ArrowUpRight size={13}/></button>}</div>}{message.action === 'quote' && <button className="assistant-quote-action" onClick={openQuote}>Start an enquiry <ArrowUpRight size={14}/></button>}</div></div>)}
        <div ref={endRef}/>
      </div>
      {messages.length === 1 && <div className="assistant-prompts">{quickPrompts.map(prompt => <button key={prompt} onClick={() => sendMessage(prompt)}>{prompt}<ArrowUpRight size={13}/></button>)}</div>}
      <form className="assistant-input" onSubmit={event => { event.preventDefault(); sendMessage() }}><input aria-label="Ask Mactech Assistant" placeholder="Ask about products or quotes..." value={input} onChange={event => setInput(event.target.value)}/><button aria-label="Send message" disabled={!input.trim()}><ArrowUp size={16}/></button></form>
      <div className="assistant-foot">Catalog-based guidance · Confirm technical specifications with our team</div>
    </section>}
    <button className={`assistant-launcher ${open ? 'active' : ''}`} onClick={toggle} aria-expanded={open} aria-label={open ? 'Close Mactech assistant' : 'Open Mactech assistant'}>{open ? <X size={19}/> : <><MessageCircle size={19}/><span>Ask Mactech</span><i><Sparkles size={11}/></i></>}</button>
  </div>
}
