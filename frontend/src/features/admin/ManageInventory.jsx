import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { inventoryAPI } from '../../services/api'
import { 
  Droplet, 
  TrendingUp, 
  AlertTriangle,
  Edit,
  RefreshCw,
  MapPin,
  Filter
} from 'lucide-react'
import BloodGroupBadge from '../../components/BloodGroupBadge'
import { indianStates, getCitiesByState } from '../../data/indianLocations'

const ManageInventory = () => {
  const [inventory, setInventory] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedState, setSelectedState] = useState('')
  const [selectedCity, setSelectedCity] = useState('')
  const [showLocationFilter, setShowLocationFilter] = useState(false)

  useEffect(() => {
    fetchInventory()
  }, [])

  useEffect(() => {
    fetchInventory()
  }, [selectedState, selectedCity])

  const fetchInventory = async () => {
    try {
      const params = {}
      if (selectedState) params.state = selectedState
      if (selectedCity) params.city = selectedCity
      
      const response = await inventoryAPI.getInventory(params)
      setInventory(response.data.inventory || [])
    } catch (error) {
      console.error('Failed to fetch inventory:', error)
      // Set mock data with Indian locations
      setInventory([
        { blood_group: 'A+', units_available: 234, units_reserved: 45, available_units: 189, state: 'Maharashtra', city: 'Mumbai' },
        { blood_group: 'A-', units_available: 89, units_reserved: 12, available_units: 77, state: 'Maharashtra', city: 'Pune' },
        { blood_group: 'B+', units_available: 156, units_reserved: 23, available_units: 133, state: 'Karnataka', city: 'Bengaluru' },
        { blood_group: 'B-', units_available: 67, units_reserved: 8, available_units: 59, state: 'Tamil Nadu', city: 'Chennai' },
        { blood_group: 'AB+', units_available: 45, units_reserved: 5, available_units: 40, state: 'Delhi', city: 'New Delhi' },
        { blood_group: 'AB-', units_available: 23, units_reserved: 2, available_units: 21, state: 'Uttar Pradesh', city: 'Lucknow' },
        { blood_group: 'O+', units_available: 345, units_reserved: 67, available_units: 278, state: 'West Bengal', city: 'Kolkata' },
        { blood_group: 'O-', units_available: 123, units_reserved: 15, available_units: 108, state: 'Gujarat', city: 'Ahmedabad' }
      ])
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (available) => {
    if (available < 10) return 'text-red-600'
    if (available < 25) return 'text-yellow-600'
    return 'text-green-600'
  }

  const getStatusText = (available) => {
    if (available < 10) return 'Critical'
    if (available < 25) return 'Low'
    return 'Normal'
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-primary-600 to-primary-700 text-white rounded-lg p-6">
        <h1 className="text-2xl md:text-3xl font-bold mb-2">Manage Blood Inventory</h1>
        <p className="text-primary-100">Monitor and update blood inventory levels.</p>
      </div>

      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-gray-900">Blood Inventory Levels</h2>
          <div className="flex space-x-2">
            <button 
              className={`btn ${showLocationFilter ? 'btn-primary' : 'btn-outline'} btn-sm`}
              onClick={() => setShowLocationFilter(!showLocationFilter)}
            >
              <Filter className="h-4 w-4 mr-2" />
              Filter by Location
            </button>
            <button className="btn btn-outline btn-sm" onClick={fetchInventory}>
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </button>
          </div>
        </div>

        {showLocationFilter && (
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  State
                </label>
                <select
                  value={selectedState}
                  onChange={(e) => {
                    setSelectedState(e.target.value)
                    setSelectedCity('')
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
                  value={selectedCity}
                  onChange={(e) => setSelectedCity(e.target.value)}
                  className="input w-full"
                  disabled={!selectedState}
                >
                  <option value="">All Cities</option>
                  {selectedState && getCitiesByState(selectedState).map((city) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        )}

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {inventory.map((item) => (
            <div key={`${item.blood_group}-${item.state}-${item.city}`} className="border border-gray-200 rounded-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <BloodGroupBadge bloodGroup={item.blood_group} />
                <span className={`text-sm font-medium ${getStatusColor(item.available_units)}`}>
                  {getStatusText(item.available_units)}
                </span>
              </div>
              
              {(item.state || item.city) && (
                <div className="flex items-center text-xs text-gray-500 mb-3">
                  <MapPin className="h-3 w-3 mr-1" />
                  {item.city}, {item.state}
                </div>
              )}
              
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Available</span>
                    <span className="font-semibold">{item.available_units}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                    <div 
                      className={`h-2 rounded-full ${
                        item.available_units < 10 ? 'bg-red-500' :
                        item.available_units < 25 ? 'bg-yellow-500' : 'bg-green-500'
                      }`}
                      style={{ width: `${Math.min((item.available_units / 100) * 100, 100)}%` }}
                    ></div>
                  </div>
                </div>
                
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Reserved</span>
                  <span className="font-medium">{item.units_reserved}</span>
                </div>
                
                <div className="flex justify-between text-sm font-semibold">
                  <span className="text-gray-900">Free Units</span>
                  <span className={getStatusColor(item.available_units)}>
                    {item.available_units}
                  </span>
                </div>
              </div>

              <div className="flex space-x-2 mt-4">
                <button className="btn btn-outline btn-sm flex-1">
                  <Edit className="h-4 w-4 mr-1" />
                  Edit
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {inventory.some(item => item.available_units < 25) && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
          <div className="flex items-start space-x-3">
            <AlertTriangle className="h-6 w-6 text-yellow-600 mt-1" />
            <div>
              <h3 className="text-lg font-semibold text-yellow-900">Low Blood Supply Alert</h3>
              <p className="text-yellow-800 mt-1">
                The following blood types have low supply: 
                {inventory.filter(item => item.available_units < 25).map(item => item.blood_group).join(', ')}
              </p>
              <p className="text-yellow-700 text-sm mt-2">
                Consider organizing blood donation camps for these blood types.
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="text-center">
        <Link to="/admin" className="btn btn-outline">Back to Dashboard</Link>
      </div>
    </div>
  )
}

export default ManageInventory
