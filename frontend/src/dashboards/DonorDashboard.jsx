import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { donorAPI } from '../services/api'
import { Link } from 'react-router-dom'
import { 
  Droplet, 
  Calendar, 
  Clock, 
  Heart, 
  MapPin,
  Users,
  Bell,
  TrendingUp,
  Activity
} from 'lucide-react'
import BloodGroupBadge from '../components/BloodGroupBadge'
import StatCard from '../components/StatCard'

const DonorDashboard = () => {
  const { user } = useAuth()
  const [dashboardData, setDashboardData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      const response = await donorAPI.getDashboard()
      setDashboardData(response.data)
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error)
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

  const { donor, nextEligibleDate, donations, camps, notifications } = dashboardData || {}

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="bg-gradient-to-r from-primary-600 to-primary-700 text-white rounded-lg p-6">
        <h1 className="text-2xl md:text-3xl font-bold mb-2">
          Welcome back, {user?.name}!
        </h1>
        <p className="text-primary-100">
          Thank you for being a life-saving donor. Here's your donation dashboard.
        </p>
      </div>

      {/* Donor Profile Summary */}
      <div className="grid md:grid-cols-3 gap-6">
        <div className="md:col-span-2 bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Your Profile</h2>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-600">Blood Group</p>
              <div className="mt-1">
                <BloodGroupBadge bloodGroup={donor?.blood_group} />
              </div>
            </div>
            <div>
              <p className="text-sm text-gray-600">Total Donations</p>
              <p className="text-2xl font-bold text-gray-900">{donor?.total_donations || 0}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Last Donation</p>
              <p className="text-lg font-medium text-gray-900">
                {donor?.last_donation_date ? 
                  new Date(donor.last_donation_date).toLocaleDateString() : 
                  'No donations yet'
                }
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Next Eligible Date</p>
              <p className="text-lg font-medium text-gray-900">
                {nextEligibleDate ? 
                  new Date(nextEligibleDate).toLocaleDateString() : 
                  'Available now'
                }
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
          <div className="space-y-3">
            <Link
              to="/donor/book-camp"
              className="w-full btn btn-primary flex items-center justify-center"
            >
              <Calendar className="h-4 w-4 mr-2" />
              Book Donation Camp
            </Link>
            <Link
              to="/donor/donation-history"
              className="w-full btn btn-outline flex items-center justify-center"
            >
              <Heart className="h-4 w-4 mr-2" />
              View History
            </Link>
            <Link
              to="/donor/profile"
              className="w-full btn btn-outline flex items-center justify-center"
            >
              <Users className="h-4 w-4 mr-2" />
              Edit Profile
            </Link>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid md:grid-cols-4 gap-6">
        <StatCard
          title="Total Donations"
          value={donor?.total_donations || 0}
          icon={Heart}
          color="red"
        />
        <StatCard
          title="Lives Saved"
          value={(donor?.total_donations || 0) * 3}
          icon={Activity}
          color="green"
        />
        <StatCard
          title="Camps Registered"
          value={camps?.filter(c => c.registered).length || 0}
          icon={Calendar}
          color="blue"
        />
        <StatCard
          title="Available Camps"
          value={camps?.length || 0}
          icon={MapPin}
          color="purple"
        />
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Upcoming Camps */}
        <div className="bg-white rounded-lg shadow-sm">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">Upcoming Camps</h2>
              <Link
                to="/donor/book-camp"
                className="text-primary-600 hover:text-primary-700 text-sm font-medium"
              >
                View All
              </Link>
            </div>
          </div>
          <div className="p-6">
            {camps?.length > 0 ? (
              <div className="space-y-4">
                {camps.slice(0, 3).map((camp) => (
                  <div key={camp.camp_id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-medium text-gray-900">{camp.title}</h3>
                        <div className="mt-2 space-y-1 text-sm text-gray-600">
                          <div className="flex items-center">
                            <Calendar className="h-4 w-4 mr-2" />
                            {new Date(camp.camp_date).toLocaleDateString()}
                          </div>
                          <div className="flex items-center">
                            <MapPin className="h-4 w-4 mr-2" />
                            {camp.location}
                          </div>
                          <div className="flex items-center">
                            <Users className="h-4 w-4 mr-2" />
                            {camp.available_slots} spots available
                          </div>
                        </div>
                      </div>
                      {camp.registered ? (
                        <span className="badge badge-success">Registered</span>
                      ) : (
                        <Link
                          to="/donor/book-camp"
                          className="btn btn-primary btn-sm"
                        >
                          Register
                        </Link>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                <p className="text-gray-600">No upcoming camps available</p>
                <Link
                  to="/donor/book-camp"
                  className="btn btn-primary mt-4"
                >
                  Browse All Camps
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Recent Donations */}
        <div className="bg-white rounded-lg shadow-sm">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">Recent Donations</h2>
              <Link
                to="/donor/donation-history"
                className="text-primary-600 hover:text-primary-700 text-sm font-medium"
              >
                View All
              </Link>
            </div>
          </div>
          <div className="p-6">
            {donations?.length > 0 ? (
              <div className="space-y-4">
                {donations.slice(0, 3).map((donation) => (
                  <div key={donation.donation_id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center space-x-3">
                          <BloodGroupBadge bloodGroup={donation.blood_group} size="sm" />
                          <span className="font-medium text-gray-900">
                            {donation.units_collected} units
                          </span>
                        </div>
                        <div className="mt-2 text-sm text-gray-600">
                          <div className="flex items-center">
                            <Calendar className="h-4 w-4 mr-2" />
                            {new Date(donation.donation_date).toLocaleDateString()}
                          </div>
                          {donation.title && (
                            <div className="flex items-center mt-1">
                              <MapPin className="h-4 w-4 mr-2" />
                              {donation.title}
                            </div>
                          )}
                        </div>
                      </div>
                      <span className="badge badge-success">Completed</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <Heart className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                <p className="text-gray-600">No donation history yet</p>
                <Link
                  to="/donor/book-camp"
                  className="btn btn-primary mt-4"
                >
                  Make Your First Donation
                </Link>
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

      {/* Donation Impact */}
      <div className="bg-gradient-to-r from-red-50 to-pink-50 rounded-lg p-8">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Your Impact</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div>
              <div className="text-4xl font-bold text-red-600 mb-2">
                {(donor?.total_donations || 0) * 3}
              </div>
              <p className="text-gray-700">Lives Potentially Saved</p>
            </div>
            <div>
              <div className="text-4xl font-bold text-red-600 mb-2">
                {donor?.total_donations || 0}
              </div>
              <p className="text-gray-700">Donations Made</p>
            </div>
            <div>
              <div className="text-4xl font-bold text-red-600 mb-2">
                {((donor?.total_donations || 0) * 450).toLocaleString()}
              </div>
              <p className="text-gray-700">ML of Blood Donated</p>
            </div>
          </div>
          <p className="text-gray-700 mt-6">
            Thank you for your incredible contribution to saving lives!
          </p>
        </div>
      </div>
    </div>
  )
}

export default DonorDashboard
