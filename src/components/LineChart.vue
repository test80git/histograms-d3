// ./components/Chart.vue
<script setup lang="ts">
import { onMounted, watch, ref } from 'vue';
import { useCounterStore } from '../stores/counter';

declare const d3: any;

const store = useCounterStore();
const svgRef = ref<SVGSVGElement | null>(null);

// Настройки графика 
const width = 1000;
const height = 600;
const marginTop = 40;
const marginRight = 200;
const marginBottom = 50;
const marginLeft = 60;

// Функция для рендеринга графика
const renderChart = () => {
    if (!svgRef.value || !store.chartData) return;

    const svg = d3.select(svgRef.value);
    svg.selectAll('*').remove();
    svg.attr('width', width).attr('height', height);

    let histograms;
    if (Array.isArray(store.chartData) && store.chartData.length > 0) {
        histograms = store.chartData[0].histograms;
    } else if (store.chartData.histograms) {
        histograms = store.chartData.histograms;
    } else {
        histograms = store.chartData;
    }

    if (!histograms) return;

    const allData: any[] = [];
    const lines: any[] = [];

    for (const [key, lineData] of Object.entries(histograms)) {
        const line = lineData as any;
        lines.push({
            key,
            name: line.name,
            color: line.color,
            dasharray: line.dasharray,
            data: line.data
        });
        allData.push(...line.data);
    }

    if (allData.length === 0) return;

    const xDomain = d3.extent(allData, (d: any) => new Date(d.date)) as [Date, Date];
    const yDomain = [0, d3.max(allData, (d: any) => d.value) as number];

    const x = d3.scaleUtc()
        .domain(xDomain)
        .range([marginLeft, width - marginRight]);

    const y = d3.scaleLinear()
        .domain(yDomain)
        .range([height - marginBottom, marginTop]);

    // Отрисовка осей
    // Ось X снизу
    svg.append('g')
        .attr('transform', `translate(0,${height - marginBottom})`)
        .call(d3.axisBottom(x).ticks(d3.utcMonth.every(1)).tickFormat(d3.utcFormat('%b %Y')))
        .selectAll("text")
        .attr("transform", "rotate(-45)")
        .attr("dx", "-0.8em")
        .attr("dy", "0.15em")
        .style("text-anchor", "end");
    // Ось Y слева
    svg.append('g')
        .attr('transform', `translate(${marginLeft},0)`)
        .call(d3.axisLeft(y));

    // Легенда — перемещена в правый верхний угол
    const legend = svg.append('g')
        .attr('transform', `translate(${width - 150}, ${marginTop - 10})`);

    lines.forEach((line, index) => {
        const legendItem = legend.append('g')
            .attr('transform', `translate(0, ${index * 22})`);

        legendItem.append('rect')
            .attr('width', 140)
            .attr('height', 20)
            .attr('fill', 'white')
            .attr('fill-opacity', 0.8)
            .attr('rx', 4);

        legendItem.append('line')
            .attr('x1', 5)
            .attr('x2', 25)
            .attr('y1', 10)
            .attr('y2', 10)
            .attr('stroke', line.color)
            .attr('stroke-width', 2)
            .attr('stroke-dasharray', line.dasharray || 'none');

        legendItem.append('text')
            .attr('x', 32)
            .attr('y', 14)
            .attr('font-size', '11px')
            .attr('fill', '#333')
            .text(line.name);
    });

    // Рисуем линии
    lines.forEach(line => {
        const lineGenerator = d3.line()
            .x((d: any) => x(new Date(d.date)))
            .y((d: any) => y(d.value))
            .curve(d3.curveMonotoneX);

        svg.append('path')
            .attr('fill', 'none')
            .attr('stroke', line.color)
            .attr('stroke-width', 2)
            .attr('stroke-dasharray', line.dasharray || 'none')
            .attr('d', lineGenerator(line.data));
    });

    // Точки с тултипами
    lines.forEach(line => {
        svg.selectAll(`.dot-${line.key}`)
            .data(line.data)
            .join('circle')
            .attr('class', `dot-${line.key}`)
            .attr('cx', (d: any) => x(new Date(d.date)))
            .attr('cy', (d: any) => y(d.value))
            .attr('r', 4)
            .attr('fill', line.color)
            .attr('cursor', 'pointer')
            .on('mouseenter', (event: any, d: any) => {
                d3.select(event.target).attr('r', 7);
                svg.append('text')
                    .attr('id', `tooltip-${line.key}-${d.date}`)
                    .attr('x', x(new Date(d.date)) + 10)
                    .attr('y', y(d.value) - 10)
                    .attr('font-size', '9px')
                    .attr('fill', '#333')
                    .attr('background', 'white')
                    .text(`${line.name}: ${d.date} -> ${d.value}`);
            })
            .on('mouseleave', (event: any) => {
                d3.select(event.target).attr('r', 4);
                svg.selectAll('[id^="tooltip-"]').remove();
            });
    });

    // Подписи осей
    svg.append('text')
        .attr('x', width / 2 - 50)
        .attr('y', height - 2)
        .attr('text-anchor', 'middle')
        .attr('font-size', '12px')
        .attr('fill', '#666')
        .text('Дата');

    svg.append('text')
        .attr('x', -height / 2)
        .attr('y', 20)
        .attr('text-anchor', 'middle')
        .attr('transform', 'rotate(-90)')
        .attr('font-size', '12px')
        .attr('fill', '#666')
        .text('Значение');
};

onMounted(async () => {
    await store.fetchChartData();
    renderChart();
});

watch(() => store.chartData, () => {
    renderChart();
}, { deep: true });
</script>

<template>
    <div class="chart-container">
        <div v-if="store.loading" class="loading">Загрузка данных...</div>
        <div v-else-if="store.error" class="error">Ошибка: {{ store.error }}</div>
        <div v-else>
            <svg ref="svgRef"></svg>
        </div>
    </div>
</template>

<style scoped>
.chart-container {
    padding: 20px;
}

.loading,
.error {
    text-align: center;
    padding: 40px;
    font-size: 16px;
}

.error {
    color: red;
}

svg {
    display: block;
    margin: 0 auto;
    background: #fafafa;
    border: 1px solid #ddd;
    border-radius: 8px;
}
</style>