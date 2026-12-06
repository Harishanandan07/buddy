import Mascot from '../components/Mascot'
import { ToolCard } from '../components/ToolCard'
import { LIVE } from '../data/products'
import { Link } from '../router'

function Shelf({ title, items }) {
  return (
    <section className="section">
      <div className="wrap">
        <div className="sec-head">
          <h2>{title}</h2>
        </div>
        <ul className="shelf">
          {items.map((p) => (
            <li key={p.slug}>
              <ToolCard p={p} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function SoonPage({ p }) {
  return (
    <div className="product soon-page">
      <section className="p-hero">
        <div className="wrap p-hero-in">
          <div className="p-copy">
            <Link to="/#soon" className="crumb">
              All Buddies
            </Link>
            <span className="tag">Coming soon</span>
            <h1>{p.name}</h1>
            <p className="p-job">{p.job}</p>
            <p className="p-pitch">It isn't ready yet. When it launches it gets its own animal, and you'll be able to open it from here.</p>
          </div>
          <div className="p-art">
            <span className="plinth">
              <Mascot kind="soon" title="A sealed crate: the animal is still a secret" />
            </span>
          </div>
        </div>
      </section>
      <Shelf title="Ready now" items={LIVE} />
    </div>
  )
}

export default function Product({ p }) {
  if (p.soon) return <SoonPage p={p} />
  const vars = { '--tint': p.tint, '--accent': p.accent, '--on-accent': p.onAccent }
  return (
    <div className="product" style={vars}>
      <section className="p-hero">
        <div className="wrap p-hero-in">
          <div className="p-copy">
            <Link to="/#tools" className="crumb">
              All Buddies
            </Link>
            <h1>{p.name}</h1>
            <p className="p-job">{p.job}</p>
            <p className="p-pitch">{p.pitch}</p>
            {p.url?.startsWith('/viva') ? (
              <Link className="btn accent" to={p.url}>
                Open {p.name}
              </Link>
            ) : p.url ? (
              <a className="btn accent" href={p.url}>
                Open {p.name}
              </a>
            ) : (
              <div className="pending">
                <span className="btn accent" aria-disabled="true">
                  Open {p.name}
                </span>
                <span>The link goes live when it launches.</span>
              </div>
            )}
          </div>
          <figure className="p-art">
            <span className="plinth">
              <Mascot kind={p.mascot} title={p.animal} />
            </span>
            <figcaption>{p.animal}</figcaption>
          </figure>
        </div>
      </section>

      <section className="section">
        <div className="wrap p-details">
          <div>
            <h2>What it does</h2>
            <ul className="checks">
              {p.features.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
          </div>
          <div>
            <h2>How it works</h2>
            <ol className="steps">
              {p.steps.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <Shelf title="More Buddies" items={LIVE.filter((x) => x.slug !== p.slug)} />
    </div>
  )
}
