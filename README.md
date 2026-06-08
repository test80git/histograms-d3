# Гистограмма в браузере

## Последовательность загрузки и инициализации программы

### 1. Загрузка HTML и глобальных зависимостей

Браузер загружает `index.html`, парсит DOM. Встречает тег `<script src="/scripts/d3.v7.js">` — **синхронно загружает и исполняет** D3.js, который регистрирует глобальный объект `window.d3`.

### 2. Монтирование корневого элемента Vue

После загрузки D3 браузер находит `<div id="app">` — это **корневой контейнер** для Vue-приложения.

### 3. Запуск entry point (main.ts)

Выполняется `<script type="module" src="/src/main.ts">`. В `main.ts` происходит:

- Создание экземпляра Vue-приложения через `createApp(App)`
- Подключение плагинов: Pinia (store), Vue Router (если есть)
- Вызов `app.mount('#app')` — **монтирование** корневого компонента `App.vue` в DOM

### 4. Инициализация компонента App.vue

Vue создаёт экземпляр `App.vue`:

- Выполняется `setup()` (синхронно)
- В шаблоне встречается `<Chart />` — создаётся экземпляр дочернего компонента
- Vue-компилятор преобразует шаблон в render-функцию

### 5. Жизненный цикл Chart.vue

```javascript
// 1. setup() синхронно: объявляются ref, store
const store = useCounterStore(); // создаётся/получается экземпляр Pinia store
const svgRef = ref < SVGSVGElement > null; // реактивная ссылка на DOM-элемент

// 2. Компилятор Vue связывает ref с атрибутом ref="svgRef" в шаблоне

// 3. Хук onMounted (выполняется после вставки компонента в DOM)
onMounted(async () => {
  await store.fetchChartData(); // асинхронный запрос к API
  renderChart(); // рендеринг D3 графика
});

// 4. watch следит за изменением store.chartData
watch(
  () => store.chartData,
  () => {
    renderChart(); // перерисовка при обновлении данных
  },
);
```

### 6. Запрос данных (fetchChartData)

```javascript
async function fetchChartData() {
  const response = await fetch("https://e85ba3be1522b3ee.mokky.dev/histograms");
  const data = await response.json(); // массив с histograms
  chartData.value = data[0].histograms; // реактивное обновление store
}
```

**Важно:** Это асинхронная операция. Компонент смонтировался, но данные ещё не пришли. `store.chartData` изначально `null`.

### 7. Рендеринг D3 графика (renderChart)

```javascript
// Проверка наличия данных
if (!store.chartData) return;  // при первом вызове — выход

// Получение ссылки на реальный DOM-элемент
const svg = d3.select(svgRef.value);  // svgRef.value — уже не null после монтирования

// Очистка предыдущего содержимого
svg.selectAll('*').remove();

// Масштабирование: данные → координаты
const x = d3.scaleUtc().domain([...]).range([marginLeft, width - marginRight]);
const y = d3.scaleLinear().domain([...]).range([height - marginBottom, marginTop]);

// Отрисовка осей, линий, точек, легенды
svg.append('g').call(d3.axisBottom(x));
svg.append('g').call(d3.axisLeft(y));
lines.forEach(line => svg.append('path').attr('d', lineGenerator(line.data)));
```

**Ключевой момент:** D3 напрямую манипулирует DOM-элементом SVG, обходя виртуальный DOM Vue.

### 8. Ховер-эффекты и тултипы

При наведении на точки D3 динамически добавляет/удаляет текстовые элементы в SVG — это **императивная DOM-манипуляция**, не связанная с реактивностью Vue.

## Полная диаграмма потока

```
index.html
    │
    ├─ загрузка d3.v7.js → window.d3
    │
    └─ main.ts (модуль)
         │
         ├─ createApp(App)
         ├─ use(Pinia)
         ├─ use(Router)
         └─ mount('#app')
              │
              └─ App.vue
                   │
                   └─ Chart.vue
                        │
                        ├─ onMounted
                        │    │
                        │    ├─ fetchChartData() (асинхронно)
                        │    │    │
                        │    │    └─ API Response → store.chartData (reactive)
                        │    │
                        │    └─ renderChart() (первый вызов, данных нет → return)
                        │
                        ├─ watch(store.chartData)
                        │    │
                        │    └─ данные получены → renderChart() (второй вызов)
                        │         │
                        │         ├─ d3.select(svgRef.value)
                        │         ├─ создание осей, линий, точек
                        │         └─ добавление интерактивности
                        │
                        └─ рендеринг в браузер
```

