import { describe, it, expect, vi } from 'vitest';
import axios from 'axios';
import { eventsApi } from './events';

vi.mock('axios');

describe('eventsApi', () => {
  it('should fetch all events', async () => {
    const mockData = [{ id: 1, name: 'Event A' }];
    (axios.get as any).mockResolvedValueOnce({ data: mockData });

    const result = await eventsApi.getEvents();
    
    expect(axios.get).toHaveBeenCalledWith(expect.stringContaining('/events'));
    expect(result).toEqual(mockData);
  });

  it('should book an event', async () => {
    const mockData = { bookingId: 10 };
    (axios.post as any).mockResolvedValueOnce({ data: mockData });

    const result = await eventsApi.bookEvent(1, 'user123');
    
    expect(axios.post).toHaveBeenCalledWith(expect.stringContaining('/events/1/book'), { userId: 'user123' });
    expect(result).toEqual(mockData);
  });
});
