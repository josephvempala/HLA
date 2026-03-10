import { createRouter, createWebHistory } from 'vue-router'
import EventsView from '../views/EventsView.vue'
import BookingsView from '../views/BookingsView.vue'
import AdminLogsView from '../views/AdminLogsView.vue'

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
    },
    {
      path: '/admin/logs',
      name: 'adminLogs',
      component: AdminLogsView
    }
  ]
})

export default router
