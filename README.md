# Subscription Tracker

A comprehensive web application to track and manage recurring subscriptions with renewal reminders, cost analytics, and health insights.

![Subscription Tracker](https://img.shields.io/badge/Status-Active-success)
![.NET](https://img.shields.io/badge/.NET-8.0-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue)

## 🎯 Features

### Core Features
- **User Authentication** - Secure login/register with JWT tokens
- **Subscription Management** - Full CRUD operations for subscriptions
- **Renewal Tracking** - Automatic tracking of renewal dates
- **Cost Analytics** - Monthly and yearly cost breakdowns
- **Smart Insights** - Category-wise analytics and trends

### Dashboard
- Total monthly cost
- Total yearly cost
- Upcoming renewals (next 7 days)
- Expiring subscriptions this month

### Analytics
- **Pie Chart** - Category-wise cost breakdown
- **Line Chart** - Monthly cost trends
- **Insights** - Most expensive subscription, yearly projection

### Supported Categories
- 📺 Streaming (Netflix, Prime, Spotify, etc.)
- ☁️ Cloud Services (AWS, Azure, Google Cloud)
- 💪 Fitness (Gym memberships)
- 🛡️ Insurance
- 🌐 Domains
- 📦 Other

## 🏗️ Technology Stack

### Backend
- **ASP.NET Core 8** - Web API
- **Entity Framework Core** - ORM
- **SQL Server** - Database
- **ASP.NET Identity** - User management
- **JWT** - Authentication
- **Hangfire** - Background jobs for renewal reminders

### Frontend
- **TypeScript** - Type-safe JavaScript
- **Vanilla JavaScript** - No framework dependencies
- **Chart.js** - Data visualization
- **CSS3** - Modern styling with glassmorphism

## 📦 Installation

### Prerequisites
- .NET 8 SDK
- SQL Server (LocalDB or full instance)
- Node.js (for TypeScript compilation)

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend/SubscriptionTracker.API
```

2. Restore packages:
```bash
dotnet restore
```

3. Update database connection string in `appsettings.json` if needed

4. Run migrations:
```bash
dotnet ef database update
```

5. Run the API:
```bash
dotnet run
```

The API will be available at `http://localhost:5000`

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Compile TypeScript:
```bash
npm run build
```

4. Serve the frontend using any static server:
```bash
# Using Python
python -m http.server 5500

# Or using Node.js http-server
npx http-server -p 5500
```

The frontend will be available at `http://localhost:5500`

## 🚀 Usage

1. **Register** - Create a new account
2. **Login** - Sign in with your credentials
3. **Add Subscriptions** - Click "Add Subscription" and fill in details
4. **View Dashboard** - See your cost overview and upcoming renewals
5. **Analyze** - Check analytics for insights and trends

## 📊 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Subscriptions
- `GET /api/subscriptions` - Get all subscriptions
- `GET /api/subscriptions/{id}` - Get subscription by ID
- `POST /api/subscriptions` - Create subscription
- `PUT /api/subscriptions/{id}` - Update subscription
- `DELETE /api/subscriptions/{id}` - Delete subscription

### Dashboard
- `GET /api/dashboard/summary` - Get dashboard summary
- `GET /api/dashboard/analytics` - Get analytics data

## 🎨 Design Features

- **Dark Mode** - Premium dark theme with vibrant accents
- **Glassmorphism** - Modern frosted glass effects
- **Smooth Animations** - Micro-interactions for better UX
- **Responsive Design** - Works on all devices
- **Gradient Backgrounds** - Dynamic animated backgrounds

## 🔒 Security

- JWT token-based authentication
- Password hashing with ASP.NET Identity
- CORS configuration for frontend-backend communication
- Secure API endpoints with authorization

## 📝 License

MIT License - feel free to use this project for personal or commercial purposes.

## 👨‍💻 Author

Built with ❤️ using ASP.NET Core and TypeScript

## 🤝 Contributing

Contributions, issues, and feature requests are welcome!

## 📸 Screenshots

*Add screenshots of your application here*

---

**Happy Tracking! 💳**
