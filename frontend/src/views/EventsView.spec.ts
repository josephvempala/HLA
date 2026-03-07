import { mount } from '@vue/test-utils';
import { describe, it, expect, vi } from 'vitest';
import EventsView from './EventsView.vue';
import { useEvents } from '../composables/useEvents';

vi.mock('../composables/useEvents');

describe('EventsView.vue', () => {
  it('shows loading state', () => {
    (useEvents as any).mockReturnValue({ isLoading: true });
    const wrapper = mount(EventsView);
    expect(wrapper.text()).toContain('Loading events...');
  });

  it('shows error state', () => {
    (useEvents as any).mockReturnValue({ isError: true });
    const wrapper = mount(EventsView);
    expect(wrapper.text()).toContain('Failed to load events.');
  });

  it('shows empty state', () => {
    (useEvents as any).mockReturnValue({ events: [] });
    const wrapper = mount(EventsView);
    expect(wrapper.text()).toContain('No events found.');
  });

  it('renders events', () => {
    (useEvents as any).mockReturnValue({
      events: [{ id: 1, name: 'Concert A', capacity: 10, bookedCount: 0 }],
      handleBook: vi.fn(),
      isBooking: false,
    });
    const wrapper = mount(EventsView);
    expect(wrapper.text()).toContain('Concert A');
  });
});
