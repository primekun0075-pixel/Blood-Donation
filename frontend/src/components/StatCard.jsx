const StatCard = ({ 
  title, 
  value, 
  icon: Icon, 
  trend, 
  trendValue, 
  color = 'blue',
  loading = false 
}) => {
  const getColorClasses = (color) => {
    const colors = {
      blue: 'bg-blue-50 text-blue-600',
      green: 'bg-green-50 text-green-600',
      red: 'bg-red-50 text-red-600',
      yellow: 'bg-yellow-50 text-yellow-600',
      purple: 'bg-purple-50 text-purple-600',
    }
    return colors[color] || colors.blue
  }

  const getTrendColor = (trend) => {
    return trend === 'up' ? 'text-green-600' : 
           trend === 'down' ? 'text-red-600' : 'text-gray-600'
  }

  const getTrendIcon = (trend) => {
    return trend === 'up' ? '↑' : trend === 'down' ? '↓' : '→'
  }

  if (loading) {
    return (
      <div className="stat-card animate-pulse">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <div className="h-4 bg-gray-200 rounded w-20"></div>
            <div className="h-8 bg-gray-200 rounded w-16"></div>
          </div>
          <div className="h-12 w-12 bg-gray-200 rounded-lg"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="stat-card">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <p className="stat-card-title">{title}</p>
          <p className="stat-card-value">{value}</p>
          {trend && (
            <div className={`flex items-center space-x-1 text-sm ${getTrendColor(trend)}`}>
              <span>{getTrendIcon(trend)}</span>
              <span>{trendValue}</span>
            </div>
          )}
        </div>
        {Icon && (
          <div className={`p-3 rounded-lg ${getColorClasses(color)}`}>
            <Icon className="h-6 w-6" />
          </div>
        )}
      </div>
    </div>
  )
}

export default StatCard
