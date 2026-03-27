import { useState } from 'react'
import { Link } from 'react-router-dom'
import { 
  CheckCircle, 
  XCircle, 
  AlertCircle, 
  Heart,
  Droplet,
  Calendar,
  Weight,
  Shield
} from 'lucide-react'
import BloodGroupBadge from '../components/BloodGroupBadge'

const Eligibility = () => {
  const [age, setAge] = useState('')
  const [weight, setWeight] = useState('')
  const [hasHealthConditions, setHasHealthConditions] = useState(false)
  const [hasRecentMedications, setHasRecentMedications] = useState(false)
  const [hasRecentTattoos, setHasRecentTattoos] = useState(false)
  const [hasRecentTravel, setHasRecentTravel] = useState(false)

  const checkEligibility = () => {
    if (!age || !weight) return null

    const ageNum = parseInt(age)
    const weightNum = parseFloat(weight)

    if (ageNum < 18 || ageNum > 60) return false
    if (weightNum < 50) return false
    if (hasHealthConditions) return false
    if (hasRecentMedications) return false
    if (hasRecentTattoos) return false
    if (hasRecentTravel) return false

    return true
  }

  const isEligible = checkEligibility()

  const eligibilityCriteria = [
    {
      icon: Calendar,
      title: 'Age Requirements',
      eligible: '18-60 years old',
      ineligible: 'Under 18 or over 60 years old',
      check: age && parseInt(age) >= 18 && parseInt(age) <= 60
    },
    {
      icon: Weight,
      title: 'Weight Requirements',
      eligible: 'Minimum 50kg (110 lbs)',
      ineligible: 'Under 50kg (110 lbs)',
      check: weight && parseFloat(weight) >= 50
    },
    {
      icon: Heart,
      title: 'Health Status',
      eligible: 'Good overall health',
      ineligible: 'Chronic illnesses or infections',
      check: !hasHealthConditions
    },
    {
      icon: Shield,
      title: 'Recent Activities',
      eligible: 'No recent tattoos, travel, or medications',
      ineligible: 'Recent tattoos, travel, or certain medications',
      check: !hasRecentTattoos && !hasRecentTravel && !hasRecentMedications
    }
  ]

  const deferralReasons = [
    'Cold, flu, or sore throat within 7 days',
    'Recent dental work (within 72 hours)',
    'Major surgery within 6 months',
    'Pregnancy or recent childbirth',
    'Blood transfusion within 1 year',
    'Tattoo or piercing within 6 months',
    'Travel to malaria-risk areas within 1 year',
    'Certain medications (antibiotics, acne medication)',
    'Exposure to hepatitis or HIV',
    'Intravenous drug use'
  ]

  const benefits = [
    'Free health screening',
    'Knowledge of your blood type',
    'Potential health benefits',
    'Saving up to 3 lives per donation',
    'Community contribution',
    'Regular health monitoring'
  ]

  return (
    <div className="space-y-16">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-primary-600 to-primary-700 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              Blood Donation
              <span className="block text-primary-200">Eligibility Check</span>
            </h1>
            <p className="text-xl md:text-2xl text-primary-100 mb-8 max-w-3xl mx-auto">
              Find out if you're eligible to donate blood and join our life-saving community.
            </p>
          </div>
        </div>
      </section>

      {/* Interactive Eligibility Checker */}
      <section className="bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Check Your Eligibility
            </h2>
            <p className="text-xl text-gray-600">
              Answer a few questions to see if you can donate blood today.
            </p>
          </div>

          <div className="bg-gray-50 rounded-lg p-8">
            <div className="grid md:grid-cols-2 gap-8">
              <div className="space-y-6">
                <div>
                  <label className="label">Age</label>
                  <input
                    type="number"
                    min="18"
                    max="60"
                    className="input"
                    placeholder="Enter your age"
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                  />
                </div>

                <div>
                  <label className="label">Weight (kg)</label>
                  <input
                    type="number"
                    min="50"
                    step="0.1"
                    className="input"
                    placeholder="Enter your weight"
                    value={weight}
                    onChange={(e) => setWeight(e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="font-medium text-gray-900">Health Questions</h3>
                
                <label className="flex items-start space-x-3 cursor-pointer">
                  <input
                    type="checkbox"
                    className="mt-1"
                    checked={hasHealthConditions}
                    onChange={(e) => setHasHealthConditions(e.target.checked)}
                  />
                  <span className="text-sm text-gray-700">
                    Do you have any chronic health conditions (diabetes, heart disease, etc.)?
                  </span>
                </label>

                <label className="flex items-start space-x-3 cursor-pointer">
                  <input
                    type="checkbox"
                    className="mt-1"
                    checked={hasRecentMedications}
                    onChange={(e) => setHasRecentMedications(e.target.checked)}
                  />
                  <span className="text-sm text-gray-700">
                    Have you taken any medications in the last 7 days?
                  </span>
                </label>

                <label className="flex items-start space-x-3 cursor-pointer">
                  <input
                    type="checkbox"
                    className="mt-1"
                    checked={hasRecentTattoos}
                    onChange={(e) => setHasRecentTattoos(e.target.checked)}
                  />
                  <span className="text-sm text-gray-700">
                    Have you gotten a tattoo or piercing in the last 6 months?
                  </span>
                </label>

                <label className="flex items-start space-x-3 cursor-pointer">
                  <input
                    type="checkbox"
                    className="mt-1"
                    checked={hasRecentTravel}
                    onChange={(e) => setHasRecentTravel(e.target.checked)}
                  />
                  <span className="text-sm text-gray-700">
                    Have you traveled internationally in the last 12 months?
                  </span>
                </label>
              </div>
            </div>

            {/* Eligibility Result */}
            {isEligible !== null && (
              <div className={`mt-8 p-6 rounded-lg border-2 ${
                isEligible 
                  ? 'bg-green-50 border-green-200' 
                  : 'bg-red-50 border-red-200'
              }`}>
                <div className="flex items-center space-x-3">
                  {isEligible ? (
                    <>
                      <CheckCircle className="h-8 w-8 text-green-600" />
                      <div>
                        <h3 className="text-lg font-semibold text-green-900">
                          You're Eligible to Donate!
                        </h3>
                        <p className="text-green-700">
                          Based on your answers, you meet the basic requirements for blood donation.
                        </p>
                      </div>
                    </>
                  ) : (
                    <>
                      <XCircle className="h-8 w-8 text-red-600" />
                      <div>
                        <h3 className="text-lg font-semibold text-red-900">
                          Not Eligible at This Time
                        </h3>
                        <p className="text-red-700">
                          Based on your answers, you may not be eligible to donate blood currently.
                        </p>
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}

            <div className="mt-6 text-center">
              <Link
                to="/register/donor"
                className={`btn btn-lg px-8 py-3 ${
                  isEligible ? 'btn-primary' : 'btn-outline'
                }`}
              >
                {isEligible ? 'Register as Donor' : 'Learn More'}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Detailed Criteria */}
      <section className="bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Eligibility Criteria
            </h2>
            <p className="text-xl text-gray-600">
              Detailed requirements for blood donation eligibility.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {eligibilityCriteria.map((criterion, index) => (
              <div key={index} className="bg-white rounded-lg p-6 shadow-sm">
                <div className="flex items-center mb-4">
                  <criterion.icon className="h-6 w-6 text-primary-600 mr-3" />
                  <h3 className="font-semibold text-gray-900">{criterion.title}</h3>
                </div>
                <div className="space-y-2">
                  <div className="flex items-start space-x-2">
                    <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                    <span className="text-sm text-gray-700">{criterion.eligible}</span>
                  </div>
                  <div className="flex items-start space-x-2">
                    <XCircle className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />
                    <span className="text-sm text-gray-700">{criterion.ineligible}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Deferral Reasons */}
      <section className="bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Temporary Deferral Reasons
            </h2>
            <p className="text-xl text-gray-600">
              Some conditions may temporarily prevent you from donating blood.
            </p>
          </div>

          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
            <div className="flex items-start space-x-3 mb-4">
              <AlertCircle className="h-6 w-6 text-yellow-600 mt-1" />
              <div>
                <h3 className="text-lg font-semibold text-yellow-900 mb-2">
                  You may be temporarily deferred if:
                </h3>
                <ul className="grid md:grid-cols-2 gap-2 text-sm text-yellow-800">
                  {deferralReasons.map((reason, index) => (
                    <li key={index} className="flex items-start space-x-2">
                      <span className="text-yellow-600 mt-1">•</span>
                      <span>{reason}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <p className="text-sm text-yellow-700">
              These deferrals are temporary and you may be eligible to donate in the future.
            </p>
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="bg-primary-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Benefits of Blood Donation
            </h2>
            <p className="text-xl text-gray-600">
              Beyond saving lives, blood donation offers personal benefits too.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {benefits.map((benefit, index) => (
              <div key={index} className="bg-white rounded-lg p-6 shadow-sm text-center">
                <Heart className="h-8 w-8 text-primary-600 mx-auto mb-3" />
                <p className="text-gray-700">{benefit}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Blood Types Info */}
      <section className="bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Blood Types and Donation
            </h2>
            <p className="text-xl text-gray-600">
              Every blood type is valuable and needed.
            </p>
          </div>

          <div className="grid grid-cols-4 gap-4 mb-8">
            {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((type) => (
              <div key={type} className="text-center">
                <BloodGroupBadge bloodGroup={type} size="lg" />
              </div>
            ))}
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
            <div className="flex items-start space-x-3">
              <Droplet className="h-6 w-6 text-blue-600 mt-1" />
              <div>
                <h3 className="text-lg font-semibold text-blue-900 mb-2">
                  Universal Donor & Recipient
                </h3>
                <div className="text-sm text-blue-800 space-y-1">
                  <p><strong>O-</strong> is the universal donor - can donate to any blood type</p>
                  <p><strong>AB+</strong> is the universal recipient - can receive from any blood type</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-primary-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Ready to Save Lives?
            </h2>
            <p className="text-xl text-primary-100 mb-8 max-w-2xl mx-auto">
              Join thousands of donors who are making a difference in their communities.
            </p>
            <Link
              to="/register/donor"
              className="btn bg-white text-primary-600 hover:bg-gray-100 btn-lg px-8 py-3"
            >
              Register to Donate
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}

export default Eligibility
