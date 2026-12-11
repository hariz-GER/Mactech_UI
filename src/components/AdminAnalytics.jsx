import { Activity, BarChart3, Boxes, ClipboardList, Clock3, Package } from 'lucide-react'
import './admin-analytics.css'

const statusLabels = [
  { key: 'new', label: 'New' },
  { key: 'contacted', label: 'Contacted' },
  { key: 'quoted', label: 'Quoted' },
  { key: 'closed', label: 'Closed' },
]

export default function AdminAnalytics({ analytics, loading }) {
  if (loading && !analytics) return <div className="admin-content"><div className="admin-empty">Loading analytics…</div></div>

  const data = analytics || {
    product_count: 0,
    active_product_count: 0,
    inquiry_count: 0,
    new_inquiry_count: 0,
    requested_product_count: 0,
    status_counts: {},
    monthly_inquiries: [],
    popular_products: [],
  }
  const monthly = data.monthly_inquiries || []
  const maxMonthly = Math.max(1, ...monthly.map(item => item.count))
  const totalStatuses = Math.max(1, data.inquiry_count || 0)

  return <section className="admin-content analytics-content">
    <div className="admin-section-head">
      <div><h2>Store overview</h2><p>Catalog and quotation activity at a glance.</p></div>
    </div>

    <div className="analytics-metrics">
      <article className="analytics-metric"><span className="analytics-icon"><Boxes size={17}/></span><div><small>PRODUCTS</small><strong>{data.product_count}</strong><p>{data.active_product_count} visible in the storefront</p></div></article>
      <article className="analytics-metric"><span className="analytics-icon"><ClipboardList size={17}/></span><div><small>TOTAL ENQUIRIES</small><strong>{data.inquiry_count}</strong><p>All submitted quote requests</p></div></article>
      <article className="analytics-metric"><span className="analytics-icon"><Clock3 size={17}/></span><div><small>AWAITING FOLLOW-UP</small><strong>{data.new_inquiry_count}</strong><p>Enquiries with new status</p></div></article>
      <article className="analytics-metric"><span className="analytics-icon"><Activity size={17}/></span><div><small>PRODUCTS REQUESTED</small><strong>{data.requested_product_count}</strong><p>Distinct products in enquiries</p></div></article>
    </div>

    <div className="analytics-grid">
      <article className="analytics-card">
        <header><div><h3>Enquiry volume</h3><p>Requests received over the last six months</p></div><BarChart3 size={17}/></header>
        {monthly.length ? <div className="analytics-chart" aria-label="Monthly enquiry volume">
          {monthly.map(item => <div className="analytics-bar-column" key={`${item.year}-${item.month}`} title={`${item.count} enquiries`}>
            <span>{item.count}</span><div className="analytics-bar-track"><i style={{ height: `${Math.max(4, item.count / maxMonthly * 100)}%` }}/></div><small>{item.month}</small>
          </div>)}
        </div> : <div className="analytics-blank">No enquiry activity to chart yet.</div>}
      </article>

      <article className="analytics-card">
        <header><div><h3>Enquiry status</h3><p>Current progress of submitted requests</p></div><Activity size={17}/></header>
        <div className="analytics-status-list">
          {statusLabels.map(status => {
            const count = data.status_counts?.[status.key] || 0
            return <div className="analytics-status-row" key={status.key}>
              <div><span>{status.label}</span><b>{count}</b></div>
              <div className="analytics-progress"><i className={`status-${status.key}`} style={{ width: `${count / totalStatuses * 100}%` }}/></div>
            </div>
          })}
        </div>
      </article>
    </div>

    <article className="analytics-card analytics-popular">
      <header><div><h3>Most requested products</h3><p>Ranked by total quantity requested</p></div><Package size={17}/></header>
      {data.popular_products.length ? <div className="analytics-product-list">
        {data.popular_products.map((product, index) => <div className="analytics-product-row" key={`${product.code}-${index}`}>
          <span className="analytics-rank">{String(index + 1).padStart(2, '0')}</span><span className="analytics-product-copy"><b>{product.name}</b><small>SKU {product.code} · {product.requests} {product.requests === 1 ? 'request' : 'requests'}</small></span><strong>{product.quantity}<small> qty</small></strong>
        </div>)}
      </div> : <div className="analytics-blank">Requested products will appear here when customers submit enquiries.</div>}
    </article>
  </section>
}
