import { Link } from '../router'
import Mascot from './Mascot'

/** A live Buddy on the shelf: its own colours and animal, Buddy's frame. */
export function ToolCard({ p }) {
  return (
    <Link to={`/tools/${p.slug}`} className="tool" style={{ '--tint': p.tint, '--accent': p.accent }}>
      <span className="tool-art">
        <Mascot kind={p.mascot} />
      </span>
      <span className="tool-body">
        <span className="tool-name">{p.name}</span>
        <span className="tool-job">{p.job}</span>
        <span className="tool-go">Take a look</span>
      </span>
    </Link>
  )
}

/** A Buddy that is still being built. */
export function SoonTile({ p }) {
  return (
    <Link to={`/tools/${p.slug}`} className="soon-tile">
      <Mascot kind="soon" />
      <span className="soon-text">
        <span className="tag">Coming soon</span>
        <span className="soon-name">{p.name}</span>
        <span className="soon-job">{p.job}</span>
      </span>
    </Link>
  )
}
