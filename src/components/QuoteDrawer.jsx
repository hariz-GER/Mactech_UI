import { useEffect, useState } from 'react'
import { ArrowRight, Minus, Plus, X, Trash2, Check } from 'lucide-react'
import { api } from '../lib/api'

export default function QuoteDrawer({ products, onClose, onRemove, onUpdateQuantity, onSubmitted }) {
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [submitted, setSubmitted] = useState(false)
  useEffect(() => {
    const onKeyDown = event => { if (event.key === 'Escape') onClose() }
    document.addEventListener('keydown', onKeyDown)
    document.body.classList.add('drawer-open')
    return () => { document.removeEventListener('keydown', onKeyDown); document.body.classList.remove('drawer-open') }
  }, [onClose])

  async function submitQuote(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setSubmitting(true)
    setSubmitError('')
    try {
      await api.submitInquiry({
        name: form.get('name'), company: form.get('company'), email: form.get('email'), notes: form.get('notes') || '',
        items: products.map(product => ({ id: product.id, quantity: product.quantity })),
      })
      setSubmitted(true)
      onSubmitted?.()
    } catch (error) { setSubmitError(error.message) }
    finally { setSubmitting(false) }
  }

  return <div className="drawer-backdrop" onMouseDown={event => event.target === event.currentTarget && onClose()}><aside className="quote-drawer" role="dialog" aria-modal="true" aria-labelledby="quote-title"><div className="drawer-head"><div><div className="eyebrow"><span/> YOUR PROJECT SHORTLIST</div><h2 id="quote-title">Enquiry list <small>{products.length.toString().padStart(2, '0')}</small></h2></div><button className="drawer-close" onClick={onClose} aria-label="Close enquiry list"><X/></button></div>{submitted ? <div className="inquiry-success" role="status"><Check/><h3>Thanks, your enquiry is in.</h3><p>The Mactech team has received your request and will follow up using the email you provided.</p><button className="button button-orange" onClick={onClose}>Done <ArrowRight size={16}/></button></div> : <>{products.length === 0 ? <div className="drawer-empty"><div className="empty-bag">＋</div><h3>Start a project enquiry.</h3><p>Add a shortlist of products, or tell us what you need and our team can help.</p></div> : <div className="drawer-items">{products.map(product => <article className="drawer-product" key={product.id}><img src={`https://images.unsplash.com/${product.image}?auto=format&fit=crop&w=220&q=75`} alt=""/><div className="drawer-product-info"><small>{product.brand} · SKU {product.code}</small><b>{product.name}</b><span>{product.category}</span><div className="quantity-control"><button aria-label={`Decrease ${product.name} quantity`} onClick={() => product.quantity === 1 ? onRemove(product.id) : onUpdateQuantity(product.id, -1)}><Minus size={13}/></button><span>{product.quantity}</span><button aria-label={`Increase ${product.name} quantity`} onClick={() => onUpdateQuantity(product.id, 1)}><Plus size={13}/></button><button className="remove-product" onClick={() => onRemove(product.id)} aria-label={`Remove ${product.name}`}><Trash2 size={14}/></button></div></div><strong>{product.price}</strong></article>)}</div>}<form className="quote-form" onSubmit={submitQuote}><h3>{products.length ? 'Add contact details for your quote request.' : 'Tell us how we can help.'}</h3><div className="form-two"><label>Your name<input name="name" required placeholder="Name"/></label><label>Company<input name="company" required placeholder="Company"/></label></div><label>Work email<input name="email" type="email" required placeholder="you@company.com"/></label><label>Project notes <span className="optional">OPTIONAL</span><textarea name="notes" rows="2" placeholder="Tell us about quantities, specifications or timing"/></label>{submitError && <p className="form-error" role="alert">{submitError}</p>}<button className="button button-orange quote-submit" type="submit" disabled={submitting}>{submitting ? 'Sending…' : 'Request a quotation'} <ArrowRight size={16}/></button><small className="quote-privacy">Your request is stored securely for the Mactech team to follow up.</small></form></>}</aside></div>
}
