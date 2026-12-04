import { useEffect, useRef, useState } from 'react'

export default function Reveal({ as: Element = 'div', className = '', delay = 0, children, style, ...props }) {
  const ref = useRef(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const node = ref.current
    if (!node) return undefined
    if (!('IntersectionObserver' in window)) {
      setVisible(true)
      return undefined
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setVisible(true)
        observer.unobserve(entry.target)
      }
    }, { threshold: 0.12, rootMargin: '0px 0px -36px 0px' })

    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  return <Element ref={ref} className={`${className} scroll-reveal ${visible ? 'is-visible' : ''}`} style={{ '--reveal-delay': `${delay}ms`, ...style }} {...props}>{children}</Element>
}
