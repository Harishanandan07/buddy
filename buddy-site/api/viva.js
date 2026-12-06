// Vercel serverless function: /api/viva
// Needs ANTHROPIC_API_KEY in the project's environment variables.
import { MAX_BODY_BYTES, handleViva } from '../server/viva-core.js'

export default async function handler(req, res) {
  const size = Number(req.headers['content-length'] ?? 0)
  if (size > MAX_BODY_BYTES) {
    res.status(413).json({ error: 'too_large', message: 'That is too much text to send at once.' })
    return
  }
  const ip = String(req.headers['x-forwarded-for'] ?? '').split(',')[0].trim() || req.socket?.remoteAddress
  const out = await handleViva({ method: req.method, body: req.body, ip })
  for (const [k, v] of Object.entries(out.headers ?? {})) res.setHeader(k, v)
  res.setHeader('Cache-Control', 'no-store')
  res.status(out.status).json(out.json)
}
