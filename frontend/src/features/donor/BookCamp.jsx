import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { donorAPI } from '../../services/api'
import { useAuth } from '../../contexts/AuthContext'
import { 
  Calendar, 
  MapPin, 
  Users, 
  Clock,
  Search,
  Filter,
  Loader2,
  CheckCircle,
  AlertCircle,
  Droplet
} from 'lucide-react'
import BloodGroupBadge from '../../components/BloodGroupBadge'
import toast from 'react-hot-toast'
import { indianStates, getCitiesByState } from '../../data/indianLocations'

const BookCamp = () => {
  const { user } = useAuth()
  const [camps, setCamps] = useState([])
  const [loading, setLoading] = useState(true)
  const [registering, setRegistering] = useState(null)
  const [inventoryData, setInventoryData] = useState({})
  const [filters, setFilters] = useState({
    state: '',
    city: '',
    search: ''
  })
  const [showFilters, setShowFilters] = useState(false)

  useEffect(() => {
    fetchCamps()
  }, [filters])

  const fetchCamps = async () => {
    setLoading(true)
    try {
      const response = await donorAPI.getCamps(filters)
      setCamps(response.data || [])
      
      // Fetch inventory data for camp locations
      if (response.data && response.data.length > 0) {
        const locations = [...new Set(response.data.map(camp => `${camp.city}, ${camp.state}`))]
        fetchInventoryForLocations(locations)
      }
    } catch (error) {
      console.error('Failed to fetch camps:', error)
      toast.error('Failed to load camps')
    } finally {
      setLoading(false)
    }
  }

  const fetchInventoryForLocations = async (locations) => {
    try {
      const inventoryPromises = locations.map(async (location) => {
        const [city, state] = location.split(', ')
        const response = await donorAPI.getCampInventory({ state, city })
        return { location, data: response.data || {} }
      })
      
      const results = await Promise.all(inventoryPromises)
      const inventoryMap = {}
      results.forEach(({ location, data }) => {
        inventoryMap[location] = data
      })
      setInventoryData(inventoryMap)
    } catch (error) {
      console.error('Failed to fetch inventory:', error)
    }
  }

  const handleRegister = async (campId) => {
    setRegistering(campId)
    try {
      const response = await donorAPI.registerForCamp(campId)
      if (response.success) {
        toast.success('Successfully registered for camp!')
        fetchCamps() // Refresh camps list
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to register for camp')
    } finally {
      setRegistering(null)
    }
  }

  const filteredCamps = camps.filter(camp => {
    if (filters.city && camp.city !== filters.city) return false
    if (filters.search) {
      const searchLower = filters.search.toLowerCase()
      return camp.title.toLowerCase().includes(searchLower) ||
             camp.location.toLowerCase().includes(searchLower)
    }
    return true
  })

  const cities = [...new Set(camps.map(camp => camp.city))]

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-primary-600 to-primary-700 text-white rounded-lg p-6">
        <h1 className="text-2xl md:text-3xl font-bold mb-2">Book Donation Camp</h1>
        <p className="text-primary-100">
          Find and register for upcoming blood donation camps in your area.
        </p>
      </div>

      {/* Location Filters */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-gray-900">Filter by Location</h2>
          <button 
            className={`btn ${showFilters ? 'btn-primary' : 'btn-outline'} btn-sm`}
            onClick={() => setShowFilters(!showFilters)}
          >
            <Filter className="h-4 w-4 mr-2" />
            {showFilters ? 'Hide Filters' : 'Show Filters'}
          </button>
        </div>

        {showFilters && (
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <div className="grid md:grid-cols-3 gap-4">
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
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Search Camps
                </label>
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search by camp name or location..."
                    value={filters.search}
                    onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                    className="input pl-10 w-full"
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="grid md:grid-cols-3 gap-4">
          <div>
            <label className="label">Search Camps</label>
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <input
                type="text"
                className="input pl-10"
                placeholder="Search by title or location..."
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              />
            </div>
          </div>
          
          <div>
            <label className="label">City</label>
            <select
              className="input"
              value={filters.city}
              onChange={(e) => setFilters({ ...filters, city: e.target.value })}
            >
              <option value="">All Cities</option>
              {cities.map((city) => (
                <option key={city} value={city}>{city}</option>
              ))}
            </select>
          </div>

          <div className="flex items-end">
            <button
              onClick={() => setFilters({ city: '', search: '' })}
              className="btn btn-outline w-full"
            >
              <Filter className="h-4 w-4 mr-2" />
              Clear Filters
            </button>
          </div>
        </div>
      </div>

      {/* Camps List */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCamps.length > 0 ? (
          filteredCamps.map((camp) => (
            <div key={camp.camp_id} className="bg-white rounded-lg shadow-sm overflow-hidden">
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">{camp.title}</h3>
                    <div className="space-y-2 text-sm text-gray-600">
                      <div className="flex items-center">
                        <Calendar className="h-4 w-4 mr-2" />
                        {new Date(camp.camp_date).toLocaleDateString('en-US', {
                          weekday: 'long',
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </div>
                      <div className="flex items-center">
                        <Clock className="h-4 w-4 mr-2" />
                        {camp.camp_time}
                      </div>
                      <div className="flex items-center">
                        <MapPin className="h-4 w-4 mr-2" />
                        <span className="text-sm text-gray-600">
                          {camp.city}, {camp.state}
                        </span>
                      </div>

                      {/* Show inventory data for this location */}
                      {inventoryData[`${camp.city}, ${camp.state}`] && (
                        <div className="mt-3 p-3 bg-blue-50 rounded-lg">
                          <div className="flex items-center mb-2">
                            <Droplet className="h-4 w-4 mr-2 text-blue-600" />
                            <span className="text-sm font-medium text-blue-900">Local Blood Inventory</span>
                          </div>
                          <div className="grid grid-cols-4 gap-2 text-xs">
                            {inventoryData[`${camp.city}, ${camp.state}`].slice(0, 4).map((item) => (
                              <div key={item.blood_group} className="text-center">
                                <BloodGroupBadge bloodGroup={item.blood_group} size="sm" />
                                <div className="mt-1">
                                  <span className="font-semibold">{item.available_units}</span>
                                  <span className="text-gray-500"> units</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      <div className="flex items-center">
                        <Users className="h-4 w-4 mr-2" />
                        {camp.available_slots} spots available
                      </div>
                    </div>
                  </div>
                </div>

                {camp.description && (
                  <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                    {camp.description}
                  </p>
                )}

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span className={`badge ${
                      camp.registered ? 'badge-success' : 'badge-info'
                    }`}>
                      {camp.registered ? 'Registered' : 'Available'}
                    </span>
                    {camp.available_slots < 10 && (
                      <span className="badge badge-warning">
                        {camp.available_slots} left
                      </span>
                    )}
                  </div>

                  {camp.registered ? (
                    <div className="flex items-center text-green-600">
                      <CheckCircle className="h-5 w-5 mr-1" />
                      <span className="text-sm font-medium">Registered</span>
                    </div>
                  ) : camp.available_slots > 0 ? (
                    <button
                      onClick={() => handleRegister(camp.camp_id)}
                      disabled={registering === camp.camp_id}
                      className="btn btn-primary btn-sm"
                    >
                      {registering === camp.camp_id ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          Registering...
                        </>
                      ) : (
                        'Register'
                      )}
                    </button>
                  ) : (
                    <div className="flex items-center text-red-600">
                      <AlertCircle className="h-5 w-5 mr-1" />
                      <span className="text-sm font-medium">Full</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Progress Bar */}
              <div className="px-6 pb-4">
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-primary-600 h-2 rounded-full transition-all"
                    style={{ 
                      width: `${((camp.capacity - camp.available_slots) / camp.capacity) * 100}%` 
                    }}
                  ></div>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  {camp.capacity - camp.available_slots} of {camp.capacity} registered
                </p>
              </div>
            </div>
          ))
        ) : (
          <div className="md:col-span-2 lg:col-span-3 text-center py-12">
            <Calendar className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No camps found</h3>
            <p className="text-gray-600 mb-4">
              {filters.search || filters.city ? 
                'Try adjusting your filters to see more camps.' :
                'No upcoming camps are currently scheduled.'
              }
            </p>
            {(filters.search || filters.city) && (
              <button
                onClick={() => setFilters({ city: '', search: '' })}
                className="btn btn-outline"
              >
                Clear Filters
              </button>
            )}
          </div>
        )}
      </div>

      {/* Registration Guidelines */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
        <div className="flex items-start space-x-3">
          <AlertCircle className="h-6 w-6 text-blue-600 mt-1" />
          <div>
            <h3 className="text-lg font-semibold text-blue-900 mb-2">Registration Guidelines</h3>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• You must be at least 18 years old and weigh minimum 50kg</li>
              <li>• Bring a valid ID proof on the day of donation</li>
              <li>• Eat a healthy meal and drink plenty of water before donating</li>
              <li>• Get adequate sleep the night before donation</li>
              <li>• Avoid alcohol for 24 hours before donation</li>
              <li>• Arrive 15 minutes before the scheduled time</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Back to Dashboard */}
      <div className="text-center">
        <Link
          to="/donor"
          className="btn btn-outline"
        >
          Back to Dashboard
        </Link>
      </div>
    </div>
  )
}

export default BookCamp
