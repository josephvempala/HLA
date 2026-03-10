<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useEvents } from '../composables/useEvents'
import { useAuditLogs } from '../composables/useAuditLogs'

const { events, isLoading: eventsLoading } = useEvents()

const selectedEventId = ref<number | null>(null)

// Auto-select first event once loaded
watch(events, (evts) => {
  if (evts && evts.length > 0 && selectedEventId.value === null) {
    selectedEventId.value = evts[0].id
  }
}, { immediate: true })

const { 
  logs, 
  fetchNextPage, 
  hasNextPage, 
  isFetchingNextPage, 
  isLoading: logsLoading, 
  isError: logsError 
} = useAuditLogs(computed(() => selectedEventId.value || 0))
</script>

<template>
  <div class="space-y-6 pb-12">
    <!-- Event Selector -->
    <div class="bg-white rounded-lg shadow p-4 flex items-center gap-4">
      <label class="text-sm font-medium text-gray-700 whitespace-nowrap">Filter by Event:</label>
      <div v-if="eventsLoading" class="text-sm text-gray-500">Loading events...</div>
      <select
        v-else
        v-model="selectedEventId"
        class="flex-1 border border-gray-300 rounded px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
      >
        <option v-for="event in events" :key="event.id" :value="event.id">
          {{ event.name }}
        </option>
      </select>
    </div>

    <!-- Logs Table -->
    <div class="bg-white rounded-lg shadow overflow-hidden">
      <div v-if="logsLoading" class="p-6 text-center text-gray-500">Loading initial logs...</div>
      <div v-else-if="logsError" class="p-6 text-center text-red-500">Failed to load logs.</div>
      <p v-else-if="!logs || logs.length === 0" class="p-6 text-gray-500 text-center">
        No audit logs found for this event.
      </p>
      <div v-else>
        <div class="overflow-x-auto">
          <table class="min-w-full divide-y divide-gray-200 text-sm">
            <thead class="bg-gray-50">
              <tr>
                <th class="px-4 py-3 text-left font-semibold text-gray-600">Time</th>
                <th class="px-4 py-3 text-left font-semibold text-gray-600">Operation</th>
                <th class="px-4 py-3 text-left font-semibold text-gray-600">User</th>
                <th class="px-4 py-3 text-left font-semibold text-gray-600">Booking ID</th>
                <th class="px-4 py-3 text-left font-semibold text-gray-600">Outcome</th>
                <th class="px-4 py-3 text-left font-semibold text-gray-600">Details</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-100">
              <tr v-for="log in logs" :key="log.id" class="hover:bg-gray-50 transition-colors">
                <td class="px-4 py-3 text-gray-500 whitespace-nowrap">
                  {{ new Date(log.timestamp).toLocaleString() }}
                </td>
                <td class="px-4 py-3">
                  <span
                    class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium"
                    :class="log.operationType === 'BOOK'
                      ? 'bg-indigo-100 text-indigo-700'
                      : 'bg-orange-100 text-orange-700'"
                  >
                    {{ log.operationType }}
                  </span>
                </td>
                <td class="px-4 py-3 font-mono text-gray-700">{{ log.userId }}</td>
                <td class="px-4 py-3 text-gray-500">{{ log.bookingId ?? '—' }}</td>
                <td class="px-4 py-3">
                  <span
                    class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium"
                    :class="log.outcome === 'SUCCESS'
                      ? 'bg-green-100 text-green-700'
                      : 'bg-red-100 text-red-700'"
                  >
                    {{ log.outcome }}
                  </span>
                </td>
                <td class="px-4 py-3 text-gray-500">{{ log.details ?? '—' }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Pagination Controls -->
        <div v-if="hasNextPage" class="p-4 bg-gray-50 border-t border-gray-100 text-center">
          <button
            @click="fetchNextPage()"
            :disabled="isFetchingNextPage"
            class="px-6 py-2 bg-white border border-gray-300 rounded shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-50"
          >
            {{ isFetchingNextPage ? 'Loading more...' : 'Load More Logs' }}
          </button>
        </div>
        <div v-else-if="logs.length > 0" class="p-4 text-center text-xs text-gray-400 italic">
          No more logs to show.
        </div>
      </div>
    </div>
  </div>
</template>
