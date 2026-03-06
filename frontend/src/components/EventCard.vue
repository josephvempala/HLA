<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  event: {
    id: number
    name: string
    capacity: number
    bookedCount: number
  }
  isBooking: boolean
}>()

const emit = defineEmits<{
  (e: 'book', id: number): void
}>()

const remaining = computed(() => props.event.capacity - props.event.bookedCount)
const isSoldOut = computed(() => remaining.value <= 0)
</script>

<template>
  <div class="bg-white p-6 rounded-lg shadow border border-gray-100">
    <h3 class="text-xl font-semibold mb-2">{{ event.name }}</h3>
    <div class="flex justify-between text-sm text-gray-600 mb-4">
      <span>Capacity: {{ event.capacity }}</span>
      <span :class="[isSoldOut ? 'text-red-500 font-medium' : 'text-green-600 font-medium']">
        {{ remaining }} spots left
      </span>
    </div>
    <button
      @click="emit('book', event.id)"
      :disabled="isSoldOut || isBooking"
      :class="[
        'w-full py-2 rounded font-medium transition-colors',
        isSoldOut || isBooking
          ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
          : 'bg-indigo-600 text-white hover:bg-indigo-700'
      ]"
    >
      {{ isBooking ? 'Booking...' : (isSoldOut ? 'Sold Out' : 'Book Spot') }}
    </button>
  </div>
</template>
