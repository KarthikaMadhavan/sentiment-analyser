export type SentimentType = 'positive' | 'negative' | 'neutral';

export const SENTIMENT_TYPES: SentimentType[] = ['positive', 'negative', 'neutral'];

export const SENTIMENT_HEX_COLORS: Record<SentimentType, string> = {
  positive: '#22c55e',
  negative: '#ef4444',
  neutral: '#94a3b8',
};

type SentimentStyleVariant = 'badge' | 'badgeSmall' | 'sidebar' | 'border' | 'iconText';

const SENTIMENT_CLASS_MAP: Record<SentimentStyleVariant, Record<SentimentType, string>> = {
  badge: {
    positive: 'bg-green-100 text-green-700',
    negative: 'bg-red-100 text-red-700',
    neutral: 'bg-slate-100 text-slate-700',
  },
  badgeSmall: {
    positive: 'bg-green-50 text-green-700',
    negative: 'bg-red-50 text-red-700',
    neutral: 'bg-slate-100 text-slate-600',
  },
  sidebar: {
    positive: 'bg-green-500',
    negative: 'bg-red-500',
    neutral: 'bg-slate-300',
  },
  border: {
    positive: 'border-l-4 border-green-500',
    negative: 'border-l-4 border-red-500',
    neutral: 'border-l-4 border-slate-400',
  },
  iconText: {
    positive: 'text-green-500',
    negative: 'text-red-500',
    neutral: 'text-slate-400',
  },
};

export function sentimentClass(sentiment: SentimentType, variant: SentimentStyleVariant): string {
  return SENTIMENT_CLASS_MAP[variant][sentiment];
}
