<!-- ./components/BarChart.vue -->
<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useCounterStore } from '../stores/counter'

declare const d3: any

const store = useCounterStore()
const svgRef = ref<SVGSVGElement | null>(null)

const width = 800
const height = 500
const marginTop = 40
const marginRight = 60
const marginBottom = 50
const marginLeft = 80

const renderBarChart = () => {
    if (!svgRef.value || !store.chartData) return

    const svg = d3.select(svgRef.value)
    svg.selectAll('*').remove()
    svg.attr('width', width).attr('height', height)

    // Берём данные первой линии (например, Продажи 2025)
    let histograms
    if (Array.isArray(store.chartData) && store.chartData.length > 0) {
        histograms = store.chartData[0].histograms
    } else if (store.chartData.histograms) {
        histograms = store.chartData.histograms
    } else {
        histograms = store.chartData
    }

    const lineData = histograms?.line1?.data
    if (!lineData) return

    // Шкалы
    const x = d3.scaleBand()
        .domain(lineData.map((d: any) => d.date))
        .range([marginLeft, width - marginRight])
        .padding(0.2)

    const y = d3.scaleLinear()
        .domain([0, d3.max(lineData, (d: any) => d.value) as number])
        .range([height - marginBottom, marginTop])

    // Оси
    svg.append('g')
        .attr('transform', `translate(0,${height - marginBottom})`)
        .call(d3.axisBottom(x).tickValues(lineData.map((d: any) => d.date))
            .tickFormat(d3.timeFormat('%b %Y')))

    svg.append('g')
        .attr('transform', `translate(${marginLeft},0)`)
        .call(d3.axisLeft(y))

    // Столбцы
    svg.selectAll('rect')
        .data(lineData)
        .join('rect')
        .attr('x', (d: any) => x(d.date) as number)
        .attr('y', (d: any) => y(d.value))
        .attr('width', x.bandwidth())
        .attr('height', (d: any) => height - marginBottom - y(d.value))
        .attr('fill', 'steelblue')
        .attr('rx', 4)
        .on('mouseenter', (event: any, d: any) => {
            d3.select(event.target).attr('fill', 'orange')
            svg.append('text')
                .attr('id', 'tooltip')
                .attr('x', x(d.date) as number + x.bandwidth() / 2)
                .attr('y', y(d.value) - 10)
                .attr('text-anchor', 'middle')
                .attr('font-size', '12px')
                .text(`${d.value}`)
        })
        .on('mouseleave', (event: any) => {
            d3.select(event.target).attr('fill', 'steelblue')
            svg.select('#tooltip').remove()
        })

    // Подписи осей
    svg.append('text')
        .attr('x', width / 2)
        .attr('y', height - 10)
        .attr('text-anchor', 'middle')
        .text('Дата')

    svg.append('text')
        .attr('x', -height / 2)
        .attr('y', 25)
        .attr('text-anchor', 'middle')
        .attr('transform', 'rotate(-90)')
        .text('Значение')
}

onMounted(async () => {
    await store.fetchChartData()
    renderBarChart()
})
</script>

<template>
    <div class="chart-container">
        <div v-if="store.loading">Загрузка...</div>
        <div v-else-if="store.error">Ошибка: {{ store.error }}</div>
        <div v-else>
            <svg ref="svgRef"></svg>
        </div>
    </div>
</template>

<style scoped>
.chart-container {
    padding: 20px;
}

svg {
    display: block;
    margin: 0 auto;
    background: #fafafa;
    border: 1px solid #ddd;
    border-radius: 8px;
}
</style>
