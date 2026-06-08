<!-- ./views/BarChartView.vue -->
<script setup lang="ts">
import BarChart from '../components/BarChart.vue'
</script>

<template>
    <div class="view">
        <h1>Столбчатая диаграмма</h1>
        <BarChart />
    </div>
</template>

<style scoped>
.view {
    padding: 20px;
}

h1 {
    text-align: center;
    color: #333;
}
</style>