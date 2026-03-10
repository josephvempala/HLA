<script setup lang="ts">
import { useAuthStore } from './stores/auth'
import { Calendar, User } from 'lucide-vue-next'
import { useRoute } from 'vue-router'

const auth = useAuthStore()
const route = useRoute()
</script>

<template>
  <div class="min-h-screen bg-gray-50 text-gray-900 font-sans">
    <header class="bg-white shadow-sm py-4">
      <div class="max-w-4xl mx-auto px-4 flex justify-between items-center">
        <h1 class="text-2xl font-bold text-indigo-600 flex items-center gap-2">
          <Calendar class="w-6 h-6" /> Event Booking
        </h1>
        <div class="flex items-center gap-2">
          <User class="w-5 h-5 text-gray-500" />
          <input
            type="text"
            v-model="auth.userId"
            class="border border-gray-300 rounded px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            placeholder="Enter User ID"
          />
        </div>
      </div>
    </header>

    <main class="max-w-4xl mx-auto px-4 py-8">
      <div class="flex border-b border-gray-200 mb-6">
        <router-link
          to="/events"
          :class="[
            'py-2 px-4 font-medium text-sm',
            route.path === '/events'
              ? 'border-b-2 border-indigo-600 text-indigo-600'
              : 'text-gray-500 hover:text-gray-700'
          ]"
        >
          All Events
        </router-link>
        <router-link
          to="/bookings"
          :class="[
            'py-2 px-4 font-medium text-sm',
            route.path === '/bookings'
              ? 'border-b-2 border-indigo-600 text-indigo-600'
              : 'text-gray-500 hover:text-gray-700'
          ]"
        >
          My Bookings
        </router-link>
        <router-link
          v-if="auth.userId === 'admin'"
          to="/admin/logs"
          :class="[
            'py-2 px-4 font-medium text-sm',
            route.path === '/admin/logs'
              ? 'border-b-2 border-red-500 text-red-600'
              : 'text-gray-500 hover:text-gray-700'
          ]"
        >
          Audit Logs
        </router-link>
      </div>

      <!-- Router View where the views render -->
      <router-view />
    </main>
  </div>
</template>
