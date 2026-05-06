const StatCard = ({ title, value, icon: Icon, colorClass }) => {
  return (
    <div className="flex items-center gap-4 rounded-xl border border-slate-100 bg-white p-6 shadow-sm">
      <div className={`rounded-lg p-4 ${colorClass}`}>
        <Icon className="h-6 w-6" />
      </div>
      <div>
        <h3 className="text-sm font-medium text-slate-500">{title}</h3>
        <p className="text-2xl font-bold text-slate-900">{value}</p>
      </div>
    </div>
  );
};

export default StatCard;
