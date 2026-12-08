import { useEffect, useState } from 'react'
import { ArrowLeft, ArrowUpRight, ClipboardList, RefreshCw } from 'lucide-react'
import { api } from '../lib/api'
import './quotations.css'

const formatDate = value => value ? new Date(value).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }) : 'Date unavailable'

export default function QuotationsPage() {
  const [quotations, setQuotations] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  async function loadQuotations() {
    setLoading(true)
    setError('')
    try { setQuotations(await api.quotations()) }
    catch (loadError) { setError(loadError.message) }
    finally { setLoading(false) }
  }

  useEffect(() => { loadQuotations() }, [])

  return <main className="quotations-page"><header className="quotations-top"><a className="quotations-brand" href="/"><span className="brand-mark"><span/></span><span className="brand-copy"><b>MACTECH</b><small>INDUSTRIAL</small></span></a><a className="quotations-back" href="/"><ArrowLeft size={15}/> Back to storefront</a></header><section className="quotations-content"><div className="eyebrow"><span/> REQUEST TRACKER</div><div className="quotations-heading"><div><h1>Quotation requests.</h1><p>Submitted product enquiries and their current status.</p></div><button className="quotations-refresh" onClick={loadQuotations} disabled={loading}><RefreshCw size={15}/> Refresh</button></div>{error && <div className="quotations-error" role="alert">{error}<button onClick={loadQuotations}>Try again</button></div>}{loading ? <div className="quotations-state">Loading quotation requests…</div> : !error && quotations.length === 0 ? <div className="quotations-state quotations-empty"><span><ClipboardList size={23}/></span><h2>No quotation requests yet.</h2><p>Requests submitted through the storefront will appear here.</p><a href="/#products">Browse products <ArrowUpRight size={15}/></a></div> : <div className="quotation-list">{quotations.map(quotation => <article className="quotation-card" key={quotation.id}><header><div><small>REQUEST REF.</small><h2>QT-{String(quotation.id).padStart(5, '0')}</h2>{quotation.name && <p className="quotation-requester">Requested by <strong>{quotation.name}</strong></p>}</div><div className="quotation-card-meta"><time>{formatDate(quotation.created_at)}</time><span className={`quotation-status status-${quotation.status}`}>{quotation.status}</span></div></header><div className="quotation-items"><b>Requested items <span>{quotation.items.length}</span></b>{quotation.items.length ? quotation.items.map((item, index) => <div className="quotation-item" key={`${item.code}-${index}`}><span><strong>{item.name}</strong><small>SKU {item.code}</small></span><em>Qty {item.quantity}</em></div>) : <p>General project enquiry</p>}</div></article>)}</div>}<p className="quotations-privacy">Requester names are shown; email addresses and project notes remain private.</p></section><footer className="quotations-footer">© 2026 Mactech Industrial <span>·</span> Powering Industries. Delivering Excellence.</footer></main>
}
