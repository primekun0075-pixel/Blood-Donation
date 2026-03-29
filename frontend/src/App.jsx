import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import Navbar from './components/Navbar'
import Footer from './components/Footer'

// Public pages
import Home from './pages/Home'
import About from './pages/About'
import Eligibility from './pages/Eligibility'
import SearchBlood from './pages/SearchBlood'
import Login from './pages/Login'
import RegisterDonor from './pages/RegisterDonor'
import RegisterHospital from './pages/RegisterHospital'


// Dashboards
import DonorDashboard from './dashboards/DonorDashboard'
import HospitalDashboard from './pages/HospitalDashboard'
import AdminDashboard from './pages/AdminDashboard'

// Features
import BookCamp from './features/donor/BookCamp'
import DonationHistory from './features/donor/DonationHistory'
import DonorProfile from './features/donor/DonorProfile'
import RequestBlood from './features/hospital/RequestBlood'
import RequestStatus from './features/hospital/RequestStatus'
import ManageDonors from './features/admin/ManageDonors'
import ManageCamps from './features/admin/ManageCamps'
import ManageRequests from './features/admin/ManageRequests'
import ManageInventory from './features/admin/ManageInventory'
import RealTimeDashboard from './features/admin/RealTimeDashboard'
import Analytics from './features/admin/Analytics'

function App() {
  return (
    <AuthProvider>
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1">
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/eligibility" element={<Eligibility />} />
            <Route path="/search-blood" element={<SearchBlood />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register/donor" element={<RegisterDonor />} />
            <Route path="/register/hospital" element={<RegisterHospital />} />


            {/* Protected Routes - Donor */}
            <Route path="/donor" element={
              <ProtectedRoute allowedRoles={['donor']}>
                <DonorDashboard />
              </ProtectedRoute>
            } />
            <Route path="/donor/book-camp" element={
              <ProtectedRoute allowedRoles={['donor']}>
                <BookCamp />
              </ProtectedRoute>
            } />
            <Route path="/donor/donation-history" element={
              <ProtectedRoute allowedRoles={['donor']}>
                <DonationHistory />
              </ProtectedRoute>
            } />
            <Route path="/donor/profile" element={
              <ProtectedRoute allowedRoles={['donor']}>
                <DonorProfile />
              </ProtectedRoute>
            } />

            {/* Protected Routes - Hospital */}
            <Route path="/hospital" element={
              <ProtectedRoute allowedRoles={['hospital']}>
                <HospitalDashboard />
              </ProtectedRoute>
            } />
            <Route path="/hospital/request-blood" element={
              <ProtectedRoute allowedRoles={['hospital']}>
                <RequestBlood />
              </ProtectedRoute>
            } />
            <Route path="/hospital/request-status" element={
              <ProtectedRoute allowedRoles={['hospital']}>
                <RequestStatus />
              </ProtectedRoute>
            } />

            {/* Protected Routes - Admin */}
            <Route path="/admin" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            } />
            <Route path="/admin/donors" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <ManageDonors />
              </ProtectedRoute>
            } />
            <Route path="/admin/camps" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <ManageCamps />
              </ProtectedRoute>
            } />
            <Route path="/admin/requests" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <ManageRequests />
              </ProtectedRoute>
            } />
            <Route path="/admin/inventory" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <ManageInventory />
              </ProtectedRoute>
            } />
            <Route path="/admin/dashboard" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <RealTimeDashboard />
              </ProtectedRoute>
            } />
            <Route path="/admin/analytics" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <Analytics />
              </ProtectedRoute>
            } />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </AuthProvider>
  )
}

export default App
