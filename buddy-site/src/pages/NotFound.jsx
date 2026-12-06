import Bud from '../components/Bud'
import { Link } from '../router'

export default function NotFound() {
  return (
    <section className="section lost">
      <div className="wrap lost-in">
        <Bud className="lost-bud" eyes="blink" />
        <h1>This page wandered off.</h1>
        <p>BUD looked everywhere. Try the home page instead.</p>
        <Link to="/" className="btn lime">
          Go home
        </Link>
      </div>
    </section>
  )
}
