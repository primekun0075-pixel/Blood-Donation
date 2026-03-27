import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { donorAPI } from '../../services/api'
import { useAuth } from '../../contexts/AuthContext'
import { 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  Calendar,
  Weight,
  Heart,
  Droplet,
  Save,
  Edit2
} from 'lucide-react'
import BloodGroupBadge from '../../components/BloodGroupBadge'
import toast from 'react-hot-toast'

const DonorProfile = () => {
  const { user, updateUser } = useAuth()
  const [profileData, setProfileData] = useState(null)
  const [editing, setEditing] = useState(false)
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    phone: '',
    city: ''
  })

  useEffect(() => {
    fetchProfile()
  }, [])

  const fetchProfile = async () => {
    try {
      const response = await donorAPI.getDashboard()
      setProfileData(response.data.donor)
      setFormData({
        phone: response.data.donor?.phone || '',
        city: response.data.donor?.city || ''
      })
    } catch (error) {
      console.error('Failed to fetch profile:', error)
    }
  }

  const handleSave = async () => {
    setLoading(true)
    try {
      await donorAPI.updateProfile(formData)
      updateUser(formData)
      setEditing(false)
      toast.success('Profile updated successfully!')
      fetchProfile()
    } catch (error) {
      toast.error('Failed to update profile')
    } finally {
      setLoading(false)
    }
  }

  const handleCancel = () => {
    setFormData({
      phone: profileData?.phone || '',
      city: profileData?.city || ''
    })
    setEditing(false)
  }

  if (!profileData) {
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
        <h1 className="text-2xl md:text-3xl font-bold mb-2">My Profile</h1>
        <p className="text-primary-100">
          Manage your personal information and donation preferences.
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Profile Card */}
        <div className="md:col-span-2 space-y-6">
          {/* Personal Information */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-gray-900">Personal Information</h2>
              {!editing && (
                <button
                  onClick={() => setEditing(true)}
                  className="btn btn-outline btn-sm"
                >
                  <Edit2 className="h-4 w-4 mr-2" />
                  Edit
                </button>
              )}
            </div>

            <div className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="label">Full Name</label>
                  <div className="flex items-center">
                    <User className="h-4 w-4 text-gray-400 mr-2" />
                    {editing ? (
                      <input
                        type="text"
                        className="input"
                        value={user?.name || ''}
                        disabled
                      />
                    ) : (
                      <p className="text-gray-900">{user?.name}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="label">Email Address</label>
                  <div className="flex items-center">
                    <Mail className="h-4 w-4 text-gray-400 mr-2" />
                    {editing ? (
                      <input
                        type="email"
                        className="input"
                        value={user?.email || ''}
                        disabled
                      />
                    ) : (
                      <p className="text-gray-900">{user?.email}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="label">Phone Number</label>
                  <div className="flex items-center">
                    <Phone className="h-4 w-4 text-gray-400 mr-2" />
                    {editing ? (
                      <input
                        type="tel"
                        className="input"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        placeholder="Enter phone number"
                      />
                    ) : (
                      <p className="text-gray-900">{profileData.phone || 'Not provided'}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="label">City</label>
                  <div className="flex items-center">
                    <MapPin className="h-4 w-4 text-gray-400 mr-2" />
                    {editing ? (
                      <input
                        type="text"
                        className="input"
                        value={formData.city}
                        onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                        placeholder="Enter your city"
                      />
                    ) : (
                      <p className="text-gray-900">{profileData.city || 'Not provided'}</p>
                    )}
                  </div>
                </div>
              </div>

              {editing && (
                <div className="flex space-x-3 pt-4">
                  <button
                    onClick={handleSave}
                    disabled={loading}
                    className="btn btn-primary"
                  >
                    {loading ? (
                      'Saving...'
                    ) : (
                      <>
                        <Save className="h-4 w-4 mr-2" />
                        Save Changes
                      </>
                    )}
                  </button>
                  <button
                    onClick={handleCancel}
                    className="btn btn-outline"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Medical Information */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-6">Medical Information</h2>
            
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="label">Blood Group</label>
                <div className="flex items-center">
                  <Droplet className="h-4 w-4 text-gray-400 mr-2" />
                  <BloodGroupBadge bloodGroup={profileData.blood_group} />
                </div>
              </div>

              <div>
                <label className="label">Age</label>
                <div className="flex items-center">
                  <Calendar className="h-4 w-4 text-gray-400 mr-2" />
                  <p className="text-gray-900">{profileData.age} years</p>
                </div>
              </div>

              <div>
                <label className="label">Weight</label>
                <div className="flex items-center">
                  <Weight className="h-4 w-4 text-gray-400 mr-2" />
                  <p className="text-gray-900">{profileData.weight} kg</p>
                </div>
              </div>

              <div>
                <label className="label">Total Donations</label>
                <div className="flex items-center">
                  <Heart className="h-4 w-4 text-gray-400 mr-2" />
                  <p className="text-gray-900">{profileData.total_donations} donations</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Quick Stats */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Donation Stats</h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Total Donations</span>
                <span className="font-semibold">{profileData.total_donations}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Last Donation</span>
                <span className="font-semibold text-sm">
                  {profileData.last_donation_date ? 
                    new Date(profileData.last_donation_date).toLocaleDateString() : 
                    'Never'
                  }
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Blood Type</span>
                <BloodGroupBadge bloodGroup={profileData.blood_group} size="sm" />
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
            <div className="space-y-3">
              <Link
                to="/donor/book-camp"
                className="w-full btn btn-primary flex items-center justify-center"
              >
                Book Donation Camp
              </Link>
              <Link
                to="/donor/donation-history"
                className="w-full btn btn-outline flex items-center justify-center"
              >
                View Donation History
              </Link>
            </div>
          </div>

          {/* Donation Impact */}
          <div className="bg-gradient-to-r from-red-50 to-pink-50 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Your Impact</h3>
            <div className="text-center">
              <div className="text-3xl font-bold text-red-600 mb-2">
                {profileData.total_donations * 3}
              </div>
              <p className="text-gray-700 text-sm mb-4">Lives Potentially Saved</p>
              <div className="text-left space-y-2 text-sm text-gray-600">
                <p>• Each donation can save up to 3 lives</p>
                <p>• You've donated {profileData.total_donations * 450}ml of blood</p>
                <p>• Thank you for your life-saving contribution!</p>
              </div>
            </div>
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

export default DonorProfile
