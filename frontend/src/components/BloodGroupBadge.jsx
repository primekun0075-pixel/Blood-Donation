import clsx from 'clsx'

const BloodGroupBadge = ({ bloodGroup, size = 'md', showLabel = false }) => {
  const getBadgeColor = (group) => {
    const colors = {
      'A+': 'bg-red-100 text-red-800 border-red-200',
      'A-': 'bg-red-50 text-red-700 border-red-200',
      'B+': 'bg-blue-100 text-blue-800 border-blue-200',
      'B-': 'bg-blue-50 text-blue-700 border-blue-200',
      'AB+': 'bg-purple-100 text-purple-800 border-purple-200',
      'AB-': 'bg-purple-50 text-purple-700 border-purple-200',
      'O+': 'bg-green-100 text-green-800 border-green-200',
      'O-': 'bg-green-50 text-green-700 border-green-200',
    }
    return colors[group] || 'bg-gray-100 text-gray-800 border-gray-200'
  }

  const getSizeClasses = (size) => {
    const sizes = {
      sm: 'px-2 py-1 text-xs',
      md: 'px-3 py-1.5 text-sm',
      lg: 'px-4 py-2 text-base',
    }
    return sizes[size] || sizes.md
  }

  return (
    <span
      className={clsx(
        'inline-flex items-center justify-center font-bold rounded-full border',
        getBadgeColor(bloodGroup),
        getSizeClasses(size)
      )}
    >
      {bloodGroup}
      {showLabel && (
        <span className="ml-2 font-normal">
          {bloodGroup === 'O+' || bloodGroup === 'O-' ? 'Universal Donor' : 
           bloodGroup === 'AB+' ? 'Universal Recipient' : ''}
        </span>
      )}
    </span>
  )
}

export default BloodGroupBadge
