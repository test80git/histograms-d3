<script setup lang="ts">
import Chart from './components/Chart.vue'
</script>

<template>
  <div class="app">
    <h1>Графики продаж</h1>
    <Chart />
  </div>
</template>

<style>
.app {
  font-family: Arial, sans-serif;
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

h1 {
  text-align: center;
  color: #333;
}
</style>