import React from 'react';

interface KeywordSectionProps {
  title: string;
  icon: React.ReactNode;
  keywords: { word: string; count: number }[];
}

export function KeywordSection({ title, icon, keywords }: KeywordSectionProps) {
  return (
    <div>
      <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
        {icon}
        {title}
      </h3>
      <div className="flex flex-wrap gap-2">
        {keywords.map(kw => (
          <span
            key={kw.word}
            className="px-4 py-1.5 bg-white/10 hover:bg-white/20 rounded-lg border border-white/10 transition-colors text-sm"
          >
            {kw.word} ({kw.count})
          </span>
        ))}
      </div>
    </div>
  );
}
