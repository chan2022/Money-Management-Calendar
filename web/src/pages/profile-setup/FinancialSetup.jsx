import { CURRENCIES } from "../../constants/currencies"

function FinancialSetup({
  financialStep,
  familyMemberCount,
  onFamilyMemberCountChange,
  monthlyIncome,
  onMonthlyIncomeChange,
  incomeCurrency,
  onIncomeCurrencyChange,
}) {
  function updateCount(value) {
    const nextCount = Number(value)

    if (Number.isSafeInteger(nextCount) && nextCount >= 1) {
      onFamilyMemberCountChange(nextCount)
    }
  }

  function updateMonthlyIncome(value) {
    if (value === "" || (Number.isFinite(Number(value)) && Number(value) >= 0)) {
      onMonthlyIncomeChange(value)
    }
  }

  if (financialStep === 2) {
    return (
      <div className="setup-fields">
        <div className="setup-field-group">
          <label htmlFor="monthly-income">
            What is your household&apos;s total monthly income after tax?
          </label>
          <p className="setup-field-hint">
            Include income available for household expenses. For irregular
            income, enter a typical monthly average.
          </p>
          <div className="income-input-row">
            <select
              className="setup-field income-currency"
              aria-label="Income currency"
              value={incomeCurrency}
              onChange={(event) => onIncomeCurrencyChange(event.target.value)}
            >
              {CURRENCIES.map((currency) => (
                <option key={currency.code} value={currency.code}>
                  {currency.code} ({currency.symbol})
                </option>
              ))}
            </select>
            <input
              className="setup-field income-amount"
              id="monthly-income"
              type="number"
              min="0"
              step="0.01"
              inputMode="decimal"
              value={monthlyIncome}
              onChange={(event) => updateMonthlyIncome(event.target.value)}
              placeholder="0.00"
            />
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="setup-fields">
      <div className="setup-field-group">
        <label htmlFor="family-member-count">
          How many people are in your household?
        </label>
        <p className="setup-field-hint">Include yourself.</p>
        <div className="family-count-stepper">
          <button
            className="family-count-button"
            type="button"
            aria-label="Decrease household size"
            disabled={familyMemberCount <= 1}
            onClick={() => updateCount(familyMemberCount - 1)}
          >
            -
          </button>
          <input
            className="family-count-input"
            id="family-member-count"
            type="number"
            min="1"
            step="1"
            inputMode="numeric"
            value={familyMemberCount}
            onChange={(event) => updateCount(event.target.value)}
          />
          <button
            className="family-count-button"
            type="button"
            aria-label="Increase household size"
            onClick={() => updateCount(familyMemberCount + 1)}
          >
            +
          </button>
        </div>
      </div>
    </div>
  )
}

export default FinancialSetup