<script setup lang="ts">
import { RouterLink, RouterView } from 'vue-router'
</script>

<template>
  <div class="app">
    <nav>
      <RouterLink to="/line">📈 Линейный график</RouterLink>
      <RouterLink to="/bar">📊 Столбчатая диаграмма</RouterLink>
      <RouterLink to="/circle">📊 Круговая диаграмма</RouterLink>
      <RouterLink to="/circle-n">📊 Круговая диаграмма Отрицательная ось</RouterLink>

    </nav>
    <RouterView />
  </div>
</template>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

.app {
  font-family: sans-serif;
}

nav {
  background: #3b82f6;
  padding: 15px;
  display: flex;
  gap: 20px;
  justify-content: center;
}

nav a {
  color: white;
  text-decoration: none;
  padding: 8px 16px;
  border-radius: 8px;
  transition: background 0.2s;
}

nav a:hover {
  background: #2563eb;
}

nav a.router-link-active {
  background: #1e40af;
}
</style>
