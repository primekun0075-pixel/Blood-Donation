import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { hospitalAPI } from '../../services/api'
import { useAuth } from '../../contexts/AuthContext'
import { 
  Droplet, 
  Plus, 
  AlertTriangle,
  CheckCircle,
  Loader2
} from 'lucide-react'
import BloodGroupBadge from '../../components/BloodGroupBadge'
import toast from 'react-hot-toast'

const RequestBlood = () => {
  const { user } = useAuth()
  const [inventory, setInventory] = useState([])
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    blood_group: '',
    units_requested: '',
    urgency_level: 'medium',
    patient_info: ''
  })

  const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']
  const urgencyLevels = [
    { value: 'low', label: 'Low', color: 'green' },
    { value: 'medium', label: 'Medium', color: 'yellow' },
    { value: 'high', label: 'High', color: 'orange' },
    { value: 'critical', label: 'Critical', color: 'red' }
  ]

  useEffect(() => {
    fetchInventory()
  }, [])

  const fetchInventory = async () => {
    try {
      const response = await hospitalAPI.getInventory()
      setInventory(response.data || [])
    } catch (error) {
      console.error('Failed to fetch inventory:', error)
      // Set mock data for demo
      setInventory([
        { blood_group: 'A+', units_available: 234, units_reserved: 45, available_units: 189 },
        { blood_group: 'A-', units_available: 89, units_reserved: 12, available_units: 77 },
        { blood_group: 'B+', units_available: 156, units_reserved: 23, available_units: 133 },
        { blood_group: 'B-', units_available: 67, units_reserved: 8, available_units: 59 },
        { blood_group: 'AB+', units_available: 45, units_reserved: 5, available_units: 40 },
        { blood_group: 'AB-', units_available: 23, units_reserved: 2, available_units: 21 },
        { blood_group: 'O+', units_available: 345, units_reserved: 67, available_units: 278 },
        { blood_group: 'O-', units_available: 123, units_reserved: 15, available_units: 108 }
      ])
    }
  }

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!formData.blood_group || !formData.units_requested) {
      toast.error('Please fill in all required fields')
      return
    }

    const units = parseFloat(formData.units_requested)
    if (isNaN(units) || units <= 0) {
      toast.error('Please enter a valid number of units')
      return
    }

    setLoading(true)
    try {
      const response = await hospitalAPI.createRequest(formData)
      if (response.success) {
        toast.success('Blood request submitted successfully!')
        // Reset form
        setFormData({
          blood_group: '',
          units_requested: '',
          urgency_level: 'medium',
          patient_info: ''
        })
        fetchInventory() // Refresh inventory
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit request')
    } finally {
      setLoading(false)
    }
  }

  const getAvailableUnits = (bloodGroup) => {
    const item = inventory.find(i => i.blood_group === bloodGroup)
    return item ? item.available_units : 0
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-primary-600 to-primary-700 text-white rounded-lg p-6">
        <h1 className="text-2xl md:text-3xl font-bold mb-2">Request Blood</h1>
        <p className="text-primary-100">
          Submit blood requests for your hospital's patients.
        </p>
      </div>

      {/* Current Inventory */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Current Blood Inventory</h2>
        <div className="grid md:grid-cols-4 gap-4">
          {inventory.map((item) => (
            <div key={item.blood_group} className="text-center p-4 bg-gray-50 rounded-lg">
              <BloodGroupBadge bloodGroup={item.blood_group} />
              <div className="mt-2">
                <p className="text-2xl font-bold text-gray-900">{item.available_units}</p>
                <p className="text-sm text-gray-600">units available</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Request Form */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-6">New Blood Request</h2>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="label">Blood Group *</label>
              <div className="grid grid-cols-4 gap-2">
                {bloodGroups.map((group) => (
                  <button
                    key={group}
                    type="button"
                    onClick={() => setFormData({ ...formData, blood_group: group })}
                    className={`p-2 rounded-lg border-2 transition-all ${
                      formData.blood_group === group
                        ? 'border-primary-500 bg-primary-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <BloodGroupBadge bloodGroup={group} size="sm" />
                  </button>
                ))}
              </div>
              {formData.blood_group && (
                <p className="text-sm text-gray-600 mt-2">
                  Available: {getAvailableUnits(formData.blood_group)} units
                </p>
              )}
            </div>

            <div>
              <label className="label">Units Required *</label>
              <input
                type="number"
                name="units_requested"
                step="0.5"
                min="0.5"
                max={formData.blood_group ? getAvailableUnits(formData.blood_group) : ''}
                className="input"
                placeholder="Enter units required"
                value={formData.units_requested}
                onChange={handleChange}
              />
              {formData.blood_group && getAvailableUnits(formData.blood_group) < parseFloat(formData.units_requested) && (
                <p className="text-sm text-red-600 mt-1">
                  Only {getAvailableUnits(formData.blood_group)} units available
                </p>
              )}
            </div>

            <div>
              <label className="label">Urgency Level *</label>
              <select
                name="urgency_level"
                className="input"
                value={formData.urgency_level}
                onChange={handleChange}
              >
                {urgencyLevels.map((level) => (
                  <option key={level.value} value={level.value}>
                    {level.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="label">Patient Information</label>
              <textarea
                name="patient_info"
                rows={3}
                className="input resize-none"
                placeholder="Patient details, medical condition, etc. (optional)"
                value={formData.patient_info}
                onChange={handleChange}
              />
            </div>
          </div>

          {/* Emergency Notice */}
          {formData.urgency_level === 'critical' && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex items-center space-x-3">
                <AlertTriangle className="h-5 w-5 text-red-600" />
                <div>
                  <h4 className="text-sm font-medium text-red-900">Critical Request</h4>
                  <p className="text-sm text-red-700">
                    This request will be marked as high priority and processed immediately.
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="flex space-x-4">
            <button
              type="submit"
              disabled={loading || !formData.blood_group || !formData.units_requested}
              className="btn btn-primary flex-1"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Submitting Request...
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4 mr-2" />
                  Submit Request
                </>
              )}
            </button>
            <Link
              to="/hospital"
              className="btn btn-outline"
            >
              Cancel
            </Link>
          </div>
        </form>
      </div>

      {/* Request Guidelines */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
        <div className="flex items-start space-x-3">
          <AlertTriangle className="h-6 w-6 text-blue-600 mt-1" />
          <div>
            <h3 className="text-lg font-semibold text-blue-900 mb-2">Request Guidelines</h3>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• Check current inventory before submitting requests</li>
              <li>• Specify urgency level accurately for proper prioritization</li>
              <li>• Provide patient information for better processing</li>
              <li>• Critical requests will be processed immediately</li>
              <li>• You can track request status in the dashboard</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Back to Dashboard */}
      <div className="text-center">
        <Link
          to="/hospital"
          className="btn btn-outline"
        >
          Back to Dashboard
        </Link>
      </div>
    </div>
  )
}

export default RequestBlood
