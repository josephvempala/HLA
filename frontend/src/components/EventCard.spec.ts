import { mount } from '@vue/test-utils';
import { describe, it, expect } from 'vitest';
import EventCard from './EventCard.vue';

describe('EventCard.vue', () => {
  const defaultProps = {
    event: {
      id: 1,
      name: 'Test Event',
      capacity: 10,
      bookedCount: 0,
    },
    isBooking: false,
  };

  it('renders event details correctly', () => {
    const wrapper = mount(EventCard, { props: defaultProps });
    expect(wrapper.text()).toContain('Test Event');
    expect(wrapper.text()).toContain('Capacity: 10');
    expect(wrapper.text()).toContain('10 spots left');
    expect(wrapper.find('button').text()).toBe('Book Spot');
    expect(wrapper.find('button').attributes('disabled')).toBeUndefined();
  });

  it('emits book event with id when clicked', async () => {
    const wrapper = mount(EventCard, { props: defaultProps });
    await wrapper.find('button').trigger('click');
    expect(wrapper.emitted('book')).toBeTruthy();
    expect(wrapper.emitted('book')![0]).toEqual([1]);
  });

  it('displays "Booking..." and disables button when isBooking is true', () => {
    const wrapper = mount(EventCard, {
      props: { ...defaultProps, isBooking: true },
    });
    const button = wrapper.find('button');
    expect(button.text()).toBe('Booking...');
    expect(button.attributes('disabled')).toBeDefined();
  });

  it('displays "Sold Out" and disables button when capacity is reached', () => {
    const wrapper = mount(EventCard, {
      props: {
        event: { ...defaultProps.event, bookedCount: 10 },
        isBooking: false,
      },
    });
    expect(wrapper.text()).toContain('0 spots left');
    const button = wrapper.find('button');
    expect(button.text()).toBe('Sold Out');
    expect(button.attributes('disabled')).toBeDefined();
  });
});
