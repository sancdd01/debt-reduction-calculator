import { useState } from 'react'
import type { FinancialInfo, CalculationMethod } from './types/debt.types'
import './App.css'

function App() {
  const [financialInfo, setFinancialInfo] = useState<FinancialInfo>({
    monthlyIncome: 0,
    extraPayment: 0
  })
  const [loading, setLoading] = useState(false)

  const handleCalculate = async (method: CalculationMethod) => {
    setLoading(true)
    try {
      // API call will be implemented later
      console.log('Calculating with method:', method)
      console.log('Financial info:', financialInfo)
      alert(`${method} calculation started! Check console for details.`)
    } catch (error) {
      console.error('Calculation failed:', error)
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
          <p>Enter your debt information below. (Debt entry components will be implemented next)</p>
          <div style={{ padding: '2rem', background: '#f0f0f0', borderRadius: '8px', textAlign: 'center' }}>
            <em>Debt cards coming soon...</em>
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
              {loading ? 'Calculating...' : 'Calculate Snowball Method'}
            </button>
            <button 
              onClick={() => handleCalculate('avalanche')}
              disabled={loading}
              className="btn btn-secondary"
            >
              {loading ? 'Calculating...' : 'Calculate Avalanche Method'}
            </button>
          </div>
        </section>

        <section className="results-section">
          <h2>Payment Schedule</h2>
          <div style={{ padding: '2rem', background: '#f9f9f9', borderRadius: '8px', textAlign: 'center' }}>
            <em>Results will appear here after calculation...</em>
          </div>
        </section>
      </main>
    </div>
  )
}

export default App
