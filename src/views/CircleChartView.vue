<!-- ./views/CircleChartView.vue -->
<script setup lang="ts">
import CircleChart from '../components/CircleChart.vue'
</script>

<template>
    <div class="view">
        <h1>Круговой график</h1>
        <CircleChart />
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
