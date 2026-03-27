import { Link } from 'react-router-dom'
import { Droplet, Phone, Mail, MapPin } from 'lucide-react'

const Footer = () => {
  return (
    <footer className="bg-gray-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Logo and Description */}
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center space-x-2 mb-4">
              <Droplet className="h-8 w-8 text-primary-500" />
              <span className="text-xl font-bold">BloodBank</span>
            </div>
            <p className="text-gray-300 mb-4">
              A comprehensive blood donation management system connecting donors, hospitals, 
              and blood banks to save lives through efficient blood donation and distribution.
            </p>
            <div className="flex space-x-4">
              <div className="flex items-center space-x-2 text-gray-400">
                <Phone className="h-4 w-4" />
                <span className="text-sm">+91 9439274641</span>
              </div>
              <div className="flex items-center space-x-2 text-gray-400">
                <Mail className="h-4 w-4" />
                <span className="text-sm">info@bloodbank.com</span>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-2">
              <li>
                <Link to="/about" className="text-gray-300 hover:text-white transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/eligibility" className="text-gray-300 hover:text-white transition-colors">
                  Donation Eligibility
                </Link>
              </li>
              <li>
                <Link to="/search-blood" className="text-gray-300 hover:text-white transition-colors">
                  Search Blood
                </Link>
              </li>
              <li>
                <Link to="/register/donor" className="text-gray-300 hover:text-white transition-colors">
                  Become a Donor
                </Link>
              </li>
            </ul>
          </div>

          {/* Services */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Services</h3>
            <ul className="space-y-2">
              <li>
                <span className="text-gray-300">Blood Donation Camps</span>
              </li>
              <li>
                <span className="text-gray-300">Emergency Blood Supply</span>
              </li>
              <li>
                <span className="text-gray-300">Hospital Partnerships</span>
              </li>
              <li>
                <span className="text-gray-300">Blood Testing & Screening</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="border-t border-gray-800 mt-8 pt-8 flex flex-col md:flex-row justify-between items-center">
          <div className="flex items-center space-x-2 text-gray-400 mb-4 md:mb-0">
            <MapPin className="h-4 w-4" />
            <span className="text-sm">Saheed Nagar, Bhubaneswar, Odisha 751007</span>
          </div>
          <div className="text-gray-400 text-sm">
            © {new Date().getFullYear()} BloodBank. All rights reserved.
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer
