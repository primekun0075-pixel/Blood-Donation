import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { adminAPI } from '../../services/api'
import { 
  Calendar, 
  Plus, 
  MapPin,
  Users,
  Clock,
  Edit,
  Trash2,
  Eye
} from 'lucide-react'

const ManageCamps = () => {
  const [camps, setCamps] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchCamps()
  }, [])

  const fetchCamps = async () => {
    try {
      const response = await adminAPI.getCamps()
      setCamps(response.data.camps || [])
    } catch (error) {
      console.error('Failed to fetch camps:', error)
      // Set mock data
      setCamps([
        {
          camp_id: 1,
          title: 'Community Blood Drive',
          location: 'City Center Hall',
          city: 'New York',
          camp_date: '2024-03-20',
          camp_time: '09:00:00',
          organizer: 'Red Cross',
          capacity: 100,
          description: 'Monthly community blood donation drive',
          status: 'upcoming',
          registered_count: 67,
          donations_count: 0,
          total_units_collected: 0
        },
        {
          camp_id: 2,
          title: 'Hospital Blood Camp',
          location: 'General Hospital',
          city: 'Los Angeles',
          camp_date: '2024-03-25',
          camp_time: '10:00:00',
          organizer: 'General Hospital',
          capacity: 50,
          description: 'Hospital-organized blood donation camp',
          status: 'upcoming',
          registered_count: 34,
          donations_count: 0,
          total_units_collected: 0
        }
      ])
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

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-primary-600 to-primary-700 text-white rounded-lg p-6">
        <h1 className="text-2xl md:text-3xl font-bold mb-2">Manage Blood Camps</h1>
        <p className="text-primary-100">Create and manage blood donation camps.</p>
      </div>

      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-gray-900">Blood Camps</h2>
          <Link to="/admin/camps/create" className="btn btn-primary">
            <Plus className="h-4 w-4 mr-2" />
            Create Camp
          </Link>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {camps.map((camp) => (
            <div key={camp.camp_id} className="border border-gray-200 rounded-lg p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{camp.title}</h3>
                  <div className="space-y-2 text-sm text-gray-600 mt-2">
                    <div className="flex items-center">
                      <Calendar className="h-4 w-4 mr-2" />
                      {new Date(camp.camp_date).toLocaleDateString()}
                    </div>
                    <div className="flex items-center">
                      <Clock className="h-4 w-4 mr-2" />
                      {camp.camp_time}
                    </div>
                    <div className="flex items-center">
                      <MapPin className="h-4 w-4 mr-2" />
                      {camp.location}, {camp.city}
                    </div>
                    <div className="flex items-center">
                      <Users className="h-4 w-4 mr-2" />
                      {camp.registered_count}/{camp.capacity} registered
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <span className={`badge ${
                  camp.status === 'upcoming' ? 'badge-info' :
                  camp.status === 'ongoing' ? 'badge-warning' :
                  camp.status === 'completed' ? 'badge-success' :
                  'badge-error'
                }`}>
                  {camp.status}
                </span>
              </div>

              <div className="flex space-x-2 mt-4">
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

export default ManageCamps
