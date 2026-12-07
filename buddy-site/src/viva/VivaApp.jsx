// Viva Buddy lives at /viva inside the Buddy site, with its own top bar.
import './viva.css'
import NotFound from '../pages/NotFound'
import Dashboard from './pages/Dashboard'
import Explain from './pages/Explain'
import { History, Report } from './pages/History'
import Landing from './pages/Landing'
import LastMinute from './pages/LastMinute'
import { Experiments, Subjects } from './pages/Pick'
import Professor from './pages/Professor'
import Rapid from './pages/Rapid'
import Settings from './pages/Settings'
import Upload from './pages/Upload'
import { Shell, useVivaTitle } from './ui'

function Missing() {
  useVivaTitle('Page not found')
  return <NotFound />
}

const PAGES = {
  '': Landing,
  app: Dashboard,
  subjects: Subjects,
  professor: Professor,
  rapid: Rapid,
  upload: Upload,
  explain: Explain,
  'last-minute': LastMinute,
  history: History,
  settings: Settings,
}

export const isVivaPath = (path) => /^\/viva(\/|$)/.test(path)

export default function VivaApp({ path }) {
  const [, , section = '', arg] = path.replace(/\/+$/, '').split('/')
  let page
  if (section === 'subjects' && arg) page = <Experiments key={arg} subjectId={arg} />
  else if (section === 'report' && arg) page = <Report key={arg} id={arg} />
  else if (PAGES[section] && !arg) {
    const Page = PAGES[section]
    page = <Page />
  } else page = <Missing />
  return <Shell>{page}</Shell>
}
