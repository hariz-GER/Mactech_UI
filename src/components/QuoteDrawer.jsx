import { useEffect, useState } from 'react'
import { ArrowRight, Minus, Plus, X, Trash2 } from 'lucide-react'

export default function QuoteDrawer({ products, onClose, onRemove, onUpdateQuantity }) {
  const [requestDraft, setRequestDraft] = useState('')
  const [copyStatus, setCopyStatus] = useState('')
  useEffect(() => {
    const onKeyDown = event => { if (event.key === 'Escape') onClose() }
    document.addEventListener('keydown', onKeyDown)
    document.body.classList.add('drawer-open')
    return () => { document.removeEventListener('keydown', onKeyDown); document.body.classList.remove('drawer-open') }
  }, [onClose])

  function submitQuote(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const rows = products.map(product => `• ${product.name} (SKU ${product.code}) — Qty ${product.quantity}`).join('\n')
    setRequestDraft(`Mactech quotation request\nName: ${form.get('name')}\nCompany: ${form.get('company')}\nEmail: ${form.get('email')}\n\nProducts requested:\n${rows || 'General project enquiry'}\n\nNotes: ${form.get('notes') || '—'}`)
    setCopyStatus('')
  }

  async function copyDraft() {
    try {
      await navigator.clipboard.writeText(requestDraft)
      setCopyStatus('Enquiry copied to clipboard.')
    } catch {
      setCopyStatus('Clipboard access is unavailable. You can copy the request details manually.')
    }
  }

  return <div className="drawer-backdrop" onMouseDown={event => event.target === event.currentTarget && onClose()}><aside className="quote-drawer" role="dialog" aria-modal="true" aria-labelledby="quote-title"><div className="drawer-head"><div><div className="eyebrow"><span/> YOUR PROJECT SHORTLIST</div><h2 id="quote-title">Enquiry list <small>{products.length.toString().padStart(2, '0')}</small></h2></div><button className="drawer-close" onClick={onClose} aria-label="Close enquiry list"><X/></button></div>{products.length === 0 ? <div className="drawer-empty"><div className="empty-bag">＋</div><h3>Start a project enquiry.</h3><p>Add a shortlist of products, or tell us what you need and our team can help.</p></div> : <div className="drawer-items">{products.map(product => <article className="drawer-product" key={product.id}><img src={`https://images.unsplash.com/${product.image}?auto=format&fit=crop&w=220&q=75`} alt=""/><div className="drawer-product-info"><small>{product.brand} · SKU {product.code}</small><b>{product.name}</b><span>{product.category}</span><div className="quantity-control"><button aria-label={`Decrease ${product.name} quantity`} onClick={() => product.quantity === 1 ? onRemove(product.id) : onUpdateQuantity(product.id, -1)}><Minus size={13}/></button><span>{product.quantity}</span><button aria-label={`Increase ${product.name} quantity`} onClick={() => onUpdateQuantity(product.id, 1)}><Plus size={13}/></button><button className="remove-product" onClick={() => onRemove(product.id)} aria-label={`Remove ${product.name}`}><Trash2 size={14}/></button></div></div><strong>{product.price}</strong></article>)}</div>}{requestDraft && <div className="request-draft" role="status"><b>Enquiry draft prepared</b><p>This preview does not transmit the request to Mactech yet. Copy the details to keep them.</p><details><summary>Review request details</summary><pre>{requestDraft}</pre></details><button onClick={copyDraft}>{copyStatus || 'Copy enquiry details'} <ArrowRight size={14}/></button></div>}<form className="quote-form" onSubmit={submitQuote}><h3>{products.length ? 'Add contact details for your quote request.' : 'Tell us how we can help.'}</h3><div className="form-two"><label>Your name<input name="name" required placeholder="Name"/></label><label>Company<input name="company" required placeholder="Company"/></label></div><label>Work email<input name="email" type="email" required placeholder="you@company.com"/></label><label>Project notes <span className="optional">OPTIONAL</span><textarea name="notes" rows="2" placeholder="Tell us about quantities, specifications or timing"/></label><button className="button button-orange quote-submit" type="submit">{requestDraft ? 'Update enquiry draft' : 'Request a quotation'} <ArrowRight size={16}/></button><small className="quote-privacy">Share your requirements; specifications and availability are confirmed by the team.</small></form></aside></div>
}
