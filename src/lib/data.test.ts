import { describe, it, expect } from 'vitest';
import { RAW_DATA, TOTAL_COMMENTS_COUNT } from './data';

describe('RAW_DATA', () => {
  it('is a non-empty array', () => {
    expect(Array.isArray(RAW_DATA)).toBe(true);
    expect(RAW_DATA.length).toBeGreaterThan(0);
  });

  it('each entry has a non-empty text field', () => {
    RAW_DATA.forEach((item, idx) => {
      expect(item.text, `item ${idx} missing text`).toBeDefined();
      expect(typeof item.text).toBe('string');
      expect(item.text.length).toBeGreaterThan(0);
    });
  });

  it('each entry has a valid sentiment label', () => {
    const validSentiments = ['positive', 'negative', 'neutral'];
    RAW_DATA.forEach((item, idx) => {
      expect(validSentiments, `item ${idx} has invalid sentiment "${item.sentiment}"`)
        .toContain(item.sentiment);
    });
  });

  it('contains all three sentiment categories', () => {
    const sentiments = new Set(RAW_DATA.map(d => d.sentiment));
    expect(sentiments.has('positive')).toBe(true);
    expect(sentiments.has('negative')).toBe(true);
    expect(sentiments.has('neutral')).toBe(true);
  });
});

describe('TOTAL_COMMENTS_COUNT', () => {
  it('is a positive number', () => {
    expect(typeof TOTAL_COMMENTS_COUNT).toBe('number');
    expect(TOTAL_COMMENTS_COUNT).toBeGreaterThan(0);
  });

  it('is greater than or equal to RAW_DATA length', () => {
    expect(TOTAL_COMMENTS_COUNT).toBeGreaterThanOrEqual(RAW_DATA.length);
  });
});
