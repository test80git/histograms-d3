// ./router/index.ts
import { createRouter, createWebHistory } from "vue-router";
import LineChartView from "../views/LineChartView.vue";

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: "/line",
      name: "line",
      component: LineChartView,
    },
    {
      path: "/bar",
      name: "bar",
      component: () => import("../views/BarChartView.vue"),
    },
    {
      path: "/circle",
      name: "circle",
      component: () => import("../views/CircleChartView.vue"),
    },
    {
      path: "/circle-n",
      name: "circleN",
      component: () => import("../views/CircleNegativeChartView.vue"),
    },
  ],
});

export default router;
