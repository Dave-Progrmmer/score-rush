<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import api from '../api'

const loading = ref(false)
const error = ref(null)
const matches = ref([])
const players = ref([])
const raw = ref(null)

let timer = null

async function load() {
  loading.value = true
  error.value = null
  try {
    const data = await api.fetchFootball()
    raw.value = data
    // Normalize into arrays when possible
    if (Array.isArray(data)) matches.value = data
    else if (Array.isArray(data?.matches)) matches.value = data.matches
    else if (Array.isArray(data?.response?.live)) matches.value = data.response.live
    else if (Array.isArray(data?.response)) matches.value = data.response
    else matches.value = []

    // If response includes player suggestions (as in the RapidAPI player-search), surface them
    if (Array.isArray(data?.response?.suggestions)) {
      players.value = data.response.suggestions
    } else {
      players.value = []
    }
  } catch (err) {
    error.value = err.message || String(err)
  } finally {
    loading.value = false
  }
}

function teamName(side) {
  // side can be an object or string
  if (!side) return ''
  if (typeof side === 'string') return side
  return side.name || side.fullName || side.teamName || side.shortName || side.title || side.caption || ''
}

function scoresFor(m) {
  // Return [homeScore, awayScore, display]
  // Common places for scores
  const tryNum = v => (v === undefined || v === null) ? null : v

  // direct numeric fields
  const homeCandidates = [m.homeScore, m.home_score, m.home?.score, m.home?.goals, tryNum(m.score?.home), tryNum(m.home?.fulltime)]
  const awayCandidates = [m.awayScore, m.away_score, m.away?.score, m.away?.goals, tryNum(m.score?.away), tryNum(m.away?.fulltime)]

  let home = null, away = null
  for (const c of homeCandidates) if (c !== undefined && c !== null) { home = c; break }
  for (const c of awayCandidates) if (c !== undefined && c !== null) { away = c; break }

  // sometimes score is a single string like "2 - 1"
  if ((home === null || away === null) && typeof m.score === 'string') {
    const parts = m.score.split('-').map(s => s.trim())
    if (parts.length === 2) {
      home = home ?? parts[0]
      away = away ?? parts[1]
    }
  }

  // fallback: score.fullTime string
  if ((home === null || away === null) && m.score && typeof m.score === 'object') {
    const ft = m.score.fullTime || m.score.full_time || m.score.ft
    if (typeof ft === 'string') {
      const parts = ft.split('-').map(s => s.trim())
      if (parts.length === 2) {
        home = home ?? parts[0]
        away = away ?? parts[1]
      }
    }
  }

  const display = (home !== null && away !== null) ? `${home} - ${away}` : ''
  return [home, away, display]
}

onMounted(() => {
  load()
  timer = setInterval(load, 30_000)
})

onUnmounted(() => {
  clearInterval(timer)
})
</script>

<template>
  <section>
    <div style="display:flex;gap:8px;align-items:center;margin-bottom:12px">
      <h2>Football — Live</h2>
      <button @click="load" :disabled="loading">Refresh</button>
      <small style="color:#666">({{ matches.length }} matches, {{ players.length }} players)</small>
    </div>

    <div v-if="error" style="color:crimson">Error: {{ error }}</div>
    <div v-else-if="loading">Loading…</div>
    <ul v-else>
      <li v-if="players.length > 0">
        <strong>Player suggestions</strong>
      </li>
      <li v-for="(p, idx) in players" :key="'player-'+idx" style="padding:.5rem;border-bottom:1px solid #eee">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <div>
            <div><strong>{{ p.name }}</strong> <span style="color:#666">({{ p.teamName || p.team || '' }})</span></div>
            <div style="font-size:.85rem;color:#666">Type: {{ p.type }} • ID: {{ p.id }}</div>
          </div>
          <div style="text-align:right;color:#333">Score: {{ p.score }}</div>
        </div>
      </li>

      <li v-if="players.length===0 && matches.length>0" v-for="(m, idx) in matches" :key="'match-'+idx" class="match-card">
        <div class="match-row">
          <div class="team left">
            <div class="team-name">{{ teamName(m.home) }}</div>
          </div>
          <div class="score">
            <div class="score-main">{{ scoresFor(m)[2] || '—' }}</div>
            <div class="status">{{ m.liveTime?.short || m.status || m.matchStatus || m.time || m.minute || '' }}</div>
          </div>
          <div class="team right">
            <div class="team-name">{{ teamName(m.away) }}</div>
          </div>
        </div>
        <div class="meta">{{ m.league?.name || m.competition || m.leagueId || '' }}</div>
      </li>

      <li v-if="players.length===0 && matches.length===0 && raw">
        <details>
          <summary>Raw response (for debugging)</summary>
          <pre style="max-height:300px;overflow:auto;background:#f6f8fa;padding:8px;border-radius:6px">{{ JSON.stringify(raw, null, 2) }}</pre>
        </details>
      </li>
    </ul>
  </section>
</template>

<style scoped>
button{background:var(--accent);color:white;border:0;padding:.35rem .6rem;border-radius:.35rem}

.match-card{padding:1rem;border-bottom:1px solid #eee;background:#fafbfc}
.match-row{display:grid;grid-template-columns:1fr auto 1fr;gap:1rem;align-items:center}
.team{min-width:0}
.team-name{font-weight:600;font-size:.95rem;line-height:1.3;word-break:break-word}
.team.left{text-align:left}
.team.right{text-align:right}
.score{text-align:center}
.score-main{font-size:1.3rem;font-weight:700;color:#1f2937}
.status{font-size:.8rem;color:#666;margin-top:.25rem}
.meta{font-size:.8rem;color:#999;margin-top:.5rem}
</style>
