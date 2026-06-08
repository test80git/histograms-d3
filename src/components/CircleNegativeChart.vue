// ./views/CircleNegativeChart.vue
<script setup lang="ts">
import { onMounted, ref } from 'vue'

declare const d3: any

const svgRef = ref<SVGSVGElement | null>(null)

onMounted(() => {
    if (!svgRef.value) return

    const svg = d3.select(svgRef.value)
    svg.attr('width', 650).attr('height', 610)

    // Данные с отрицательными значениями
    const dataArr = [-80, -40, 0, 50, 120, 200]

    // Шкала для X: индекс → координата
    const xScale = d3.scaleLinear()
        .domain([0, dataArr.length - 1])
        .range([100, 580])

    // Шкала для Y: отрицательные и положительные значения
    const maxY = Math.max(...dataArr, 0)
    const minY = Math.min(...dataArr, 0)
    const yScale = d3.scaleLinear()
        .domain([minY, maxY])  // например [-80, 200]
        .range([500, 100])      // 500 внизу, 100 вверху

    // Нулевая точка
    const zeroY = yScale(0)
    const zeroX = xScale(0)

    // Линии осей (X и Y через 0)
    svg.append('line')
        .attr('x1', xScale(0))
        .attr('x2', xScale(dataArr.length - 1))
        .attr('y1', zeroY)
        .attr('y2', zeroY)
        .attr('stroke', 'black')

    svg.append('line')
        .attr('x1', zeroX)
        .attr('x2', zeroX)
        .attr('y1', yScale(minY))
        .attr('y2', yScale(maxY))
        .attr('stroke', 'black')

    // Подписи осей
    const xAxis = d3.axisBottom(xScale)
        .tickFormat((d: number) => `${dataArr[d]}`)
    svg.append('g')
        .attr('transform', `translate(0, ${zeroY})`)
        .call(xAxis)

    const yAxis = d3.axisLeft(yScale)
    svg.append('g')
        .attr('transform', `translate(${zeroX}, 0)`)
        .call(yAxis)

    // Круги
    svg.selectAll('circle')
        .data(dataArr)
        .join('circle')
        .attr('cx', (d: number, i: number) => xScale(i))
        .attr('cy', (d: number) => yScale(d))
        .attr('r', 8)
        .attr('fill', (d: number) => d >= 0 ? 'steelblue' : 'tomato')  // положительные — синие, отрицательные — красные
})
</script>

<template>
    <div class="chart-container">
        <svg ref="svgRef"></svg>
    </div>

</template>

<style scoped></style>
