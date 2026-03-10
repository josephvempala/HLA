import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001'

export const logsApi = {
  getLogsByEvent: async (eventId: number, cursor?: number, limit: number = 20) => {
    const url = new URL(`${API_URL}/events/${eventId}/logs`)
    if (cursor) url.searchParams.append('cursor', cursor.toString())
    url.searchParams.append('limit', limit.toString())
    
    const { data } = await axios.get(url.toString())
    return data
  }
}
