# Blood Donation Camp Management System

A comprehensive blood donation management platform inspired by NHS Give Blood, built with React, Node.js, Express, and MySQL.

## Features

### Donor Features
- Registration and login system
- View upcoming blood donation camps
- Register for donation camps
- Track donation history
- Receive notifications

### Hospital Features
- Hospital registration
- Search blood inventory
- Request blood units
- Track request status

### Admin Features
- Comprehensive analytics dashboard
- Manage donors, hospitals, and camps
- Manage blood requests and inventory
- View donation statistics and charts

## Tech Stack

### Frontend
- React.js (Vite)
- React Router
- Axios
- TailwindCSS
- Chart.js

### Backend
- Node.js
- Express.js
- JWT Authentication
- bcrypt password hashing

### Database
- MySQL

## Project Structure

```
blood-donation-camp-management/
├── frontend/                 # React frontend
│   ├── src/
│   │   ├── components/       # Reusable components
│   │   ├── pages/           # Public pages
│   │   ├── dashboards/      # Role-based dashboards
│   │   ├── features/        # Feature-specific components
│   │   └── services/        # API services
├── backend/                  # Node.js backend
│   ├── controllers/         # Route controllers
│   ├── routes/             # API routes
│   ├── middleware/         # Custom middleware
│   ├── models/             # Database models
│   └── server.js           # Server entry point
└── database/                # MySQL schema and migrations
```

## Quick Start

### Prerequisites
- Node.js (v16 or higher)
- MySQL Server
- npm or yarn

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Setup the database:
   ```bash
   mysql -u root -p < database/schema.sql
   ```

4. Configure environment variables:
   ```bash
   cp backend/.env.example backend/.env
   # Edit .env with your database credentials
   ```

5. Start the development server:
   ```bash
   npm run dev
   ```

The application will be available at:
- Frontend: http://localhost:5173
- Backend API: http://localhost:5000

## Default Admin Credentials

- Email: admin@bloodbank.com
- Password: admin123

## API Documentation

API endpoints are documented in the `/api-docs` route when the server is running.

## License

MIT License
