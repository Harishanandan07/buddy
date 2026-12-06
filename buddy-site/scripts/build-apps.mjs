// Builds Bunk, Bell and Letter Buddy into public/<slug>/ so the Buddy site
// serves every tool from one address. Run after changing any of those apps:
//   npm run apps
import { execSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const APPS = [
  ['bunk', '../bunk-calculator'],
  ['bell', '../bell-buddy'],
  ['letter', '../letter-buddy'],
]
const root = fileURLToPath(new URL('..', import.meta.url))
for (const [slug, dir] of APPS) {
  const cwd = new URL(`../${dir}/`, import.meta.url)
  console.log(`\n> ${slug}`)
  execSync(`npx vite build --base /${slug}/ --outDir "${root}public/${slug}" --emptyOutDir`, { cwd, stdio: 'inherit' })
}
