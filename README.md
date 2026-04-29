# DOCKERMULTICONTAINER

A simplified multi-container e-commerce application using Docker Compose with React frontend, Node.js backend, and SQLite database.

## Features

- **Dashboard**: Real-time analytics with metrics
- **Product Management**: Add, edit, delete products
- **Buy Product**: Direct purchase with stock validation
- **Feedback System**: 5-star ratings and customer reviews
- **Purchase History**: Track user purchases and spending

## Tech Stack

- **Frontend**: React, Material-UI, Nginx
- **Backend**: Node.js, Express, SQLite
- **Database**: SQLite (no external dependencies)
- **Containerization**: Docker, Docker Compose

## Quick Start

```bash
# Clone and start the application
git clone https://github.com/mathanm2005/DOCKERMULTICONTAINER.git
cd DOCKERMULTICONTAINER
docker-compose -f docker-compose-sqlite.yml up --build
```

## Access Points

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:3001
- **Health Check**: http://localhost:3001/api/health

## Architecture

```
├── backend/          # Node.js API server
│   ├── server.js     # Main application file
│   ├── package.json  # Dependencies
│   └── Dockerfile    # Container configuration
├── frontend/         # React web application
│   ├── src/         # React components
│   ├── package.json # Dependencies
│   └── Dockerfile   # Container configuration
└── docker-compose-sqlite.yml # Multi-container orchestration
```

## API Endpoints

- `GET /api/products` - List all products
- `POST /api/products` - Create new product
- `POST /api/products/:id/buy` - Buy product
- `GET /api/products/:id/feedback` - View product feedback
- `POST /api/products/:id/feedback` - Add product feedback
- `GET /api/dashboard/stats` - Dashboard statistics
- `GET /api/purchases/:user_id` - User purchase history

## Database Schema

- **products**: Product information and inventory
- **orders**: Customer orders
- **feedback**: Product ratings and reviews
- **purchases**: Simple purchase tracking

## Docker Services

- **backend**: Node.js API server on port 3001
- **frontend**: React app served by Nginx on port 3000
- **sqlite_data**: Persistent database volume

## Development

```bash
# Start development environment
docker-compose -f docker-compose-sqlite.yml up --build

# View logs
docker-compose -f docker-compose-sqlite.yml logs

# Stop application
docker-compose -f docker-compose-sqlite.yml down
```

## License

MIT License
