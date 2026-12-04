import { useEffect, useRef } from 'react'
import { ArrowUpRight, MoveRight, BadgeCheck, Truck, Headset, Gauge, ShieldCheck, ArrowDown } from 'lucide-react'
export default function Hero({ onRequestQuote }) {
  const heroRef = useRef(null)
  useEffect(() => {
    const photo = heroRef.current?.querySelector('.hero-photo')
    if (!photo || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined
    let frame = 0
    const update = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const top = heroRef.current?.getBoundingClientRect().top ?? 0
        photo.style.setProperty('--hero-shift', `${Math.max(0, Math.min(58, -top * 0.12))}px`)
      })
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => { cancelAnimationFrame(frame); window.removeEventListener('scroll', update) }
  }, [])

  return <section className="hero" id="home" ref={heroRef}><div className="hero-photo"/><div className="hero-shade"/><div className="wrap hero-content"><div className="hero-copy"><div className="eyebrow light"><span/> INDUSTRIAL PRODUCT DISCOVERY</div><h1>Built for industry.<br/><span>Engineered for performance.</span></h1><p>Discover precision tools, industrial equipment and engineering solutions for demanding applications.</p><div className="hero-ctas"><a href="#products" className="button button-orange">Explore products <ArrowUpRight size={17}/></a><button onClick={onRequestQuote} className="text-cta">Request a quote <MoveRight size={18}/></button></div><div className="hero-trust"><span><BadgeCheck/> Quality assured</span><span><Truck/> Reliable delivery</span><span><Headset/> Technical support</span></div></div><div className="hero-spec-card"><div className="spec-top"><span><Gauge/> PRODUCT DISCOVERY</span><b>06 COLLECTIONS</b></div><div className="spec-art"><div className="spec-ring"><div className="spec-core"><ShieldCheck/></div></div><i/><i/><i/></div><div className="spec-bottom"><div><small>START WITH YOUR APPLICATION</small><b>Find the right fit</b></div><span className="spec-arrow"><ArrowUpRight/></span></div></div></div><a className="hero-scroll" href="#discover"><span>SCROLL TO EXPLORE</span><ArrowDown size={15}/></a><div className="hero-caption"><span>TOOLS · EQUIPMENT · ENGINEERING</span><span>01 — 06</span></div></section>
}
