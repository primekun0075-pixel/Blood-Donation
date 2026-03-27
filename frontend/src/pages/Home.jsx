import { Link } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { 
  Droplet, 
  Heart, 
  Users, 
  Calendar,
  ArrowRight,
  Shield,
  Clock
} from 'lucide-react'
import BloodGroupBadge from '../components/BloodGroupBadge'

const Home = () => {
  const { isAuthenticated, user } = useAuth()

  const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']

  const features = [
    {
      icon: Heart,
      title: 'Save Lives',
      description: 'Your donation can save up to 3 lives. Every drop counts in emergency situations.'
    },
    {
      icon: Users,
      title: 'Join Community',
      description: 'Connect with thousands of donors and hospitals in our growing community.'
    },
    {
      icon: Calendar,
      title: 'Easy Scheduling',
      description: 'Book donation camps at your convenience with our simple scheduling system.'
    },
    {
      icon: Shield,
      title: 'Safe Process',
      description: 'All donations are processed in medically safe environments with professional staff.'
    }
  ]

  const stats = [
    { label: 'Active Donors', value: '10,000+', icon: Users },
    { label: 'Lives Saved', value: '50,000+', icon: Heart },
    { label: 'Partner Hospitals', value: '500+', icon: Droplet },
    { label: 'Blood Camps', value: '1,000+', icon: Calendar }
  ]

  return (
    <div className="space-y-16">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-primary-600 to-primary-700 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              Save Lives Through
              <span className="block text-primary-200">Blood Donation</span>
            </h1>
            <p className="text-xl md:text-2xl text-primary-100 mb-8 max-w-3xl mx-auto">
              Join our community of life-saving donors. Every donation matters, 
              every donor makes a difference.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              {!isAuthenticated ? (
                <>
                  <Link
                    to="/register/donor"
                    className="btn bg-white text-primary-600 hover:bg-gray-100 btn-lg px-8 py-3"
                  >
                    Become a Donor
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Link>
                  <Link
                    to="/search-blood"
                    className="btn border-2 border-white text-white hover:bg-white hover:text-primary-600 btn-lg px-8 py-3"
                  >
                    Search Blood
                  </Link>
                </>
              ) : (
                <Link
                  to={user?.role === 'donor' ? '/donor' : user?.role === 'hospital' ? '/hospital' : '/admin'}
                  className="btn bg-white text-primary-600 hover:bg-gray-100 btn-lg px-8 py-3"
                >
                  Go to Dashboard
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="flex justify-center mb-4">
                  <div className="p-3 bg-primary-50 rounded-lg">
                    <stat.icon className="h-8 w-8 text-primary-600" />
                  </div>
                </div>
                <div className="text-3xl font-bold text-gray-900 mb-2">{stat.value}</div>
                <div className="text-gray-600">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Why Choose BloodBank?
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              We make blood donation simple, safe, and rewarding for everyone involved.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="text-center group">
                <div className="flex justify-center mb-4">
                  <div className="p-4 bg-white rounded-lg shadow-sm group-hover:shadow-md transition-shadow">
                    <feature.icon className="h-8 w-8 text-primary-600" />
                  </div>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  {feature.title}
                </h3>
                <p className="text-gray-600 text-sm">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Blood Groups Section */}
      <section className="bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              All Blood Types Welcome
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Every blood type is valuable. Find out where you fit in our donation community.
            </p>
          </div>
          <div className="grid grid-cols-4 md:grid-cols-8 gap-4">
            {bloodGroups.map((group) => (
              <div key={group} className="text-center">
                <BloodGroupBadge bloodGroup={group} size="lg" />
              </div>
            ))}
          </div>
          <div className="mt-8 text-center">
            <Link
              to="/eligibility"
              className="btn btn-primary"
            >
              Check Eligibility
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Emergency Section */}
      <section className="bg-red-50 border-t border-b border-red-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-red-100 rounded-lg">
                <Clock className="h-8 w-8 text-red-600" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-900">Emergency Blood Needed?</h3>
                <p className="text-gray-600">Quick access to blood inventory for urgent medical needs</p>
              </div>
            </div>
            <Link
              to="/search-blood"
              className="btn btn-primary"
            >
              Search Blood
            </Link>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-primary-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Ready to Make a Difference?
            </h2>
            <p className="text-xl text-primary-100 mb-8 max-w-2xl mx-auto">
              Join thousands of donors who are saving lives every day. 
              Your donation could be someone's miracle.
            </p>
            {!isAuthenticated && (
              <Link
                to="/register/donor"
                className="btn bg-white text-primary-600 hover:bg-gray-100 btn-lg px-8 py-3"
              >
                Register Now
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}

export default Home
