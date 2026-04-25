// calc.test.js — Tests for calculator language
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { calc, createSession } from './calc.js';

describe('arithmetic', () => {
  it('addition', () => assert.strictEqual(calc('2 + 3'), 5));
  it('subtraction', () => assert.strictEqual(calc('10 - 4'), 6));
  it('multiplication', () => assert.strictEqual(calc('3 * 7'), 21));
  it('division', () => assert.strictEqual(calc('20 / 4'), 5));
  it('modulo', () => assert.strictEqual(calc('17 % 5'), 2));
  it('power', () => assert.strictEqual(calc('2 ** 10'), 1024));
  it('precedence', () => assert.strictEqual(calc('2 + 3 * 4'), 14));
  it('parentheses', () => assert.strictEqual(calc('(2 + 3) * 4'), 20));
  it('negative', () => assert.strictEqual(calc('-5 + 3'), -2));
  it('float', () => assert.strictEqual(calc('1.5 + 2.5'), 4));
});

describe('math functions', () => {
  it('abs', () => assert.strictEqual(calc('abs(-5)'), 5));
  it('sqrt', () => assert.strictEqual(calc('sqrt(16)'), 4));
  it('sin(0)', () => assert.strictEqual(calc('sin(0)'), 0));
  it('cos(0)', () => assert.strictEqual(calc('cos(0)'), 1));
  it('floor', () => assert.strictEqual(calc('floor(3.7)'), 3));
  it('ceil', () => assert.strictEqual(calc('ceil(3.2)'), 4));
  it('round', () => assert.strictEqual(calc('round(3.5)'), 4));
  it('min', () => assert.strictEqual(calc('min(3, 7)'), 3));
  it('max', () => assert.strictEqual(calc('max(3, 7)'), 7));
});

describe('variables', () => {
  it('let binding', () => assert.strictEqual(calc('let x = 42'), 42));
});

describe('session (stateful)', () => {
  it('persists variables across evaluations', () => {
    const s = createSession();
    s.eval('let x = 100');
    assert.strictEqual(s.eval('x + 50'), 150);
  });
});
