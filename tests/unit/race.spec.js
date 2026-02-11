import { describe, it, expect, beforeEach } from 'vitest';
import { createStore } from 'vuex';
import raceModule from '@/store/modules/race';
import horsesModule from '@/store/modules/horses';
import { 
  TOTAL_ROUNDS, 
  ROUND_DISTANCES, 
  HORSES_PER_RACE,
  RACE_STATUS 
} from '@/constants';

function createTestStore() {
  return createStore({
    modules: {
      race: { ...raceModule, namespaced: true },
      horses: { ...horsesModule, namespaced: true }
    }
  });
}

describe('Race Store Module', () => {
  let store;

  beforeEach(() => {
    store = createTestStore();
    store.dispatch('horses/generateHorses');
  });

  describe('initial state', () => {
    it('has empty program', () => {
      expect(store.state.race.program).toEqual([]);
    });

    it('status is IDLE', () => {
      expect(store.state.race.raceStatus).toBe(RACE_STATUS.IDLE);
    });

    it('starts at round 0', () => {
      expect(store.state.race.currentRound).toBe(0);
    });
  });

  describe('generateProgram action', () => {
    beforeEach(() => {
      store.dispatch('race/generateProgram');
    });

    it('creates 6 rounds', () => {
      const program = store.getters['race/raceProgram'];
      expect(program).toHaveLength(TOTAL_ROUNDS);
    });

    it('each round has 10 horses', () => {
      const program = store.getters['race/raceProgram'];
      program.forEach(round => {
        expect(round.horses).toHaveLength(HORSES_PER_RACE);
      });
    });

    it('distances match spec', () => {
      const program = store.getters['race/raceProgram'];
      const expectedDistances = [1200, 1400, 1600, 1800, 2000, 2200];
      
      program.forEach((round, idx) => {
        expect(round.distance).toBe(expectedDistances[idx]);
      });
    });

    it('round has correct metadata', () => {
      const program = store.getters['race/raceProgram'];
      
      program.forEach((round, idx) => {
        expect(round.roundIndex).toBe(idx);
        expect(round.roundNumber).toBe(idx + 1);
        expect(round.distance).toBe(ROUND_DISTANCES[idx]);
      });
    });

    it('horses have lane 1-10', () => {
      const program = store.getters['race/raceProgram'];
      
      program.forEach(round => {
        const lanes = round.horses.map(h => h.lane);
        expect(lanes).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
      });
    });

    it('sets status to READY', () => {
      expect(store.getters['race/raceStatus']).toBe(RACE_STATUS.READY);
    });
  });

  describe('race getters', () => {
    it('isProgramReady false at start', () => {
      const freshStore = createTestStore();
      expect(freshStore.getters['race/isProgramReady']).toBe(false);
    });

    it('isProgramReady true after gen', () => {
      store.dispatch('race/generateProgram');
      expect(store.getters['race/isProgramReady']).toBe(true);
    });

    it('currentRoundInfo returns first round', () => {
      store.dispatch('race/generateProgram');
      
      const info = store.getters['race/currentRoundInfo'];
      expect(info.roundIndex).toBe(0);
      expect(info.roundNumber).toBe(1);
      expect(info.distance).toBe(1200);
    });

    it('isAllRoundsCompleted false initially', () => {
      store.dispatch('race/generateProgram');
      expect(store.getters['race/isAllRoundsCompleted']).toBe(false);
    });
  });

  describe('race mutations', () => {
    beforeEach(() => {
      store.dispatch('race/generateProgram');
    });

    it('SET_RACE_STATUS updates status', () => {
      store.commit('race/SET_RACE_STATUS', RACE_STATUS.RUNNING);
      expect(store.state.race.raceStatus).toBe(RACE_STATUS.RUNNING);
    });

    it('INIT_RACE_PROGRESS creates progress for horses', () => {
      store.commit('race/INIT_RACE_PROGRESS');
      
      const progress = store.getters['race/raceProgress'];
      const currentRound = store.getters['race/currentRoundInfo'];
      
      currentRound.horses.forEach(horse => {
        expect(progress[horse.id]).toBeDefined();
        expect(progress[horse.id].position).toBe(0);
        expect(progress[horse.id].finished).toBe(false);
      });
    });

    it('UPDATE_HORSE_PROGRESS updates horse', () => {
      store.commit('race/INIT_RACE_PROGRESS');
      
      const currentRound = store.getters['race/currentRoundInfo'];
      const testHorse = currentRound.horses[0];
      
      store.commit('race/UPDATE_HORSE_PROGRESS', {
        horseId: testHorse.id,
        position: 50,
        finished: false,
        finishTime: null
      });
      
      const progress = store.getters['race/raceProgress'];
      expect(progress[testHorse.id].position).toBe(50);
    });

    it('NEXT_ROUND increments round', () => {
      expect(store.state.race.currentRound).toBe(0);
      
      store.commit('race/NEXT_ROUND');
      expect(store.state.race.currentRound).toBe(1);
    });

    it('RESET_RACE clears state', () => {
      store.commit('race/INIT_RACE_PROGRESS');
      store.commit('race/NEXT_ROUND');
      store.commit('race/RESET_RACE');
      
      expect(store.state.race.program).toEqual([]);
      expect(store.state.race.currentRound).toBe(0);
      expect(store.state.race.raceStatus).toBe(RACE_STATUS.IDLE);
      expect(store.state.race.results).toEqual([]);
    });
  });

  describe('results', () => {
    beforeEach(() => {
      store.dispatch('race/generateProgram');
    });

    it('ADD_ROUND_RESULTS stores results', () => {
      const mockResults = {
        roundIndex: 0,
        roundNumber: 1,
        distance: 1200,
        results: [
          { position: 1, horseId: 1, horseName: 'Test', time: 5000 }
        ]
      };
      
      store.commit('race/ADD_ROUND_RESULTS', mockResults);
      
      const allResults = store.getters['race/allResults'];
      expect(allResults).toHaveLength(1);
      expect(allResults[0].roundIndex).toBe(0);
    });
  });
});
