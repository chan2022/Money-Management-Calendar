import { CURRENCIES } from "../../constants/currencies"

const PAYMENT_FREQUENCIES = [
  { value: "monthly", label: "Monthly" },
  { value: "quarterly", label: "Every 3 months" },
  { value: "twice-yearly", label: "Twice a year" },
  { value: "yearly", label: "Yearly" },
]

const UTILITIES = [
  { value: "electricity", label: "Electricity" },
  { value: "water", label: "Water" },
  { value: "gas", label: "Gas" },
  { value: "internet", label: "Internet" },
  { value: "trash", label: "Trash" },
]

const HOMEOWNER_COSTS = [
  { id: "mortgage", label: "Mortgage" },
  { id: "propertyTax", label: "Property tax" },
  { id: "homeInsurance", label: "Home insurance" },
  { id: "hoa", label: "HOA / management fee" },
  { id: "maintenance", label: "Maintenance / repairs estimate" },
]

function FinancialSetup({
  financialStep,
  familyMemberCount,
  onFamilyMemberCountChange,
  monthlyIncome,
  onMonthlyIncomeChange,
  incomeCurrency,
  onIncomeCurrencyChange,
  housing,
  onHousingChange,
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

  function updateHousing(field, value) {
    onHousingChange((current) => ({ ...current, [field]: value }))
  }

  function updateHousingAmount(value, onChange) {
    if (value === "" || (Number.isFinite(Number(value)) && Number(value) >= 0)) {
      onChange(value)
    }
  }

  function updateHomeownerCost(costId, field, value) {
    onHousingChange((current) => ({
      ...current,
      homeownerCosts: {
        ...current.homeownerCosts,
        [costId]: {
          ...current.homeownerCosts[costId],
          [field]: value,
        },
      },
    }))
  }

  function toggleUtility(utility, checked) {
    onHousingChange((current) => ({
      ...current,
      includedUtilities: checked
        ? [...current.includedUtilities, utility]
        : current.includedUtilities.filter((item) => item !== utility),
    }))
  }

  function renderCostFields(
    id,
    label,
    amount,
    frequency,
    onAmountChange,
    onFrequencyChange,
    frequencyLabel = `${label} payment frequency`,
  ) {
    return (
      <div className="housing-cost-field" key={id}>
        <label htmlFor={`${id}-amount`}>
          {label} ({incomeCurrency}) <span className="setup-field-hint">Optional</span>
        </label>
        <div className="housing-cost-row">
          <input
            className="setup-field"
            id={`${id}-amount`}
            type="number"
            min="0"
            step="0.01"
            inputMode="decimal"
            value={amount}
            onChange={(event) =>
              updateHousingAmount(event.target.value, onAmountChange)
            }
            placeholder="0.00"
          />
          <select
            className="setup-field housing-frequency"
            aria-label={frequencyLabel}
            value={frequency}
            onChange={(event) => onFrequencyChange(event.target.value)}
          >
            {PAYMENT_FREQUENCIES.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    )
  }

  if (financialStep === 3) {
    const situationOptions = [
      { value: "rent", label: "I rent" },
      { value: "own", label: "I own (homeowner)" },
      { value: "family", label: "I live with family / no housing cost" },
      { value: "other", label: "Other" },
    ]

    return (
      <div className="setup-fields">
        <fieldset className="living-situation-options">
          <legend>What is your living situation?</legend>
          {situationOptions.map((option) => (
            <label
              className={`living-situation-option${housing.livingSituation === option.value ? " is-selected" : ""}`}
              key={option.value}
            >
              <input
                type="radio"
                name="living-situation"
                value={option.value}
                checked={housing.livingSituation === option.value}
                onChange={() => updateHousing("livingSituation", option.value)}
              />
              <span>{option.label}</span>
            </label>
          ))}
        </fieldset>

        {housing.livingSituation === "rent" && (
          <div className="housing-section">
            {renderCostFields(
              "rent",
              "Rent amount",
              housing.rentAmount,
              housing.rentFrequency,
              (value) => updateHousing("rentAmount", value),
              (value) => updateHousing("rentFrequency", value),
              "How often do you pay rent?",
            )}
            <div className="setup-field-group">
              <label htmlFor="next-rent-payment">
                Next payment date <span className="setup-field-hint">Optional</span>
              </label>
              <input
                className="setup-field"
                id="next-rent-payment"
                type="date"
                value={housing.nextPaymentDate}
                onChange={(event) =>
                  updateHousing("nextPaymentDate", event.target.value)
                }
              />
            </div>
            <fieldset className="housing-utilities">
              <legend>Are any utilities included in the rent?</legend>
              <div className="utility-inclusion-options">
                {[
                  { value: "no", label: "No" },
                  { value: "partially", label: "Partially" },
                  { value: "yes", label: "Yes" },
                ].map((option) => (
                  <label key={option.value}>
                    <input
                      type="radio"
                      name="utilities-included"
                      value={option.value}
                      checked={housing.utilitiesIncluded === option.value}
                      onChange={() =>
                        onHousingChange((current) => ({
                          ...current,
                          utilitiesIncluded: option.value,
                          includedUtilities:
                            option.value === "no"
                              ? []
                              : current.includedUtilities,
                        }))
                      }
                    />
                    {option.label}
                  </label>
                ))}
              </div>
              {housing.utilitiesIncluded !== "no" && (
                <div className="included-utilities">
                  <p className="setup-field-hint">
                    Which utilities are included?
                  </p>
                  <div className="utility-checkboxes">
                    {UTILITIES.map((utility) => (
                      <label key={utility.value}>
                        <input
                          type="checkbox"
                          checked={housing.includedUtilities.includes(
                            utility.value,
                          )}
                          onChange={(event) =>
                            toggleUtility(utility.value, event.target.checked)
                          }
                        />
                        {utility.label}
                      </label>
                    ))}
                  </div>
                </div>
              )}
            </fieldset>
          </div>
        )}

        {housing.livingSituation === "own" && (
          <div className="housing-section">
            <p className="setup-field-hint">
              Enter any costs that apply. Amounts use {incomeCurrency}.
            </p>
            <div className="housing-cost-list">
              {HOMEOWNER_COSTS.map((cost) =>
                renderCostFields(
                  cost.id,
                  cost.label,
                  housing.homeownerCosts[cost.id].amount,
                  housing.homeownerCosts[cost.id].frequency,
                  (value) =>
                    updateHomeownerCost(cost.id, "amount", value),
                  (value) =>
                    updateHomeownerCost(cost.id, "frequency", value),
                ),
              )}
            </div>
          </div>
        )}

        {housing.livingSituation === "family" && (
          <p className="setup-field-hint">
            No housing cost will be added for this step.
          </p>
        )}

        {housing.livingSituation === "other" && (
          <div className="housing-section">
            <div className="setup-field-group">
              <label htmlFor="other-housing-description">
                Describe your living situation
              </label>
              <input
                className="setup-field"
                id="other-housing-description"
                type="text"
                value={housing.otherDescription}
                onChange={(event) =>
                  updateHousing("otherDescription", event.target.value)
                }
                placeholder="For example, shared accommodation"
              />
            </div>
            {renderCostFields(
              "other-housing",
              "Regular housing cost",
              housing.otherAmount,
              housing.otherFrequency,
              (value) => updateHousing("otherAmount", value),
              (value) => updateHousing("otherFrequency", value),
            )}
          </div>
        )}
      </div>
    )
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

  if (financialStep !== 1) {
    return (
      <div className="setup-placeholder">
        <p>Questions for this financial step will be added here.</p>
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