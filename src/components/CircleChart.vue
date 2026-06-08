// ./views/CircleChart.vue
<script setup lang="ts">
import { onMounted, ref } from 'vue'

declare const d3: any

const svgRef = ref<SVGSVGElement | null>(null)

onMounted(() => {
    if (!svgRef.value) return

    // Шаг 1: Выбрать SVG и установить размеры
    const svg = d3.select(svgRef.value)
    svg.attr('width', 650).attr('height', 610)

    // Шаг 2: Подготовить данные
    const dataArr = [50, 80, 140, 210, 320]
    // const months = ['Янв', 'Фев', 'Мар', 'Апр', 'Май']

    // Шкала для X (категории: месяцы)
    // const xScale = d3.scaleBand()
    //     .domain(months)
    //     .range([50, 550])
    //     .padding(0.3)

    // Шкала для X: индекс → координата (а не значение)
    const xScale = d3.scaleLinear()
        .domain([0, dataArr.length - 1])  // от 0 до 4
        .range([60, 580])                 // от 60px до 580px

    // Масштаб для Y: значение → высота
    const yScale = d3.scaleLinear()
        .domain([0, 450])
        .range([540, 60]) // 540 внизу, 60 вверху

    // Шаг 3: Привязать данные и нарисовать круги
    // svg.selectAll('circle')
    //     .data(dataArr)
    //     .join('circle')
    //     // .attr('cx', (d: number, i: number) => i * 80 + 80)  // x координата
    //     .attr('cx', (d: number, i: number) => xScale(d))
    //     .attr('cy', (d: number) => yScale(d))                  // y координата
    //     .attr('r', (d: number, i: number) => 12 * i)                       // радиус
    //     .attr('fill', 'steelblue')



    // // Рисуем оси
    // const xAxis = d3.axisBottom(xScale)
    // const x1Axis = d3.axisTop(xScale)
    // const yAxis = d3.axisLeft(yScale)
    // const y1Axis = d3.axisRight(yScale)

    // svg.append('g').attr('transform', 'translate(0, 350)').call(xAxis)
    // svg.append('g').attr('transform', 'translate(60, 0)').call(yAxis)

    // svg.append('g').attr('transform', 'translate(0, 350)').call(x1Axis)
    // svg.append('g').attr('transform', 'translate(60, 0)').call(y1Axis)


    // Отрисовка осей
    // Ось X (снизу)
    const xAxis = d3.axisBottom(xScale)
        .tickFormat((d: number, i: number) => `${dataArr[d]}`)  // показываем значения данных
        .ticks(dataArr.length)

    svg.append('g')
        .attr('transform', `translate(0, ${yScale(0)})`)  // переносим ось на уровень Y=0
        .call(xAxis)

    // Ось Y (слева)
    const yAxis = d3.axisLeft(yScale)
    svg.append('g')
        .attr('transform', `translate(${xScale(0)}, 0)`)  // переносим ось на уровень X=0
        .call(yAxis)

    // Рисуем круги
    svg.selectAll('circle')
        .data(dataArr)
        .join('circle')
        .attr('cx', (d: number, i: number) => xScale(i))  // используем индекс
        .attr('cy', (d: number) => yScale(d))
        .attr('r', 10)
        .attr('fill', 'steelblue')

})
</script>

<template>
    <div class="chart-container">
        <svg ref="svgRef"></svg>
    </div>

</template>

<style scoped></style>
