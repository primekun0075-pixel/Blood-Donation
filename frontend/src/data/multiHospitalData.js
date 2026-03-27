// Multi-Hospital Dummy Data for Blood Donation Platform
export const hospitals = [
  {
    hospital_id: "H001",
    hospital_name: "KIMS Hospital",
    email: "kims@hospital.com",
    phone: "+91-40-23456789",
    address: "Minister Road, Begumpet",
    city: "Hyderabad",
    district: "Hyderabad",
    state: "Telangana",
    license_number: "TS-HOS-001",
    dashboard_stats: {
      total_requests: 156,
      active_donors: 892,
      pending_requests: 12,
      fulfilled_requests: 144,
      critical_requests: 3
    },
    blood_inventory: [
      { blood_group: "A+", units_available: 45, units_reserved: 8, available_units: 37 },
      { blood_group: "A-", units_available: 12, units_reserved: 2, available_units: 10 },
      { blood_group: "B+", units_available: 67, units_reserved: 12, available_units: 55 },
      { blood_group: "B-", units_available: 8, units_reserved: 1, available_units: 7 },
      { blood_group: "AB+", units_available: 23, units_reserved: 5, available_units: 18 },
      { blood_group: "AB-", units_available: 5, units_reserved: 1, available_units: 4 },
      { blood_group: "O+", units_available: 89, units_reserved: 15, available_units: 74 },
      { blood_group: "O-", units_available: 34, units_reserved: 6, available_units: 28 }
    ],
    recent_requests: [
      {
        request_id: "REQ001",
        patient_name: "Rahul Sharma",
        blood_group: "O+",
        units_requested: 3,
        urgency_level: "critical",
        status: "pending",
        request_date: "2026-03-24",
        hospital_name: "KIMS Hospital"
      },
      {
        request_id: "REQ002", 
        patient_name: "Priya Patel",
        blood_group: "A+",
        units_requested: 2,
        urgency_level: "medium",
        status: "approved",
        request_date: "2026-03-23",
        hospital_name: "KIMS Hospital"
      },
      {
        request_id: "REQ003",
        patient_name: "Amit Kumar",
        blood_group: "B+",
        units_requested: 4,
        urgency_level: "high",
        status: "pending",
        request_date: "2026-03-24",
        hospital_name: "KIMS Hospital"
      }
    ],
    notifications: [
      {
        id: "NOTIF001",
        type: "urgent",
        message: "Critical blood request for O+ - 3 units needed",
        timestamp: "2026-03-24T08:30:00Z",
        read: false
      },
      {
        id: "NOTIF002",
        type: "info",
        message: "Blood donation camp scheduled for tomorrow",
        timestamp: "2026-03-23T14:15:00Z",
        read: true
      }
    ]
  },
  {
    hospital_id: "H002",
    hospital_name: "Lilavati Hospital",
    email: "lilavati@hospital.com",
    phone: "+91-22-23456789",
    address: "Bandra West, SV Road",
    city: "Mumbai",
    district: "Mumbai City",
    state: "Maharashtra",
    license_number: "MH-HOS-002",
    dashboard_stats: {
      total_requests: 234,
      active_donors: 1256,
      pending_requests: 18,
      fulfilled_requests: 216,
      critical_requests: 5
    },
    blood_inventory: [
      { blood_group: "A+", units_available: 78, units_reserved: 15, available_units: 63 },
      { blood_group: "A-", units_available: 23, units_reserved: 4, available_units: 19 },
      { blood_group: "B+", units_available: 92, units_reserved: 18, available_units: 74 },
      { blood_group: "B-", units_available: 15, units_reserved: 3, available_units: 12 },
      { blood_group: "AB+", units_available: 34, units_reserved: 8, available_units: 26 },
      { blood_group: "AB-", units_available: 9, units_reserved: 2, available_units: 7 },
      { blood_group: "O+", units_available: 156, units_reserved: 28, available_units: 128 },
      { blood_group: "O-", units_available: 67, units_reserved: 12, available_units: 55 }
    ],
    recent_requests: [
      {
        request_id: "REQ004",
        patient_name: "Sanjay Singh",
        blood_group: "AB+",
        units_requested: 2,
        urgency_level: "high",
        status: "pending",
        request_date: "2026-03-24",
        hospital_name: "Lilavati Hospital"
      },
      {
        request_id: "REQ005",
        patient_name: "Anita Desai",
        blood_group: "O-",
        units_requested: 1,
        urgency_level: "critical",
        status: "approved",
        request_date: "2026-03-23",
        hospital_name: "Lilavati Hospital"
      }
    ],
    notifications: [
      {
        id: "NOTIF003",
        type: "urgent",
        message: "Emergency surgery requires AB- blood - 1 unit",
        timestamp: "2026-03-24T10:45:00Z",
        read: false
      }
    ]
  },
  {
    hospital_id: "H003",
    hospital_name: "Manipal Hospital",
    email: "manipal@hospital.com",
    phone: "+91-80-23456789",
    address: "HAL Airport Road",
    city: "Bengaluru",
    district: "Bengaluru Urban",
    state: "Karnataka",
    license_number: "KA-HOS-003",
    dashboard_stats: {
      total_requests: 189,
      active_donors: 945,
      pending_requests: 8,
      fulfilled_requests: 181,
      critical_requests: 2
    },
    blood_inventory: [
      { blood_group: "A+", units_available: 56, units_reserved: 10, available_units: 46 },
      { blood_group: "A-", units_available: 18, units_reserved: 3, available_units: 15 },
      { blood_group: "B+", units_available: 73, units_reserved: 14, available_units: 59 },
      { blood_group: "B-", units_available: 11, units_reserved: 2, available_units: 9 },
      { blood_group: "AB+", units_available: 28, units_reserved: 6, available_units: 22 },
      { blood_group: "AB-", units_available: 7, units_reserved: 1, available_units: 6 },
      { blood_group: "O+", units_available: 112, units_reserved: 20, available_units: 92 },
      { blood_group: "O-", units_available: 45, units_reserved: 8, available_units: 37 }
    ],
    recent_requests: [
      {
        request_id: "REQ006",
        patient_name: "Venkatesh N",
        blood_group: "B+",
        units_requested: 3,
        urgency_level: "medium",
        status: "pending",
        request_date: "2026-03-24",
        hospital_name: "Manipal Hospital"
      },
      {
        request_id: "REQ007",
        patient_name: "Deepa R",
        blood_group: "A+",
        units_requested: 2,
        urgency_level: "low",
        status: "fulfilled",
        request_date: "2026-03-22",
        hospital_name: "Manipal Hospital"
      }
    ],
    notifications: [
      {
        id: "NOTIF004",
        type: "info",
        message: "Monthly blood drive completed successfully",
        timestamp: "2026-03-23T16:20:00Z",
        read: true
      }
    ]
  }
]

