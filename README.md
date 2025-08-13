# GTA HomeDirect - Commission-Free Real Estate Marketplace

A modern, commission-free real estate marketplace for the Greater Toronto Area (GTA) that connects buyers and sellers directly, eliminating traditional brokerage fees.

## 🏠 Features

### Core Functionality
- **Commission-Free Listings**: Connect buyers and sellers directly without agent fees
- **User Authentication**: Secure JWT-based registration and login system
- **Property Management**: Complete CRUD operations for property listings
- **Real-Time Messaging**: WebSocket-powered chat between buyers and sellers
- **AI Price Analysis**: Statistical market analysis with interactive charts
- **Interactive Maps**: OpenStreetMap integration with property markers
- **Admin Panel**: Property moderation and user management
- **Mobile-Responsive**: Optimized for all device sizes

### Property Features
- Support for both sales and rentals
- Advanced search and filtering capabilities
- Property image galleries
- Detailed property descriptions and features
- Location-based search with postal codes
- Property approval workflow

### Analytics & Tools
- Market price analysis using local data
- Commission savings calculator
- Price trend visualizations
- Market insights and recommendations

## 🛠 Tech Stack

### Frontend
- **React 18** with TypeScript
- **Tailwind CSS** for styling
- **Wouter** for client-side routing
- **TanStack Query** for data fetching
- **React Hook Form** with Zod validation
- **Shadcn/ui** component library
- **Leaflet.js** for interactive maps
- **Chart.js** for data visualization
- **Socket.IO** client for real-time features

### Backend
- **Node.js** with Express
- **TypeScript** for type safety
- **MongoDB** with in-memory storage (easily switchable to MongoDB Atlas)
- **JWT** for authentication
- **bcrypt** for password hashing
- **WebSocket** (ws) for real-time messaging
- **Zod** for schema validation

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn
- MongoDB Atlas account (optional - uses in-memory storage by default)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/gta-homedirect.git
   cd gta-homedirect
   