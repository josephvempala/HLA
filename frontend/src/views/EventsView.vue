<script setup lang="ts">
import EventCard from '../components/EventCard.vue'
import { useEvents } from '../composables/useEvents'

const {
  events,
  isLoading,
  isError,
  handleBook,
  isBooking,
  bookingId
} = useEvents()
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
        :isBooking="isBooking && bookingId === event.id"
        @book="handleBook"
      />
    </div>
  </div>
</template>
