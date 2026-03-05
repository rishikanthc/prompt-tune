import { describe, it, expect } from 'vitest';
import { parseSSELine, buildParamBody } from './client';

describe('parseSSELine', () => {
  it('parses a data line', () => {
    const result = parseSSELine('data: {"content":"hello"}');
    expect(result).toEqual({ content: 'hello' });
  });

  it('returns null for [DONE]', () => {
    expect(parseSSELine('data: [DONE]')).toBeNull();
  });

  it('returns null for empty lines', () => {
    expect(parseSSELine('')).toBeNull();
  });

  it('returns null for non-data lines', () => {
    expect(parseSSELine('event: message')).toBeNull();
  });

  it('returns null for malformed JSON', () => {
    expect(parseSSELine('data: {broken')).toBeNull();
  });
});

describe('buildParamBody', () => {
  it('includes all sampling parameters', () => {
    const params = {
      temperature: 0.8,
      top_p: 0.95,
      min_p: 0.05,
      top_k: 40,
      repeat_last_n: 64,
      frequency_penalty: 0.0,
      presence_penalty: 0.0,
      repeat_penalty: 1.1,
      dry_multiplier: 0.0,
      dry_base: 1.75,
      dry_allowed_length: 2,
    };
    const body = buildParamBody(params);
    expect(body.temperature).toBe(0.8);
    expect(body.top_k).toBe(40);
    expect(body.dry_multiplier).toBe(0.0);
    expect(body.repeat_penalty).toBe(1.1);
  });
});
