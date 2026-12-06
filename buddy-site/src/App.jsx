import { Suspense, lazy, useEffect } from 'react'
import Bud from './components/Bud'
import { LIVE, bySlug } from './data/products'
import Home from './pages/Home'
import NotFound from './pages/NotFound'
import Product from './pages/Product'
import { Link, usePath } from './router'

// Viva Buddy is a whole app of its own, so it loads only when you open it
const VivaApp = lazy(() => import('./viva/VivaApp'))

function Nav() {
  return (
    <header className="nav">
      <div className="nav-in">
        <Link to="/" className="brand" aria-label="Buddy home">
          <Bud className="brand-bud" blink={false} shadow={false} />
          <span>Buddy</span>
        </Link>
        <nav aria-label="Main">
          <Link to="/#tools">Tools</Link>
          <Link to="/#soon">Coming soon</Link>
          <Link to="/#how" className="nav-how">
            How it works
          </Link>
        </nav>
      </div>
    </header>
  )
}

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-in">
        <div className="footer-brand">
          <Bud className="footer-bud" blink={false} shadow={false} />
          <div>
            <p className="footer-name">Buddy</p>
            <p>Little tools. Big relief.</p>
          </div>
        </div>
        <nav className="footer-links" aria-label="Tools">
          {LIVE.map((p) => (
            <Link key={p.slug} to={`/tools/${p.slug}`}>
              {p.name}
            </Link>
          ))}
          <Link to="/#soon">Coming soon</Link>
        </nav>
        <p className="footer-note">Made by a student, for students. No accounts, no ads. Your data stays on your phone, except what you send to Viva Buddy's AI.</p>
      </div>
    </footer>
  )
}

export default function App() {
  const path = usePath()
  const viva = /^\/viva(\/|$)/.test(path)
  const match = path.match(/^\/tools\/([a-z]+)\/?$/)
  const product = match && bySlug(match[1])
  const page = path === '/' ? 'home' : product ? 'product' : 'missing'

  useEffect(() => {
    if (viva) return // Viva Buddy sets its own titles
    document.title = product ? `${product.name} · Buddy` : page === 'home' ? 'Buddy · Little tools. Big relief.' : 'Not found · Buddy'
  }, [page, product, viva])

  if (viva)
    return (
      <Suspense fallback={<p className="loading-app">Opening Viva Buddy…</p>}>
        <VivaApp path={path} />
      </Suspense>
    )

  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Nav />
      <main id="main">
        {page === 'home' && <Home />}
        {page === 'product' && <Product key={product.slug} p={product} />}
        {page === 'missing' && <NotFound />}
      </main>
      <Footer />
    </>
  )
}