// Helper functions for multi-hospital operations
export const getHospitalById = (hospitalId) => {
  return hospitals.find(h => h.hospital_id === hospitalId)
}

export const getHospitalByEmail = (email) => {
  return hospitals.find(h => h.email === email)
}

export const searchBloodInventory = (bloodGroup, state = null, district = null, city = null) => {
  let results = []
  
  hospitals.forEach(hospital => {
    // Filter by location if specified
    if (state && hospital.state !== state) return
    if (district && hospital.district !== district) return  
    if (city && hospital.city !== city) return
    
    // Find blood group inventory
    const bloodItem = hospital.blood_inventory.find(item => item.blood_group === bloodGroup)
    if (bloodItem && bloodItem.available_units > 0) {
      results.push({
        hospital_id: hospital.hospital_id,
        hospital_name: hospital.hospital_name,
        blood_group: bloodGroup,
        units_available: bloodItem.units_available,
        units_reserved: bloodItem.units_reserved,
        available_units: bloodItem.available_units,
        city: hospital.city,
        district: hospital.district,
        state: hospital.state,
        address: hospital.address,
        phone: hospital.phone
      })
    }
  })
  
  return results
}

export const getAllBloodInventory = () => {
  let allInventory = []
  
  hospitals.forEach(hospital => {
    hospital.blood_inventory.forEach(bloodItem => {
      if (bloodItem.available_units > 0) {
        allInventory.push({
          hospital_id: hospital.hospital_id,
          hospital_name: hospital.hospital_name,
          blood_group: bloodItem.blood_group,
          units_available: bloodItem.units_available,
          units_reserved: bloodItem.units_reserved,
          available_units: bloodItem.available_units,
          city: hospital.city,
          district: hospital.district,
          state: hospital.state,
          address: hospital.address,
          phone: hospital.phone,
          last_updated: new Date().toISOString()
        })
      }
    })
  })
  
  return allInventory
}

// Current logged-in hospital (for demo purposes - this would come from authentication)
export const currentLoggedInHospital = hospitals[0] // Default to KIMS Hospital

export default hospitals
