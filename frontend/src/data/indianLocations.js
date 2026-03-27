// 3-Tier Indian Location Data: State → District → City
export const indianLocations = [
  {
    name: "Telangana",
    code: "TS",
    districts: [
      {
        name: "Hyderabad",
        cities: ["Hyderabad", "Secunderabad", "Gachibowli", "Kondapur", "Madhapur", "Banjara Hills", "Jubilee Hills"]
      },
      {
        name: "Rangareddy",
        cities: ["Shamshabad", "Shadnagar", "Chevella", "Vikarabad", "Tandur", "Moinabad"]
      },
      {
        name: "Medchal-Malkajgiri",
        cities: ["Medchal", "Malkajgiri", "Kukatpally", "Balanagar", "Alwal", "Quthbullapur"]
      },
      {
        name: "Karimnagar",
        cities: ["Karimnagar", "Jagtial", "Peddapalli", "Manthani", "Sircilla", "Huzurabad"]
      }
    ]
  },
  {
    name: "Maharashtra",
    code: "MH",
    districts: [
      {
        name: "Mumbai City",
        cities: ["Mumbai", "Colaba", "Worli", "Dadar", "Bandra", "Andheri", "Juhu", "Marine Lines"]
      },
      {
        name: "Mumbai Suburban",
        cities: ["Borivali", "Kandivali", "Malad", "Goregaon", "Powai", "Bhandup", "Mulund", "Thane"]
      },
      {
        name: "Pune",
        cities: ["Pune", "Pimpri-Chinchwad", "Kothrud", "Katraj", "Hinjewadi", "Wakad", "Baner", "Aundh"]
      },
      {
        name: "Nashik",
        cities: ["Nashik", "Malegaon", "Igatpuri", "Trimbakeshwar", "Sinnar", "Deolali"]
      }
    ]
  },
  {
    name: "Karnataka",
    code: "KA",
    districts: [
      {
        name: "Bengaluru Urban",
        cities: ["Bengaluru", "Whitefield", "Electronic City", "HSR Layout", "Koramangala", "Indiranagar", "Jayanagar", "Basavanagudi"]
      },
      {
        name: "Bengaluru Rural",
        cities: ["Devanahalli", "Hoskote", "Nelamangala", "Anekal", "Kolar", "Chikkaballapur"]
      },
      {
        name: "Mysuru",
        cities: ["Mysuru", "Hunsur", "Nanjangud", "Srirangapatna", "Mandya", "Pandavapura"]
      },
      {
        name: "Dakshina Kannada",
        cities: ["Mangaluru", "Udupi", "Puttur", "Bantwal", "Moodbidri", "Surathkal"]
      }
    ]
  },
  {
    name: "Tamil Nadu",
    code: "TN",
    districts: [
      {
        name: "Chennai",
        cities: ["Chennai", "Tambaram", "Ambattur", "Avadi", "Madhavaram", "Tondiarpet", "Royapuram"]
      },
      {
        name: "Coimbatore",
        cities: ["Coimbatore", "Pollachi", "Tiruppur", "Mettupalayam", "Ooty", "Udhagamandalam"]
      },
      {
        name: "Madurai",
        cities: ["Madurai", "Dindigul", "Theni", "Ramanathapuram", "Sivaganga", "Virudhunagar"]
      }
    ]
  },
  {
    name: "Delhi",
    code: "DL",
    districts: [
      {
        name: "Central Delhi",
        cities: ["Connaught Place", "Karol Bagh", "Daryaganj", "Paharganj", "Chandni Chowk"]
      },
      {
        name: "South Delhi",
        cities: ["Hauz Khas", "Greater Kailash", "Defence Colony", "Saket", "Lajpat Nagar"]
      },
      {
        name: "East Delhi",
        cities: ["Preet Vihar", "Laxmi Nagar", "Mayur Vihar", "Patparganj", "Shahdara"]
      },
      {
        name: "West Delhi",
        cities: ["Rajouri Garden", "Janakpuri", "Dwarka", "Punjabi Bagh", "Pitam Pura"]
      }
    ]
  }
]

// Helper functions for 3-tier cascading dropdowns
export const getStates = () => {
  return indianLocations.map(location => location.name)
}

export const getDistrictsByState = (stateName) => {
  const state = indianLocations.find(loc => loc.name === stateName)
  return state ? state.districts.map(district => district.name) : []
}

export const getCitiesByStateAndDistrict = (stateName, districtName) => {
  const state = indianLocations.find(loc => loc.name === stateName)
  if (!state) return []
  
  const district = state.districts.find(d => d.name === districtName)
  return district ? district.cities : []
}

export const getCitiesByState = (stateName) => {
  const state = indianLocations.find(loc => loc.name === stateName)
  if (!state) return []
  
  // Return all cities from all districts in the state
  const allCities = []
  state.districts.forEach(district => {
    allCities.push(...district.cities)
  })
  return allCities
}

export const getAllCities = () => {
  const cities = []
  indianLocations.forEach(state => {
    state.districts.forEach(district => {
      district.cities.forEach(city => {
        cities.push({
          city,
          district: district.name,
          state: state.name
        })
      })
    })
  })
  return cities
}

// Export the locations as indianStates for compatibility
export const indianStates = indianLocations

export default indianLocations
