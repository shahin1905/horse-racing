import { describe, it, expect } from 'vitest';
import {
  getOrdinalSuffix,
  getRandomInt,
  shuffleArray,
  selectRandomItems,
  calculateRaceTime,
} from '@/utils/helpers';

describe('Helper Functions', () => {

  describe('getOrdinalSuffix', () => {
    it('returns "st" for 1', () => {
      expect(getOrdinalSuffix(1)).toBe('st');
    });

    it('returns "nd" for 2', () => {
      expect(getOrdinalSuffix(2)).toBe('nd');
    });

    it('returns "rd" for 3', () => {
      expect(getOrdinalSuffix(3)).toBe('rd');
    });

    it('returns "th" for 4 and above', () => {
      expect(getOrdinalSuffix(4)).toBe('th');
      expect(getOrdinalSuffix(5)).toBe('th');
      expect(getOrdinalSuffix(6)).toBe('th');
      expect(getOrdinalSuffix(10)).toBe('th');
    });
  });
  
  describe('getRandomInt', () => {
    it('returns number in range', () => {
      for (let i = 0; i < 100; i++) {
        const result = getRandomInt(1, 10);
        expect(result).toBeGreaterThanOrEqual(1);
        expect(result).toBeLessThanOrEqual(10);
      }
    });

    it('returns min if min equals max', () => {
      const result = getRandomInt(5, 5);
      expect(result).toBe(5);
    });

    it('returns integer value', () => {
      const result = getRandomInt(1, 100);
      expect(Number.isInteger(result)).toBe(true);
    });
  });

  describe('shuffleArray', () => {
    it('returns same length array', () => {
      const input = [1, 2, 3, 4, 5];
      const result = shuffleArray(input);
      expect(result).toHaveLength(input.length);
    });

    it('has all original items', () => {
      const input = [1, 2, 3, 4, 5];
      const result = shuffleArray(input);
      
      input.forEach(item => {
        expect(result).toContain(item);
      });
    });

    it('doesnt modify original', () => {
      const input = [1, 2, 3, 4, 5];
      const copy = [...input];
      shuffleArray(input);
      expect(input).toEqual(copy);
    });

    it('returns new array', () => {
      const input = [1, 2, 3];
      const result = shuffleArray(input);
      expect(result).not.toBe(input);
    });
  });

  describe('selectRandomItems', () => {
    it('returns correct count', () => {
      const input = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
      const result = selectRandomItems(input, 5);
      expect(result).toHaveLength(5);
    });

    it('items are unique', () => {
      const input = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
      const result = selectRandomItems(input, 5);
      const unique = new Set(result);
      expect(unique.size).toBe(5);
    });

    it('only has items from source', () => {
      const input = [1, 2, 3, 4, 5];
      const result = selectRandomItems(input, 3);
      
      result.forEach(item => {
        expect(input).toContain(item);
      });
    });

    it('returns all when count = length', () => {
      const input = [1, 2, 3];
      const result = selectRandomItems(input, 3);
      expect(result).toHaveLength(3);
    });
  });

  describe('calculateRaceTime', () => {
    it('returns positive num', () => {
      const time = calculateRaceTime(50, 1200);
      expect(time).toBeGreaterThan(0);
    });

    it('higher condition = faster time usually', () => {
      let fasterCount = 0;
      
      for (let i = 0; i < 50; i++) {
        const fastHorse = calculateRaceTime(90, 1200);
        const slowHorse = calculateRaceTime(30, 1200);
        if (fastHorse < slowHorse) fasterCount++;
      }
      
      expect(fasterCount).toBeGreaterThan(35);
    });

    it('longer dist takes more time', () => {
      let longerCount = 0;
      
      for (let i = 0; i < 50; i++) {
        const short = calculateRaceTime(50, 1200);
        const long = calculateRaceTime(50, 2200);
        if (long > short) longerCount++;
      }
      
      expect(longerCount).toBeGreaterThan(40);
    });

    it('returns integer', () => {
      const time = calculateRaceTime(50, 1200);
      expect(Number.isInteger(time)).toBe(true);
    });
  });
});
