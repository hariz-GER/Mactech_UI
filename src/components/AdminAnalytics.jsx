import { Activity, Boxes, Building2, ClipboardList, PackageCheck, TrendingUp } from 'lucide-react'
import './admin-analytics.css'

const statuses = [
  { key: 'new', label: 'New', className: '' },
  { key: 'contacted', label: 'Contacted', className: 'status-contacted' },
  { key: 'quoted', label: 'Quoted', className: 'status-quoted' },
  { key: 'closed', label: 'Closed', className: 'status-closed' },
]

function Metric({ icon: Icon, label, value, detail }) {
  return <article className="analytics-metric">
    <span className="analytics-icon"><Icon size={17} /></span>
    <div><small>{label}</small><strong>{value}</strong><p>{detail}</p></div>
  </article>
}

function formatDateLabel(value) {
  if (!value) return ''
  const date = new Date(`${value}T00:00:00`)
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}

export default function AdminAnalytics({ analytics, range, onRangeChange, loading }) {
  const daily = analytics?.daily_inquiries || []
  const statusCounts = analytics?.status_counts || {}
  const total = Number(analytics?.inquiry_count) || 0
  const maxDaily = Math.max(1, ...daily.map(day => Number(day.count) || 0))
  const updateRange = (key, value) => onRangeChange(current => ({ ...current, [key]: value }))

  return <section className="admin-content analytics-content">
    <div className="admin-section-head">
      <div><h2>Store overview</h2><p>Enquiries and requested products for the selected period.</p></div>
      <div className="analytics-date-range">
        <label>From<input aria-label="Analytics start date" type="date" value={range.start} max={range.end} onChange={event => updateRange('start', event.target.value)} /></label>
        <span>to</span>
        <label>To<input aria-label="Analytics end date" type="date" value={range.end} min={range.start} onChange={event => updateRange('end', event.target.value)} /></label>
      </div>
    </div>

    {loading && !analytics ? <div className="admin-empty">Loading analytics…</div> : <>
      <div className="analytics-metrics">
        <Metric icon={ClipboardList} label="ENQUIRIES" value={analytics?.inquiry_count ?? 0} detail={`${analytics?.new_inquiry_count ?? 0} new in this period`} />
        <Metric icon={PackageCheck} label="PRODUCTS REQUESTED" value={analytics?.requested_product_count ?? 0} detail={`${analytics?.requested_units ?? 0} total units requested`} />
        <Metric icon={Building2} label="COMPANIES" value={analytics?.company_count ?? 0} detail={`${analytics?.general_inquiry_count ?? 0} general enquiries`} />
        <Metric icon={Boxes} label="ACTIVE CATALOG" value={analytics?.active_product_count ?? 0} detail={`${analytics?.product_count ?? 0} products in total`} />
      </div>

      <div className="analytics-grid">
        <article className="analytics-card">
          <header><div><h3>Enquiries over time</h3><p>{analytics?.start_date ? `${formatDateLabel(analytics.start_date)} – ${formatDateLabel(analytics.end_date)}` : 'Daily enquiry volume'}</p></div><TrendingUp size={17} /></header>
          {daily.length ? <div className="analytics-chart" style={{ gridTemplateColumns: `repeat(${daily.length}, minmax(0, 1fr))` }}>
            {daily.map(day => <div className="analytics-bar-column" key={day.date} title={`${day.count} ${Number(day.count) === 1 ? 'enquiry' : 'enquiries'} on ${day.date}`}>
              <span>{day.count || ''}</span><div className="analytics-bar-track"><i style={{ height: `${Math.max(day.count ? 4 : 0, ((Number(day.count) || 0) / maxDaily) * 100)}%` }} /></div><small>{day.label || formatDateLabel(day.date)}</small>
            </div>)}
          </div> : <div className="analytics-blank">No enquiries in this date range.</div>}
        </article>

        <article className="analytics-card">
          <header><div><h3>Enquiry status</h3><p>Current status of enquiries in this period</p></div><Activity size={17} /></header>
          {total ? <div className="analytics-status-list">{statuses.map(status => {
            const count = Number(statusCounts[status.key]) || 0
            const percent = Math.round((count / total) * 100)
            return <div className="analytics-status-row" key={status.key}>
              <div><span>{status.label}</span><b>{count} <small>· {percent}%</small></b></div>
              <div className="analytics-progress"><i className={status.className} style={{ width: `${percent}%` }} /></div>
            </div>
          })}</div> : <div className="analytics-blank">No enquiries in this date range.</div>}
        </article>
      </div>

      <article className="analytics-card analytics-popular">
        <header><div><h3>Most requested products</h3><p>Based on requested quantities for this period</p></div><Boxes size={17} /></header>
        {analytics?.popular_products?.length ? <div className="analytics-product-list">{analytics.popular_products.map((product, index) => <div className="analytics-product-row" key={`${product.code}-${product.name}`}>
          <span className="analytics-rank">{String(index + 1).padStart(2, '0')}</span><span className="analytics-product-copy"><b>{product.name}</b><small>{product.code} · {product.requests} {product.requests === 1 ? 'request' : 'requests'}</small></span><strong>{product.quantity} <small>units</small></strong>
        </div>)}</div> : <div className="analytics-blank">No product requests in this date range.</div>}
      </article>
    </>}
  </section>
}
