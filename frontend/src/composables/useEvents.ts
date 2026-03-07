import { useQuery, useMutation, useQueryClient } from '@tanstack/vue-query'
import { useAuthStore } from '../stores/auth'
import { eventsApi } from '../services/api/events'
import { toast } from 'vue3-toastify'

export function useEvents() {
  const auth = useAuthStore()
  const queryClient = useQueryClient()

  const { data: events, isLoading, isError } = useQuery({
    queryKey: ['events'],
    queryFn: () => eventsApi.getEvents()
  })

  const bookMutation = useMutation({
    mutationFn: async (eventId: number) => {
      if (!auth.userId) throw new Error('Please enter a User ID first.')
      return eventsApi.bookEvent(eventId, auth.userId)
    },
    onSuccess: () => {
      toast.success('Booking successful!')
      queryClient.invalidateQueries({ queryKey: ['events'] })
      queryClient.invalidateQueries({ queryKey: ['bookings', auth.userId] })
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

  return {
    events,
    isLoading,
    isError,
    handleBook,
    isBooking: bookMutation.isPending,
    bookingId: bookMutation.variables
  }
}
