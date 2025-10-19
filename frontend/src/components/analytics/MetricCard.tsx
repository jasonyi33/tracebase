import React from 'react';

interface MetricCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: React.ReactNode;
  colorClass?: string;
}

const MetricCard: React.FC<MetricCardProps> = ({ 
  title, 
  value, 
  subtitle,
  icon,
  colorClass = 'bg-blue-500'
}) => (
  <div className="bg-white rounded-lg shadow p-6">
    <div className="flex items-center">
      {icon && (
        <div className={`rounded-full p-3 ${colorClass} text-white mr-4`}>
          {icon}
        </div>
      )}
      <div>
        <p className="text-sm font-medium text-gray-600">{title}</p>
        <p className="mt-1 text-3xl font-semibold">{value}</p>
        {subtitle && <p className="text-sm text-gray-500 mt-1">{subtitle}</p>}
      </div>
    </div>
  </div>
);

export default MetricCard;