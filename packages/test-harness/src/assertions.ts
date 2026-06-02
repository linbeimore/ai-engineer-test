export function expect(value: any) {
  return {
    toBe(expected: any) {
      if (value !== expected) {
        throw new Error(`Expected ${JSON.stringify(value)} to be ${JSON.stringify(expected)}`);
      }
    },
    toEqual(expected: any) {
      const valStr = JSON.stringify(value);
      const expStr = JSON.stringify(expected);
      if (valStr !== expStr) {
        throw new Error(`Expected ${valStr} to equal ${expStr}`);
      }
    },
    toContain(item: any) {
      if (Array.isArray(value)) {
        if (!value.includes(item)) {
          throw new Error(`Expected array to contain ${JSON.stringify(item)}`);
        }
      } else if (typeof value === 'string') {
        if (!value.includes(item)) {
          throw new Error(`Expected string to contain "${item}"`);
        }
      }
    },
    toBeDefined() {
      if (value === undefined) {
        throw new Error(`Expected value to be defined, got undefined`);
      }
    },
    toBeGreaterThan(expected: number) {
      if (!(value > expected)) {
        throw new Error(`Expected ${value} to be greater than ${expected}`);
      }
    },
    toThrow() {
      if (typeof value !== 'function') {
        throw new Error('Expected a function');
      }
      try {
        value();
        throw new Error('Expected function to throw');
      } catch (e: any) {
        if (e.message === 'Expected function to throw') throw e;
      }
    },
  };
}
