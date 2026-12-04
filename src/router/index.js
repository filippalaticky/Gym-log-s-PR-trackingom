import { createRouter, createWebHashHistory } from "vue-router"
import HomeView from "@/views/HomeView.vue"

// hash history, lebo GitHub Pages nevie presmerovat /cesta na index.html (pri refreshi by bol 404)
const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: "/", name: "home", component: HomeView },
    {
      path: "/treningy",
      name: "workouts",
      component: () => import("@/views/WorkoutListView.vue")
    },
    {
      path: "/treningy/novy",
      name: "workout-new",
      component: () => import("@/views/WorkoutFormView.vue")
    },
    {
      path: "/treningy/:id",
      name: "workout-detail",
      component: () => import("@/views/WorkoutDetailView.vue"),
      props: true
    },
    {
      path: "/treningy/:id/upravit",
      name: "workout-edit",
      component: () => import("@/views/WorkoutFormView.vue"),
      props: true
    },
    {
      path: "/cviky",
      name: "exercises",
      component: () => import("@/views/ExerciseListView.vue")
    },
    {
      path: "/cviky/:id",
      name: "exercise-detail",
      component: () => import("@/views/ExerciseDetailView.vue"),
      props: true
    },
    {
      path: "/rekordy",
      name: "records",
      component: () => import("@/views/RecordsView.vue")
    },
    {
      path: "/:pathMatch(.*)*",
      name: "not-found",
      component: () => import("@/views/NotFoundView.vue")
    }
  ],
  scrollBehavior() {
    return { top: 0 }
  }
})

export default router
