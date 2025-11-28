import express from 'express'
import dotenv from 'dotenv'
dotenv.config()

const app = express()
const PORT = process.env.PORT || 3000

function requireKey(res) {
  res.status(500).json({ error: 'Missing RAPIDAPI_KEY environment variable. Set RAPIDAPI_KEY and restart server.' })
}

app.get('/api/football', async (req, res) => {
  const key = process.env.RAPIDAPI_KEY
  if (!key) return requireKey(res)
  // If a leagueid query param is provided, fetch matches for that league.
  // Otherwise fetch the current live matches endpoint.
  const leagueid = req.query.leagueid
  const url = leagueid
    ? `https://free-api-live-football-data.p.rapidapi.com/football-get-all-matches-by-league?leagueid=${encodeURIComponent(leagueid)}`
    : 'https://free-api-live-football-data.p.rapidapi.com/football-current-live'
  try {
    const resp = await fetch(url, {
      method: 'GET',
      headers: {
        'x-rapidapi-key': key,
        'x-rapidapi-host': 'free-api-live-football-data.p.rapidapi.com'
      }
    })
    const json = await resp.json()
    // Lightweight debug logging to help identify response shape during development
    try {
      console.log('/api/football ->', { status: resp.status, keys: Object.keys(json || {}).slice(0,10) })
      if (Array.isArray(json)) console.log('/api/football array length', json.length)
      else if (json && typeof json === 'object') console.log('/api/football sample', JSON.stringify(Object.fromEntries(Object.entries(json).slice(0,5))).slice(0,300))
    } catch (err) {
      console.log('Debug logging failed', String(err))
    }

    // Try to normalize to an array of matches where possible.
    // Many endpoints return { status, response: { live: [...] } } or { status, response: { matches: [...] } }
    let payload = json
    if (json && typeof json === 'object') {
      if (Array.isArray(json)) payload = json
      else if (Array.isArray(json.response)) payload = json.response
      else if (Array.isArray(json.response?.live)) payload = json.response.live
      else if (Array.isArray(json.response?.matches)) payload = json.response.matches
      else if (Array.isArray(json.matches)) payload = json.matches
    }

    return res.json(payload)
  } catch (err) {
    res.status(500).json({ error: String(err) })
  }
})

app.get('/api/nba', async (req, res) => {
  const key = process.env.RAPIDAPI_KEY
  if (!key) return requireKey(res)

  const url = 'https://api-nba-v1.p.rapidapi.com/players/statistics?game=8133'
  try {
    const resp = await fetch(url, {
      method: 'GET',
      headers: {
        'x-rapidapi-key': key,
        'x-rapidapi-host': 'api-nba.p.rapidapi.com'
      }
    })
    const json = await resp.json()
    try {
      console.log('/api/nba ->', { status: resp.status, keys: Object.keys(json || {}).slice(0,10) })
      if (Array.isArray(json)) console.log('/api/nba array length', json.length)
      else if (json && typeof json === 'object') console.log('/api/nba sample', JSON.stringify(Object.fromEntries(Object.entries(json).slice(0,5))).slice(0,300))
    } catch (err) {
      console.log('Debug logging failed', String(err))
    }

    res.json(json)
  } catch (err) {
    res.status(500).json({ error: String(err) })
  }
})

app.listen(PORT, () => {
  console.log(`API proxy server running on http://localhost:${PORT}`)
})
