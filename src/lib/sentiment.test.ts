import { describe, it, expect } from 'vitest';
import { cleanText, processText, classifySentiment, getTopKeywords, CommentData } from './sentiment';

// ---------------------------------------------------------------------------
// cleanText
// ---------------------------------------------------------------------------
describe('cleanText', () => {
  it('converts text to lowercase', () => {
    expect(cleanText('HELLO WORLD')).toBe('hello world');
  });

  it('removes URLs', () => {
    expect(cleanText('visit https://example.com today')).toBe('visit today');
    expect(cleanText('check http://foo.bar/baz?q=1 out')).toBe('check');
  });

  it('removes emojis', () => {
    const result = cleanText('great product! \u{1F600}\u{1F680}');
    expect(result).not.toMatch(/[\u{1F600}-\u{1F6FF}]/u);
  });

  it('removes special characters and numbers', () => {
    expect(cleanText('price is $99.99!!!')).toBe('price');
    expect(cleanText('hello @user #tag')).toBe('hello user tag');
  });

  it('removes stopwords', () => {
    const result = cleanText('I am very happy with the product');
    expect(result).not.toContain('very');
    expect(result).not.toContain('the');
    expect(result).toContain('happy');
    expect(result).toContain('product');
  });

  it('handles empty string', () => {
    expect(cleanText('')).toBe('');
  });

  it('handles string with only stopwords', () => {
    expect(cleanText('I am is are the a an')).toBe('');
  });

  it('handles string with only special characters', () => {
    expect(cleanText('!@#$%^&*()')).toBe('');
  });

  it('collapses multiple spaces after cleaning', () => {
    const result = cleanText('hello     world');
    expect(result).toBe('hello world');
  });

  it('removes multiple URLs in one string', () => {
    const result = cleanText('see https://a.com and http://b.com here');
    expect(result).not.toContain('http');
  });
});

// ---------------------------------------------------------------------------
// processText
// ---------------------------------------------------------------------------
describe('processText', () => {
  it('returns tokens longer than 2 characters', () => {
    const tokens = processText('I am so happy today');
    tokens.forEach(t => expect(t.length).toBeGreaterThan(2));
  });

  it('filters out short tokens', () => {
    const tokens = processText('go to be at');
    expect(tokens).toEqual([]);
  });

  it('processes and cleans before tokenizing', () => {
    const tokens = processText('AMAZING product https://link.com here!');
    expect(tokens).toContain('amazing');
    expect(tokens).toContain('product');
    expect(tokens).not.toContain('https');
  });

  it('returns empty array for empty input', () => {
    expect(processText('')).toEqual([]);
  });

  it('handles text that results in only short words after cleaning', () => {
    expect(processText('I am ok')).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// classifySentiment
// ---------------------------------------------------------------------------
describe('classifySentiment', () => {
  describe('with existing labels', () => {
    it('returns positive for labels containing "pos"', () => {
      expect(classifySentiment('anything', 'positive')).toBe('positive');
      expect(classifySentiment('anything', 'Positive')).toBe('positive');
      expect(classifySentiment('anything', 'pos')).toBe('positive');
    });

    it('returns negative for labels containing "neg"', () => {
      expect(classifySentiment('anything', 'negative')).toBe('negative');
      expect(classifySentiment('anything', 'Negative')).toBe('negative');
      expect(classifySentiment('anything', 'neg')).toBe('negative');
    });

    it('returns neutral for unrecognized labels', () => {
      expect(classifySentiment('anything', 'neutral')).toBe('neutral');
      expect(classifySentiment('anything', 'unknown')).toBe('neutral');
      expect(classifySentiment('anything', '')).toBe('neutral');
    });

    it('label takes priority over text content', () => {
      expect(classifySentiment('terrible awful worst', 'positive')).toBe('positive');
      expect(classifySentiment('amazing great best', 'negative')).toBe('negative');
    });
  });

  describe('without labels (lexicon-based)', () => {
    it('classifies positive text correctly', () => {
      expect(classifySentiment('this product is great and amazing')).toBe('positive');
      expect(classifySentiment('I love this awesome product')).toBe('positive');
    });

    it('classifies negative text correctly', () => {
      expect(classifySentiment('this is terrible and awful')).toBe('negative');
      expect(classifySentiment('worst product ever, horrible experience')).toBe('negative');
    });

    it('classifies neutral text correctly', () => {
      expect(classifySentiment('the sky is blue today')).toBe('neutral');
    });

    it('handles mixed sentiment (net positive)', () => {
      expect(classifySentiment('great product but expensive')).toBe('neutral');
    });

    it('handles mixed sentiment (net negative)', () => {
      expect(classifySentiment('poor and broken quality')).toBe('negative');
    });

    it('handles empty text as neutral', () => {
      expect(classifySentiment('')).toBe('neutral');
    });

    it('handles text with no lexicon words as neutral', () => {
      expect(classifySentiment('the cat sat on the mat')).toBe('neutral');
    });

    it('is case insensitive', () => {
      expect(classifySentiment('GREAT AMAZING PRODUCT')).toBe('positive');
      expect(classifySentiment('TERRIBLE AWFUL PRODUCT')).toBe('negative');
    });
  });
});

// ---------------------------------------------------------------------------
// getTopKeywords
// ---------------------------------------------------------------------------
describe('getTopKeywords', () => {
  const comments: CommentData[] = [
    { text: 'great product love it great', sentiment: 'positive' },
    { text: 'great amazing service love', sentiment: 'positive' },
    { text: 'terrible product poor quality', sentiment: 'negative' },
  ];

  it('returns keywords sorted by frequency (descending)', () => {
    const keywords = getTopKeywords(comments);
    for (let i = 1; i < keywords.length; i++) {
      expect(keywords[i - 1].count).toBeGreaterThanOrEqual(keywords[i].count);
    }
  });

  it('respects the limit parameter', () => {
    const keywords = getTopKeywords(comments, 2);
    expect(keywords.length).toBeLessThanOrEqual(2);
  });

  it('uses default limit of 10', () => {
    const keywords = getTopKeywords(comments);
    expect(keywords.length).toBeLessThanOrEqual(10);
  });

  it('counts word frequency correctly', () => {
    const keywords = getTopKeywords(comments, 20);
    const greatEntry = keywords.find(k => k.word === 'great');
    expect(greatEntry).toBeDefined();
    expect(greatEntry!.count).toBe(3);
  });

  it('returns empty array for empty input', () => {
    expect(getTopKeywords([])).toEqual([]);
  });

  it('aggregates across multiple comments', () => {
    const keywords = getTopKeywords(comments, 20);
    const loveEntry = keywords.find(k => k.word === 'love');
    expect(loveEntry).toBeDefined();
    expect(loveEntry!.count).toBe(2);
  });

  it('only includes words longer than 2 characters', () => {
    const keywords = getTopKeywords(comments, 50);
    keywords.forEach(kw => {
      expect(kw.word.length).toBeGreaterThan(2);
    });
  });

  it('handles single comment', () => {
    const single: CommentData[] = [{ text: 'excellent brilliant work', sentiment: 'positive' }];
    const keywords = getTopKeywords(single);
    expect(keywords.length).toBeGreaterThan(0);
    expect(keywords.every(kw => kw.count === 1)).toBe(true);
  });
});
