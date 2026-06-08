<!-- ./views/LineChartView.vue -->
<script setup lang="ts">
import LineChart from '../components/LineChart.vue';
</script>

<template>
    <div class="view">
        <h1>Линейный график</h1>
        <LineChart />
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
