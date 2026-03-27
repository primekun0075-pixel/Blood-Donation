import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { publicAPI } from '../services/api'
import { getStates, getDistrictsByState, getCitiesByStateAndDistrict } from '../data/indianLocations'
import { getAllBloodInventory, searchBloodInventory } from '../data/multiHospitalData'
import { 
  Droplet, 
  MapPin, 
  Search, 
  AlertTriangle,
  CheckCircle,
  Clock,
  Building
} from 'lucide-react'
import BloodGroupBadge from '../components/BloodGroupBadge'
import StatCard from '../components/StatCard'

const SearchBlood = () => {
  const [inventory, setInventory] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedBloodGroup, setSelectedBloodGroup] = useState('')
  const [selectedState, setSelectedState] = useState('')
  const [selectedDistrict, setSelectedDistrict] = useState('')
  const [selectedCity, setSelectedCity] = useState('')

  const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']
  const states = getStates()

  useEffect(() => {
    fetchInventory()
  }, [])

  const fetchInventory = async () => {
    try {
      const response = await publicAPI.getInventory()
      console.log('Inventory API Response:', response)
      console.log('Response data:', response.data)
      
      // Handle different response structures - ensure we always set an array
      let inventoryData = []
      
      if (response.data && Array.isArray(response.data.inventory)) {
        inventoryData = response.data.inventory
      } else if (response.data && Array.isArray(response.data)) {
        inventoryData = response.data
      } else if (Array.isArray(response)) {
        inventoryData = response
      } else {
        console.log('Using multi-hospital search data')
        // Use multi-hospital search function to get all inventory
        bloodGroups.forEach(bloodGroup => {
          const results = searchBloodInventory(bloodGroup)
          results.forEach(result => {
            inventoryData.push({
              blood_group: result.blood_group,
              units_available: result.units_available,
              units_reserved: result.units_reserved,
              available_units: result.units_available,
              city: result.city,
              state: result.state,
              district: result.district,
              hospital_name: result.hospital_name,
              hospital_id: result.hospital_id,
              address: result.address,
              phone: result.phone,
              last_updated: result.last_updated
            })
          })
        })
      }
      
      console.log('Setting inventory data:', inventoryData)
      setInventory(inventoryData)
    } catch (error) {
      console.error('Failed to fetch inventory:', error)
      // Use multi-hospital data as fallback
      let inventoryData = []
      bloodGroups.forEach(bloodGroup => {
        const results = searchBloodInventory(bloodGroup)
        results.forEach(result => {
          inventoryData.push({
            blood_group: result.blood_group,
            units_available: result.units_available,
            units_reserved: result.units_reserved,
            available_units: result.units_available,
            city: result.city,
            state: result.state,
            district: result.district,
            hospital_name: result.hospital_name,
            hospital_id: result.hospital_id,
            address: result.address,
            phone: result.phone,
            last_updated: result.last_updated
          })
        })
      })
      console.log('Setting fallback inventory data:', inventoryData)
      setInventory(inventoryData)
    } finally {
      setLoading(false)
    }
  }

  const filteredInventory = (inventory || []).filter(item => {
    if (selectedBloodGroup && item.blood_group !== selectedBloodGroup) return false
    if (selectedState && item.state !== selectedState) return false
    if (selectedDistrict && item.district !== selectedDistrict) return false
    if (selectedCity && item.city !== selectedCity) return false
    return true
  })

  const getStockStatus = (available) => {
    if (available < 10) return { status: 'critical', color: 'red', text: 'Critical' }
    if (available < 25) return { status: 'low', color: 'yellow', text: 'Low' }
    if (available < 50) return { status: 'medium', color: 'blue', text: 'Medium' }
    return { status: 'sufficient', color: 'green', text: 'Sufficient' }
  }

  const totalAvailable = filteredInventory.reduce((sum, item) => sum + (item.available_units || 0), 0)
  const hospitalsCount = new Set(filteredInventory.map(item => item.hospital_id)).size

  const handleStateChange = (e) => {
    const state = e.target.value
    setSelectedState(state)
    setSelectedDistrict('')
    setSelectedCity('')
  }

  const handleDistrictChange = (e) => {
    const district = e.target.value
    setSelectedDistrict(district)
    setSelectedCity('')
  }

  const districts = selectedState ? getDistrictsByState(selectedState) : []
  const cities = selectedState && selectedDistrict ? getCitiesByStateAndDistrict(selectedState, selectedDistrict) : []

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-primary-600 to-primary-700 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-6">
              Search Blood Availability
            </h1>
            <p className="text-xl text-primary-100 mb-8 max-w-2xl mx-auto">
              Check real-time blood availability in your area and find the blood you need.
            </p>
          </div>
        </div>
      </section>

      {/* Emergency Alert */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6">
          <div className="flex items-center space-x-3">
            <AlertTriangle className="h-6 w-6 text-red-600" />
            <div>
              <h3 className="text-lg font-semibold text-red-900">Emergency Blood Needed?</h3>
              <p className="text-red-700">
                For urgent medical emergencies, call 911 or visit the nearest hospital immediately.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 3-Tier Cascading Search Filters */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-6">Location Filters</h2>
          <div className="grid md:grid-cols-4 gap-6">
            <div>
              <label className="label">Blood Group</label>
              <div className="grid grid-cols-4 gap-2">
                {bloodGroups.map((group) => (
                  <button
                    key={group}
                    onClick={() => setSelectedBloodGroup(selectedBloodGroup === group ? '' : group)}
                    className={`p-2 rounded-lg border-2 transition-all ${
                      selectedBloodGroup === group
                        ? 'border-primary-500 bg-primary-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <BloodGroupBadge bloodGroup={group} size="sm" />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="label">State</label>
              <div className="relative">
                <MapPin className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <select
                  className="input pl-10"
                  value={selectedState}
                  onChange={handleStateChange}
                >
                  <option value="">All States</option>
                  {states.map((state) => (
                    <option key={state} value={state}>
                      {state}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="label">District</label>
              <div className="relative">
                <MapPin className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <select
                  className="input pl-10"
                  value={selectedDistrict}
                  onChange={handleDistrictChange}
                  disabled={!selectedState}
                >
                  <option value="">All Districts</option>
                  {districts.map((district) => (
                    <option key={district} value={district}>
                      {district}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="label">City</label>
              <div className="relative">
                <MapPin className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <select
                  className="input pl-10"
                  value={selectedCity}
                  onChange={(e) => setSelectedCity(e.target.value)}
                  disabled={!selectedState || !selectedDistrict}
                >
                  <option value="">All Cities</option>
                  {cities.map((city) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
          
          {/* Active Filters */}
          {(selectedBloodGroup || selectedState || selectedDistrict || selectedCity) && (
            <div className="mt-4 flex flex-wrap gap-2">
              {selectedBloodGroup && (
                <span className="badge badge-primary">
                  Blood: {selectedBloodGroup}
                  <button
                    onClick={() => setSelectedBloodGroup('')}
                    className="ml-2 text-primary-200 hover:text-primary-100"
                  >
                    ×
                  </button>
                </span>
              )}
              {selectedState && (
                <span className="badge badge-primary">
                  State: {selectedState}
                  <button
                    onClick={() => {
                      setSelectedState('')
                      setSelectedDistrict('')
                      setSelectedCity('')
                    }}
                    className="ml-2 text-primary-200 hover:text-primary-100"
                  >
                    ×
                  </button>
                </span>
              )}
              {selectedDistrict && (
                <span className="badge badge-primary">
                  District: {selectedDistrict}
                  <button
                    onClick={() => {
                      setSelectedDistrict('')
                      setSelectedCity('')
                    }}
                    className="ml-2 text-primary-200 hover:text-primary-100"
                  >
                    ×
                  </button>
                </span>
              )}
              {selectedCity && (
                <span className="badge badge-primary">
                  City: {selectedCity}
                  <button
                    onClick={() => setSelectedCity('')}
                    className="ml-2 text-primary-200 hover:text-primary-100"
                  >
                    ×
                  </button>
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Overview Stats */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-4 gap-6">
          <StatCard
            title="Total Blood Units Available"
            value={totalAvailable.toLocaleString()}
            icon={Droplet}
            color="blue"
          />
          <StatCard
            title="Blood Types Available"
            value={filteredInventory.length}
            icon={CheckCircle}
            color="green"
          />
          <StatCard
            title="Hospitals with Blood"
            value={hospitalsCount}
            icon={Building}
            color="purple"
          />
          <StatCard
            title="Last Updated"
            value="Just Now"
            icon={Clock}
            color="orange"
          />
        </div>
      </div>

      {/* Blood Inventory Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-lg shadow-sm">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900">Blood Availability</h2>
            <p className="text-gray-600 mt-1">
              {selectedBloodGroup ? `Showing ${selectedBloodGroup} blood group` : 'Showing all blood groups'}
              {selectedState && ` in ${selectedState}`}
              {selectedDistrict && ` - ${selectedDistrict}`}
              {selectedCity && ` - ${selectedCity}`}
              {!selectedBloodGroup && !selectedState && !selectedDistrict && !selectedCity && ' across all locations'}
            </p>
          </div>
          
          <div className="p-6">
            {filteredInventory.length > 0 ? (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredInventory.map((item) => {
                  const stockStatus = getStockStatus(item.available_units || 0)
                  return (
                    <div key={`${item.blood_group}-${item.hospital_id}`} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                      <div className="flex items-center justify-between mb-3">
                        <BloodGroupBadge bloodGroup={item.blood_group} />
                        <span className={`badge badge-${stockStatus.color}`}>
                          {stockStatus.text}
                        </span>
                      </div>
                      
                      <div className="space-y-2 mb-3">
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Available:</span>
                          <span className="font-semibold">{item.available_units || 0} units</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Reserved:</span>
                          <span className="text-gray-500">{item.units_reserved || 0} units</span>
                        </div>
                      </div>

                      {/* Hospital Information */}
                      <div className="border-t pt-3 mb-3">
                        <div className="flex items-center text-sm text-gray-600 mb-1">
                          <Building className="h-3 w-3 mr-1" />
                          {item.hospital_name}
                        </div>
                        <div className="flex items-center text-sm text-gray-600 mb-1">
                          <MapPin className="h-3 w-3 mr-1" />
                          {item.city}, {item.district}
                        </div>
                        <div className="text-xs text-gray-500">
                          {item.state}
                        </div>
                      </div>

                      {item.available_units > 0 && (
                        <div className="space-y-2">
                          <button className="w-full btn btn-primary btn-sm">
                            Request Blood
                          </button>
                          <button className="w-full btn btn-outline btn-sm">
                            View Details
                          </button>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            ) : (
              <div className="text-center py-12">
                <Droplet className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No blood units found</h3>
                <p className="text-gray-600 mb-4">
                  {selectedBloodGroup || selectedState || selectedDistrict || selectedCity 
                    ? 'Try adjusting your filters to see more results.'
                    : 'No blood inventory data is currently available.'}
                </p>
                {(selectedBloodGroup || selectedState || selectedDistrict || selectedCity) && (
                  <button
                    onClick={() => {
                      setSelectedBloodGroup('')
                      setSelectedState('')
                      setSelectedDistrict('')
                      setSelectedCity('')
                    }}
                    className="btn btn-outline"
                  >
                    Clear All Filters
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Request Process */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-blue-50 rounded-lg p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">How to Request Blood</h2>
          <div className="grid md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="w-12 h-12 bg-blue-600 text-white rounded-full flex items-center justify-center mx-auto mb-3 font-bold">
                1
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Register Hospital</h3>
              <p className="text-sm text-gray-600">
                Create an account as a registered hospital
              </p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-blue-600 text-white rounded-full flex items-center justify-center mx-auto mb-3 font-bold">
                2
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Submit Request</h3>
              <p className="text-sm text-gray-600">
                Specify blood type, quantity, and urgency
              </p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-blue-600 text-white rounded-full flex items-center justify-center mx-auto mb-3 font-bold">
                3
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Get Approval</h3>
              <p className="text-sm text-gray-600">
                Request reviewed and approved by blood bank
              </p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-blue-600 text-white rounded-full flex items-center justify-center mx-auto mb-3 font-bold">
                4
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Receive Blood</h3>
              <p className="text-sm text-gray-600">
                Blood delivered to your hospital
              </p>
            </div>
          </div>
          
          <div className="mt-8 text-center">
            <Link
              to="/register/hospital"
              className="btn btn-primary btn-lg"
            >
              Register Your Hospital
            </Link>
          </div>
        </div>
      </div>

      {/* Contact Information */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gray-50 rounded-lg p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Need Help?</h2>
          <div className="grid md:grid-cols-3 gap-6">
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">Emergency Hotline</h3>
              <p className="text-gray-600">24/7 emergency blood assistance</p>
              <p className="text-primary-600 font-medium">1-800-BLOOD</p>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">Hospital Support</h3>
              <p className="text-gray-600">For hospitals and healthcare providers</p>
              <p className="text-primary-600 font-medium">hospitals@bloodbank.com</p>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">General Inquiries</h3>
              <p className="text-gray-600">For general questions and information</p>
              <p className="text-primary-600 font-medium">info@bloodbank.com</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default SearchBlood
