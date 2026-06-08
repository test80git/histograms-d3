<!-- ./views/CircleChartView.vue -->
<script setup lang="ts">
import CircleNegativeChart from '../components/CircleNegativeChart.vue'
</script>

<template>
    <div class="view">
        <h1>Круговой график </h1>
        <h1> Для отрицательных значений по осям:</h1>
        <CircleNegativeChart />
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
