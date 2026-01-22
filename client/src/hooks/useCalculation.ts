import { useState } from 'react';
import { CalculationRequest, PaymentScheduleResponse, ApiError } from '../types/api.types';

export const useCalculation = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const calculate = async (request: CalculationRequest): Promise<PaymentScheduleResponse | null> => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/calculate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(request)
      });

      const data = await response.json();

      if (!response.ok) {
        const apiError = data as ApiError;
        throw new Error(apiError.message);
      }

      return data as PaymentScheduleResponse;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Calculation failed';
      setError(errorMessage);
      return null;
    } finally {
      setLoading(false);
    }
  };

  return { calculate, loading, error };
};