## Ключевые термины

| Термин                  | Значение                                                             |
| ----------------------- | -------------------------------------------------------------------- |
| **Синхронная загрузка** | Скрипт выполняется сразу, блокируя парсинг HTML                      |
| **ES module**           | `type="module"` — асинхронная загрузка с изоляцией области видимости |
| **Монтирование**        | Процесс вставки Vue-компонента в реальный DOM                        |
| **Хук onMounted**       | Коллбэк, вызываемый после того, как компонент попал в DOM            |
| **Реактивность**        | Автоматическое обновление DOM при изменении данных                   |
| **Imperative DOM**      | Прямое изменение DOM (D3), в отличие от декларативного (Vue)         |
| **Глобальный объект**   | `window.d3` — доступен везде после загрузки скрипта                  |

---

---

## Как работает renderChart

```json
[
  {
    "histograms": {
      "line1": {
        "name": "Продажи 2025",
        "color": "steelblue",
        "data": [
          {
            "date": "2025-01-15",
            "value": 30
          },
          {
            "date": "2025-02-10",
            "value": 45
          }
        ]
      }
    }
  }
]
```

```js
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

    // Оси
    svg.append('g')
        .attr('transform', `translate(0,${height - marginBottom})`)
        .call(d3.axisBottom(x).ticks(d3.utcMonth.every(1)).tickFormat(d3.utcFormat('%b %Y')))
        .selectAll("text")
        .attr("transform", "rotate(-45)")
        .attr("dx", "-0.8em")
        .attr("dy", "0.15em")
        .style("text-anchor", "end");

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
            .on('mouseenter', function (event: any, d: any) {
                d3.select(this).attr('r', 7);
                svg.append('text')
                    .attr('id', `tooltip-${line.key}-${d.date}`)
                    .attr('x', x(new Date(d.date)) + 10)
                    .attr('y', y(d.value) - 10)
                    .attr('font-size', '9px')
                    .attr('fill', '#333')
                    .attr('background', 'white')
                    .text(`${line.name}: ${d.date} -> ${d.value}`);
            })
            .on('mouseleave', function () {
                d3.select(this).attr('r', 4);
                svg.selectAll('[id^="tooltip-"]').remove();
            });
    });

    // Подписи осей
    svg.append('text')
        .attr('x', width / 2)
        .attr('y', height - 10)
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
```

Этот код создаёт график с несколькими линиями. Разберу по частям:

## 1. Подготовка SVG

```javascript
const svg = d3.select(svgRef.value); // Выбираем SVG элемент
svg.selectAll("*").remove(); // Очищаем всё, что было
svg.attr("width", width).attr("height", height); // Устанавливаем размер
```

## 2. Извлечение данных из store

```javascript
// Данные могут быть в 3 разных форматах, код определяет какой
if (Array.isArray(store.chartData) && store.chartData.length > 0) {
  histograms = store.chartData[0].histograms; // Мой случай: массив [{histograms: {...}}]
} else if (store.chartData.histograms) {
  histograms = store.chartData.histograms; // Объект {histograms: {...}}
} else {
  histograms = store.chartData; // Прямой объект histograms
}
```

## 3. Преобразование данных для линий

```javascript
for (const [key, lineData] of Object.entries(histograms)) {
  lines.push({
    key, // 'line1', 'line2', 'line3'
    name: line.name, // 'Продажи 2025'
    color: line.color, // 'steelblue'
    dasharray: line.dasharray, // '5,5' для пунктира
    data: line.data, // массив точек
  });
  allData.push(...line.data); // собираем все точки для масштаба
}
```

## 4. Создание шкал (масштабов)

```javascript
// X шкала: даты → пиксели
const x = d3
  .scaleUtc()
  .domain([minDate, maxDate]) // минимальная и максимальная дата
  .range([marginLeft, width - marginRight]); // левая и правая граница

// Y шкала: значения → пиксели
const y = d3
  .scaleLinear()
  .domain([0, maxValue]) // от 0 до максимального значения
  .range([height - marginBottom, marginTop]); // снизу вверх
```

## 5. Отрисовка осей

```javascript
// Ось X снизу
svg.append('g')
    .attr('transform', `translate(0,${height - marginBottom})`)
    .call(d3.axisBottom(x)...);  // вызывает отрисовку оси

// Ось Y слева
svg.append('g')
    .attr('transform', `translate(${marginLeft},0)`)
    .call(d3.axisLeft(y));
```

## 6. Легенда

