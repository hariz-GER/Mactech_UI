import { useCallback, useEffect, useState } from 'react'
import { Activity, ArrowLeft, Boxes, ClipboardList, Eye, EyeOff, LogOut, Plus, RefreshCw, Save, Trash2, X } from 'lucide-react'
import { api } from '../lib/api'
import { imageUrl } from '../data/products'
import AdminAnalytics from './AdminAnalytics'
import './admin.css'

const TOKEN_KEY = 'mactech-admin-token'
const emptyProduct = { name: '', category: 'Cutting Tools', brand: '', price: '', code: '', badge: '', image: '', description: '', active: true }
const statuses = ['new', 'contacted', 'quoted', 'closed']
const maxCompressedImageBytes = 700_000

function formatInputDate(value) {
  const year = value.getFullYear()
  const month = String(value.getMonth() + 1).padStart(2, '0')
  const day = String(value.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function defaultAnalyticsRange() {
  const end = new Date()
  const start = new Date(end)
  start.setDate(start.getDate() - 6)
  return { start: formatInputDate(start), end: formatInputDate(end) }
}

async function compressProductImage(file) {
  if (!file.type.startsWith('image/')) throw new Error('Choose an image file.')
  if (file.size > 10 * 1024 * 1024) throw new Error('Choose an image smaller than 10 MB.')
  const bitmap = await createImageBitmap(file)
  let maxDimension = 1200
  let quality = 0.82
  let blob
  for (let attempt = 0; attempt < 4; attempt += 1) {
    const scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(bitmap.width * scale))
    canvas.height = Math.max(1, Math.round(bitmap.height * scale))
    canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/webp', quality))
    if (blob && blob.size <= maxCompressedImageBytes) break
    maxDimension = Math.round(maxDimension * 0.8)
    quality *= 0.85
  }
  bitmap.close?.()
  if (!blob || blob.size > maxCompressedImageBytes) throw new Error('This image could not be compressed small enough. Choose a smaller image.')
  return await new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(new Error('Could not read this image.'))
    reader.readAsDataURL(blob)
  })
}

