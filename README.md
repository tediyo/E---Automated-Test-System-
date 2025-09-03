# Automated Test System

A comprehensive automated testing system built with Next.js, Node.js, and Java Selenium Runner for web application testing with real-time performance monitoring.

## 🏗️ Architecture

```
┌────────────────────────────┐
│       Next.js Frontend      │
│ - UI for Test Builder       │
│ - Dashboard for Results     │
│ - Calls Node.js API         │
│ - WebSocket for real-time   │
└───────────┬────────────────┘
            │
            ▼
┌────────────────────────────┐
│      Node.js Backend        │
│ - REST API for Test CRUD    │
│ - WebSocket (push updates)  │
│ - Stores test cases (DB)    │
│ - Sends test JSON → Java    │
│ - Collects results          │
└───────────┬────────────────┘
            │ REST/Queue
            ▼
┌────────────────────────────┐
│   Java Selenium Runner      │
│ - Exposed via REST (/run)   │
│ - Runs Selenium actions     │
│ - Measures performance      │
│ - Returns JSON results      │
└───────────┬────────────────┘
            │
            ▼
┌────────────────────────────┐
│         MongoDB             │
│ - Test case definitions     │
│ - Execution results         │
│ - Metrics history           │
└────────────────────────────┘
```

## ✨ Features

- **Test Case Builder**: Visual interface for creating test sequences
- **Real-time Execution**: Live monitoring of test execution progress
- **Performance Metrics**: Response time, load time, and resource usage tracking
- **Screenshot Capture**: Automatic screenshots on failures
- **WebSocket Integration**: Real-time updates to the dashboard
- **MongoDB Storage**: Flexible schema for test cases and results
- **RESTful API**: Clean API endpoints for all operations

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ 
- MongoDB 5+
- Java 11+ (for Selenium Runner)
- Chrome/Chromium browser

### 1. Clone and Install Dependencies

```bash
git clone <repository-url>
cd automated-test-system

# Install all dependencies
npm run install:all
```

### 2. Set Up MongoDB

```bash
# Start MongoDB (adjust path as needed)
mongod --dbpath /path/to/data/db

# Or use Docker
docker run -d -p 27017:27017 --name mongodb mongo:latest
```

### 3. Configure Environment

Create `.env` files in both `backend/` and `frontend/` directories:

**Backend (.env)**
```env
MONGODB_URI=mongodb://localhost:27017/automated-test-system
PORT=3001
NODE_ENV=development
JAVA_RUNNER_URL=http://localhost:8080
```

**Frontend (.env.local)**
```env
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_WS_URL=ws://localhost:3001
```

### 4. Start the System

```bash
# Start both frontend and backend
npm run dev

# Or start individually
npm run dev:frontend    # Frontend on http://localhost:3000
npm run dev:backend     # Backend on http://localhost:3001
```

### 5. Java Selenium Runner Setup

The Java Selenium Runner should be running on port 8080 and expose a `/run-test` endpoint. See the Java implementation section below.

## 📁 Project Structure

```
automated-test-system/
├── frontend/                 # Next.js Frontend
│   ├── src/
│   │   ├── app/             # App Router pages
│   │   ├── components/      # Reusable components
│   │   ├── types/          # TypeScript types
│   │   └── utils/          # Utility functions
│   ├── package.json
│   └── tailwind.config.js
├── backend/                  # Node.js Backend
│   ├── src/
│   │   ├── config/         # Database & app config
│   │   ├── controllers/    # API controllers
│   │   ├── models/         # MongoDB models
│   │   ├── routes/         # API routes
│   │   └── index.ts        # Main server file
│   ├── package.json
│   └── tsconfig.json
├── shared/                  # Shared utilities
└── package.json            # Root package.json
```

## 🔧 API Endpoints

### Test Cases
- `POST /api/test-cases` - Create test case
- `GET /api/test-cases` - List test cases
- `GET /api/test-cases/:id` - Get test case by ID
- `PUT /api/test-cases/:id` - Update test case
- `DELETE /api/test-cases/:id` - Delete test case

### Test Executions
- `POST /api/test-executions/run` - Run a test
- `GET /api/test-executions` - List executions
- `GET /api/test-executions/:id` - Get execution by ID

## 🧪 Test Case Format

```json
{
  "name": "Login Flow Test",
  "description": "Complete user login process",
  "url": "https://example.com",
  "timeout": 30000,
  "retryCount": 2,
  "steps": [
    {
      "action": "goto",
      "value": "https://example.com/login",
      "order": 0,
      "timeout": 5000
    },
    {
      "action": "type",
      "selector": "input[name='username']",
      "value": "testuser",
      "order": 1,
      "timeout": 5000
    },
    {
      "action": "click",
      "selector": "button[type='submit']",
      "order": 2,
      "timeout": 5000
    }
  ]
}
```

## 🔌 WebSocket Events

- `join-test-execution`: Join a specific test execution room
- `test-update`: Real-time test execution updates
- `step-complete`: Individual step completion notifications
- `execution-complete`: Test execution completion

## 📊 Performance Metrics

The system captures:
- **Response Time**: Time for each action to complete
- **Load Time**: Page load and element wait times
- **Memory Usage**: Browser memory consumption
- **CPU Usage**: System resource utilization
- **Screenshots**: Visual evidence of failures

## 🐳 Docker Support

```bash
# Build and run with Docker Compose
docker-compose up -d

# Or build individually
docker build -t frontend ./frontend
docker build -t backend ./backend
```

## 🧪 Testing

```bash
# Run backend tests
cd backend && npm test

# Run frontend tests
cd frontend && npm test
```

## 📝 Development

### Adding New Test Actions

1. Update the `TestStep` interface in `backend/src/types/index.ts`
2. Add the action to the enum
3. Update the frontend form in `frontend/src/app/test-cases/new/page.tsx`
4. Implement the action in the Java Selenium Runner

### Customizing Performance Metrics

1. Modify the `PerformanceMetric` interface
2. Update the Java Runner to collect new metrics
3. Add visualization components to the frontend

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details

## 🆘 Support

For issues and questions:
- Create an issue in the repository
- Check the documentation
- Review the API endpoints

## 🔮 Roadmap

- [ ] Parallel test execution
- [ ] Advanced reporting and analytics
- [ ] CI/CD integration
- [ ] Mobile app testing support
- [ ] AI-powered test generation
- [ ] Performance regression detection
'