```javascript
const legend = svg
  .append("g")
  .attr("transform", `translate(${width - 150}, ${marginTop - 10})`);

// Для каждой линии создаётся:
// - белый прямоугольник (фон)
// - цветная линия
// - текст
lines.forEach((line, index) => {
  legend.append("g").attr("transform", `translate(0, ${index * 22})`);
  // ... добавление rect, line, text
});
```

## 7. Рисование линий

```javascript
const lineGenerator = d3
  .line()
  .x((d) => x(new Date(d.date))) // дата → X координата
  .y((d) => y(d.value)) // значение → Y координата
  .curve(d3.curveMonotoneX); // сглаживание

svg
  .append("path")
  .attr("stroke", line.color)
  .attr("d", lineGenerator(line.data)); // строка вида "M100,200 L150,180..."
```

## 8. Точки и тултипы

```javascript
svg.selectAll(`.dot-${line.key}`)   // выбираем все кружки этого класса
    .data(line.data)                // привязываем данные
    .join('circle')                 // создаём кружки
    .on('mouseenter', (event, d) => {
        // при наведении:
        d3.select(this).attr('r', 7);        // увеличиваем кружок
        svg.append('text')...;               // показываем тултип
    });
```

## Ключевые концепции D3:

| Метод             | Что делает                        |
| ----------------- | --------------------------------- |
| `scaleLinear()`   | Преобразует числа в пиксели       |
| `scaleUtc()`      | Преобразует даты в пиксели        |
| `axisBottom()`    | Создаёт ось X                     |
| `line().x().y()`  | Генератор линии                   |
| `.join('circle')` | Добавляет кружки для каждой точки |
| `.call()`         | Вызывает функцию на выделении     |
| `.attr()`         | Устанавливает атрибуты SVG        |

**Весь код работает так:** данные → масштабирование → отрисовка SVG элементов (оси, легенда, линии, точки).

## Другие фигуры вместо circle

```javascript
// Прямоугольники
.join('rect')
.attr('width', 10)
.attr('height', 10)
.attr('x', (d) => x(d.date))
.attr('y', (d) => y(d.value));

// Квадраты (ширина = высоте)
.join('rect')
.attr('width', 8)
.attr('height', 8)
.attr('x', (d) => x(d.date) - 4)
.attr('y', (d) => y(d.value) - 4);

// Крестики (линии)
.join('g')
.html((d) => `<line x1="${x(d.date)-5}" y1="${y(d.value)-5}" x2="${x(d.date)+5}" y2="${y(d.value)+5}" stroke="red"/>`);

// Треугольники (через path)
.join('path')
.attr('d', (d) => `M${x(d.date)},${y(d.value)-5} L${x(d.date)-5},${y(d.value)+5} L${x(d.date)+5},${y(d.value)+5} Z`)
.attr('fill', 'blue');

// Звёздочки (через символ)
.join('path')
.attr('d', d3.symbol().type(d3.symbolStar).size(64))
.attr('transform', (d) => `translate(${x(d.date)},${y(d.value)})`);


// Ромбы
.join('polygon')
.attr('points', (d) => {
    const cx = x(d.date);
    const cy = y(d.value);
    return `${cx},${cy-5} ${cx+5},${cy} ${cx},${cy+5} ${cx-5},${cy}`;
})
.attr('fill', 'orange');

// Плюсы (через два rect)
.join('g')
.call(g => {
    g.append('rect').attr('width', 8).attr('height', 2)
        .attr('x', -4).attr('y', -1);
    g.append('rect').attr('width', 2).attr('height', 8)
        .attr('x', -1).attr('y', -4);
})
.attr('transform', (d) => `translate(${x(d.date)},${y(d.value)})`);
```

## Разные маркеры для разных линий

```javascript
const markers = {
  line1: "circle",
  line2: "rect",
  line3: "polygon",
};

lines.forEach((line) => {
  svg
    .selectAll(`.dot-${line.key}`)
    .data(line.data)
    .join(markers[line.key]) // динамический тип фигуры
    .attr("fill", line.color);
});
```

## Самые популярные варианты

| Тип         | Код                      | Внешний вид |
| ----------- | ------------------------ | ----------- |
| Круг        | `.join('circle')`        | ●           |
| Квадрат     | `.join('rect')`          | ■           |
| Ромб        | `.join('polygon')`       | ◆           |
| Треугольник | `.join('path')`          | ▲           |
| Крест       | `.join('g')` с линиями   | ✚           |
| Звезда      | `.join('path')` с symbol | ★           |
