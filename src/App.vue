<script setup>
import { useRouter, useRoute } from 'vue-router'
</script>

<template>
  <div class="app">
    <header class="header">
      <h1>Score Rush — Live Scores</h1>
      <nav class="tabs">
        <router-link to="/football" class="tab">Football</router-link>
        <router-link to="/nba" class="tab">NBA</router-link>
      </nav>
    </header>

    <main class="content">
      <router-view />
    </main>
  </div>
</template>

<style scoped>
:root{--accent:#3b82f6}
.app{font-family:system-ui,Segoe UI,Roboto,Helvetica,Arial;margin:0;padding:0}
.header{display:flex;align-items:center;justify-content:space-between;padding:1rem 1.5rem;background:#0f172a;color:white}
.header h1{margin:0;font-size:1.1rem}
.tabs{display:flex;gap:0.5rem}
.tab{padding:.5rem .75rem;border-radius:.5rem;color:white;text-decoration:none;background:transparent}
.tab.router-link-active{background:rgba(255,255,255,0.08);box-shadow:inset 0 -2px 0 var(--accent)}
.content{padding:1rem}
</style>
