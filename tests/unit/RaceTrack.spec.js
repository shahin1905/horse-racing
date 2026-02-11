import { describe, it, expect, beforeEach } from 'vitest';
import { mount } from '@vue/test-utils';
import { createStore } from 'vuex';
import RaceTrack from '@/components/RaceTrack.vue';
import horsesModule from '@/store/modules/horses';
import raceModule from '@/store/modules/race';

function createTestStore() {
  return createStore({
    modules: {
      horses: { ...horsesModule, namespaced: true },
      race: { ...raceModule, namespaced: true }
    }
  });
}

describe('RaceTrack Component', () => {
  let store;
  let wrapper;

  beforeEach(() => {
    store = createTestStore();
  });

  function mountComponent() {
    return mount(RaceTrack, {
      global: {
        plugins: [store],
        stubs: {}
      }
    });
  }

  describe('initial render', () => {
    it('shows idle state when no program', () => {
      wrapper = mountComponent();
      
      const lapBadge = wrapper.find('.lap-badge--idle');
      expect(lapBadge.exists()).toBe(true);
      expect(lapBadge.text()).toContain('Waiting for race');
    });

    it('shows finish marker', () => {
      wrapper = mountComponent();
      
      const finishMarker = wrapper.find('.finish-marker');
      expect(finishMarker.exists()).toBe(true);
      expect(finishMarker.text()).toBe('FINISH');
    });

    it('has 10 empty lanes at start', () => {
      wrapper = mountComponent();
      
      const emptyLanes = wrapper.findAll('.lane--empty');
      expect(emptyLanes).toHaveLength(10);
    });
  });

  describe('with race program', () => {
    beforeEach(() => {
      store.dispatch('horses/generateHorses');
      store.dispatch('race/generateProgram');
    });

    it('displays current lap info', () => {
      wrapper = mountComponent();
      
      const lapBadge = wrapper.find('.lap-badge:not(.lap-badge--idle)');
      expect(lapBadge.exists()).toBe(true);
      expect(lapBadge.text()).toContain('1st Lap');
      expect(lapBadge.text()).toContain('1200m');
    });

    it('renders 10 horse lanes', () => {
      wrapper = mountComponent();
      
      const lanes = wrapper.findAll('.lane:not(.lane--empty)');
      expect(lanes).toHaveLength(10);
    });

    it('renders horse icons', () => {
      wrapper = mountComponent();
      
      const horses = wrapper.findAll('.horse');
      expect(horses).toHaveLength(10);
    });

    it('lanes have numbers', () => {
      wrapper = mountComponent();
      
      const numbers = wrapper.findAll('.lane__number');
      expect(numbers).toHaveLength(10);
      
      numbers.forEach((num, idx) => {
        expect(num.text()).toBe(String(idx + 1));
      });
    });

    it('horse icons have correct color', () => {
      wrapper = mountComponent();
      
      const horses = wrapper.findAll('.horse');
      const currentRound = store.getters['race/currentRoundInfo'];
      
      horses.forEach((horse, idx) => {
        const paths = horse.findAll('path[fill]');
        const expectedColor = currentRound.horses[idx].color.hex;
        const hasColor = paths.some(p => p.attributes('fill') === expectedColor);
        expect(hasColor).toBe(true);
      });
    });
  });

  describe('horse positioning', () => {
    beforeEach(() => {
      store.dispatch('horses/generateHorses');
      store.dispatch('race/generateProgram');
      store.commit('race/INIT_RACE_PROGRESS');
    });

    it('horses start at position 0', () => {
      wrapper = mountComponent();
      
      const horses = wrapper.findAll('.horse');
      horses.forEach(horse => {
        const style = horse.attributes('style');
        expect(style).toContain('left');
        expect(style).toContain('0%');
      });
    });

    it('horse position updates with progress', async () => {
      const currentRound = store.getters['race/currentRoundInfo'];
      const testHorse = currentRound.horses[0];
      
      store.commit('race/UPDATE_HORSE_PROGRESS', {
        horseId: testHorse.id,
        position: 50,
        finished: false,
        finishTime: null
      });
      
      wrapper = mountComponent();
      await wrapper.vm.$nextTick();
      
      const firstHorse = wrapper.find('.horse');
      const style = firstHorse.attributes('style');
      expect(style).toContain('50%');
    });
  });

  describe('formatLapLabel function', () => {
    beforeEach(() => {
      store.dispatch('horses/generateHorses');
      store.dispatch('race/generateProgram');
    });

    it('formats lap 1 as 1st Lap', () => {
      wrapper = mountComponent();
      const text = wrapper.find('.lap-badge').text();
      expect(text).toContain('1st Lap');
    });
  });
});
