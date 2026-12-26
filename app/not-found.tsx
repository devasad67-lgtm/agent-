import Link from 'next/link';
export default function NotFound(){
  return <main className="wrap section reading" id="main"><p className="eyebrow">Page unavailable</p><h1>We couldn’t find that page.</h1><p>Head home or browse our home repair resources.</p><div className="hero-actions"><Link className="button" href="/">Go home</Link><Link className="button secondary" href="/blog">Browse resources</Link></div></main>;
}
