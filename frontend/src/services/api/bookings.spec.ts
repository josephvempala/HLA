import { describe, it, expect, vi } from 'vitest';
import axios from 'axios';
import { bookingsApi } from './bookings';

vi.mock('axios');

describe('bookingsApi', () => {
  it('should fetch user bookings', async () => {
    const mockData = [{ bookingId: 1, eventName: 'Event A' }];
    (axios.get as any).mockResolvedValueOnce({ data: mockData });

    const result = await bookingsApi.getUserBookings('user123');
    
    expect(axios.get).toHaveBeenCalledWith(expect.stringContaining('/bookings?userId=user123'));
    expect(result).toEqual(mockData);
  });

  it('should cancel a booking', async () => {
    const mockData = { message: 'Success' };
    (axios.post as any).mockResolvedValueOnce({ data: mockData });

    const result = await bookingsApi.cancelBooking(1, 'user123');
    
    expect(axios.post).toHaveBeenCalledWith(expect.stringContaining('/bookings/1/cancel'), { userId: 'user123' });
    expect(result).toEqual(mockData);
  });
});
