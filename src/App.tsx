/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell,
  Legend
} from 'recharts';
import { 
  MessageSquare, 
  TrendingUp, 
  ThumbsUp, 
  ThumbsDown, 
  Minus,
  PieChart as PieIcon,
  Filter,
  CheckCircle2,
  AlertCircle,
  Lightbulb
} from 'lucide-react';
import { RAW_DATA, TOTAL_COMMENTS_COUNT } from './lib/data';
import { classifySentiment, getTopKeywords } from './lib/sentiment';
import type { CommentData } from './lib/sentiment';
import { cn } from './lib/utils';
import { SENTIMENT_HEX_COLORS, sentimentClass } from './lib/constants';
import { computeSentimentStats } from './lib/stats';
import { StatCard } from './components/StatCard';
import { InsightItem } from './components/InsightItem';
import { KeywordSection } from './components/KeywordSection';

const FILTER_OPTIONS = ['all', 'positive', 'negative', 'neutral'] as const;
type FilterType = (typeof FILTER_OPTIONS)[number];

export default function App() {
  const [filter, setFilter] = useState<FilterType>('all');

  const analyzedData = useMemo(() => {
    return RAW_DATA.map(item => ({
      text: item.text,
      sentiment: classifySentiment(item.text, item.sentiment)
    })) as CommentData[];
  }, []);

  const { stats, groups } = useMemo(
    () => computeSentimentStats(analyzedData, TOTAL_COMMENTS_COUNT),
    [analyzedData],
  );

  const chartData = (['positive', 'negative', 'neutral'] as const).map(s => ({
    name: s.charAt(0).toUpperCase() + s.slice(1),
    value: stats.counts[s],
    color: SENTIMENT_HEX_COLORS[s],
  }));

  const filteredComments = analyzedData
    .filter(d => filter === 'all' || d.sentiment === filter)
    .slice(0, 8);

  const topKeywords = {
    positive: getTopKeywords(groups.positive, 5),
    negative: getTopKeywords(groups.negative, 5),
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header section */}
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-6">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-900 uppercase">
              Sentiment Analysis of Youtube Comments
            </h1>
            <p className="text-slate-500 mt-2 flex items-center gap-2">
              <MessageSquare className="w-4 h-4" />
              Comprehensive analysis of public perception and brand campaign feedback
            </p>
          </div>
          <div className="bg-white px-6 py-3 rounded-2xl shadow-sm border border-slate-100 text-center">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest block">Total Comments</span>
            <span className="text-3xl font-bold text-indigo-600">
              {TOTAL_COMMENTS_COUNT.toLocaleString()}
            </span>
          </div>
        </header>

        {/* Overview Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <StatCard 
            title="Positive Feedback" 
            value={stats.counts.positive.toLocaleString()} 
            percentage={`${stats.percentages.positive}%`}
            icon={<ThumbsUp className={sentimentClass('positive', 'iconText')} />}
            color={sentimentClass('positive', 'border')}
          />
          <StatCard 
            title="Negative Sentiment" 
            value={stats.counts.negative.toLocaleString()} 
            percentage={`${stats.percentages.negative}%`}
            icon={<ThumbsDown className={sentimentClass('negative', 'iconText')} />}
            color={sentimentClass('negative', 'border')}
          />
          <StatCard 
            title="Neutral/Inquisitive" 
            value={stats.counts.neutral.toLocaleString()} 
            percentage={`${stats.percentages.neutral}%`}
            icon={<Minus className={sentimentClass('neutral', 'iconText')} />}
            color={sentimentClass('neutral', 'border')}
          />
        </div>

        {/* Visualizations Section */}
        <section className="flex justify-center">
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 w-full max-w-2xl">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <PieIcon className="w-5 h-5 text-indigo-500" />
                Sentiment Distribution
              </h2>
              <span className={cn(
                "px-3 py-1 rounded-full text-xs font-bold uppercase",
                sentimentClass(stats.dominant, 'badge'),
              )}>
                Dominant: {stats.dominant}
              </span>
            </div>
            <div className="h-[350px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={80}
                    outerRadius={120}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                    formatter={(value: number) => value.toLocaleString()}
                  />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>

        {/* Examples Section */}
        <section className="space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <h2 className="text-2xl font-bold">Example Comments</h2>
            <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0">
              <Filter className="w-4 h-4 text-slate-400 hidden md:block" />
              {FILTER_OPTIONS.map((t) => (
                <button
                  key={t}
                  onClick={() => setFilter(t)}
                  className={cn(
                    "px-4 py-2 rounded-full text-sm font-medium transition-all shrink-0",
                    filter === t 
                      ? "bg-indigo-600 text-white shadow-md shadow-indigo-200" 
                      : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200"
                  )}
                >
                  {t.charAt(0).toUpperCase() + t.slice(1)}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <AnimatePresence mode="popLayout">
              {filteredComments.map((comment, i) => (
                <motion.div
                  key={comment.text}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ delay: i * 0.05 }}
                  className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow flex gap-4"
                >
                  <div className={cn(
                    "w-1 h-full rounded-full shrink-0",
                    sentimentClass(comment.sentiment, 'sidebar'),
                  )} />
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <span className={cn(
                        "text-[10px] uppercase font-bold px-2 py-0.5 rounded",
                        sentimentClass(comment.sentiment, 'badgeSmall'),
                      )}>
                        {comment.sentiment}
                      </span>
                    </div>
                    <p className="text-slate-700 text-sm leading-relaxed italic">
                      "{comment.text}"
                    </p>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </section>

        {/* Insights & Themes */}
        <section className="bg-gradient-to-br from-indigo-700 to-indigo-900 rounded-[2.5rem] p-8 md:p-12 text-white shadow-xl overflow-hidden relative">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -mr-32 -mt-32 blur-3xl" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-indigo-400/10 rounded-full -ml-32 -mb-32 blur-3xl" />
          
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-12">
            <div className="space-y-6">
              <h2 className="text-3xl font-bold flex items-center gap-3">
                <Lightbulb className="w-8 h-8 text-yellow-300" />
                Strategic Insights
              </h2>
              <div className="space-y-4">
                <InsightItem 
                  icon={<CheckCircle2 className="text-green-400" />}
                  title="Audience Reception"
                  desc={`Overall public sentiment is predominantly ${stats.dominant}. The campaign has successfully engaged users with its technical depth and transparency.`}
                />
                <InsightItem 
                  icon={<AlertCircle className="text-amber-400" />}
                  title="Pricing Friction"
                  desc="High cost and hardware requirements (especially for high-end tech) remains the primary driver of negative sentiment among budget-conscious viewers."
                />
                <InsightItem 
                  icon={<TrendingUp className="text-blue-400" />}
                  title="Key Opportunity"
                  desc="Focusing on 'budget alternatives' and 'value-oriented tech' can capture the secondary, more cautious audience segments mentioned in several comments."
                />
              </div>
            </div>

            <div className="space-y-8">
              <KeywordSection
                title="Positive Themes"
                icon={<ThumbsUp className="w-5 h-5 text-green-400" />}
                keywords={topKeywords.positive}
              />
              <KeywordSection
                title="Negative Themes"
                icon={<ThumbsDown className="w-5 h-5 text-red-400" />}
                keywords={topKeywords.negative}
              />
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="text-center text-slate-400 text-xs py-8">
          Dataset Analysis &bull; {TOTAL_COMMENTS_COUNT.toLocaleString()} Records Processed &bull; YouTube Sentiment Analysis Dashboard
        </footer>
      </div>
    </div>
  );
}
