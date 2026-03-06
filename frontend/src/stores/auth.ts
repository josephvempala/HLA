import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useAuthStore = defineStore('auth', () => {
  const userId = ref('user_demo')

  function setUserId(id: string) {
    userId.value = id
  }

  return { userId, setUserId }
})
