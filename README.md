# Network Intelligence Explorer

A comprehensive platform for analyzing and visualizing complex networks across multiple domains including football player interactions, global trade routes, and cargo shipping networks.

## 🌟 Features

- **Multi-Domain Analysis**: Explore networks in football, trade, and cargo domains
- **Interactive Visualizations**: Dynamic graph visualizations with specialized components for each domain
- **Real-time Insights**: Generate metrics, predictions, and impact analysis
- **Simulation Engine**: Run network simulations to understand system behavior
- **Modern Tech Stack**: FastAPI backend with React frontend

## 🏗️ Architecture

### Backend (Python/FastAPI)
- **Framework**: FastAPI with automatic API documentation
- **Graph Engine**: NetworkX for graph construction and analysis
- **Data Processing**: Pandas and NumPy for data manipulation
- **Database**: PostgreSQL with SQLAlchemy ORM
- **APIs**: RESTful endpoints for graph operations, analytics, and simulations

### Frontend (TypeScript/React)
- **Framework**: React 19 with TypeScript
- **Build Tool**: Vite for fast development and building
- **Visualization**: React Force Graph 2D and Leaflet for interactive maps
- **Styling**: Custom CSS with modern design patterns

## 📊 Domains

### ⚽ Football Network
- Player position analysis and formations
- Event-based interaction modeling
- Tactical network visualization on football pitch

### 🚢 Trade Routes
- Global port connectivity analysis
- Trade flow visualization on world map
- Route optimization and impact assessment

### 📦 Cargo Network
- Shipping route optimization
- Cargo flow analysis
- Logistics network efficiency metrics

## 🚀 Getting Started

### Prerequisites
- Python 3.8+
- Node.js 16+
- PostgreSQL (optional, for persistent storage)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/network-intelligence-explorer.git
   cd network-intelligence-explorer
   ```

2. **Backend Setup**
   ```bash
   cd backend
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   pip install -r requirements.txt
   ```

3. **Frontend Setup**
   ```bash
   cd ../frontend
   npm install
   ```

4. **Environment Configuration**
   ```bash
   # Create .env file in backend directory
   DATABASE_URL=postgresql://user:password@localhost:5432/network_explorer
   ```

### Running the Application

1. **Start Backend**
   ```bash
   cd backend
   uvicorn main:app --reload
   ```

2. **Start Frontend**
   ```bash
   cd frontend
   npm run dev
   ```

3. **Access the Application**
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:8000
   - API Documentation: http://localhost:8000/docs

## 📁 Project Structure

```
network-intelligence-explorer/
├── backend/
│   ├── main.py                 # FastAPI application entry point
│   ├── requirements.txt        # Python dependencies
│   ├── data/                   # Sample datasets
│   │   ├── football/          # Football event data
│   │   ├── trade/             # Trade route data
│   │   └── cargo/             # Cargo shipping data
│   ├── db/                    # Database models and utilities
│   │   ├── models.py          # SQLAlchemy models
│   │   ├── database.py        # Database connection
│   │   └── seed.py            # Data seeding scripts
│   ├── engine/                # Core analysis engine
│   │   ├── graph_builder.py   # Network construction
│   │   ├── insights.py        # Insight generation
│   │   ├── metrics.py         # Network metrics calculation
│   │   └── simulator.py       # Network simulation
│   └── routers/               # API route handlers
│       ├── graph_router.py    # Graph operations
│       ├── analytics_router.py # Analytics endpoints
│       ├── insights_router.py # Insights API
│       └── simulation_router.py # Simulation API
├── frontend/
│   ├── src/
│   │   ├── App.tsx            # Main application component
│   │   ├── main.tsx           # React entry point
│   │   ├── api/               # API client utilities
│   │   ├── components/        # Reusable UI components
│   │   │   ├── GraphCanvas.tsx    # Network visualization
│   │   │   ├── WorldMap.tsx       # Geographic visualization
│   │   │   ├── FootballPitch.tsx  # Football field component
│   │   │   ├── MetricCard.tsx     # Metric display cards
│   │   │   └── ImpactPanel.tsx    # Impact analysis panel
│   │   ├── pages/             # Domain-specific pages
│   │   │   ├── FootballPage.tsx   # Football network page
│   │   │   ├── TradePage.tsx      # Trade routes page
│   │   │   └── CargoPage.tsx      # Cargo network page
│   │   ├── hooks/             # Custom React hooks
│   │   └── types/             # TypeScript type definitions
│   ├── package.json           # Node.js dependencies
│   └── vite.config.ts         # Vite configuration
└── README.md                  # This file
```

## 🔧 API Endpoints

### Graph Operations
- `GET /api/graph/{domain}` - Retrieve network graph for domain
- `POST /api/graph/{domain}/build` - Build network from data

### Analytics
- `GET /api/analytics/{domain}/metrics` - Calculate network metrics
- `GET /api/analytics/{domain}/centrality` - Compute centrality measures

### Insights
- `GET /api/insights/{domain}` - Generate domain-specific insights
- `POST /api/insights/{domain}/predict` - Predict network behavior

### Simulation
- `POST /api/simulation/{domain}/run` - Run network simulation
- `GET /api/simulation/{domain}/results` - Get simulation results

## 🛠️ Development

### Backend Development
```bash
cd backend
# Run tests
pytest

# Run with auto-reload
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

### Frontend Development
```bash
cd frontend
# Run development server
npm run dev

# Build for production
npm run build

# Run linting
npm run lint
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- NetworkX for graph analysis capabilities
- React Force Graph for network visualizations
- Leaflet for interactive maps
- FastAPI for the robust API framework