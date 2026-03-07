import { mount } from '@vue/test-utils';
import { describe, it, expect, vi } from 'vitest';
import BookingsView from './BookingsView.vue';
import { useBookings } from '../composables/useBookings';

vi.mock('../composables/useBookings');

describe('BookingsView.vue', () => {
  it('shows loading state', () => {
    (useBookings as any).mockReturnValue({ isLoading: true });
    const wrapper = mount(BookingsView);
    expect(wrapper.text()).toContain('Loading bookings...');
  });

  it('shows error state', () => {
    (useBookings as any).mockReturnValue({ isError: true });
    const wrapper = mount(BookingsView);
    expect(wrapper.text()).toContain('Failed to load bookings.');
  });

  it('shows empty state', () => {
    (useBookings as any).mockReturnValue({ bookings: [] });
    const wrapper = mount(BookingsView);
    expect(wrapper.text()).toContain('You have no bookings yet.');
  });

  it('renders bookings', () => {
    (useBookings as any).mockReturnValue({
      bookings: [
        { bookingId: 1, eventName: 'Concert A', createdAt: new Date('2026-10-10').toISOString() }
      ],
      cancelBooking: vi.fn(),
    });
    const wrapper = mount(BookingsView);
    expect(wrapper.text()).toContain('Concert A');
  });
});
