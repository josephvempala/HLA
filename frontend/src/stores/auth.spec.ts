import { setActivePinia, createPinia } from 'pinia';
import { describe, it, expect, beforeEach } from 'vitest';
import { useAuthStore } from './auth';

describe('Auth Store', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
  });

  it('should have a default userId of user_demo', () => {
    const authStore = useAuthStore();
    expect(authStore.userId).toBe('user_demo');
  });

  it('should allow setting a new userId', () => {
    const authStore = useAuthStore();
    authStore.setUserId('new_user_123');
    expect(authStore.userId).toBe('new_user_123');
  });
});
