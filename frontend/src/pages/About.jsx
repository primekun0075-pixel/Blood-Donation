import { Link } from 'react-router-dom'
import { 
  Heart, 
  Users, 
  Shield, 
  Award, 
  Clock,
  Target,
  Globe,
  Building
} from 'lucide-react'

const About = () => {
  const mission = [
    {
      icon: Heart,
      title: 'Save Lives',
      description: 'Connect blood donors with patients in need through our efficient platform'
    },
    {
      icon: Users,
      title: 'Build Community',
      description: 'Create a network of dedicated donors and healthcare providers'
    },
    {
      icon: Shield,
      title: 'Ensure Safety',
      description: 'Maintain highest standards in blood collection and distribution'
    }
  ]

  const stats = [
    { number: '50,000+', label: 'Lives Saved', icon: Heart },
    { number: '10,000+', label: 'Active Donors', icon: Users },
    { number: '500+', label: 'Partner Hospitals', icon: Building },
    { number: '1,000+', label: 'Blood Camps', icon: Target }
  ]

  const values = [
    {
      title: 'Compassion',
      description: 'We believe in the power of human kindness and the gift of life.',
      color: 'red'
    },
    {
      title: 'Excellence',
      description: 'We strive for the highest standards in everything we do.',
      color: 'blue'
    },
    {
      title: 'Integrity',
      description: 'We operate with transparency and earn trust through our actions.',
      color: 'green'
    },
    {
      title: 'Innovation',
      description: 'We continuously improve our systems to better serve our community.',
      color: 'purple'
    }
  ]

  const team = [
    {
      name: 'Ayush Nayak',
      role: 'Medical Director',
      image: '/team/team1.jpg'
    },
    {
      name: 'Sourav Barik',
      role: 'Operations Manager',
      image: '/team/team2.jpg'
    },
    {
      name: 'Sumit Pradhan',
      role: 'Donor Relations Lead',
      image: '/team/team3.jpg'
    },
    {
      name: 'Rudra Prasad Baral',
      role: 'IT Director',
      image: '/team/team4.jpg'
    },
    {
      name: 'Ritik Kumar Singh',
      role: 'Community Outreach',
      image: '/team/team5.jpg'
    }
  ]

  return (
    <div className="space-y-16">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-primary-600 to-primary-700 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              About BloodBank
            </h1>
            <p className="text-xl md:text-2xl text-primary-100 mb-8 max-w-3xl mx-auto">
              Leading the way in blood donation management, connecting donors with those in need 
              through innovative technology and compassionate service.
            </p>
          </div>
        </div>
      </section>

      {/* Mission Section */}
      <section className="bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Our Mission
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              We're dedicated to making blood donation accessible, safe, and impactful for everyone.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {mission.map((item, index) => (
              <div key={index} className="text-center group">
                <div className="flex justify-center mb-4">
                  <div className="p-4 bg-primary-50 rounded-lg group-hover:shadow-md transition-shadow">
                    <item.icon className="h-8 w-8 text-primary-600" />
                  </div>
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  {item.title}
                </h3>
                <p className="text-gray-600">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="flex justify-center mb-4">
                  <div className="p-3 bg-white rounded-lg shadow-sm">
                    <stat.icon className="h-8 w-8 text-primary-600" />
                  </div>
                </div>
                <div className="text-3xl font-bold text-gray-900 mb-2">{stat.number}</div>
                <div className="text-gray-600">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Our Values
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              The principles that guide our work and shape our culture.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {values.map((value, index) => (
              <div key={index} className="text-center">
                <div className={`w-16 h-16 bg-${value.color}-100 rounded-full flex items-center justify-center mx-auto mb-4`}>
                  <div className={`w-8 h-8 bg-${value.color}-500 rounded-full`}></div>
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  {value.title}
                </h3>
                <p className="text-gray-600 text-sm">
                  {value.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              How It Works
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Simple, efficient, and life-saving process for everyone involved.
            </p>
          </div>
          <div className="grid md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="w-12 h-12 bg-primary-600 text-white rounded-full flex items-center justify-center mx-auto mb-4 font-bold">
                1
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Register</h3>
              <p className="text-gray-600 text-sm">
                Sign up as a donor or hospital partner
              </p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-primary-600 text-white rounded-full flex items-center justify-center mx-auto mb-4 font-bold">
                2
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Connect</h3>
              <p className="text-gray-600 text-sm">
                Find donation camps or request blood
              </p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-primary-600 text-white rounded-full flex items-center justify-center mx-auto mb-4 font-bold">
                3
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Donate</h3>
              <p className="text-gray-600 text-sm">
                Give blood at scheduled camps
              </p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-primary-600 text-white rounded-full flex items-center justify-center mx-auto mb-4 font-bold">
                4
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Save Lives</h3>
              <p className="text-gray-600 text-sm">
                Blood reaches patients in need
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Our Leadership Team
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Dedicated professionals committed to our mission.
            </p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-8">
            {team.map((member, index) => (
              <div key={index} className="text-center group">
                <div className="w-24 h-24 rounded-full overflow-hidden mx-auto mb-4 bg-gray-300 group-hover:shadow-lg transition-shadow flex items-center justify-center">
                  <img
                    src={member.image}
                    alt={member.name}
                    className="w-full h-full object-cover"
                    onError={(e) => { e.target.textContent = '📷'; e.target.style.display = 'none' }}
                  />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-1">
                  {member.name}
                </h3>
                <p className="text-gray-600 text-sm">
                  {member.role}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-primary-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Join Our Life-Saving Mission
            </h2>
            <p className="text-xl text-primary-100 mb-8 max-w-2xl mx-auto">
              Whether you're a donor or healthcare provider, you can make a difference.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/register/donor"
                className="btn bg-white text-primary-600 hover:bg-gray-100 btn-lg px-8 py-3"
              >
                Become a Donor
              </Link>
              <Link
                to="/register/hospital"
                className="btn border-2 border-white text-white hover:bg-white hover:text-primary-600 btn-lg px-8 py-3"
              >
                Partner Hospital
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

export default About
