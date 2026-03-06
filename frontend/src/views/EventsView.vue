<script setup lang="ts">
import { useQuery, useMutation, useQueryClient } from '@tanstack/vue-query'
import { useAuthStore } from '../stores/auth'
import axios from 'axios'
import { toast } from 'vue3-toastify'
import EventCard from '../components/EventCard.vue'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001'
const auth = useAuthStore()
const queryClient = useQueryClient()

const { data: events, isLoading, isError } = useQuery({
  queryKey: ['events'],
  queryFn: async () => {
    const { data } = await axios.get(`${API_URL}/events`)
    return data
  }
})

const bookMutation = useMutation({
  mutationFn: async (eventId: number) => {
    if (!auth.userId) throw new Error('Please enter a User ID first.')
    const { data } = await axios.post(`${API_URL}/events/${eventId}/book`, { userId: auth.userId })
    return data
  },
  onSuccess: () => {
    toast.success('Booking successful!')
    queryClient.invalidateQueries({ queryKey: ['events'] })
  },
  onError: (error: any) => {
    const errorMsg = error.response?.data?.error || error.message || 'Failed to book spot.'
    toast.error(errorMsg)
    queryClient.invalidateQueries({ queryKey: ['events'] })
  }
})

const handleBook = (eventId: number) => {
  bookMutation.mutate(eventId)
}
</script>

<template>
  <div>
    <div v-if="isLoading" class="text-center py-8 text-gray-500">Loading events...</div>
    <div v-else-if="isError" class="text-center py-8 text-red-500">Failed to load events.</div>
    <div v-else-if="events?.length === 0" class="text-center py-8 text-gray-500">No events found.</div>
    
    <div v-else class="grid gap-6 md:grid-cols-2">
      <EventCard
        v-for="event in events"
        :key="event.id"
        :event="event"
        :isBooking="bookMutation.isPending.value && bookMutation.variables.value === event.id"
        @book="handleBook"
      />
    </div>
  </div>
</template>
