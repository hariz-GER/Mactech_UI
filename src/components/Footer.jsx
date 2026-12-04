import { useState } from 'react'
import { ArrowUpRight, ArrowRight } from 'lucide-react'

export default function Footer({ onOpenEnquiry }) {
  const [newsletterMessage, setNewsletterMessage] = useState('')

  function handleNewsletter(event) {
    event.preventDefault()
    setNewsletterMessage('Newsletter signup needs a company mailing list before it can receive submissions.')
    event.currentTarget.reset()
  }

  return <>
    <section className="contact-band" id="contact"><div className="wrap contact-inner"><div><div className="eyebrow light"><span/> LET'S GET TO WORK</div><h2>Have a project in mind?<br/><em>Let's talk.</em></h2></div><button onClick={onOpenEnquiry} className="button button-orange">Start an enquiry <ArrowUpRight size={17}/></button></div></section>
    <footer className="footer"><div className="wrap footer-main">
      <div className="footer-about"><a className="brand brand-footer" href="#home"><span className="brand-mark"><span/></span><span className="brand-copy"><b>MACTECH</b><small>INDUSTRIAL</small></span></a><p>Industrial products and engineering solutions for the people who build our world.</p></div>
      <div className="footer-col"><h4>Explore</h4><a href="#products">Products <ArrowRight/></a><a href="#categories">Collections <ArrowRight/></a><a href="#discover">Industries <ArrowRight/></a><a href="#brands">Brands <ArrowRight/></a></div>
      <div className="footer-col"><h4>Support</h4><a href="#contact">Product enquiries <ArrowRight/></a><a href="#contact">Specifications & availability <ArrowRight/></a><a href="#contact">Delivery questions <ArrowRight/></a><span>Use the enquiry form to share your requirements.</span></div>
      <div className="footer-news"><h4>Notes from the workshop.</h4><p>Product updates and practical ideas, occasionally.</p><form onSubmit={handleNewsletter}><input type="email" required placeholder="Your email address" aria-label="Your email address"/><button aria-label="Subscribe"><ArrowRight size={16}/></button></form>{newsletterMessage && <small className="newsletter-message" role="status">{newsletterMessage}</small>}</div>
    </div><div className="wrap footer-bottom"><span>© {new Date().getFullYear()} Mactech Industrial. All rights reserved.</span><span><a href="#contact">Privacy</a><a href="#contact">Terms</a><b>Powering Industries. Delivering Excellence.</b></span></div></footer>
  </>
}
