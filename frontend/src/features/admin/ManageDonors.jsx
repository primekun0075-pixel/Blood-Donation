import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { adminAPI } from '../../services/api'
import { 
  Users, 
  Search, 
  Filter,
  Eye,
  Edit,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Mail,
  Phone,
  MapPin,
  Calendar
} from 'lucide-react'
import BloodGroupBadge from '../../components/BloodGroupBadge'

const ManageDonors = () => {
  const [donors, setDonors] = useState([])
  const [loading, setLoading] = useState(true)
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0
  })
  const [filters, setFilters] = useState({
    blood_group: '',
    city: '',
    search: ''
  })

  useEffect(() => {
    fetchDonors()
  }, [pagination.page, filters])

  const fetchDonors = async () => {
    setLoading(true)
    try {
      const params = {
        page: pagination.page,
        limit: pagination.limit,
        ...filters
      }
      
      const response = await adminAPI.getDonors(params)
      setDonors(response.data.donors || [])
      setPagination(response.data.pagination || pagination)
    } catch (error) {
      console.error('Failed to fetch donors:', error)
      // Set mock data for demo
      setDonors([
        {
          donor_id: 1,
          blood_group: 'A+',
          age: 28,
          weight: 65.5,
          last_donation_date: '2024-02-15',
          total_donations: 5,
          name: 'John Doe',
          email: 'john.doe@email.com',
          phone: '1234567890',
          city: 'New York',
          created_at: '2023-06-15T10:30:00Z'
        },
        {
          donor_id: 2,
          blood_group: 'O+',
          age: 35,
          weight: 72.0,
          last_donation_date: '2024-01-20',
          total_donations: 8,
          name: 'Jane Smith',
          email: 'jane.smith@email.com',
          phone: '0987654321',
          city: 'Los Angeles',
          created_at: '2023-04-22T14:15:00Z'
        },
        {
          donor_id: 3,
          blood_group: 'B+',
          age: 24,
          weight: 58.0,
          last_donation_date: null,
          total_donations: 0,
          name: 'Mike Johnson',
          email: 'mike.johnson@email.com',
          phone: '1122334455',
          city: 'Chicago',
          created_at: '2024-01-10T09:00:00Z'
        }
      ])
    } finally {
      setLoading(false)
    }
  }

  const handlePageChange = (newPage) => {
    setPagination({ ...pagination, page: newPage })
  }

  const handleFilterChange = (key, value) => {
    setFilters({ ...filters, [key]: value })
    setPagination({ ...pagination, page: 1 })
  }

  const clearFilters = () => {
    setFilters({ blood_group: '', city: '', search: '' })
    setPagination({ ...pagination, page: 1 })
  }

  const isEligibleToDonate = (lastDonationDate) => {
    if (!lastDonationDate) return true
    const lastDate = new Date(lastDonationDate)
    const today = new Date()
    const daysSinceLastDonation = Math.floor((today - lastDate) / (1000 * 60 * 60 * 24))
    return daysSinceLastDonation >= 90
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
      {/* Header */}
      <div className="bg-gradient-to-r from-primary-600 to-primary-700 text-white rounded-lg p-6">
        <h1 className="text-2xl md:text-3xl font-bold mb-2">Manage Donors</h1>
        <p className="text-primary-100">
          View and manage all registered blood donors.
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Filters</h3>
          <button
            onClick={clearFilters}
            className="btn btn-outline btn-sm"
          >
            Clear All
          </button>
        </div>
        
        <div className="grid md:grid-cols-4 gap-4">
          <div>
            <label className="label">Search Donors</label>
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <input
                type="text"
                className="input pl-10"
                placeholder="Search by name or email..."
                value={filters.search}
                onChange={(e) => handleFilterChange('search', e.target.value)}
              />
            </div>
          </div>
          
          <div>
            <label className="label">Blood Group</label>
            <select
              className="input"
              value={filters.blood_group}
              onChange={(e) => handleFilterChange('blood_group', e.target.value)}
            >
              <option value="">All Blood Groups</option>
              <option value="A+">A+</option>
              <option value="A-">A-</option>
              <option value="B+">B+</option>
              <option value="B-">B-</option>
              <option value="AB+">AB+</option>
              <option value="AB-">AB-</option>
              <option value="O+">O+</option>
              <option value="O-">O-</option>
            </select>
          </div>

          <div>
            <label className="label">City</label>
            <input
              type="text"
              className="input"
              placeholder="Enter city..."
              value={filters.city}
              onChange={(e) => handleFilterChange('city', e.target.value)}
            />
          </div>

          <div className="flex items-end">
            <button className="btn btn-outline w-full">
              <Filter className="h-4 w-4 mr-2" />
              Apply Filters
            </button>
          </div>
        </div>
      </div>

      {/* Donors Table */}
      <div className="bg-white rounded-lg shadow-sm overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Registered Donors</h3>
          <p className="text-sm text-gray-600 mt-1">
            Showing {donors.length} of {pagination.total} donors
          </p>
        </div>

        {donors.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th className="table-header">Donor</th>
                  <th className="table-header">Contact</th>
                  <th className="table-header">Blood Group</th>
                  <th className="table-header">Age/Weight</th>
                  <th className="table-header">Donations</th>
                  <th className="table-header">Last Donation</th>
                  <th className="table-header">Status</th>
                  <th className="table-header">Actions</th>
                </tr>
              </thead>
              <tbody>
                {donors.map((donor) => (
                  <tr key={donor.donor_id} className="table-row">
                    <td className="table-cell">
                      <div>
                        <div className="font-medium text-gray-900">{donor.name}</div>
                        <div className="text-sm text-gray-500">ID: #{donor.donor_id}</div>
                      </div>
                    </td>
                    <td className="table-cell">
                      <div className="space-y-1">
                        <div className="flex items-center text-sm text-gray-600">
                          <Mail className="h-3 w-3 mr-1" />
                          {donor.email}
                        </div>
                        <div className="flex items-center text-sm text-gray-600">
                          <Phone className="h-3 w-3 mr-1" />
                          {donor.phone}
                        </div>
                        <div className="flex items-center text-sm text-gray-600">
                          <MapPin className="h-3 w-3 mr-1" />
                          {donor.city}
                        </div>
                      </div>
                    </td>
                    <td className="table-cell">
                      <BloodGroupBadge bloodGroup={donor.blood_group} size="sm" />
                    </td>
                    <td className="table-cell">
                      <div className="text-sm">
                        <div>{donor.age} years</div>
                        <div>{donor.weight} kg</div>
                      </div>
                    </td>
                    <td className="table-cell">
                      <div className="text-sm">
                        <div className="font-medium">{donor.total_donations}</div>
                        <div className="text-gray-500">total</div>
                      </div>
                    </td>
                    <td className="table-cell">
                      <div className="text-sm">
                        {donor.last_donation_date ? (
                          <>
                            <div>{new Date(donor.last_donation_date).toLocaleDateString()}</div>
                            <div className="text-gray-500">
                              {Math.floor((new Date() - new Date(donor.last_donation_date)) / (1000 * 60 * 60 * 24))} days ago
                            </div>
                          </>
                        ) : (
                          <span className="text-gray-500">Never</span>
                        )}
                      </div>
                    </td>
                    <td className="table-cell">
                      <span className={`badge ${
                        isEligibleToDonate(donor.last_donation_date) ? 'badge-success' : 'badge-warning'
                      }`}>
                        {isEligibleToDonate(donor.last_donation_date) ? 'Eligible' : 'Not Eligible'}
                      </span>
                    </td>
                    <td className="table-cell">
                      <div className="flex items-center space-x-2">
                        <button className="btn btn-outline btn-sm">
                          <Eye className="h-4 w-4" />
                        </button>
                        <button className="btn btn-outline btn-sm">
                          <Edit className="h-4 w-4" />
                        </button>
                        <button className="btn btn-outline btn-sm text-red-600">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-12">
            <Users className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No donors found</h3>
            <p className="text-gray-600 mb-4">
              {filters.search || filters.blood_group || filters.city ? 
                'Try adjusting your filters to see more donors.' :
                'No donors have registered yet.'
              }
            </p>
            {(filters.search || filters.blood_group || filters.city) && (
              <button
                onClick={clearFilters}
                className="btn btn-outline"
              >
                Clear Filters
              </button>
            )}
          </div>
        )}
      </div>

      {/* Pagination */}
      {pagination.pages > 1 && (
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-700">
              Showing {((pagination.page - 1) * pagination.limit) + 1} to{' '}
              {Math.min(pagination.page * pagination.limit, pagination.total)} of{' '}
              {pagination.total} donors
            </div>
            
            <div className="flex items-center space-x-2">
              <button
                onClick={() => handlePageChange(pagination.page - 1)}
                disabled={pagination.page === 1}
                className="btn btn-outline btn-sm disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </button>
              
              <div className="flex items-center space-x-1">
                {Array.from({ length: pagination.pages }, (_, i) => i + 1).map((page) => (
                  <button
                    key={page}
                    onClick={() => handlePageChange(page)}
                    className={`btn btn-sm ${
                      page === pagination.page ? 'btn-primary' : 'btn-outline'
                    }`}
                  >
                    {page}
                  </button>
                ))}
              </div>
              
              <button
                onClick={() => handlePageChange(pagination.page + 1)}
                disabled={pagination.page === pagination.pages}
                className="btn btn-outline btn-sm disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Statistics */}
      <div className="grid md:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Donors</p>
              <p className="text-2xl font-bold text-gray-900">{pagination.total}</p>
            </div>
            <Users className="h-8 w-8 text-blue-600" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Active Donors</p>
              <p className="text-2xl font-bold text-gray-900">
                {donors.filter(d => isEligibleToDonate(d.last_donation_date)).length}
              </p>
            </div>
            <Calendar className="h-8 w-8 text-green-600" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">First-Time Donors</p>
              <p className="text-2xl font-bold text-gray-900">
                {donors.filter(d => d.total_donations === 0).length}
              </p>
            </div>
            <Users className="h-8 w-8 text-purple-600" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Regular Donors</p>
              <p className="text-2xl font-bold text-gray-900">
                {donors.filter(d => d.total_donations >= 5).length}
              </p>
            </div>
            <Users className="h-8 w-8 text-orange-600" />
          </div>
        </div>
      </div>

      {/* Back to Dashboard */}
      <div className="text-center">
        <Link
          to="/admin"
          className="btn btn-outline"
        >
          Back to Dashboard
        </Link>
      </div>
    </div>
  )
}

export default ManageDonors
