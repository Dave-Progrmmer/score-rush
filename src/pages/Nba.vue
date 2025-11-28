<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import api from '../api'

const loading = ref(false)
const error = ref(null)
const games = ref([])
const raw = ref(null)

let timer = null

async function load() {
  loading.value = true
  error.value = null
  try {
    const data = await api.fetchNba()
    raw.value = data
    if (Array.isArray(data)) games.value = data
    else if (Array.isArray(data?.games)) games.value = data.games
    else if (Array.isArray(data?.response)) games.value = data.response
    else games.value = []
  } catch (err) {
    error.value = err.message || String(err)
  } finally {
    loading.value = false
  }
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
      <h2>NBA — Live</h2>
      <button @click="load" :disabled="loading">Refresh</button>
    </div>

    <div v-if="error" style="color:crimson">Error: {{ error }}</div>
    <div v-else-if="loading">Loading…</div>
    <ul v-else>
      <li v-if="games.length===0">No live games found.</li>
      <li v-for="(g, idx) in games" :key="idx" style="padding:.5rem;border-bottom:1px solid #eee">
        <div style="display:flex;justify-content:space-between">
          <div>
            <strong>{{ g.homeTeam?.fullName || g.homeTeam || g.home }}</strong>
            <span style="margin:0 .5rem">vs</span>
            <strong>{{ g.awayTeam?.fullName || g.awayTeam || g.away }}</strong>
          </div>
          <div>
            <span>{{ (g.homeScore ?? g.home_score ?? g.home?.score) || '' }} - {{ (g.awayScore ?? g.away_score ?? g.away?.score) || '' }}</span>
          </div>
        </div>
        <div style="font-size:.85rem;color:#666">{{ g.league || g.season || g.date || '' }}</div>
      </li>
      <li v-if="games.length===0 && raw">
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
</style>
