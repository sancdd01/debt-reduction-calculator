import { useState, useCallback } from 'react';
import { Debt } from '../types/debt.types';

export const useDebts = (initialCount = 5) => {
  const [debts, setDebts] = useState<Debt[]>(() => 
    Array.from({ length: initialCount }, (_, index) => ({
      id: `debt-${index + 1}`,
      creditorName: '',
      balance: 0,
      interestRate: 0,
      minimumPayment: 0
    }))
  );

  const addDebt = useCallback(() => {
    setDebts(prev => [...prev, {
      id: `debt-${prev.length + 1}`,
      creditorName: '',
      balance: 0,
      interestRate: 0,
      minimumPayment: 0
    }]);
  }, []);

  const updateDebt = useCallback((id: string, updates: Partial<Debt>) => {
    setDebts(prev => prev.map(debt => 
      debt.id === id ? { ...debt, ...updates } : debt
    ));
  }, []);

  const removeDebt = useCallback((id: string) => {
    setDebts(prev => prev.filter(debt => debt.id !== id));
  }, []);

  const getValidDebts = useCallback(() => {
    return debts.filter(debt => 
      debt.creditorName.trim() && 
      debt.balance > 0 && 
      debt.interestRate >= 0 && 
      debt.minimumPayment > 0
    );
  }, [debts]);

  return { debts, addDebt, updateDebt, removeDebt, getValidDebts };
};