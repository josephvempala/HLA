import { describe, it, expect, vi, beforeEach } from 'vitest';
import { useBookings } from './useBookings';
import { bookingsApi } from '../services/api/bookings';
import { useAuthStore } from '../stores/auth';
import { useQuery, useMutation, useQueryClient } from '@tanstack/vue-query';
import { toast } from 'vue3-toastify';

vi.mock('@tanstack/vue-query', () => ({
  useQuery: vi.fn(),
  useMutation: vi.fn(),
  useQueryClient: vi.fn(),
}));

vi.mock('../services/api/bookings', () => ({
  bookingsApi: {
    getUserBookings: vi.fn(),
    cancelBooking: vi.fn(),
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

describe('useBookings', () => {
  let mockQueryClient: any;
  
  beforeEach(() => {
    vi.clearAllMocks();
    
    // Mock confirm dialog
    window.confirm = vi.fn().mockReturnValue(true);

    mockQueryClient = { invalidateQueries: vi.fn() };
    (useQueryClient as any).mockReturnValue(mockQueryClient);
    
    (useAuthStore as any).mockReturnValue({
      userId: 'test-user',
    });
    
    (useQuery as any).mockReturnValue({
      data: [{ bookingId: 1, eventName: 'Event A' }],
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
    const { bookings, isLoading, cancelBooking } = useBookings();
    
    expect(useQuery).toHaveBeenCalledWith(expect.objectContaining({
      queryFn: expect.any(Function)
    }));
    
    expect(bookings).toEqual([{ bookingId: 1, eventName: 'Event A' }]);
    expect(isLoading).toBe(false);
    expect(typeof cancelBooking).toBe('function');
  });

  it('should cancel booking on confirmation and invalidate queries', async () => {
    (bookingsApi.cancelBooking as any).mockResolvedValueOnce({});
    
    const { cancelBooking } = useBookings();
    await cancelBooking(1);
    await new Promise(r => setTimeout(r, 0));
    
    expect(window.confirm).toHaveBeenCalledWith('Are you sure you want to cancel this booking?');
    expect(bookingsApi.cancelBooking).toHaveBeenCalledWith(1, 'test-user');
    expect(toast.success).toHaveBeenCalledWith('Cancellation successful!');
    expect(mockQueryClient.invalidateQueries).toHaveBeenCalledWith({ queryKey: ['bookings', 'test-user'] });
    expect(mockQueryClient.invalidateQueries).toHaveBeenCalledWith({ queryKey: ['events'] });
  });

  it('should not cancel booking if confirmation is denied', async () => {
    window.confirm = vi.fn().mockReturnValue(false);
    
    const { cancelBooking } = useBookings();
    await cancelBooking(1);
    
    expect(window.confirm).toHaveBeenCalled();
    expect(bookingsApi.cancelBooking).not.toHaveBeenCalled();
  });
});
