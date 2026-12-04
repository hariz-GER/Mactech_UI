import { useEffect, useState } from 'react'
import { ArrowUpRight, Instagram, MessageCircle, Send, X } from 'lucide-react'

const whatsappNumber = (import.meta.env.VITE_MACTECH_WHATSAPP_NUMBER || '').replace(/\D/g, '')
const whatsappUrl = whatsappNumber.length >= 8 && whatsappNumber.length <= 15
  ? `https://wa.me/${whatsappNumber}?text=${encodeURIComponent('Hello Mactech, I have a product enquiry.')}`
  : ''
const instagramUrl = import.meta.env.VITE_MACTECH_INSTAGRAM_URL?.trim() || ''

export default function LeadChannelsWidget({ onOpenEnquiry }) {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const close = () => setOpen(false)
    window.addEventListener('mactech-close-lead-widget', close)
    return () => window.removeEventListener('mactech-close-lead-widget', close)
  }, [])

  function toggle() {
    if (!open) window.dispatchEvent(new Event('mactech-close-assistant-widget'))
    setOpen(value => !value)
  }

  function openEnquiry() {
    setOpen(false)
    onOpenEnquiry()
  }

  return <div className="lead-channels-widget">
    {open && <section className="lead-channels-panel" aria-label="Contact Mactech">
      <header className="lead-channels-head"><div><span className="eyebrow"><span/> INBOUND ENQUIRIES</span><h2>Talk to our team.</h2></div><button onClick={() => setOpen(false)} aria-label="Close contact options"><X size={17}/></button></header>
      <p>Choose the channel that works for you, or start a product enquiry here.</p>
      <a className={`lead-channel whatsapp ${!whatsappUrl ? 'unconfigured' : ''}`} href={whatsappUrl || undefined} target={whatsappUrl ? '_blank' : undefined} rel={whatsappUrl ? 'noreferrer' : undefined} aria-disabled={!whatsappUrl} onClick={event => { if (!whatsappUrl) event.preventDefault() }}><span className="channel-icon"><MessageCircle size={19}/></span><span><b>WhatsApp</b><small>{whatsappUrl ? 'Chat with Mactech' : 'Contact link to be configured'}</small></span>{whatsappUrl ? <ArrowUpRight size={16}/> : <span className="channel-pending">SETUP</span>}</a>
      <a className={`lead-channel instagram ${!instagramUrl ? 'unconfigured' : ''}`} href={instagramUrl || undefined} target={instagramUrl ? '_blank' : undefined} rel={instagramUrl ? 'noreferrer' : undefined} aria-disabled={!instagramUrl} onClick={event => { if (!instagramUrl) event.preventDefault() }}><span className="channel-icon"><Instagram size={19}/></span><span><b>Instagram</b><small>{instagramUrl ? 'Visit our Instagram' : 'Profile link to be configured'}</small></span>{instagramUrl ? <ArrowUpRight size={16}/> : <span className="channel-pending">SETUP</span>}</a>
      <button className="lead-channel enquiry-channel" onClick={openEnquiry}><span className="channel-icon"><Send size={17}/></span><span><b>Product enquiry</b><small>Build a shortlist and request a quote</small></span><ArrowUpRight size={16}/></button>
      {(!whatsappUrl || !instagramUrl) && <small className="channel-config-note">WhatsApp and Instagram links appear here when the company contact destinations are added.</small>}
    </section>}
    <button className={`lead-channels-launcher ${open ? 'active' : ''}`} onClick={toggle} aria-expanded={open} aria-label={open ? 'Close contact options' : 'Open contact options'}>{open ? <X size={18}/> : <><MessageCircle size={18}/><span>Contact</span></>}</button>
  </div>
}
