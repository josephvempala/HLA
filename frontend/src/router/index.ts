import { createRouter, createWebHistory } from 'vue-router'
import EventsView from '../views/EventsView.vue'
import BookingsView from '../views/BookingsView.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      redirect: '/events'
    },
    {
      path: '/events',
      name: 'events',
      component: EventsView
    },
    {
      path: '/bookings',
      name: 'bookings',
      component: BookingsView
    }
  ]
})

export default router
