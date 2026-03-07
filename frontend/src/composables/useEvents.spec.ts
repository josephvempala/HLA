import { describe, it, expect, vi, beforeEach } from 'vitest';
import { useEvents } from './useEvents';
import { eventsApi } from '../services/api/events';
import { useAuthStore } from '../stores/auth';
import { useQuery, useMutation, useQueryClient } from '@tanstack/vue-query';
import { toast } from 'vue3-toastify';

vi.mock('@tanstack/vue-query', () => ({
  useQuery: vi.fn(),
  useMutation: vi.fn(),
  useQueryClient: vi.fn(),
}));

vi.mock('../services/api/events', () => ({
  eventsApi: {
    getEvents: vi.fn(),
    bookEvent: vi.fn(),
  }
}));

vi.mock('../stores/auth', () => ({
  useAuthStore: vi.fn(),
}));

vi.mock('vue3-toastify', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  }
}));

describe('useEvents', () => {
  let mockQueryClient: any;
  
  beforeEach(() => {
    vi.clearAllMocks();
    
    mockQueryClient = { invalidateQueries: vi.fn() };
    (useQueryClient as any).mockReturnValue(mockQueryClient);
    
    (useAuthStore as any).mockReturnValue({
      userId: 'test-user',
    });
    
    (useQuery as any).mockReturnValue({
      data: [{ id: 1, name: 'Event A' }],
      isLoading: false,
      isError: false,
    });
    
    (useMutation as any).mockImplementation((options: any) => {
      return {
        mutate: async (id: number) => {
          try {
            await options.mutationFn(id);
            if (options.onSuccess) options.onSuccess();
          } catch (e) {
            if (options.onError) options.onError(e);
          }
        },
        isPending: false,
        variables: null,
      };
    });
  });

  it('should initialize query and return bindings', () => {
    const { events, isLoading, handleBook } = useEvents();
    
    expect(useQuery).toHaveBeenCalledWith(expect.objectContaining({
      queryKey: ['events'],
      queryFn: expect.any(Function)
    }));
    
    expect(events).toEqual([{ id: 1, name: 'Event A' }]);
    expect(isLoading).toBe(false);
    expect(typeof handleBook).toBe('function');
  });

  it('should call bookEvent api and invalidate queries on handleBook success', async () => {
    (eventsApi.bookEvent as any).mockResolvedValueOnce({});
    
    const { handleBook } = useEvents();
    await handleBook(1);
    await new Promise(r => setTimeout(r, 0));
    
    expect(eventsApi.bookEvent).toHaveBeenCalledWith(1, 'test-user');
    expect(toast.success).toHaveBeenCalledWith('Booking successful!');
    expect(mockQueryClient.invalidateQueries).toHaveBeenCalledWith({ queryKey: ['events'] });
    expect(mockQueryClient.invalidateQueries).toHaveBeenCalledWith({ queryKey: ['bookings', 'test-user'] });
  });

  it('should show error toast on handleBook failure', async () => {
    (eventsApi.bookEvent as any).mockRejectedValueOnce(new Error('Network error'));
    
    const { handleBook } = useEvents();
    await handleBook(1);
    await new Promise(r => setTimeout(r, 0));
    
    expect(toast.error).toHaveBeenCalledWith('Network error');
  });
});
