// Test script to demonstrate multi-tenant hospital switching
import { hospitals, getHospitalById } from './multiHospitalData'

// Function to simulate switching between hospitals
export const switchHospital = (hospitalId) => {
  const hospital = getHospitalById(hospitalId)
  if (!hospital) {
    console.error(`Hospital with ID ${hospitalId} not found`)
    return null
  }
  
  console.log(`=== Switched to ${hospital.hospital_name} ===`)
  console.log(`Location: ${hospital.city}, ${hospital.state}`)
  console.log(`Total Requests: ${hospital.dashboard_stats.total_requests}`)
  console.log(`Active Donors: ${hospital.dashboard_stats.active_donors}`)
  console.log(`Pending Requests: ${hospital.dashboard_stats.pending_requests}`)
  console.log(`Blood Inventory Summary:`)
  
  hospital.blood_inventory.forEach(blood => {
    console.log(`  ${blood.blood_group}: ${blood.units_available} available, ${blood.units_reserved} reserved`)
  })
  
  console.log(`Recent Requests: ${hospital.recent_requests.length}`)
  hospital.recent_requests.forEach(req => {
    console.log(`  - ${req.patient_name}: ${req.blood_group} (${req.units_requested} units) - ${req.status}`)
  })
  
  console.log('\n')
  return hospital
}

// Demo function to show all hospitals
export const showAllHospitals = () => {
  console.log('=== Available Hospitals ===')
  hospitals.forEach(hospital => {
    console.log(`${hospital.hospital_id}: ${hospital.hospital_name} (${hospital.city}, ${hospital.state})`)
  })
  console.log('\n')
}

// Quick test function
export const runHospitalSwitchDemo = () => {
  showAllHospitals()
  
  // Switch between different hospitals
  switchHospital('H001') // KIMS Hospital
  switchHospital('H002') // Lilavati Hospital  
  switchHospital('H003') // Manipal Hospital
  
  console.log('Demo completed! You can manually change the currentLoggedInHospital in multiHospitalData.js')
}

export default { switchHospital, showAllHospitals, runHospitalSwitchDemo }
