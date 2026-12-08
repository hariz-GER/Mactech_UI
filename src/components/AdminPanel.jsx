import { useCallback, useEffect, useState } from 'react'
import { ArrowLeft, Boxes, ClipboardList, Eye, EyeOff, LogOut, Plus, RefreshCw, Save, Trash2, X } from 'lucide-react'
import { api } from '../lib/api'
import './admin.css'

const TOKEN_KEY = 'mactech-admin-token'
const emptyProduct = { name: '', category: 'Cutting Tools', brand: '', price: '', code: '', badge: '', image: '', description: '', active: true }
const statuses = ['new', 'contacted', 'quoted', 'closed']

export default function AdminPanel() {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY) || '')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [section, setSection] = useState('products')
  const [products, setProducts] = useState([])
  const [inquiries, setInquiries] = useState([])
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyProduct)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [loading, setLoading] = useState(false)

  const logout = useCallback(() => { localStorage.removeItem(TOKEN_KEY); setToken(''); setProducts([]); setInquiries([]) }, [])
  const load = useCallback(async (activeToken = token) => {
    if (!activeToken) return
    setLoading(true); setError('')
    try {
      const [nextProducts, nextInquiries] = await Promise.all([api.adminProducts(activeToken), api.inquiries(activeToken)])
      setProducts(nextProducts); setInquiries(nextInquiries)
    } catch (loadError) {
      setError(loadError.message)
      if (/sign in|session expired/i.test(loadError.message)) logout()
    } finally { setLoading(false) }
  }, [token, logout])

  useEffect(() => { if (token) load(token) }, [token, load])

  async function signIn(event) {
    event.preventDefault(); setBusy(true); setError('')
    try {
      const result = await api.login({ email, password })
      localStorage.setItem(TOKEN_KEY, result.token); setToken(result.token); setPassword('')
    } catch (loginError) { setError(loginError.message) }
    finally { setBusy(false) }
  }

  function startNew() { setEditing('new'); setForm(emptyProduct); setError('') }
  function startEdit(product) { setEditing(product.id); setForm({ ...product, price: Number(product.price), badge: product.badge || '' }); setError('') }
  async function saveProduct(event) {
    event.preventDefault(); setBusy(true); setError('')
    try {
      await api.saveProduct(token, { ...form, id: editing === 'new' ? undefined : editing, price: Number(form.price), badge: form.badge || null })
      setEditing(null); setForm(emptyProduct); await load(token)
    } catch (saveError) { setError(saveError.message) }
    finally { setBusy(false) }
  }
  async function removeProduct(product) {
    if (!window.confirm(`Hide ${product.name} from the storefront?`)) return
    setBusy(true); setError('')
    try { await api.deleteProduct(token, product.id); await load(token) }
    catch (removeError) { setError(removeError.message) }
    finally { setBusy(false) }
  }
  async function changeStatus(inquiry, status) {
    setError('')
    try { const updated = await api.updateInquiry(token, inquiry.id, status); setInquiries(current => current.map(item => item.id === updated.id ? updated : item)) }
    catch (statusError) { setError(statusError.message) }
  }

  if (!token) return <main className="admin-login-page"><a href="/" className="admin-brand"><span>MT</span> MACTECH <small>ADMIN</small></a><form className="admin-login" onSubmit={signIn}><div className="admin-kicker">STORE MANAGEMENT</div><h1>Admin sign in</h1><p>Sign in to manage catalog products and customer enquiries.</p><label>Email<input type="email" required autoComplete="username" value={email} onChange={event => setEmail(event.target.value)}/></label><label>Password<span className="password-input-wrap"><input type={showPassword ? 'text' : 'password'} required autoComplete="current-password" value={password} onChange={event => setPassword(event.target.value)}/><button type="button" className="password-visibility-toggle" onClick={() => setShowPassword(visible => !visible)} aria-label={showPassword ? 'Hide password' : 'Show password'} aria-pressed={showPassword}>{showPassword ? <EyeOff size={17}/> : <Eye size={17}/>}</button></span></label>{error && <div className="admin-error" role="alert">{error}</div>}<button className="admin-primary" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button><a className="admin-back" href="/"> <ArrowLeft size={14}/> Back to storefront</a></form></main>

  return <div className="admin-layout"><aside className="admin-sidebar"><a href="/" className="admin-brand"><span>MT</span> MACTECH <small>ADMIN</small></a><div className="admin-side-label">WORKSPACE</div><button className={section === 'products' ? 'selected' : ''} onClick={() => setSection('products')}><Boxes size={17}/> Products <b>{products.length}</b></button><button className={section === 'inquiries' ? 'selected' : ''} onClick={() => setSection('inquiries')}><ClipboardList size={17}/> Enquiries <b>{inquiries.filter(item => item.status === 'new').length}</b></button><div className="admin-side-bottom"><span>Signed in as<br/><b>{localStorage.getItem(TOKEN_KEY) ? 'Store administrator' : ''}</b></span><button onClick={logout}><LogOut size={16}/> Sign out</button></div></aside><main className="admin-main"><header className="admin-topbar"><div><span className="admin-kicker">MACTECH INDUSTRIAL / ADMIN</span><h1>{section === 'products' ? 'Product catalog' : 'Customer enquiries'}</h1></div><div className="admin-top-actions"><button className="admin-secondary" onClick={() => load()} disabled={loading}><RefreshCw size={15}/> Refresh</button><a className="admin-secondary" href="/"><ArrowLeft size={15}/> View storefront</a></div></header>{error && <div className="admin-error admin-page-error" role="alert">{error}<button onClick={() => setError('')} aria-label="Dismiss"><X size={15}/></button></div>}{section === 'products' ? <section className="admin-content"><div className="admin-section-head"><div><h2>Products <span>{products.length}</span></h2><p>Changes are saved to the live catalog database.</p></div><button className="admin-primary add-product" onClick={startNew}><Plus size={16}/> Add product</button></div>{editing !== null && <form className="product-editor" onSubmit={saveProduct}><div className="editor-heading"><div><b>{editing === 'new' ? 'Add a product' : 'Edit product'}</b><small>Required fields are marked by your browser.</small></div><button type="button" onClick={() => setEditing(null)} aria-label="Close editor"><X size={18}/></button></div><div className="editor-grid"><label>Product name<input required minLength="2" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}/></label><label>Product code / SKU<input required value={form.code} onChange={e => setForm({ ...form, code: e.target.value })}/></label><label>Category<input required value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}/></label><label>Brand<input required value={form.brand} onChange={e => setForm({ ...form, brand: e.target.value })}/></label><label>Price (INR)<input required type="number" min="0" step="0.01" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })}/></label><label>Badge<input placeholder="Optional" value={form.badge} onChange={e => setForm({ ...form, badge: e.target.value })}/></label><label className="editor-wide">Unsplash image ID<input required value={form.image} onChange={e => setForm({ ...form, image: e.target.value })}/></label><label className="editor-wide">Description<textarea rows="2" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}/></label><label className="editor-check"><input type="checkbox" checked={form.active} onChange={e => setForm({ ...form, active: e.target.checked })}/> Visible in storefront</label></div><div className="editor-actions"><button type="button" className="admin-secondary" onClick={() => setEditing(null)}>Cancel</button><button className="admin-primary" disabled={busy}><Save size={15}/> {busy ? 'Saving…' : 'Save product'}</button></div></form>}{loading ? <div className="admin-empty">Loading catalog…</div> : <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>PRODUCT</th><th>SKU</th><th>CATEGORY</th><th>PRICE</th><th>VISIBILITY</th><th/></tr></thead><tbody>{products.map(product => <tr key={product.id}><td><div className="admin-product-name"><img src={`https://images.unsplash.com/${product.image}?auto=format&fit=crop&w=100&q=70`} alt=""/><span><b>{product.name}</b><small>{product.brand}</small></span></div></td><td>{product.code}</td><td>{product.category}</td><td>₹{Number(product.price).toLocaleString('en-IN')}</td><td><span className={`visibility ${product.active ? 'visible' : ''}`}>{product.active ? 'Visible' : 'Hidden'}</span></td><td><div className="row-actions"><button onClick={() => startEdit(product)}>Edit</button><button className="delete-action" onClick={() => removeProduct(product)} disabled={busy}><Trash2 size={14}/></button></div></td></tr>)}</tbody></table>{!products.length && <div className="admin-empty">No products found.</div>}</div>}</section> : <section className="admin-content"><div className="admin-section-head"><div><h2>Enquiries <span>{inquiries.length}</span></h2><p>Quote requests submitted from the storefront.</p></div></div>{loading ? <div className="admin-empty">Loading enquiries…</div> : <div className="inquiry-list">{inquiries.map(inquiry => <article className="inquiry-card" key={inquiry.id}><div className="inquiry-heading"><div><span className="inquiry-id">ENQUIRY #{String(inquiry.id).padStart(4, '0')}</span><h3>{inquiry.name} <small>· {inquiry.company}</small></h3><a href={`mailto:${inquiry.email}`}>{inquiry.email}</a></div><div className="inquiry-status"><time>{inquiry.created_at ? new Date(inquiry.created_at).toLocaleString() : ''}</time><select aria-label={`Status for enquiry ${inquiry.id}`} value={inquiry.status} onChange={event => changeStatus(inquiry, event.target.value)}>{statuses.map(status => <option key={status} value={status}>{status}</option>)}</select></div></div>{inquiry.notes && <p className="inquiry-notes">{inquiry.notes}</p>}{inquiry.items.length > 0 && <div className="inquiry-items">{inquiry.items.map((item, index) => <span key={`${item.code}-${index}`}>{item.name} <small>{item.code} · Qty {item.quantity}</small></span>)}</div>}</article>)}{!inquiries.length && <div className="admin-empty">No enquiries received yet.</div>}</div>}</section>}</main></div>
}
