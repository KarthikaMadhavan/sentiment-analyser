import React from 'react';

interface InsightItemProps {
  icon: React.ReactNode;
  title: string;
  desc: string;
}

export function InsightItem({ icon, title, desc }: InsightItemProps) {
  return (
    <div className="flex gap-4 items-start bg-white/5 p-4 rounded-2xl border border-white/5 hover:bg-white/10 transition-colors">
      <div className="mt-1">{icon}</div>
      <div>
        <h4 className="font-bold text-indigo-100">{title}</h4>
        <p className="text-indigo-200/80 text-sm leading-relaxed mt-1">{desc}</p>
      </div>
    </div>
  );
}
