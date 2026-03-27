import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { hospitalAPI } from '../services/api'
import { getHospitalByEmail } from '../data/multiHospitalData'
import { Link } from 'react-router-dom'
import { 
  Building, 
  Droplet, 
  Clock, 
  AlertTriangle,
  CheckCircle,
  TrendingUp,
  Activity,
  Bell,
  Plus,
  Eye
} from 'lucide-react'
import BloodGroupBadge from '../components/BloodGroupBadge'
import StatCard from '../components/StatCard'

const HospitalDashboard = () => {
  const { user } = useAuth()
  const [dashboardData, setDashboardData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      // First try to get data from API
      const response = await hospitalAPI.getDashboard()
      console.log('Dashboard API Response:', response)
      console.log('Dashboard Data:', response.data)
      
      // Check if the response has the expected structure
      if (response.data && response.data.success) {
        console.log('Dashboard Data:', response.data.data)
        setDashboardData(response.data.data)
      } else if (response.data) {
        console.log('Direct data:', response.data)
        setDashboardData(response.data)
      } else {
        console.error('Unexpected response structure:', response)
        // Fallback to multi-tenant mock data based on user email
        const mockData = getHospitalByEmail(user?.email)
        if (mockData) {
          console.log('Using mock data for:', mockData.hospital_name)
          setDashboardData({
            hospital: {
              hospital_id: mockData.hospital_id,
              hospital_name: mockData.hospital_name,
              address: mockData.address,
              city: mockData.city,
              state: mockData.state,
              phone: mockData.phone,
              license_number: mockData.license_number
            },
            requests: mockData.recent_requests,
            stats: mockData.dashboard_stats,
            inventory: mockData.blood_inventory,
            notifications: mockData.notifications
          })
        }
      }
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error)
      console.error('Error response:', error.response)
      
      // Fallback to multi-tenant mock data based on user email
      const mockData = getHospitalByEmail(user?.email)
      if (mockData) {
        console.log('Using mock data for:', mockData.hospital_name)
        setDashboardData({
          hospital: {
            hospital_id: mockData.hospital_id,
            hospital_name: mockData.hospital_name,
            address: mockData.address,
            city: mockData.city,
            state: mockData.state,
            phone: mockData.phone,
            license_number: mockData.license_number
          },
          requests: mockData.recent_requests,
          stats: mockData.dashboard_stats,
          inventory: mockData.blood_inventory,
          notifications: mockData.notifications
        })
      }
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  const { hospital, requests, stats, inventory, notifications } = dashboardData || {}

  // Calculate dynamic metrics
  const totalAvailableUnits = (inventory || []).reduce((sum, item) => sum + (item.units_available || 0), 0)
  const bloodTypesAvailable = (inventory || []).filter(item => (item.units_available || 0) > 0).length
  const urgentRequests = (requests || []).filter(req => req.urgency_level === 'critical' && req.status === 'pending').length

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="bg-gradient-to-r from-primary-600 to-primary-700 text-white rounded-lg p-6">
        <h1 className="text-2xl md:text-3xl font-bold mb-2">
          Welcome back, {user?.name}!
        </h1>
        <p className="text-primary-100">
          Manage blood requests and track inventory for {hospital?.hospital_name}.
        </p>
      </div>

      {/* Hospital Profile Summary */}
      <div className="grid md:grid-cols-3 gap-6">
        <div className="md:col-span-2 bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Hospital Information</h2>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-600">Hospital Name</p>
              <p className="text-lg font-medium text-gray-900">{hospital?.hospital_name}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Location</p>
              <p className="text-lg font-medium text-gray-900">{hospital?.city}</p>
            </div>
            <div className="md:col-span-2">
              <p className="text-sm text-gray-600">Address</p>
              <p className="text-lg font-medium text-gray-900">{hospital?.address}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
          <div className="space-y-3">
            <Link
              to="/hospital/request-blood"
              className="w-full btn btn-primary flex items-center justify-center"
            >
              <Plus className="h-4 w-4 mr-2" />
              Request Blood
            </Link>
            <Link
              to="/hospital/request-status"
              className="w-full btn btn-outline flex items-center justify-center"
            >
              <Eye className="h-4 w-4 mr-2" />
              View Requests
            </Link>
            <Link
              to="/search-blood"
              className="w-full btn btn-outline flex items-center justify-center"
            >
              <Droplet className="h-4 w-4 mr-2" />
              Check Inventory
            </Link>
          </div>
        </div>
      </div>

      {/* Dynamic Stats Cards */}
      <div className="grid md:grid-cols-4 gap-6">
        <StatCard
          title="Total Requests"
          value={stats?.total_requests || 0}
          icon={Activity}
          color="blue"
        />
        <StatCard
          title="Pending Requests"
          value={stats?.pending_requests || 0}
          icon={Clock}
          color="yellow"
        />
        <StatCard
          title="Fulfilled Requests"
          value={stats?.fulfilled_requests || 0}
          icon={CheckCircle}
          color="green"
        />
        <StatCard
          title="Active Donors"
          value={stats?.active_donors || 0}
          icon={TrendingUp}
          color="purple"
        />
      </div>

      {/* Additional Dynamic Stats */}
      <div className="grid md:grid-cols-3 gap-6">
        <StatCard
          title="Blood Units Available"
          value={totalAvailableUnits}
          icon={Droplet}
          color="blue"
        />
        <StatCard
          title="Blood Types Available"
          value={bloodTypesAvailable}
          icon={CheckCircle}
          color="green"
        />
        <StatCard
          title="Critical Requests"
          value={urgentRequests}
          icon={AlertTriangle}
          color="red"
        />
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Recent Blood Requests */}
        <div className="bg-white rounded-lg shadow-sm">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">Recent Requests</h2>
              <Link
                to="/hospital/request-status"
                className="text-primary-600 hover:text-primary-700 text-sm font-medium"
              >
                View All
              </Link>
            </div>
          </div>
          <div className="p-6">
            {requests?.length > 0 ? (
              <div className="space-y-4">
                {requests.slice(0, 3).map((request) => (
                  <div key={request.request_id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center space-x-3 mb-2">
                          <BloodGroupBadge bloodGroup={request.blood_group} size="sm" />
                          <span className="font-medium text-gray-900">
                            {request.units_requested} units
                          </span>
                        </div>
                        <div className="space-y-1 text-sm text-gray-600">
                          <div className="flex items-center">
                            <Clock className="h-4 w-4 mr-2" />
                            {new Date(request.request_date).toLocaleDateString()}
                          </div>
                          <div className="flex items-center">
                            <AlertTriangle className="h-4 w-4 mr-2" />
                            {request.urgency_level} urgency
                          </div>
                        </div>
                      </div>
                      <span className={`badge ${
                        request.status === 'approved' ? 'badge-success' :
                        request.status === 'pending' ? 'badge-warning' :
                        request.status === 'fulfilled' ? 'badge-info' :
                        'badge-error'
                      }`}>
                        {request.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <Activity className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                <p className="text-gray-600">No blood requests yet</p>
                <Link
                  to="/hospital/request-blood"
                  className="btn btn-primary mt-4"
                >
                  Make Your First Request
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Blood Inventory */}
        <div className="bg-white rounded-lg shadow-sm">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">Blood Inventory</h2>
              <Link
                to="/search-blood"
                className="text-primary-600 hover:text-primary-700 text-sm font-medium"
              >
                View All
              </Link>
            </div>
          </div>
          <div className="p-6">
            {inventory?.length > 0 ? (
              <div className="space-y-3">
                {inventory.slice(0, 4).map((item) => (
                  <div key={item.blood_group} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <BloodGroupBadge bloodGroup={item.blood_group} size="sm" />
                      <span className="text-sm text-gray-600">
                        {item.units_available} units available
                      </span>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-gray-900">
                        {item.units_reserved} reserved
                      </p>
                      <p className="text-xs text-gray-500">
                        {item.units_available - item.units_reserved} free
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <Droplet className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                <p className="text-gray-600">No inventory data available</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Notifications */}
      {notifications?.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">Notifications</h2>
              <Bell className="h-5 w-5 text-gray-400" />
            </div>
          </div>
          <div className="p-6">
            <div className="space-y-3">
              {notifications.slice(0, 3).map((notification) => (
                <div key={notification.notification_id} className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                  <Bell className="h-5 w-5 text-primary-600 mt-0.5" />
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900">{notification.title}</h4>
                    <p className="text-sm text-gray-600 mt-1">{notification.message}</p>
                    <p className="text-xs text-gray-500 mt-2">
                      {new Date(notification.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Emergency Request Banner */}
      <div className="bg-red-50 border border-red-200 rounded-lg p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <AlertTriangle className="h-6 w-6 text-red-600" />
            <div>
              <h3 className="text-lg font-semibold text-red-900">Emergency Blood Request?</h3>
              <p className="text-red-700">
                For urgent medical emergencies, use our priority request system.
              </p>
            </div>
          </div>
          <Link
            to="/hospital/request-blood"
            className="btn btn-primary"
          >
            Emergency Request
          </Link>
        </div>
      </div>

      {/* Hospital Impact */}
      <div className="bg-gradient-to-r from-blue-50 to-cyan-50 rounded-lg p-8">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Your Impact</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div>
              <div className="text-4xl font-bold text-blue-600 mb-2">
                {stats?.total_requests || 0}
              </div>
              <p className="text-gray-700">Total Blood Requests</p>
            </div>
            <div>
              <div className="text-4xl font-bold text-blue-600 mb-2">
                {stats?.total_units_received || 0}
              </div>
              <p className="text-gray-700">Units of Blood Received</p>
            </div>
            <div>
              <div className="text-4xl font-bold text-blue-600 mb-2">
                {((stats?.total_units_received || 0) * 3).toLocaleString()}
              </div>
              <p className="text-gray-700">Lives Impacted</p>
            </div>
          </div>
          <p className="text-gray-700 mt-6">
            Thank you for your partnership in saving lives!
          </p>
        </div>
      </div>
    </div>
  )
}

export default HospitalDashboard
