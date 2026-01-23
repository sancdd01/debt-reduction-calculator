import express from 'express';
import cors from 'cors';
import { DebtCalculator } from './services/DebtCalculator';
import { CalculationRequest, ApiError } from './types/api.types';

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

const calculator = new DebtCalculator();

// Basic health check endpoint
app.get('/api/health', (_req, res) => {
  res.json({ status: 'OK', message: 'Debt Calculator API is running' });
});

// Calculate debt payoff schedule
app.post('/api/calculate', (req, res) => {
  try {
    const request: CalculationRequest = req.body;
    
    // Validation
    if (!request.debts || request.debts.length === 0) {
      const error: ApiError = {
        error: true,
        message: 'At least one debt is required',
        code: 'MISSING_DEBTS'
      };
      return res.status(400).json(error);
    }

    if (!request.method || !['snowball', 'avalanche'].includes(request.method)) {
      const error: ApiError = {
        error: true,
        message: 'Method must be either "snowball" or "avalanche"',
        field: 'method',
        code: 'INVALID_METHOD'
      };
      return res.status(400).json(error);
    }

    if (request.extraPayment < 0) {
      const error: ApiError = {
        error: true,
        message: 'Extra payment cannot be negative',
        field: 'extraPayment',
        code: 'INVALID_EXTRA_PAYMENT'
      };
      return res.status(400).json(error);
    }

    // Validate each debt
    for (const debt of request.debts) {
      if (!debt.creditorName?.trim()) {
        const error: ApiError = {
          error: true,
          message: 'Creditor name is required',
          field: 'creditorName',
          code: 'MISSING_CREDITOR_NAME'
        };
        return res.status(400).json(error);
      }

      if (debt.balance <= 0) {
        const error: ApiError = {
          error: true,
          message: 'Balance must be greater than 0',
          field: 'balance',
          code: 'INVALID_BALANCE'
        };
        return res.status(400).json(error);
      }

      if (debt.interestRate < 0 || debt.interestRate > 100) {
        const error: ApiError = {
          error: true,
          message: 'Interest rate must be between 0% and 100%',
          field: 'interestRate',
          code: 'INVALID_INTEREST_RATE'
        };
        return res.status(400).json(error);
      }

      if (debt.minimumPayment <= 0) {
        const error: ApiError = {
          error: true,
          message: 'Minimum payment must be greater than 0',
          field: 'minimumPayment',
          code: 'INVALID_MINIMUM_PAYMENT'
        };
        return res.status(400).json(error);
      }
    }

    const result = request.method === 'snowball' 
      ? calculator.calculateSnowball(request.debts, request.extraPayment)
      : calculator.calculateAvalanche(request.debts, request.extraPayment);

    res.json(result);
  } catch (error) {
    console.error('Calculation error:', error);
    const apiError: ApiError = {
      error: true,
      message: 'Internal server error during calculation',
      code: 'CALCULATION_ERROR'
    };
    res.status(500).json(apiError);
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

export default app;