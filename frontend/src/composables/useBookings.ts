import { computed } from 'vue'
import { useQuery, useMutation, useQueryClient } from '@tanstack/vue-query'
import { useAuthStore } from '../stores/auth'
import { bookingsApi } from '../services/api/bookings'
import { toast } from 'vue3-toastify'

export function useBookings() {
  const auth = useAuthStore()
  const queryClient = useQueryClient()

  const queryKey = computed(() => ['bookings', auth.userId])

  const { data: bookings, isLoading, isError } = useQuery({
    queryKey,
    queryFn: async () => {
      if (!auth.userId) return []
      return bookingsApi.getUserBookings(auth.userId)
    },
    enabled: computed(() => !!auth.userId)
  })

  const cancelMutation = useMutation({
    mutationFn: async (bookingId: number) => {
      return bookingsApi.cancelBooking(bookingId, auth.userId)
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

  const cancelBooking = (bookingId: number) => {
    if (confirm('Are you sure you want to cancel this booking?')) {
      cancelMutation.mutate(bookingId)
    }
  }

  return {
    bookings,
    isLoading,
    isError,
    cancelBooking,
    isCancelling: cancelMutation.isPending,
    cancellingId: cancelMutation.variables
  }
}
