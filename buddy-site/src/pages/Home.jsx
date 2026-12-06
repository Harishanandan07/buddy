import Bud from '../components/Bud'
import Mascot from '../components/Mascot'
import { SoonTile, ToolCard } from '../components/ToolCard'
import { LIVE, SOON } from '../data/products'
import { Link } from '../router'

const WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine']

export default function Home() {
  const ready = WORDS[LIVE.length] ?? LIVE.length
  return (
    <>
      <section className="hero">
        <div className="wrap hero-in">
          <div className="hero-copy">
            <h1>
              Little tools.
              <br />
              Big relief.
            </h1>
            <p className="hero-sub">
              Buddy is a family of tiny web apps for college students. Each one fixes one annoying thing, like counting how many
              classes you can bunk or writing a leave letter, and does nothing else.
            </p>
            <div className="hero-cta">
              <Link to="/#tools" className="btn lime">
                See the tools
              </Link>
              <Link to="/#bud" className="textlink">
                Meet BUD
              </Link>
            </div>
          </div>
          <div className="hero-art">
            <p className="say">psst. {ready} tools are ready.</p>
            <Bud className="hero-bud" title="BUD, the Buddy mascot" />
          </div>
        </div>
      </section>

      <section className="intro" id="bud">
        <div className="wrap intro-in">
          <div className="stickers" aria-hidden="true">
            <span className="sticker lg">
              <Bud blink={false} shadow={false} />
            </span>
            <span className="sticker md">
              <Bud eyes="blink" shadow={false} />
            </span>
            <span className="sticker-row">
              <span className="sticker sm">
                <Bud blink={false} shadow={false} />
              </span>
              <span className="sticker xs">
                <Bud blink={false} shadow={false} />
              </span>
            </span>
          </div>
          <div className="intro-copy">
            <h2>This is BUD.</h2>
            <p>
              BUD isn't a dog, a cat or a slime. It's a lumpy lime friend who keeps the Buddies together. One arm is always up,
              ready to help. One eye sits a little higher than the other, because it is always half-checking your timetable.
            </p>
            <p>Every tool gets its own animal. BUD is the one who greets you at the front door.</p>
          </div>
        </div>
      </section>

      <section className="section" id="tools">
        <div className="wrap">
          <div className="sec-head">
            <h2>Ready to use</h2>
            <p>Free and no sign-up. Open one on your phone and add it to your home screen.</p>
          </div>
          <ul className="shelf">
            {LIVE.map((p) => (
              <li key={p.slug}>
                <ToolCard p={p} />
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section" id="soon">
        <div className="wrap">
          <div className="sec-head">
            <h2>Coming soon</h2>
            <p>Being built now. Each one gets its own animal when it launches.</p>
          </div>
          <ul className="soon-grid">
            {SOON.map((p) => (
              <li key={p.slug}>
                <SoonTile p={p} />
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section family" id="how">
        <div className="wrap">
          <div className="sec-head">
            <h2>One brand. Many little Buddies.</h2>
            <p>BUD looks after the family. Every Buddy gets its own job, its own animal and its own colours, and they all work the same way.</p>
          </div>
          <div className="lineup" aria-hidden="true">
            <Bud className="lineup-bud" blink={false} shadow={false} />
            {LIVE.map((p) => (
              <Mascot key={p.slug} kind={p.mascot} className="lineup-kid" />
            ))}
            {SOON.slice(0, 3).map((p) => (
              <Mascot key={p.slug} kind="soon" className="lineup-kid later" />
            ))}
          </div>
          <ul className="rules">
            <li>
              <h3>One job each</h3>
              <p>A Buddy does one thing well, so there is nothing to learn.</p>
            </li>
            <li>
              <h3>Stays on your phone</h3>
              <p>No accounts. What you type is saved on your own device. The only exception is Viva Buddy's AI, and it tells you when it is used.</p>
            </li>
            <li>
              <h3>Works like an app</h3>
              <p>Add any Buddy to your home screen. It opens fast, even without internet.</p>
            </li>
          </ul>
        </div>
      </section>
    </>
  )
}
