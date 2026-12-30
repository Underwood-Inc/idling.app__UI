import {
  radioRequestPriorityPreempts,
  radioRequestPriorityRank,
} from './radioRequestPriorityCatalog';

describe('radioRequestPriorityCatalog', () => {
  test('when a user action arrives, it outranks account restore and catalog checks', () => {
    expect(radioRequestPriorityRank('user')).toBeGreaterThan(radioRequestPriorityRank('session'));
    expect(radioRequestPriorityRank('session')).toBeGreaterThan(
      radioRequestPriorityRank('background')
    );
    expect(radioRequestPriorityPreempts('user', 'session')).toBe(true);
    expect(radioRequestPriorityPreempts('user', 'background')).toBe(true);
    expect(radioRequestPriorityPreempts('session', 'background')).toBe(true);
    expect(radioRequestPriorityPreempts('session', 'user')).toBe(false);
    expect(radioRequestPriorityPreempts('background', 'user')).toBe(false);
    expect(radioRequestPriorityPreempts('user', 'user')).toBe(false);
  });
});
