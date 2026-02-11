import { describe, it, expect, beforeEach } from 'vitest';
import { createStore } from 'vuex';
import horsesModule from '@/store/modules/horses';
import { TOTAL_HORSES, HORSE_COLORS } from '@/constants';

function createTestStore() {
  return createStore({
    modules: {
      horses: { ...horsesModule, namespaced: true }
    }
  });
}

describe('Horses Store Module', () => {
  let store;

  beforeEach(() => {
    store = createTestStore();
  });

  describe('generateHorses action', () => {
    it('generates 20 horses', () => {
      store.dispatch('horses/generateHorses');
      
      const horses = store.getters['horses/allHorses'];
      expect(horses).toHaveLength(TOTAL_HORSES);
    });

    it('horse has all required props', () => {
      store.dispatch('horses/generateHorses');
      
      const horses = store.getters['horses/allHorses'];
      horses.forEach((horse, index) => {
        expect(horse).toHaveProperty('id');
        expect(horse).toHaveProperty('name');
        expect(horse).toHaveProperty('condition');
        expect(horse).toHaveProperty('color');
        expect(horse.id).toBe(index + 1);
      });
    });

    it('condition is between 1 and 100', () => {
      store.dispatch('horses/generateHorses');
      
      const horses = store.getters['horses/allHorses'];
      horses.forEach(horse => {
        expect(horse.condition).toBeGreaterThanOrEqual(1);
        expect(horse.condition).toBeLessThanOrEqual(100);
      });
    });

    it('horses have diffrent colors', () => {
      store.dispatch('horses/generateHorses');
      
      const horses = store.getters['horses/allHorses'];
      const colorNames = horses.map(h => h.color.name);
      const uniqueColors = new Set(colorNames);
      
      expect(uniqueColors.size).toBe(horses.length);
    });

    it('color has name and hex', () => {
      store.dispatch('horses/generateHorses');
      
      const horses = store.getters['horses/allHorses'];
      horses.forEach(horse => {
        expect(horse.color).toHaveProperty('name');
        expect(horse.color).toHaveProperty('hex');
        expect(horse.color.hex).toMatch(/^#[0-9A-Fa-f]{6}$/);
      });
    });
  });

  describe('getters', () => {
    it('isHorsesGenerated is false at start', () => {
      expect(store.getters['horses/isHorsesGenerated']).toBe(false);
    });

    it('isHorsesGenerated becomes true after generate', () => {
      store.dispatch('horses/generateHorses');
      expect(store.getters['horses/isHorsesGenerated']).toBe(true);
    });

    it('getHorseById returns the right horse', () => {
      store.dispatch('horses/generateHorses');
      
      const horse = store.getters['horses/getHorseById'](5);
      expect(horse).toBeDefined();
      expect(horse.id).toBe(5);
    });

    it('getHorseById returns undefind for bad id', () => {
      store.dispatch('horses/generateHorses');
      
      const horse = store.getters['horses/getHorseById'](999);
      expect(horse).toBeUndefined();
    });
  });
});
