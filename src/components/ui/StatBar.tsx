interface StatBarProps {
  label: string;
  value: number;
  maxValue: number;
  color?: string;
}

export const StatBar = ({ label, value, maxValue, color = '#4CAF50' }: StatBarProps) => {
  const percentage = (value / maxValue) * 100;
  
  const getColor = () => {
    if (percentage > 70) return color;
    if (percentage > 30) return '#FFA726';
    return '#EF5350';
  };
  
  return (
    <div className="mb-2">
      <div className="flex justify-between text-sm mb-1">
        <span className="font-medium">{label}</span>
        <span className="text-gray-600">{value}/{maxValue}</span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
        <div
          className="h-full transition-all duration-300 rounded-full"
          style={{
            width: `${Math.max(0, Math.min(100, percentage))}%`,
            backgroundColor: getColor(),
          }}
        />
      </div>
    </div>
  );
};
