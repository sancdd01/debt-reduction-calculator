# Debt Reduction Calculator

A modern web application that helps users calculate debt payoff strategies using the Snowball and Avalanche methods. Built with React, TypeScript, and Node.js.

## 🚀 Features

- **Debt Entry Management**: Add and manage multiple debts with creditor names, balances, interest rates, and minimum payments
- **Snowball Method**: Pay off debts from smallest to largest balance for psychological momentum
- **Avalanche Method**: Pay off debts from highest to lowest interest rate to minimize total interest paid
- **Payment Schedule**: Detailed month-by-month payment plan showing exactly how much to pay each creditor
- **Financial Planning**: Input monthly income and extra payment capacity for realistic scenarios

## 🛠️ Tech Stack

### Frontend
- **React 19** with TypeScript
- **Vite** for fast development and building
- **CSS Grid/Flexbox** for responsive design
- **Vitest** for testing (planned)

### Backend
- **Node.js** with Express.js
- **TypeScript** for type safety
- **Jest** for testing
- **CORS** enabled for cross-origin requests

## 📁 Project Structure

```
debt-reduction-calculator/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── hooks/          # Custom React hooks
│   │   ├── types/          # TypeScript type definitions
│   │   ├── utils/          # Utility functions
│   │   └── App.tsx         # Main application component
│   ├── package.json
│   └── vite.config.ts
├── server/                 # Express backend
│   ├── src/
│   │   ├── types/          # Shared TypeScript types
│   │   └── index.ts        # Express server
│   ├── package.json
│   └── tsconfig.json
├── .kiro/specs/           # Feature specifications and tasks
└── package.json           # Root workspace configuration
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm 9+

### Installation

1. Clone the repository:
```bash
git clone https://github.com/YOUR_USERNAME/debt-reduction-calculator.git
cd debt-reduction-calculator
```

2. Install dependencies:
```bash
npm install
```

3. Start the development servers:
```bash
npm run dev
```

This will start both the frontend (http://localhost:5173) and backend (http://localhost:3001) servers concurrently.

### Alternative: Run servers separately

**Backend only:**
```bash
npm run dev:server
```

**Frontend only:**
```bash
npm run dev:client
```

## 🧪 Testing

```bash
# Run all tests
npm test

# Run frontend tests only
npm run test --workspace=client

# Run backend tests only
npm run test --workspace=server
```

## 🏗️ Build for Production

```bash
npm run build
```

## 📋 Development Status

This project follows a spec-driven development approach. Current implementation status:

### ✅ Completed
- Project setup and workspace configuration
- Basic React + TypeScript frontend structure
- Express + TypeScript backend setup
- Development environment with hot reloading
- Basic UI layout and styling
- TypeScript type definitions

### 🚧 In Progress
- Debt calculation engine
- API endpoints for calculations
- Debt entry components
- Results display components

### 📝 Planned
- Property-based testing
- Advanced UI components
- Error handling and validation
- Performance optimizations

See `.kiro/specs/debt-reduction-calculator/tasks.md` for detailed task breakdown.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🎯 Methodology

This project uses **Property-Based Testing** to ensure correctness of debt calculations. The development follows a structured approach:

1. **Requirements** → Define user stories and acceptance criteria
2. **Design** → Create technical specifications and correctness properties  
3. **Implementation** → Build features with comprehensive testing
4. **Validation** → Verify correctness through property-based tests

## 📊 Calculation Methods

### Snowball Method
- Targets the debt with the **lowest balance** first
- Maintains minimum payments on all other debts
- Provides psychological motivation through quick wins
- Best for users who need momentum and motivation

### Avalanche Method  
- Targets the debt with the **highest interest rate** first
- Maintains minimum payments on all other debts
- Minimizes total interest paid over time
- Best for users focused on mathematical optimization

## 🔧 API Endpoints

### `POST /api/calculate`
Calculate debt payoff schedule using specified method.

**Request:**
```json
{
  "debts": [
    {
      "id": "debt-1",
      "creditorName": "Credit Card",
      "balance": 5000,
      "interestRate": 18.5,
      "minimumPayment": 150
    }
  ],
  "monthlyIncome": 5000,
  "extraPayment": 200,
  "method": "snowball"
}
```

**Response:**
```json
{
  "schedule": [...],
  "totalInterestPaid": 1250.50,
  "payoffTimeMonths": 24,
  "totalAmountPaid": 6250.50
}
```

---

Built with ❤️ using modern web technologies