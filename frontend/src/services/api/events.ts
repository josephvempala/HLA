import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001'

export const eventsApi = {
  getEvents: async () => {
    const { data } = await axios.get(`${API_URL}/events`)
    return data
  },
  
  bookEvent: async (eventId: number, userId: any) => {
    const { data } = await axios.post(`${API_URL}/events/${eventId}/book`, { userId })
    return data
  }
}
