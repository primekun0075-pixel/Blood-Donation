import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { hospitalAPI } from '../../services/api'
import { useAuth } from '../../contexts/AuthContext'
import { 
  Clock, 
  CheckCircle, 
  XCircle, 
  AlertTriangle,
  Eye,
  Filter,
  ChevronLeft,
  ChevronRight,
  Droplet,
  Calendar
} from 'lucide-react'
import BloodGroupBadge from '../../components/BloodGroupBadge'

const RequestStatus = () => {
  const { user } = useAuth()
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0
  })
  const [filters, setFilters] = useState({
    status: '',
    blood_group: '',
    urgency: ''
  })

  useEffect(() => {
    fetchRequests()
  }, [pagination.page, filters])

  const fetchRequests = async () => {
    setLoading(true)
    try {
      const params = {
        page: pagination.page,
        limit: pagination.limit,
        ...filters
      }
      
      const response = await hospitalAPI.getRequestHistory(params)
      setRequests(response.data.requests || [])
      setPagination(response.data.pagination || pagination)
    } catch (error) {
      console.error('Failed to fetch requests:', error)
      // Set mock data for demo
      setRequests([
        {
          request_id: 1,
          blood_group: 'A+',
          units_requested: 2.0,
          units_approved: 2.0,
          urgency_level: 'high',
          status: 'approved',
          request_date: '2024-03-15T10:30:00Z',
          approval_date: '2024-03-15T11:15:00Z',
          fulfillment_date: null,
          hospital_name: 'General Hospital',
          units_available: 234
        },
        {
          request_id: 2,
          blood_group: 'O+',
          units_requested: 1.0,
          units_approved: null,
          urgency_level: 'medium',
          status: 'pending',
          request_date: '2024-03-15T09:00:00Z',
          approval_date: null,
          fulfillment_date: null,
          hospital_name: 'General Hospital',
          units_available: 345
        },
        {
          request_id: 3,
          blood_group: 'B+',
          units_requested: 3.0,
          units_approved: null,
          urgency_level: 'low',
          status: 'rejected',
          request_date: '2024-03-14T14:00:00Z',
          approval_date: '2024-03-14T15:30:00Z',
          fulfillment_date: null,
          hospital_name: 'General Hospital',
          units_available: 156,
          rejection_reason: 'Insufficient blood units available'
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
    setFilters({ status: '', blood_group: '', urgency: '' })
    setPagination({ ...pagination, page: 1 })
  }

  const handleCancelRequest = async (requestId) => {
    try {
      await hospitalAPI.cancelRequest(requestId)
      toast.success('Request cancelled successfully')
      fetchRequests()
    } catch (error) {
      toast.error('Failed to cancel request')
    }
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'approved':
        return <CheckCircle className="h-5 w-5 text-green-600" />
      case 'rejected':
        return <XCircle className="h-5 w-5 text-red-600" />
      case 'fulfilled':
        return <CheckCircle className="h-5 w-5 text-blue-600" />
      default:
        return <Clock className="h-5 w-5 text-yellow-600" />
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'approved':
        return 'badge-success'
      case 'rejected':
        return 'badge-error'
      case 'fulfilled':
        return 'badge-info'
      default:
        return 'badge-warning'
    }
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
        <h1 className="text-2xl md:text-3xl font-bold mb-2">Blood Request Status</h1>
        <p className="text-primary-100">
          Track and manage your hospital's blood requests.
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
            <label className="label">Status</label>
            <select
              className="input"
              value={filters.status}
              onChange={(e) => handleFilterChange('status', e.target.value)}
            >
              <option value="">All Status</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
              <option value="fulfilled">Fulfilled</option>
            </select>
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
            <label className="label">Urgency Level</label>
            <select
              className="input"
              value={filters.urgency}
              onChange={(e) => handleFilterChange('urgency', e.target.value)}
            >
              <option value="">All Levels</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="critical">Critical</option>
            </select>
          </div>

          <div className="flex items-end">
            <Link
              to="/hospital/request-blood"
              className="btn btn-primary w-full"
            >
              New Request
            </Link>
          </div>
        </div>
      </div>

      {/* Requests Table */}
      <div className="bg-white rounded-lg shadow-sm overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Request History</h3>
          <p className="text-sm text-gray-600 mt-1">
            Showing {requests.length} of {pagination.total} requests
          </p>
        </div>

        {requests.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th className="table-header">Request ID</th>
                  <th className="table-header">Date</th>
                  <th className="table-header">Blood Group</th>
                  <th className="table-header">Units</th>
                  <th className="table-header">Urgency</th>
                  <th className="table-header">Status</th>
                  <th className="table-header">Actions</th>
                </tr>
              </thead>
              <tbody>
                {requests.map((request) => (
                  <tr key={request.request_id} className="table-row">
                    <td className="table-cell">
                      <span className="font-medium">#{request.request_id}</span>
                    </td>
                    <td className="table-cell">
                      <div>
                        <div className="font-medium">
                          {new Date(request.request_date).toLocaleDateString()}
                        </div>
                        <div className="text-sm text-gray-500">
                          {new Date(request.request_date).toLocaleTimeString()}
                        </div>
                      </div>
                    </td>
                    <td className="table-cell">
                      <BloodGroupBadge bloodGroup={request.blood_group} size="sm" />
                    </td>
                    <td className="table-cell">
                      <div>
                        <div className="font-medium">{request.units_requested} units</div>
                        {request.units_approved && (
                          <div className="text-sm text-green-600">
                            {request.units_approved} approved
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="table-cell">
                      <span className={`badge badge-${
                        request.urgency_level === 'critical' ? 'error' :
                        request.urgency_level === 'high' ? 'warning' :
                        request.urgency_level === 'medium' ? 'info' : 'success'
                      }`}>
                        {request.urgency_level}
                      </span>
                    </td>
                    <td className="table-cell">
                      <div className="flex items-center space-x-2">
                        {getStatusIcon(request.status)}
                        <span className={`badge ${getStatusColor(request.status)}`}>
                          {request.status}
                        </span>
                      </div>
                    </td>
                    <td className="table-cell">
                      <div className="flex items-center space-x-2">
                        <button className="btn btn-outline btn-sm">
                          <Eye className="h-4 w-4" />
                        </button>
                        {request.status === 'pending' && (
                          <button 
                            onClick={() => handleCancelRequest(request.request_id)}
                            className="btn btn-outline btn-sm text-red-600"
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-12">
            <Clock className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No requests found</h3>
            <p className="text-gray-600 mb-4">
              {filters.status || filters.blood_group || filters.urgency ? 
                'Try adjusting your filters to see more requests.' :
                'You haven\'t made any blood requests yet.'
              }
            </p>
            {!filters.status && !filters.blood_group && !filters.urgency && (
              <Link
                to="/hospital/request-blood"
                className="btn btn-primary"
              >
                Make Your First Request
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
          to="/hospital"
          className="btn btn-outline"
        >
          Back to Dashboard
        </Link>
      </div>
    </div>
  )
}

export default RequestStatus
