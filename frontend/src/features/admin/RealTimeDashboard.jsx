import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { inventoryAPI, donorAPI } from '../../services/api'
import { useAuth } from '../../contexts/AuthContext'
import { 
  MapPin, 
  Droplet, 
  Users, 
  Calendar,
  TrendingUp,
  Activity,
  RefreshCw,
  Filter
} from 'lucide-react'
import BloodGroupBadge from '../../components/BloodGroupBadge'
import { indianStates, getCitiesByState } from '../../data/indianLocations'

const RealTimeDashboard = () => {
  const { user } = useAuth()
  const [data, setData] = useState({
    inventory: [],
    camps: [],
    stats: {}
  })
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({
    state: '',
    city: ''
  })
  const [showFilters, setShowFilters] = useState(false)

  useEffect(() => {
    fetchAllData()
  }, [filters])

  const fetchAllData = async () => {
    setLoading(true)
    try {
      // Fetch inventory data
      const inventoryParams = {}
      if (filters.state) inventoryParams.state = filters.state
      if (filters.city) inventoryParams.city = filters.city
      
      const inventoryResponse = await inventoryAPI.getInventory(inventoryParams)
      
      // Fetch camps data
      const campsParams = {}
      if (filters.state) campsParams.state = filters.state
      if (filters.city) campsParams.city = filters.city
      
      const campsResponse = await donorAPI.getCamps(campsParams)
      
      setData({
        inventory: inventoryResponse.data?.inventory || [],
        camps: campsResponse.data?.camps || [],
        stats: inventoryResponse.data?.stats || {}
      })
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  const getLocationSummary = () => {
    const locations = {}
    
    // Group inventory by location
    data.inventory.forEach(item => {
      const key = `${item.city}, ${item.state}`
      if (!locations[key]) {
        locations[key] = {
          city: item.city,
          state: item.state,
          totalAvailable: 0,
          totalReserved: 0,
          bloodTypes: []
        }
      }
      locations[key].totalAvailable += item.available_units
      locations[key].totalReserved += item.units_reserved
      locations[key].bloodTypes.push(item)
    })
    
    // Count camps by location
    data.camps.forEach(camp => {
      const key = `${camp.city}, ${camp.state}`
      if (!locations[key]) {
        locations[key] = {
          city: camp.city,
          state: camp.state,
          totalAvailable: 0,
          totalReserved: 0,
          bloodTypes: [],
          campCount: 0
        }
      }
      locations[key].campCount = (locations[key].campCount || 0) + 1
    })
    
    return Object.values(locations)
  }

  const getCriticalLocations = () => {
    return getLocationSummary().filter(location => {
      const criticalBloodTypes = location.bloodTypes.filter(
        item => item.status_level === 'critical'
      )
      return criticalBloodTypes.length > 0
    })
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  const locationSummary = getLocationSummary()
  const criticalLocations = getCriticalLocations()

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-primary-600 to-primary-700 text-white rounded-lg p-6">
        <h1 className="text-2xl md:text-3xl font-bold mb-2">Real-Time Blood Bank Dashboard</h1>
        <p className="text-primary-100">
          Live overview of blood inventory, camps, and donations across all Indian locations
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-gray-900">Location Filters</h2>
          <div className="flex space-x-2">
            <button 
              className={`btn ${showFilters ? 'btn-primary' : 'btn-outline'} btn-sm`}
              onClick={() => setShowFilters(!showFilters)}
            >
              <Filter className="h-4 w-4 mr-2" />
              {showFilters ? 'Hide Filters' : 'Show Filters'}
            </button>
            <button className="btn btn-outline btn-sm" onClick={fetchAllData}>
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh Data
            </button>
          </div>
        </div>

        {showFilters && (
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  State
                </label>
                <select
                  value={filters.state}
                  onChange={(e) => {
                    setFilters(prev => ({ ...prev, state: e.target.value, city: '' }))
                  }}
                  className="input w-full"
                >
                  <option value="">All States</option>
                  {indianStates.map((state) => (
                    <option key={state.code} value={state.name}>
                      {state.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  City/District
                </label>
                <select
                  value={filters.city}
                  onChange={(e) => setFilters(prev => ({ ...prev, city: e.target.value }))}
                  className="input w-full"
                  disabled={!filters.state}
                >
                  <option value="">All Cities</option>
                  {filters.state && getCitiesByState(filters.state).map((city) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Critical Alerts */}
      {criticalLocations.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-6">
          <div className="flex items-start space-x-3">
            <Activity className="h-6 w-6 text-red-600 mt-1" />
            <div>
              <h3 className="text-lg font-semibold text-red-900">Critical Blood Supply Alerts</h3>
              <p className="text-red-800 mt-1">
                {criticalLocations.length} location(s) have critically low blood supply:
              </p>
              <div className="mt-2 space-y-1">
                {criticalLocations.map((location, index) => (
                  <div key={index} className="text-sm text-red-700">
                    <MapPin className="h-3 w-3 inline mr-1" />
                    {location.city}, {location.state} - {location.bloodTypes.filter(b => b.status_level === 'critical').length} blood types critical
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Location Summary Cards */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {locationSummary.map((location, index) => (
          <div key={index} className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center">
                <MapPin className="h-4 w-4 mr-2 text-gray-400" />
                <h3 className="font-semibold text-gray-900">
                  {location.city}
                </h3>
              </div>
              <span className="text-xs text-gray-500">
                {location.state}
              </span>
            </div>

            {/* Blood Types Summary */}
            <div className="mb-4">
              <div className="flex items-center mb-2">
                <Droplet className="h-4 w-4 mr-2 text-blue-600" />
                <span className="text-sm font-medium text-blue-900">Blood Inventory</span>
              </div>
              <div className="grid grid-cols-4 gap-1">
                {location.bloodTypes.slice(0, 4).map((item) => (
                  <div key={item.blood_group} className="text-center p-2 bg-gray-50 rounded">
                    <BloodGroupBadge bloodGroup={item.blood_group} size="sm" />
                    <div className="text-xs mt-1">
                      <span className="font-semibold">{item.available_units}</span>
                      <span className="text-gray-500">/</span>
                      <span className="text-gray-400">{item.units_available}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Camps Summary */}
            <div className="mb-4">
              <div className="flex items-center mb-2">
                <Calendar className="h-4 w-4 mr-2 text-green-600" />
                <span className="text-sm font-medium text-green-900">Active Camps</span>
              </div>
              <div className="text-center">
                {location.campCount ? (
                  <>
                    <div className="text-2xl font-bold text-green-600">
                      {location.campCount}
                    </div>
                    <div className="text-xs text-gray-500">
                      camps scheduled
                    </div>
                  </>
                ) : (
                  <div className="text-sm text-gray-500">
                    No upcoming camps
                  </div>
                )}
              </div>
            </div>

            {/* Statistics */}
            <div className="pt-4 border-t border-gray-200">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-600">Available</span>
                  <div className="font-semibold text-green-600">
                    {location.totalAvailable}
                  </div>
                </div>
                <div>
                  <span className="text-gray-600">Reserved</span>
                  <div className="font-semibold text-orange-600">
                    {location.totalReserved}
                  </div>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex space-x-2 mt-4">
              <Link 
                to={`/donor/book-camp?state=${encodeURIComponent(location.state)}&city=${encodeURIComponent(location.city)}`}
                className="btn btn-primary btn-sm flex-1"
              >
                View Camps
              </Link>
              <Link 
                to={`/admin/inventory?state=${encodeURIComponent(location.state)}&city=${encodeURIComponent(location.city)}`}
                className="btn btn-outline btn-sm flex-1"
              >
                Manage Inventory
              </Link>
            </div>
          </div>
        ))}
      </div>

      {/* Overall Statistics */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Overall Statistics</h2>
        <div className="grid md:grid-cols-4 gap-6">
          <div className="text-center">
            <div className="text-3xl font-bold text-blue-600">
              {data.stats.total_available || 0}
            </div>
            <div className="text-sm text-gray-600">Total Available Units</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-orange-600">
              {data.stats.total_reserved || 0}
            </div>
            <div className="text-sm text-gray-600">Total Reserved Units</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-green-600">
              {data.camps.length}
            </div>
            <div className="text-sm text-gray-600">Active Camps</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-purple-600">
              {locationSummary.length}
            </div>
            <div className="text-sm text-gray-600">Active Locations</div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default RealTimeDashboard
