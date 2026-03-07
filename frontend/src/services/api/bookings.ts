import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001'

export const bookingsApi = {
  getUserBookings: async (userId: any) => {
    const { data } = await axios.get(`${API_URL}/bookings?userId=${userId}`)
    return data
  },
  
  cancelBooking: async (bookingId: number, userId: any) => {
    const { data } = await axios.post(`${API_URL}/bookings/${bookingId}/cancel`, { userId })
    return data
  }
}
