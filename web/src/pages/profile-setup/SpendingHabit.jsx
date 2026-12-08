const FREQUENCIES = [
  { value: "weekly", label: "Weekly" },
  { value: "monthly", label: "Monthly" },
]

const SHOPPING_FREQUENCIES = [
  { value: "rarely", label: "Rarely" },
  { value: "sometimes", label: "Sometimes" },
  { value: "often", label: "Often" },
]

function SpendingHabit({
  householdSize,
  incomeCurrency,
  spending,
  onSpendingChange,
}) {
  const suggestedGroceries = String(householdSize * 250)
  const groceriesAmount = spending.groceriesCustomized
    ? spending.groceriesAmount
    : suggestedGroceries

  function updateField(field, value) {
    onSpendingChange((current) => ({ ...current, [field]: value }))
  }

  function updateAmount(field, value) {
    if (value === "" || (Number.isFinite(Number(value)) && Number(value) >= 0)) {
      updateField(field, value)
    }
  }

  function renderAmountField(id, label, field, options = {}) {
    const { frequencyField, suggested = false } = options
    const amount =
      field === "groceriesAmount" ? groceriesAmount : spending[field]
    const frequency = spending[frequencyField]

    return (
      <div className="lifestyle-field">
        <label htmlFor={id}>
          {label}
          {suggested && <span className="lifestyle-optional">Suggested</span>}
          {options.optional && (
            <span className="lifestyle-optional">Optional</span>
          )}
        </label>
        <div className="lifestyle-amount-row">
          <div className="lifestyle-money-input">
            <span className="lifestyle-currency" aria-hidden="true">
              {incomeCurrency}
            </span>
            <input
              className="setup-field lifestyle-amount-input"
              id={id}
              type="number"
              min="0"
              step="0.01"
              inputMode="decimal"
              value={amount}
              onChange={(event) => {
                if (field === "groceriesAmount") {
                  const value = event.target.value
                  if (
                    value === "" ||
                    (Number.isFinite(Number(value)) && Number(value) >= 0)
                  ) {
                    onSpendingChange((current) => ({
                      ...current,
                      groceriesAmount: value,
                      groceriesCustomized: true,
                    }))
                  }
                  return
                }
                updateAmount(field, event.target.value)
              }}
              placeholder="0.00"
            />
            <span className="lifestyle-amount-frequency" aria-hidden="true">
              /{frequency}
            </span>
          </div>
          <fieldset className="lifestyle-frequency">
            <legend>{label} frequency</legend>
            <div className="lifestyle-choice-group">
              {FREQUENCIES.map((option) => (
                <button
                  aria-pressed={frequency === option.value}
                  className={`lifestyle-choice${frequency === option.value ? " is-selected" : ""}`}
                  key={option.value}
                  onClick={() => updateField(frequencyField, option.value)}
                  type="button"
                >
                  {option.label}
                </button>
              ))}
            </div>
          </fieldset>
        </div>
        {suggested && (
          <p className="setup-field-hint">
            Starting estimate for a household of {householdSize}; edit as needed.
          </p>
        )}
      </div>
    )
  }

  function renderChoiceGroup(label, field, options) {
    return (
      <fieldset className="lifestyle-choice-field">
        <legend>{label}</legend>
        <div className="lifestyle-choice-group">
          {options.map((option) => (
            <button
              aria-pressed={spending[field] === option.value}
              className={`lifestyle-choice${spending[field] === option.value ? " is-selected" : ""}`}
              key={option.value}
              onClick={() => updateField(field, option.value)}
              type="button"
            >
              {option.label}
            </button>
          ))}
        </div>
      </fieldset>
    )
  }

  return (
    <div className="lifestyle-setup">
      <p className="lifestyle-note">You can change these later.</p>

      <details className="subscription-category lifestyle-dropdown">
        <summary className="subscription-category-title">
          <span className="lifestyle-dropdown-heading">
            <span>Food</span>
            <span className="lifestyle-dropdown-subtitle">
              Tell us about your everyday eating habits
            </span>
          </span>
        </summary>
        <div className="lifestyle-group">
          {renderAmountField(
            "lifestyle-groceries",
            "Groceries",
            "groceriesAmount",
            { suggested: true, frequencyField: "groceriesFrequency" },
          )}
          {renderAmountField("lifestyle-eating-out", "Eating out", "eatingOutAmount", {
            frequencyField: "eatingOutFrequency",
            optional: true,
          })}
          {renderAmountField("lifestyle-coffee", "Coffee / Cafe", "coffeeAmount", {
            frequencyField: "coffeeFrequency",
            optional: true,
          })}
        </div>
      </details>

      <details className="subscription-category lifestyle-dropdown">
        <summary className="subscription-category-title">
          <span className="lifestyle-dropdown-heading">
            <span>Daily Moving Around</span>
            <span className="lifestyle-dropdown-subtitle">
              How you get around besides your car
            </span>
          </span>
        </summary>
        <div className="lifestyle-group">
          {renderAmountField(
            "lifestyle-transport-cost",
            "Public transport / taxi / other",
            "transportAmount",
            { frequencyField: "transportFrequency", optional: true },
          )}
        </div>
      </details>

      <details className="subscription-category lifestyle-dropdown">
        <summary className="subscription-category-title">
          <span className="lifestyle-dropdown-heading">
            <span>Shopping &amp; Personal Care</span>
            <span className="lifestyle-dropdown-subtitle">
              Your regular shopping and self-care spending
            </span>
          </span>
        </summary>
        <div className="lifestyle-group">
          {renderChoiceGroup(
            "How often do you shop?",
            "shoppingFrequency",
            SHOPPING_FREQUENCIES,
          )}
          {renderAmountField(
            "lifestyle-shopping-spend",
            "Average shopping spend",
            "shoppingAmount",
            { frequencyField: "shoppingAmountFrequency", optional: true },
          )}
          {renderAmountField(
            "lifestyle-personal-care",
            "Personal care (hair, beauty, etc.)",
            "personalCareAmount",
            { frequencyField: "personalCareFrequency", optional: true },
          )}
        </div>
      </details>

      <details className="subscription-category lifestyle-dropdown">
        <summary className="subscription-category-title">
          <span className="lifestyle-dropdown-heading">
            <span>Lifestyle &amp; Fun</span>
            <span className="lifestyle-dropdown-subtitle">
              Entertainment, hobbies, and travel plans
            </span>
          </span>
        </summary>
        <div className="lifestyle-group">
          {renderChoiceGroup(
            "Do you want to save for travel?",
            "travelSaving",
            [
              { value: "yes", label: "Yes" },
              { value: "no", label: "No" },
            ],
          )}
          {spending.travelSaving === "yes" && (
            <>
              {renderAmountField(
                "lifestyle-travel-goal",
                "Travel saving goal",
                "travelGoalAmount",
                { frequencyField: "travelGoalFrequency", optional: true },
              )}
              <div className="lifestyle-field">
                <label htmlFor="lifestyle-planned-trip">
                  Any planned trip?{" "}
                  <span className="lifestyle-optional">Optional</span>
                </label>
                <input
                  className="setup-field"
                  id="lifestyle-planned-trip"
                  type="text"
                  value={spending.plannedTrip}
                  onChange={(event) =>
                    updateField("plannedTrip", event.target.value)
                  }
                  placeholder="Destination or trip"
                />
              </div>
            </>
          )}
          {renderAmountField(
            "lifestyle-entertainment",
            "Entertainment (movies, hobbies, events)",
            "entertainmentAmount",
            { frequencyField: "entertainmentFrequency", optional: true },
          )}
        </div>
      </details>

      <details className="subscription-category lifestyle-dropdown">
        <summary className="subscription-category-title">
          <span className="lifestyle-dropdown-heading">
            <span>Personal Growth</span>
            <span className="lifestyle-dropdown-subtitle">
              Money you spend on learning and self-improvement
            </span>
          </span>
        </summary>
        <div className="lifestyle-group">
          {renderAmountField(
            "lifestyle-self-improvement",
            "Study / self-improvement",
            "personalGrowthAmount",
            { frequencyField: "personalGrowthFrequency", optional: true },
          )}
        </div>
      </details>
    </div>
  )
}

export default SpendingHabit