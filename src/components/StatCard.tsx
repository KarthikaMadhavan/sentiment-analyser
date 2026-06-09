import React from 'react';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';

interface StatCardProps {
  title: string;
  value: string;
  percentage: string;
  icon: React.ReactNode;
  color: string;
}

export function StatCard({ title, value, percentage, icon, color }: StatCardProps) {
  return (
    <motion.div
      whileHover={{ y: -4 }}
      className={cn('bg-white p-6 rounded-3xl shadow-sm border border-slate-100', color)}
    >
      <div className="flex items-center justify-between mb-4">
        <div className="p-2 bg-slate-50 rounded-xl">{icon}</div>
        <span className="text-xs font-bold text-slate-400 bg-slate-50 px-2 py-1 rounded-lg">
          {percentage}
        </span>
      </div>
      <h3 className="text-sm font-medium text-slate-500 mb-1">{title}</h3>
      <div className="text-2xl font-bold text-slate-900">{value}</div>
    </motion.div>
  );
}
