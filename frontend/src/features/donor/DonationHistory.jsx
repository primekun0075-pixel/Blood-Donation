import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { donorAPI } from '../../services/api'
import { useAuth } from '../../contexts/AuthContext'
import { 
  Heart, 
  Calendar, 
  MapPin, 
  Droplet,
  TrendingUp,
  Filter,
  ChevronLeft,
  ChevronRight,
  Download
} from 'lucide-react'
import BloodGroupBadge from '../../components/BloodGroupBadge'

const DonationHistory = () => {
  const { user } = useAuth()
  const [donations, setDonations] = useState([])
  const [loading, setLoading] = useState(true)
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0
  })
  const [filters, setFilters] = useState({
    status: '',
    date_from: '',
    date_to: ''
  })

  useEffect(() => {
    fetchDonations()
  }, [pagination.page, filters])

  const fetchDonations = async () => {
    setLoading(true)
    try {
      const params = {
        page: pagination.page,
        limit: pagination.limit,
        ...filters
      }
      
      const response = await donorAPI.getDonationHistory(params)
      setDonations(response.data.donations || [])
      setPagination(response.data.pagination || pagination)
    } catch (error) {
      console.error('Failed to fetch donation history:', error)
    } finally {
      setLoading(false)
    }
  }

  const handlePageChange = (newPage) => {
    setPagination({ ...pagination, page: newPage })
  }

  const handleFilterChange = (key, value) => {
    setFilters({ ...filters, [key]: value })
    setPagination({ ...pagination, page: 1 }) // Reset to first page
  }

  const clearFilters = () => {
    setFilters({ status: '', date_from: '', date_to: '' })
    setPagination({ ...pagination, page: 1 })
  }

  const totalDonations = donations.length
  const totalUnits = donations.reduce((sum, donation) => sum + (donation.units_collected || 0), 0)
  const averageUnits = totalDonations > 0 ? (totalUnits / totalDonations).toFixed(1) : 0

  if (loading && donations.length === 0) {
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
        <h1 className="text-2xl md:text-3xl font-bold mb-2">Donation History</h1>
        <p className="text-primary-100">
          Track your blood donation history and see your life-saving impact.
        </p>
      </div>

      {/* Statistics */}
      <div className="grid md:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Donations</p>
              <p className="text-2xl font-bold text-gray-900">{totalDonations}</p>
            </div>
            <Heart className="h-8 w-8 text-red-600" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Units</p>
              <p className="text-2xl font-bold text-gray-900">{totalUnits}</p>
            </div>
            <Droplet className="h-8 w-8 text-blue-600" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Average Units</p>
              <p className="text-2xl font-bold text-gray-900">{averageUnits}</p>
            </div>
            <TrendingUp className="h-8 w-8 text-green-600" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Lives Impacted</p>
              <p className="text-2xl font-bold text-gray-900">{totalDonations * 3}</p>
            </div>
            <Heart className="h-8 w-8 text-purple-600" />
          </div>
        </div>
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
            <label className="label">Status</label>
            <select
              className="input"
              value={filters.status}
              onChange={(e) => handleFilterChange('status', e.target.value)}
            >
              <option value="">All Status</option>
              <option value="completed">Completed</option>
              <option value="pending">Pending</option>
              <option value="failed">Failed</option>
            </select>
          </div>

          <div>
            <label className="label">From Date</label>
            <input
              type="date"
              className="input"
              value={filters.date_from}
              onChange={(e) => handleFilterChange('date_from', e.target.value)}
            />
          </div>

          <div>
            <label className="label">To Date</label>
            <input
              type="date"
              className="input"
              value={filters.date_to}
              onChange={(e) => handleFilterChange('date_to', e.target.value)}
            />
          </div>

          <div className="flex items-end">
            <button className="btn btn-outline w-full">
              <Download className="h-4 w-4 mr-2" />
              Export
            </button>
          </div>
        </div>
      </div>

      {/* Donations Table */}
      <div className="bg-white rounded-lg shadow-sm overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Donation Records</h3>
          <p className="text-sm text-gray-600 mt-1">
            Showing {donations.length} of {pagination.total} donations
          </p>
        </div>

        {donations.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th className="table-header">Date</th>
                  <th className="table-header">Blood Group</th>
                  <th className="table-header">Units</th>
                  <th className="table-header">Camp/Location</th>
                  <th className="table-header">Status</th>
                </tr>
              </thead>
              <tbody>
                {donations.map((donation) => (
                  <tr key={donation.donation_id} className="table-row">
                    <td className="table-cell">
                      <div>
                        <div className="font-medium">
                          {new Date(donation.donation_date).toLocaleDateString()}
                        </div>
                        <div className="text-sm text-gray-500">
                          {new Date(donation.donation_date).toLocaleTimeString()}
                        </div>
                      </div>
                    </td>
                    <td className="table-cell">
                      <BloodGroupBadge bloodGroup={donation.blood_group} size="sm" />
                    </td>
                    <td className="table-cell">
                      <div className="font-medium">{donation.units_collected} units</div>
                      <div className="text-sm text-gray-500">~{donation.units_collected * 450}ml</div>
                    </td>
                    <td className="table-cell">
                      <div>
                        <div className="font-medium">
                          {donation.title || 'Direct Donation'}
                        </div>
                        {donation.location && (
                          <div className="text-sm text-gray-500 flex items-center">
                            <MapPin className="h-3 w-3 mr-1" />
                            {donation.location}
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="table-cell">
                      <span className={`badge ${
                        donation.status === 'completed' ? 'badge-success' :
                        donation.status === 'pending' ? 'badge-warning' :
                        'badge-error'
                      }`}>
                        {donation.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-12">
            <Heart className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No donations found</h3>
            <p className="text-gray-600 mb-4">
              {filters.status || filters.date_from || filters.date_to ? 
                'Try adjusting your filters to see more donations.' :
                'You haven\'t made any donations yet.'
              }
            </p>
            {!filters.status && !filters.date_from && !filters.date_to && (
              <Link
                to="/donor/book-camp"
                className="btn btn-primary"
              >
                Book Your First Donation
              </Link>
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
              {pagination.total} results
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

export default DonationHistory
