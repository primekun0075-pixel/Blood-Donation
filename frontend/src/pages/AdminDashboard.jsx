import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { adminAPI } from '../services/api'
import { Link } from 'react-router-dom'
import { 
  Users, 
  Building, 
  Calendar, 
  Droplet, 
  Activity,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  Clock,
  Plus,
  Eye,
  Settings,
  Shield
} from 'lucide-react'
import BloodGroupBadge from '../components/BloodGroupBadge'
import StatCard from '../components/StatCard'

const AdminDashboard = () => {
  const { user } = useAuth()
  const [dashboardData, setDashboardData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      const response = await adminAPI.getDashboard()
      setDashboardData(response.data)
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error)
      // Set mock data for demo
      setDashboardData({
        stats: {
          total_donors: 1247,
          total_hospitals: 156,
          total_camps: 89,
          total_donations: 3456,
          total_blood_units: 5678,
          pending_requests: 23
        },
        monthlyStats: [
          { month: '2024-01', donations: 234, units_collected: 456 },
          { month: '2024-02', donations: 289, units_collected: 523 },
          { month: '2024-03', donations: 312, units_collected: 589 }
        ],
        bloodGroupStats: [
          { blood_group: 'A+', donations: 890, total_units: 1234 },
          { blood_group: 'A-', donations: 234, total_units: 456 },
          { blood_group: 'B+', donations: 567, total_units: 789 },
          { blood_group: 'B-', donations: 123, total_units: 234 },
          { blood_group: 'AB+', donations: 345, total_units: 567 },
          { blood_group: 'AB-', donations: 89, total_units: 123 },
          { blood_group: 'O+', donations: 987, total_units: 1567 },
          { blood_group: 'O-', donations: 234, total_units: 456 }
        ],
        recentDonations: [
          {
            donation_date: '2024-03-15',
            blood_group: 'A+',
            units_collected: 1.0,
            donor_name: 'John Doe',
            camp_title: 'City Hospital Camp'
          },
          {
            donation_date: '2024-03-15',
            blood_group: 'O+',
            units_collected: 1.0,
            donor_name: 'Jane Smith',
            camp_title: 'Red Cross Drive'
          }
        ],
        pendingRequests: [
          {
            request_id: 1,
            blood_group: 'A+',
            units_requested: 2.0,
            urgency_level: 'high',
            request_date: '2024-03-15',
            hospital_name: 'General Hospital'
          }
        ],
        upcomingCamps: [
          {
            camp_id: 1,
            title: 'Community Blood Drive',
            location: 'City Center',
            camp_date: '2024-03-20',
            capacity: 100,
            registered_count: 67
          }
        ],
        inventory: [
          { blood_group: 'A+', units_available: 234, units_reserved: 45, available_units: 189 },
          { blood_group: 'A-', units_available: 89, units_reserved: 12, available_units: 77 },
          { blood_group: 'B+', units_available: 156, units_reserved: 23, available_units: 133 },
          { blood_group: 'B-', units_available: 67, units_reserved: 8, available_units: 59 },
          { blood_group: 'AB+', units_available: 45, units_reserved: 5, available_units: 40 },
          { blood_group: 'AB-', units_available: 23, units_reserved: 2, available_units: 21 },
          { blood_group: 'O+', units_available: 345, units_reserved: 67, available_units: 278 },
          { blood_group: 'O-', units_available: 123, units_reserved: 15, available_units: 108 }
        ]
      })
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

  const { stats, monthlyStats, bloodGroupStats, recentDonations, pendingRequests, upcomingCamps, inventory } = dashboardData || {}

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="bg-gradient-to-r from-primary-600 to-primary-700 text-white rounded-lg p-6">
        <h1 className="text-2xl md:text-3xl font-bold mb-2">
          Welcome back, {user?.name}!
        </h1>
        <p className="text-primary-100">
          System administration dashboard for Blood Donation Management System.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid md:grid-cols-3 lg:grid-cols-6 gap-4">
        <StatCard
          title="Total Donors"
          value={stats?.total_donors || 0}
          icon={Users}
          color="blue"
        />
        <StatCard
          title="Total Hospitals"
          value={stats?.total_hospitals || 0}
          icon={Building}
          color="green"
        />
        <StatCard
          title="Total Camps"
          value={stats?.total_camps || 0}
          icon={Calendar}
          color="purple"
        />
        <StatCard
          title="Total Donations"
          value={stats?.total_donations || 0}
          icon={Activity}
          color="red"
        />
        <StatCard
          title="Blood Units"
          value={stats?.total_blood_units || 0}
          icon={Droplet}
          color="pink"
        />
        <StatCard
          title="Pending Requests"
          value={stats?.pending_requests || 0}
          icon={Clock}
          color="yellow"
        />
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Recent Donations */}
        <div className="bg-white rounded-lg shadow-sm">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">Recent Donations</h2>
              <Link
                to="/admin/analytics"
                className="text-primary-600 hover:text-primary-700 text-sm font-medium"
              >
                View All
              </Link>
            </div>
          </div>
          <div className="p-6">
            {recentDonations?.length > 0 ? (
              <div className="space-y-4">
                {recentDonations.slice(0, 3).map((donation, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <div className="flex items-center space-x-3">
                        <BloodGroupBadge bloodGroup={donation.blood_group} size="sm" />
                        <span className="font-medium text-gray-900">{donation.donor_name}</span>
                      </div>
                      <div className="text-sm text-gray-600 mt-1">
                        {donation.camp_title} • {new Date(donation.donation_date).toLocaleDateString()}
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">{donation.units_collected} units</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <Activity className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                <p className="text-gray-600">No recent donations</p>
              </div>
            )}
          </div>
        </div>

        {/* Pending Requests */}
        <div className="bg-white rounded-lg shadow-sm">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">Pending Requests</h2>
              <Link
                to="/admin/requests"
                className="text-primary-600 hover:text-primary-700 text-sm font-medium"
              >
                View All
              </Link>
            </div>
          </div>
          <div className="p-6">
            {pendingRequests?.length > 0 ? (
              <div className="space-y-4">
                {pendingRequests.slice(0, 3).map((request) => (
                  <div key={request.request_id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <div className="flex items-center space-x-3">
                        <BloodGroupBadge bloodGroup={request.blood_group} size="sm" />
                        <span className="font-medium text-gray-900">{request.hospital_name}</span>
                      </div>
                      <div className="text-sm text-gray-600 mt-1">
                        {request.units_requested} units • {request.urgency_level} urgency
                      </div>
                    </div>
                    <span className="badge badge-warning">Pending</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <Clock className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                <p className="text-gray-600">No pending requests</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Blood Inventory Overview */}
      <div className="bg-white rounded-lg shadow-sm">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">Blood Inventory</h2>
            <Link
              to="/admin/inventory"
              className="text-primary-600 hover:text-primary-700 text-sm font-medium"
            >
              Manage Inventory
            </Link>
          </div>
        </div>
        <div className="p-6">
          <div className="grid md:grid-cols-4 gap-4">
            {inventory?.slice(0, 8).map((item) => (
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
      </div>

      {/* Quick Actions */}
      <div className="grid md:grid-cols-4 lg:grid-cols-5 gap-6">
        <Link
          to="/admin/donors"
          className="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition-shadow"
        >
          <div className="flex items-center space-x-3">
            <Users className="h-8 w-8 text-blue-600" />
            <div>
              <h3 className="font-semibold text-gray-900">Manage Donors</h3>
              <p className="text-sm text-gray-600">View and manage donor accounts</p>
            </div>
          </div>
        </Link>

        <Link
          to="/admin/hospitals"
          className="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition-shadow"
        >
          <div className="flex items-center space-x-3">
            <Building className="h-8 w-8 text-green-600" />
            <div>
              <h3 className="font-semibold text-gray-900">Manage Hospitals</h3>
              <p className="text-sm text-gray-600">View and manage hospital partners</p>
            </div>
          </div>
        </Link>

        <Link
          to="/admin/dashboard"
          className="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition-shadow"
        >
          <div className="flex items-center space-x-3">
            <Activity className="h-8 w-8 text-purple-600" />
            <div>
              <h3 className="font-semibold text-gray-900">Real-Time Dashboard</h3>
              <p className="text-sm text-gray-600">Live location-based data</p>
            </div>
          </div>
        </Link>

        <Link
          to="/admin/camps"
          className="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition-shadow"
        >
          <div className="flex items-center space-x-3">
            <Calendar className="h-8 w-8 text-purple-600" />
            <div>
              <h3 className="font-semibold text-gray-900">Manage Camps</h3>
              <p className="text-sm text-gray-600">Create and manage donation camps</p>
            </div>
          </div>
        </Link>

        <Link
          to="/admin/invite-code"
          className="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition-shadow"
        >
          <div className="flex items-center space-x-3">
            <Shield className="h-8 w-8 text-yellow-600" />
            <div>
              <h3 className="font-semibold text-gray-900">Admin Invite Code</h3>
              <p className="text-sm text-gray-600">Generate or share the secure admin invite code</p>
            </div>
          </div>
        </Link>

        <Link
          to="/admin/analytics"
          className="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition-shadow"
        >
          <div className="flex items-center space-x-3">
            <TrendingUp className="h-8 w-8 text-orange-600" />
            <div>
              <h3 className="font-semibold text-gray-900">View Analytics</h3>
              <p className="text-sm text-gray-600">System statistics and reports</p>
            </div>
          </div>
        </Link>
      </div>
    </div>
  )
}

export default AdminDashboard
