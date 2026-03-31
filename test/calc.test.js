import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { calc, createSession } from '../src/index.js';

const approx = (a, b) => Math.abs(a - b) < 0.0001;

describe('Arithmetic', () => {
  it('should add', () => assert.equal(calc('2 + 3'), 5));
  it('should subtract', () => assert.equal(calc('10 - 4'), 6));
  it('should multiply', () => assert.equal(calc('6 * 7'), 42));
  it('should divide', () => assert.equal(calc('15 / 3'), 5));
  it('should modulo', () => assert.equal(calc('17 % 5'), 2));
  it('should power', () => assert.equal(calc('2 ** 10'), 1024));
  it('should respect precedence', () => assert.equal(calc('2 + 3 * 4'), 14));
  it('should handle parens', () => assert.equal(calc('(2 + 3) * 4'), 20));
  it('should handle negative', () => assert.equal(calc('-5 + 3'), -2));
  it('should handle floats', () => assert.ok(approx(calc('0.1 + 0.2'), 0.3)));
});

describe('Comparison', () => {
  it('should compare', () => {
    assert.equal(calc('5 > 3'), true);
    assert.equal(calc('5 < 3'), false);
    assert.equal(calc('5 == 5'), true);
    assert.equal(calc('5 != 3'), true);
  });
  it('should handle logic', () => {
    assert.equal(calc('true && false'), false);
    assert.equal(calc('true || false'), true);
    assert.equal(calc('!false'), true);
  });
});

describe('Variables', () => {
  it('should define and use', () => {
    const s = createSession();
    s.eval('let x = 10');
    assert.equal(s.eval('x + 5'), 15);
  });
});

describe('Functions', () => {
  it('should define and call', () => {
    const s = createSession();
    s.eval('let double = fn(x) => x * 2');
    assert.equal(s.eval('double(5)'), 10);
  });
  it('should handle multi-param', () => {
    const s = createSession();
    s.eval('let add = fn(a, b) => a + b');
    assert.equal(s.eval('add(3, 4)'), 7);
  });
});

describe('Conditionals', () => {
  it('should evaluate if/else', () => {
    assert.equal(calc('if (5 > 3) 10 else 20'), 10);
    assert.equal(calc('if (5 < 3) 10 else 20'), 20);
  });
});

describe('Built-ins', () => {
  it('should use sqrt', () => assert.equal(calc('sqrt(16)'), 4));
  it('should use abs', () => assert.equal(calc('abs(-5)'), 5));
  it('should use PI', () => assert.ok(approx(calc('PI'), Math.PI)));
  it('should use min/max', () => {
    assert.equal(calc('min(3, 7)'), 3);
    assert.equal(calc('max(3, 7)'), 7);
  });
});

describe('Complex', () => {
  it('should handle nested expressions', () => {
    assert.equal(calc('(2 + 3) * (4 - 1) ** 2'), 45);
  });
  it('should handle chained calls', () => {
    assert.equal(calc('floor(3.7)'), 3);
  });
});
