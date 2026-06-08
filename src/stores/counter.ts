// ./stores/counter.ts

import { ref, computed } from "vue";
import { defineStore } from "pinia";

export const useCounterStore = defineStore("counter", () => {
  const count = ref(0);
  const doubleCount = computed(() => count.value * 2);
  const chartData = ref<any>(null);
  const loading = ref(false);
  const error = ref<string | null>(null);

  function increment() {
    count.value++;
  }

  async function fetchChartData() {
    loading.value = true;
    error.value = null;

    try {
      const response = await fetch(
        "https://e85ba3be1522b3ee.mokky.dev/histograms",
      );
      console.log("Response status:", response.status);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log(
        "Полученные данные (тип):",
        Array.isArray(data) ? "массив" : "объект",
      );
      console.log("Полученные данные:", JSON.stringify(data, null, 2));

      // Данные приходят как массив с одним объектом
      let extractedData;
      if (Array.isArray(data) && data.length > 0 && data[0].histograms) {
        extractedData = data[0].histograms;
      } else if (data.histograms) {
        extractedData = data.histograms;
      } else {
        extractedData = data;
      }

      console.log("Извлечённые histograms:", extractedData);

      // Явно присваиваем значение
      chartData.value = extractedData;

      console.log("chartData.value после присвоения:", chartData.value);
      console.log("chartData.value type:", typeof chartData.value);

      return chartData.value;
    } catch (err) {
      error.value =
        err instanceof Error ? err.message : "Ошибка загрузки данных";
      console.error("Ошибка при загрузке:", error.value);
      throw err;
    } finally {
      loading.value = false;
    }
  }

  return {
    count,
    doubleCount,
    increment,
    chartData,
    loading,
    error,
    fetchChartData,
  };
});
