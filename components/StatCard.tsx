
import React from 'react';

interface StatCardProps {
  label: string;
  value: string | number;
  icon?: React.ReactNode;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  color?: string;
}

const StatCard: React.FC<StatCardProps> = ({ label, value, icon, trend, color = "blue" }) => {
  const colorMap: Record<string, string> = {
    blue: "text-blue-600 bg-blue-50 border-blue-100",
    green: "text-emerald-600 bg-emerald-50 border-emerald-100",
    red: "text-rose-600 bg-rose-50 border-rose-100",
    orange: "text-amber-600 bg-amber-50 border-amber-100",
  };

  return (
    <div className={`p-5 rounded-xl border bg-white shadow-sm flex items-center gap-4`}>
      {icon && (
        <div className={`p-3 rounded-lg ${colorMap[color] || colorMap.blue}`}>
          {icon}
        </div>
      )}
      <div>
        <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">{label}</p>
        <h3 className="text-2xl font-bold text-slate-900">{value}</h3>
        {trend && (
          <p className={`text-xs mt-1 ${trend.isPositive ? 'text-emerald-600' : 'text-rose-600'}`}>
            {trend.isPositive ? '↑' : '↓'} {Math.abs(trend.value)}% from last scan
          </p>
        )}
      </div>
    </div>
  );
};

export default StatCard;