export default function AdminPanel() {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY) || '')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [section, setSection] = useState('products')
  const [products, setProducts] = useState([])
  const [inquiries, setInquiries] = useState([])
  const [analytics, setAnalytics] = useState(null)
  const [analyticsRange, setAnalyticsRange] = useState(defaultAnalyticsRange)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyProduct)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [loading, setLoading] = useState(false)

  const logout = useCallback(() => { localStorage.removeItem(TOKEN_KEY); setToken(''); setProducts([]); setInquiries([]); setAnalytics(null) }, [])
  const load = useCallback(async (activeToken = token) => {
    if (!activeToken) return
    setLoading(true); setError('')
    try {
      const [nextProducts, nextInquiries, nextAnalytics] = await Promise.all([api.adminProducts(activeToken), api.inquiries(activeToken), api.adminAnalytics(activeToken, analyticsRange.start, analyticsRange.end)])
      setProducts(nextProducts); setInquiries(nextInquiries); setAnalytics(nextAnalytics)
    } catch (loadError) {
      setError(loadError.message)
      if (/sign in|session expired/i.test(loadError.message)) logout()
    } finally { setLoading(false) }
  }, [token, logout, analyticsRange])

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
  async function uploadProductImage(event) {
    const file = event.target.files?.[0]
    if (!file) return
    setBusy(true); setError('')
    try { setForm(current => ({ ...current, image: '' })); const image = await compressProductImage(file); setForm(current => ({ ...current, image })) }
    catch (uploadError) { setError(uploadError.message) }
    finally { setBusy(false); event.target.value = '' }
  }
  async function saveProduct(event) {
    event.preventDefault(); setBusy(true); setError('')
    try {
      await api.saveProduct(token, { ...form, id: editing === 'new' ? undefined : editing, price: Number(form.price), badge: form.badge || null })
      setEditing(null); setForm(emptyProduct); await load(token)
    } catch (saveError) { setError(saveError.message) }
    finally { setBusy(false) }
  }
  async function removeProduct(product) {
    if (!window.confirm(`Permanently delete ${product.name} from the catalog?`)) return
    setBusy(true); setError('')
    try { await api.deleteProduct(token, product.id); await load(token) }
    catch (removeError) { setError(removeError.message) }
    finally { setBusy(false) }
  }
  async function changeStatus(inquiry, status) {
    setError('')
    try { await api.updateInquiry(token, inquiry.id, status); await load(token) }
    catch (statusError) { setError(statusError.message) }
  }

  if (!token) return <main className="admin-login-page"><video className="admin-login-video" autoPlay muted loop playsInline preload="metadata" aria-hidden="true"><source src="https://videos.pexels.com/video-files/2887463/2887463-sd_640_360_25fps.mp4" type="video/mp4"/></video><a href="/" className="admin-brand"><span>MT</span> MACTECH <small>ADMIN</small></a><form className="admin-login" onSubmit={signIn}><div className="admin-kicker">STORE MANAGEMENT</div><h1>Admin sign in</h1><p>Sign in to manage catalog products and customer enquiries.</p><label>Email<input type="email" required autoComplete="username" value={email} onChange={event => setEmail(event.target.value)}/></label><label>Password<span className="password-input-wrap"><input type={showPassword ? 'text' : 'password'} required autoComplete="current-password" value={password} onChange={event => setPassword(event.target.value)}/><button type="button" className="password-visibility-toggle" onClick={() => setShowPassword(visible => !visible)} aria-label={showPassword ? 'Hide password' : 'Show password'} aria-pressed={showPassword}>{showPassword ? <EyeOff size={17}/> : <Eye size={17}/>}</button></span></label>{error && <div className="admin-error" role="alert">{error}</div>}<button className="admin-primary" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button><a className="admin-back" href="/"> <ArrowLeft size={14}/> Back to storefront</a></form></main>

  return <div className="admin-layout"><aside className="admin-sidebar"><a href="/" className="admin-brand"><span>MT</span> MACTECH <small>ADMIN</small></a><div className="admin-side-label">WORKSPACE</div><button className={section === 'products' ? 'selected' : ''} onClick={() => setSection('products')}><Boxes size={17}/> Products <b>{products.length}</b></button><button className={section === 'inquiries' ? 'selected' : ''} onClick={() => setSection('inquiries')}><ClipboardList size={17}/> Enquiries <b>{inquiries.filter(item => item.status === 'new').length}</b></button><button className={section === 'analytics' ? 'selected' : ''} onClick={() => setSection('analytics')}><Activity size={17}/> Analytics</button><div className="admin-side-bottom"><span>Signed in as<br/><b>{localStorage.getItem(TOKEN_KEY) ? 'Store administrator' : ''}</b></span><button onClick={logout}><LogOut size={16}/> Sign out</button></div></aside><main className="admin-main"><header className="admin-topbar"><div><span className="admin-kicker">MACTECH INDUSTRIAL / ADMIN</span><h1>{section === 'products' ? 'Product catalog' : section === 'inquiries' ? 'Customer enquiries' : 'Store analytics'}</h1></div><div className="admin-top-actions"><button className="admin-secondary" onClick={() => load()} disabled={loading}><RefreshCw size={15}/> Refresh</button><a className="admin-secondary" href="/"><ArrowLeft size={15}/> View storefront</a></div></header>{error && <div className="admin-error admin-page-error" role="alert">{error}<button onClick={() => setError('')} aria-label="Dismiss"><X size={15}/></button></div>}{section === 'products' ? <section className="admin-content"><div className="admin-section-head"><div><h2>Products <span>{products.length}</span></h2><p>Changes are saved to the live catalog database.</p></div><button className="admin-primary add-product" onClick={startNew}><Plus size={16}/> Add product</button></div>{editing !== null && <form className="product-editor" onSubmit={saveProduct}><div className="editor-heading"><div><b>{editing === 'new' ? 'Add a product' : 'Edit product'}</b><small>Required fields are marked by your browser.</small></div><button type="button" onClick={() => setEditing(null)} aria-label="Close editor"><X size={18}/></button></div><div className="editor-grid"><label>Product name<input required minLength="2" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}/></label><label>Product code / SKU<input required value={form.code} onChange={e => setForm({ ...form, code: e.target.value })}/></label><label>Category<input required value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}/></label><label>Brand<input required value={form.brand} onChange={e => setForm({ ...form, brand: e.target.value })}/></label><label>Price (INR)<input required type="number" min="0" step="0.01" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })}/></label><label>Badge<input placeholder="Optional" value={form.badge} onChange={e => setForm({ ...form, badge: e.target.value })}/></label><div className="editor-wide product-image-fields"><label>Upload product image<input type="file" accept="image/jpeg,image/png,image/webp" onChange={uploadProductImage}/><small>JPG, PNG, WEBP · Up to 10 MB (compressed before saving)</small></label><label>Or enter an Unsplash image ID or image URL<input required={!form.image.startsWith('data:image/')} value={form.image.startsWith('data:image/') ? '' : form.image} onChange={e => setForm({ ...form, image: e.target.value })} placeholder="photo-... or https://..."/></label>{form.image && <div className="product-image-preview"><img src={imageUrl(form.image, 360)} alt="Product preview"/><div><strong>{form.image.startsWith('data:image/') ? 'Uploaded image ready' : 'Current image'}</strong><button type="button" className="admin-secondary" onClick={() => setForm({ ...form, image: '' })}>Remove image</button></div></div>}</div><label className="editor-wide">Description<textarea rows="2" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}/></label><label className="editor-check"><input type="checkbox" checked={form.active} onChange={e => setForm({ ...form, active: e.target.checked })}/> Visible in storefront</label></div><div className="editor-actions"><button type="button" className="admin-secondary" onClick={() => setEditing(null)}>Cancel</button><button className="admin-primary" disabled={busy}><Save size={15}/> {busy ? 'Saving…' : 'Save product'}</button></div></form>}{loading ? <div className="admin-empty">Loading catalog…</div> : <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>PRODUCT</th><th>SKU</th><th>CATEGORY</th><th>PRICE</th><th>VISIBILITY</th><th/></tr></thead><tbody>{products.map(product => <tr key={product.id}><td><div className="admin-product-name"><img src={imageUrl(product.image, 100)} alt=""/><span><b>{product.name}</b><small>{product.brand}</small></span></div></td><td>{product.code}</td><td>{product.category}</td><td>₹{Number(product.price).toLocaleString('en-IN')}</td><td><span className={`visibility ${product.active ? 'visible' : ''}`}>{product.active ? 'Visible' : 'Hidden'}</span></td><td><div className="row-actions"><button onClick={() => startEdit(product)}>Edit</button><button className="delete-action" onClick={() => removeProduct(product)} disabled={busy}><Trash2 size={14}/></button></div></td></tr>)}</tbody></table>{!products.length && <div className="admin-empty">No products found.</div>}</div>}</section> : section === 'inquiries' ? <section className="admin-content"><div className="admin-section-head"><div><h2>Enquiries <span>{inquiries.length}</span></h2><p>Quote requests submitted from the storefront.</p></div></div>{loading ? <div className="admin-empty">Loading enquiries…</div> : <div className="inquiry-list">{inquiries.map(inquiry => <article className="inquiry-card" key={inquiry.id}><div className="inquiry-heading"><div><span className="inquiry-id">ENQUIRY #{String(inquiry.id).padStart(4, '0')}</span><h3>{inquiry.name} <small>· {inquiry.company}</small></h3><a href={`mailto:${inquiry.email}`}>{inquiry.email}</a></div><div className="inquiry-status"><time>{inquiry.created_at ? new Date(inquiry.created_at).toLocaleString() : ''}</time><select aria-label={`Status for enquiry ${inquiry.id}`} value={inquiry.status} onChange={event => changeStatus(inquiry, event.target.value)}>{statuses.map(status => <option key={status} value={status}>{status}</option>)}</select></div></div>{inquiry.notes && <p className="inquiry-notes">{inquiry.notes}</p>}{inquiry.items.length > 0 && <div className="inquiry-items">{inquiry.items.map((item, index) => <span key={`${item.code}-${index}`}>{item.name} <small>{item.code} · Qty {item.quantity}</small></span>)}</div>}</article>)}{!inquiries.length && <div className="admin-empty">No enquiries received yet.</div>}</div>}</section> : <AdminAnalytics analytics={analytics} range={analyticsRange} onRangeChange={setAnalyticsRange} loading={loading}/>}</main></div>
}
