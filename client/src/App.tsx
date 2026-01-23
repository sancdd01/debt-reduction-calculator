import { useState } from 'react'
import type { Debt, FinancialInfo, CalculationMethod } from './types/debt.types'
import type { PaymentScheduleResponse } from './types/api.types'
import './App.css'

function App() {
  // Initialize with 5 empty debt cards
  const [debts, setDebts] = useState<Debt[]>(() => 
    Array.from({ length: 5 }, (_, index) => ({
      id: `debt-${index + 1}`,
      creditorName: '',
      balance: 0,
      interestRate: 0,
      minimumPayment: 0
    }))
  )
  
  const [financialInfo, setFinancialInfo] = useState<FinancialInfo>({
    monthlyIncome: 0,
    extraPayment: 0
  })
  const [loading, setLoading] = useState(false)
  const [results, setResults] = useState<PaymentScheduleResponse | null>(null)
  const [calculationMethod, setCalculationMethod] = useState<CalculationMethod | null>(null)
  const [error, setError] = useState<string | null>(null)

  const updateDebt = (id: string, updates: Partial<Debt>) => {
    setDebts(prev => prev.map(debt => 
      debt.id === id ? { ...debt, ...updates } : debt
    ))
  }

  const addDebt = () => {
    setDebts(prev => [...prev, {
      id: `debt-${prev.length + 1}`,
      creditorName: '',
      balance: 0,
      interestRate: 0,
      minimumPayment: 0
    }])
  }

  const removeDebt = (id: string) => {
    if (debts.length > 1) {
      setDebts(prev => prev.filter(debt => debt.id !== id))
    }
  }

  const getValidDebts = () => {
    return debts.filter(debt => 
      debt.creditorName.trim() && 
      debt.balance > 0 && 
      debt.interestRate >= 0 && 
      debt.minimumPayment > 0
    )
  }

  const handleCalculate = async (method: CalculationMethod) => {
    const validDebts = getValidDebts()
    
    if (validDebts.length === 0) {
      setError('Please enter at least one valid debt with all required fields filled out.')
      return
    }

    if (financialInfo.extraPayment < 0) {
      setError('Extra payment cannot be negative.')
      return
    }

    setLoading(true)
    setError(null)
    setCalculationMethod(method)
    
    try {
      const response = await fetch('/api/calculate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          debts: validDebts,
          monthlyIncome: financialInfo.monthlyIncome,
          extraPayment: financialInfo.extraPayment,
          method
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Calculation failed')
      }

      setResults(data)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Calculation failed'
      setError(errorMessage)
      console.error('Calculation error:', err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="app">
      <header>
        <h1>Debt Reduction Calculator</h1>
        <p>Calculate your debt payoff strategy using Snowball or Avalanche methods</p>
      </header>
      
      <main>
        <section className="debt-entry-section">
          <h2>Your Debts</h2>
          <p>Enter your debt information below. Start with 5 debts, add more if needed.</p>
          
          <div className="debt-cards-grid">
            {debts.map((debt, index) => (
              <div key={debt.id} className="debt-card">
                <div className="debt-card-header">
                  <h3>Debt {index + 1}</h3>
                  {debts.length > 5 && (
                    <button 
                      className="remove-btn"
                      onClick={() => removeDebt(debt.id)}
                      aria-label="Remove debt"
                    >
                      ×
                    </button>
                  )}
                </div>

                <div className="debt-card-body">
                  <div className="input-group">
                    <label htmlFor={`creditor-${debt.id}`}>Creditor Name</label>
                    <input
                      id={`creditor-${debt.id}`}
                      type="text"
                      value={debt.creditorName}
                      onChange={(e) => updateDebt(debt.id, { creditorName: e.target.value })}
                      placeholder="e.g., Chase Credit Card"
                    />
                  </div>

                  <div className="input-group">
                    <label htmlFor={`balance-${debt.id}`}>Balance ($)</label>
                    <input
                      id={`balance-${debt.id}`}
                      type="number"
                      min="0"
                      step="0.01"
                      value={debt.balance || ''}
                      onChange={(e) => updateDebt(debt.id, { balance: parseFloat(e.target.value) || 0 })}
                      placeholder="0.00"
                    />
                  </div>

                  <div className="input-group">
                    <label htmlFor={`rate-${debt.id}`}>Interest Rate (%)</label>
                    <input
                      id={`rate-${debt.id}`}
                      type="number"
                      min="0"
                      max="100"
                      step="0.01"
                      value={debt.interestRate || ''}
                      onChange={(e) => updateDebt(debt.id, { interestRate: parseFloat(e.target.value) || 0 })}
                      placeholder="0.00"
                    />
                  </div>

                  <div className="input-group">
                    <label htmlFor={`payment-${debt.id}`}>Minimum Payment ($)</label>
                    <input
                      id={`payment-${debt.id}`}
                      type="number"
                      min="0"
                      step="0.01"
                      value={debt.minimumPayment || ''}
                      onChange={(e) => updateDebt(debt.id, { minimumPayment: parseFloat(e.target.value) || 0 })}
                      placeholder="0.00"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          <div className="add-debt-section">
            <button onClick={addDebt} className="btn btn-outline">
              + Add Another Debt
            </button>
          </div>
        </section>

        <section className="financial-info-section">
          <h2>Financial Information</h2>
          <div className="financial-inputs">
            <div className="input-group">
              <label htmlFor="monthlyIncome">Monthly Household Income</label>
              <input
                id="monthlyIncome"
                type="number"
                min="0"
                step="0.01"
                value={financialInfo.monthlyIncome || ''}
                onChange={(e) => setFinancialInfo(prev => ({
                  ...prev,
                  monthlyIncome: parseFloat(e.target.value) || 0
                }))}
                placeholder="Enter your monthly income"
              />
            </div>
            <div className="input-group">
              <label htmlFor="extraPayment">Extra Monthly Payment</label>
              <input
                id="extraPayment"
                type="number"
                min="0"
                step="0.01"
                value={financialInfo.extraPayment || ''}
                onChange={(e) => setFinancialInfo(prev => ({
                  ...prev,
                  extraPayment: parseFloat(e.target.value) || 0
                }))}
                placeholder="Additional amount you can pay monthly"
              />
            </div>
          </div>
        </section>

        <section className="calculation-section">
          <h2>Calculate Your Payoff Strategy</h2>
          <div className="method-explanations">
            <div className="method-explanation">
              <h3>Snowball Method</h3>
              <p>Pay off debts from smallest to largest balance. Builds momentum and motivation.</p>
            </div>
            <div className="method-explanation">
              <h3>Avalanche Method</h3>
              <p>Pay off debts from highest to lowest interest rate. Saves the most money on interest.</p>
            </div>
          </div>
          
          <div className="calculation-buttons">
            <button 
              onClick={() => handleCalculate('snowball')}
              disabled={loading}
              className="btn btn-primary"
            >
              {loading && calculationMethod === 'snowball' ? 'Calculating...' : 'Calculate Snowball Method'}
            </button>
            <button 
              onClick={() => handleCalculate('avalanche')}
              disabled={loading}
              className="btn btn-secondary"
            >
              {loading && calculationMethod === 'avalanche' ? 'Calculating...' : 'Calculate Avalanche Method'}
            </button>
          </div>
          
          {error && (
            <div className="error-message">
              <strong>Error:</strong> {error}
            </div>
          )}
        </section>

        {results && (
          <section className="results-section">
            <h2>Payment Schedule - {calculationMethod === 'snowball' ? 'Snowball' : 'Avalanche'} Method</h2>
            
            <div className="schedule-summary">
              <div className="summary-item">
                <span className="summary-label">Payoff Time:</span>
                <span className="summary-value">{results.payoffTimeMonths} months</span>
              </div>
              <div className="summary-item">
                <span className="summary-label">Total Interest Paid:</span>
                <span className="summary-value">${results.totalInterestPaid.toFixed(2)}</span>
              </div>
              <div className="summary-item">
                <span className="summary-label">Total Amount Paid:</span>
                <span className="summary-value">${results.totalAmountPaid.toFixed(2)}</span>
              </div>
            </div>

            <div className="table-container">
              <table className="payment-schedule-table">
                <thead>
                  <tr>
                    <th>Month</th>
                    {getValidDebts().map(debt => (
                      <th key={debt.id}>{debt.creditorName || `Debt ${debt.id.split('-')[1]}`}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {results.schedule.map((monthData, index) => (
                    <tr key={index}>
                      <td className="month-cell">{monthData.month}</td>
                      {getValidDebts().map(debt => {
                        const payment = monthData.payments.find(p => p.debtId === debt.id);
                        const amount = payment?.amount || 0;
                        const remainingBalance = payment?.remainingBalance || 0;
                        
                        return (
                          <td key={debt.id} className={`payment-cell ${amount === 0 ? 'paid-off' : ''}`}>
                            <div className="payment-amount">
                              {amount > 0 ? `$${amount.toFixed(2)}` : '—'}
                            </div>
                            {remainingBalance > 0 && (
                              <div className="remaining-balance">
                                Balance: ${remainingBalance.toFixed(2)}
                              </div>
                            )}
                            {remainingBalance === 0 && amount === 0 && (
                              <div className="paid-off-indicator">PAID OFF</div>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </main>
    </div>
  )
}

export default App
