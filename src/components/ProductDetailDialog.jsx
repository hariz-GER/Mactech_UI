import { useEffect } from 'react'
import { ArrowUpRight, Check, X } from 'lucide-react'
import { imageUrl } from '../data/products'

export default function ProductDetailDialog({ product, onClose, onAdd }) {
  useEffect(() => {
    const onKeyDown = event => { if (event.key === 'Escape') onClose() }
    document.addEventListener('keydown', onKeyDown)
    document.body.classList.add('detail-open')
    return () => { document.removeEventListener('keydown', onKeyDown); document.body.classList.remove('detail-open') }
  }, [onClose])

  return <div className="detail-backdrop" onMouseDown={event => event.target === event.currentTarget && onClose()}><section className="product-detail" role="dialog" aria-modal="true" aria-labelledby="detail-title"><button className="detail-close" onClick={onClose} aria-label="Close product details"><X/></button><div className="detail-image"><img src={imageUrl(product.image, 1200)} alt={product.name}/>{product.badge && <span>{product.badge}</span>}</div><div className="detail-copy"><div className="eyebrow"><span/> PRODUCT OVERVIEW</div><div className="detail-brand">{product.brand} <span>SKU {product.code}</span></div><h2 id="detail-title">{product.name}</h2><p className="detail-category">{product.category}</p><div className="detail-price"><small>Indicative price</small><strong>{product.price}</strong></div><div className="detail-spec-note"><Check size={15}/><span>{product.description || 'Technical specifications and current availability are confirmed by our team on request.'}</span></div><div className="detail-actions"><button className="button button-orange" onClick={() => { onAdd(product); onClose() }}>Add to enquiry <ArrowUpRight size={16}/></button><button className="detail-contact" onClick={() => { onClose(); document.querySelector('#contact')?.scrollIntoView({ behavior: 'smooth' }) }}>Ask our team</button></div></div></section></div>
}
