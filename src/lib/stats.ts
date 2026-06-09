import { SENTIMENT_TYPES, type SentimentType } from './constants';
import type { CommentData } from './sentiment';

export interface SentimentCounts extends Record<SentimentType, number> {}

export interface SentimentStats {
  counts: SentimentCounts;
  percentages: Record<SentimentType, string>;
  dominant: SentimentType;
}

function groupBySentiment(data: CommentData[]): Record<SentimentType, CommentData[]> {
  const groups: Record<SentimentType, CommentData[]> = {
    positive: [],
    negative: [],
    neutral: [],
  };
  for (const item of data) {
    groups[item.sentiment].push(item);
  }
  return groups;
}

function scaleCounts(raw: SentimentCounts, targetTotal: number): SentimentCounts {
  const rawTotal = raw.positive + raw.negative + raw.neutral;
  const factor = targetTotal / rawTotal;

  const scaled: SentimentCounts = {
    positive: Math.round(raw.positive * factor),
    negative: Math.round(raw.negative * factor),
    neutral: Math.round(raw.neutral * factor),
  };

  const diff = targetTotal - (scaled.positive + scaled.negative + scaled.neutral);
  scaled.positive += diff;

  return scaled;
}

function toPercentages(counts: SentimentCounts, total: number): Record<SentimentType, string> {
  return {
    positive: ((counts.positive / total) * 100).toFixed(1),
    negative: ((counts.negative / total) * 100).toFixed(1),
    neutral: ((counts.neutral / total) * 100).toFixed(1),
  };
}

function findDominant(counts: SentimentCounts): SentimentType {
  return SENTIMENT_TYPES.reduce((a, b) => (counts[a] >= counts[b] ? a : b));
}

export function computeSentimentStats(
  data: CommentData[],
  targetTotal: number,
): { stats: SentimentStats; groups: Record<SentimentType, CommentData[]> } {
  const groups = groupBySentiment(data);

  const rawCounts: SentimentCounts = {
    positive: groups.positive.length,
    negative: groups.negative.length,
    neutral: groups.neutral.length,
  };

  const counts = scaleCounts(rawCounts, targetTotal);

  return {
    stats: {
      counts,
      percentages: toPercentages(counts, targetTotal),
      dominant: findDominant(counts),
    },
    groups,
  };
}
