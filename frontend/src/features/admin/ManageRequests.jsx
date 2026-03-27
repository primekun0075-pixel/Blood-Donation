import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { adminAPI } from '../../services/api'
import { 
  Clock, 
  CheckCircle, 
  XCircle, 
  AlertTriangle,
  Droplet,
  Building,
  Eye,
  Filter
} from 'lucide-react'
import BloodGroupBadge from '../../components/BloodGroupBadge'

const ManageRequests = () => {
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchRequests()
  }, [])

  const fetchRequests = async () => {
    try {
      const response = await adminAPI.getRequests()
      setRequests(response.data.requests || [])
    } catch (error) {
      console.error('Failed to fetch requests:', error)
      // Set mock data
      setRequests([
        {
          request_id: 1,
          blood_group: 'A+',
          units_requested: 2.0,
          units_approved: null,
          urgency_level: 'high',
          status: 'pending',
          request_date: '2024-03-15T10:30:00Z',
          approval_date: null,
          fulfillment_date: null,
          hospital_name: 'General Hospital',
          units_available: 234
        },
        {
          request_id: 2,
          blood_group: 'O+',
          units_requested: 1.0,
          units_approved: 1.0,
          urgency_level: 'medium',
          status: 'approved',
          request_date: '2024-03-15T09:00:00Z',
          approval_date: '2024-03-15T11:15:00Z',
          fulfillment_date: null,
          hospital_name: 'City Medical Center',
          units_available: 345
        }
      ])
    } finally {
      setLoading(false)
    }
  }

  const handleApprove = async (requestId) => {
    try {
      await adminAPI.approveRequest(requestId, { units_approved: 2.0 })
      fetchRequests()
    } catch (error) {
      console.error('Failed to approve request:', error)
    }
  }

  const handleReject = async (requestId) => {
    try {
      await adminAPI.rejectRequest(requestId, { rejection_reason: 'Insufficient stock' })
      fetchRequests()
    } catch (error) {
      console.error('Failed to reject request:', error)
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
      <div className="bg-gradient-to-r from-primary-600 to-primary-700 text-white rounded-lg p-6">
        <h1 className="text-2xl md:text-3xl font-bold mb-2">Manage Blood Requests</h1>
        <p className="text-primary-100">Review and approve blood requests from hospitals.</p>
      </div>

      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-gray-900">Blood Requests</h2>
          <div className="flex items-center space-x-2">
            <button className="btn btn-outline btn-sm">
              <Filter className="h-4 w-4 mr-2" />
              Filter
            </button>
          </div>
        </div>

        <div className="space-y-4">
          {requests.map((request) => (
            <div key={request.request_id} className="border border-gray-200 rounded-lg p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-4 mb-4">
                    <BloodGroupBadge bloodGroup={request.blood_group} />
                    <span className="text-lg font-semibold">{request.units_requested} units</span>
                    <span className={`badge badge-${
                      request.urgency_level === 'critical' ? 'error' :
                      request.urgency_level === 'high' ? 'warning' :
                      request.urgency_level === 'medium' ? 'info' : 'success'
                    }`}>
                      {request.urgency_level} urgency
                    </span>
                    <span className={`badge ${
                      request.status === 'pending' ? 'badge-warning' :
                      request.status === 'approved' ? 'badge-success' :
                      request.status === 'rejected' ? 'badge-error' : 'badge-info'
                    }`}>
                      {request.status}
                    </span>
                  </div>
                  
                  <div className="grid md:grid-cols-2 gap-4 text-sm text-gray-600">
                    <div>
                      <div className="flex items-center">
                        <Building className="h-4 w-4 mr-2" />
                        {request.hospital_name}
                      </div>
                      <div className="flex items-center mt-1">
                        <Clock className="h-4 w-4 mr-2" />
                        Requested: {new Date(request.request_date).toLocaleDateString()}
                      </div>
                    </div>
                    <div>
                      <div className="flex items-center">
                        <Droplet className="h-4 w-4 mr-2" />
                        Available: {request.units_available} units
                      </div>
                      {request.approval_date && (
                        <div className="flex items-center mt-1">
                          <CheckCircle className="h-4 w-4 mr-2" />
                          Approved: {new Date(request.approval_date).toLocaleDateString()}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-2 ml-4">
                  <button className="btn btn-outline btn-sm">
                    <Eye className="h-4 w-4" />
                  </button>
                  {request.status === 'pending' && (
                    <>
                      <button 
                        onClick={() => handleApprove(request.request_id)}
                        className="btn btn-primary btn-sm"
                      >
                        <CheckCircle className="h-4 w-4 mr-1" />
                        Approve
                      </button>
                      <button 
                        onClick={() => handleReject(request.request_id)}
                        className="btn btn-outline btn-sm text-red-600"
                      >
                        <XCircle className="h-4 w-4 mr-1" />
                        Reject
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="text-center">
        <Link to="/admin" className="btn btn-outline">Back to Dashboard</Link>
      </div>
    </div>
  )
}

export default ManageRequests
