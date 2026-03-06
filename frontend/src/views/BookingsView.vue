<script setup lang="ts">
import { computed } from 'vue'
import { useQuery, useMutation, useQueryClient } from '@tanstack/vue-query'
import { useAuthStore } from '../stores/auth'
import axios from 'axios'
import { toast } from 'vue3-toastify'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001'
const auth = useAuthStore()
const queryClient = useQueryClient()

// Make queryKey reactive by wrapping it in computed so useQuery updates when auth.userId changes
const queryKey = computed(() => ['bookings', auth.userId])

const { data: bookings, isLoading, isError } = useQuery({
  queryKey,
  queryFn: async () => {
    if (!auth.userId) return []
    const { data } = await axios.get(`${API_URL}/bookings?userId=${auth.userId}`)
    return data
  },
  enabled: computed(() => !!auth.userId)
})

const cancelMutation = useMutation({
  mutationFn: async (bookingId: number) => {
    const { data } = await axios.post(`${API_URL}/bookings/${bookingId}/cancel`, { userId: auth.userId })
    return data
  },
  onSuccess: () => {
    toast.success('Cancellation successful!')
    queryClient.invalidateQueries({ queryKey: ['bookings', auth.userId] })
    queryClient.invalidateQueries({ queryKey: ['events'] })
  },
  onError: (error: any) => {
    const errorMsg = error.response?.data?.error || 'Failed to cancel booking.'
    toast.error(errorMsg)
  }
})

const handleCancel = (bookingId: number) => {
  if (confirm('Are you sure you want to cancel this booking?')) {
    cancelMutation.mutate(bookingId)
  }
}
</script>

<template>
  <div class="bg-white rounded-lg shadow overflow-hidden">
    <div v-if="isLoading" class="p-6 text-center text-gray-500">Loading bookings...</div>
    <div v-else-if="isError" class="p-6 text-center text-red-500">Failed to load bookings.</div>
    <p v-else-if="!bookings || bookings.length === 0" class="p-6 text-gray-500 text-center">
      You have no bookings yet.
    </p>
    <ul v-else class="divide-y divide-gray-200">
      <li
        v-for="booking in bookings"
        :key="booking.bookingId"
        class="p-6 flex justify-between items-center"
      >
        <div>
          <h4 class="font-semibold text-lg">{{ booking.eventName }}</h4>
          <p class="text-sm text-gray-500">
            Booked on: {{ new Date(booking.createdAt).toLocaleString() }}
          </p>
        </div>
        <button
          @click="handleCancel(booking.bookingId)"
          :disabled="cancelMutation.isPending.value && cancelMutation.variables.value === booking.bookingId"
          class="px-4 py-2 border border-red-200 text-red-600 rounded hover:bg-red-50 font-medium transition-colors disabled:opacity-50"
        >
          {{ cancelMutation.isPending.value && cancelMutation.variables.value === booking.bookingId ? 'Cancelling...' : 'Cancel Booking' }}
        </button>
      </li>
    </ul>
  </div>
</template>
