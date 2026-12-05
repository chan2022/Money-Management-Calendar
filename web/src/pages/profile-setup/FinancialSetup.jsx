import { CURRENCIES } from "../../constants/currencies"
import {
  OTHER_SUBSCRIPTION_CATEGORY_ID,
  SUBSCRIPTION_CATEGORIES,
  SUBSCRIPTION_FREQUENCIES,
} from "./subscriptionSetupData"
import CarSetup from "./CarSetup"

const PAYMENT_FREQUENCIES = [
  { value: "monthly", label: "Monthly" },
  { value: "quarterly", label: "Every 3 months" },
  { value: "twice-yearly", label: "Twice a year" },
  { value: "yearly", label: "Yearly" },
]

const UTILITY_TYPES = [
  { id: "electricity", label: "Electricity" },
  { id: "gas", label: "Gas" },
  { id: "water", label: "Water" },
  { id: "internet", label: "Internet" },
  { id: "mobilePhone", label: "Mobile Phone" },
  { id: "trash", label: "Trash / Garbage" },
]

const INSURANCE_TYPES = [
  { id: "health", label: "Health" },
  { id: "vehicle", label: "Car / Vehicle" },
  { id: "homeRenters", label: "Home / Renters" },
  { id: "life", label: "Life" },
]

const DEBT_TYPES = [
  { id: "creditCard", label: "Credit card" },
  { id: "studentLoan", label: "Student loan" },
  { id: "personalLoan", label: "Personal loan" },
  { id: "carLoan", label: "Car loan" },
]

const DEBT_PAYMENT_FREQUENCIES = [
  { value: "monthly", label: "Monthly" },
  { value: "weekly", label: "Weekly" },
  { value: "biweekly", label: "Every 2 weeks" },
  { value: "quarterly", label: "Quarterly" },
  { value: "yearly", label: "Yearly" },
]

const UTILITY_FREQUENCIES = [
  { value: "monthly", label: "Monthly" },
  { value: "every-two-months", label: "Every 2 months" },
  { value: "quarterly", label: "Quarterly" },
  { value: "yearly", label: "Yearly" },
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
  customIncomes,
  onCustomIncomesChange,
  housing,
  onHousingChange,
  utilities,
  onUtilitiesChange,
  insurance,
  onInsuranceChange,
  subscriptions,
  onSubscriptionsChange,
  debts,
  onDebtsChange,
  vehicle,
  onVehicleChange,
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

  function addCustomIncome() {
    onCustomIncomesChange((current) => {
      const nextId =
        current.reduce(
          (highestId, income) => Math.max(highestId, income.id),
          0,
        ) + 1

      return [
        ...current,
        { id: nextId, currency: incomeCurrency, amount: "" },
      ]
    })
  }

  function updateCustomIncome(incomeId, field, value) {
    if (
      field === "amount" &&
      value !== "" &&
      (!Number.isFinite(Number(value)) || Number(value) < 0)
    ) {
      return
    }

    onCustomIncomesChange((current) =>
      current.map((income) =>
        income.id === incomeId ? { ...income, [field]: value } : income,
      ),
    )
  }

  function removeCustomIncome(incomeId) {
    onCustomIncomesChange((current) =>
      current.filter((income) => income.id !== incomeId),
    )
  }

  function updateHousing(field, value) {
    onHousingChange((current) => ({ ...current, [field]: value }))
  }

  function updateHousingAmount(value, onChange) {
    if (value === "" || (Number.isFinite(Number(value)) && Number(value) >= 0)) {
      onChange(value)
    }
  }

  function updateUtility(utilityId, field, value) {
    onUtilitiesChange((current) => ({
      ...current,
      [utilityId]: {
        ...current[utilityId],
        [field]: value,
      },
    }))
  }

  function updateCustomUtility(utilityId, field, value) {
    onUtilitiesChange((current) => ({
      ...current,
      customUtilities: current.customUtilities.map((utility) =>
        utility.id === utilityId ? { ...utility, [field]: value } : utility,
      ),
    }))
  }

  function addCustomUtility() {
    onUtilitiesChange((current) => {
      const nextId =
        current.customUtilities.reduce(
          (highestId, utility) => Math.max(highestId, utility.id),
          0,
        ) + 1

      return {
        ...current,
        customUtilities: [
          ...current.customUtilities,
          { id: nextId, name: "", amount: "", frequency: "" },
        ],
      }
    })
  }

  function deleteCustomUtility(utilityId) {
    onUtilitiesChange((current) => ({
      ...current,
      customUtilities: current.customUtilities.filter(
        (utility) => utility.id !== utilityId,
      ),
    }))
  }

  function updateInsurance(policyId, field, value) {
    onInsuranceChange((current) => ({
      ...current,
      [policyId]: {
        ...current[policyId],
        [field]: value,
      },
    }))
  }

  function updateCustomInsurance(policyId, field, value) {
    onInsuranceChange((current) => ({
      ...current,
      customInsurance: current.customInsurance.map((policy) =>
        policy.id === policyId ? { ...policy, [field]: value } : policy,
      ),
    }))
  }

  function addCustomInsurance() {
    onInsuranceChange((current) => {
      const nextId =
        current.customInsurance.reduce(
          (highestId, policy) => Math.max(highestId, policy.id),
          0,
        ) + 1

      return {
        ...current,
        customInsurance: [
          ...current.customInsurance,
          { id: nextId, name: "", amount: "", frequency: "" },
        ],
      }
    })
  }

  function deleteCustomInsurance(policyId) {
    onInsuranceChange((current) => ({
      ...current,
      customInsurance: current.customInsurance.filter(
        (policy) => policy.id !== policyId,
      ),
    }))
  }

  function updateSubscription(categoryId, itemId, field, value) {
    onSubscriptionsChange((current) => ({
      ...current,
      [categoryId]: {
        ...current[categoryId],
        items: {
          ...current[categoryId].items,
          [itemId]: {
            ...current[categoryId].items[itemId],
            [field]: value,
          },
        },
      },
    }))
  }

  function updateCustomSubscription(categoryId, itemId, field, value) {
    onSubscriptionsChange((current) => ({
      ...current,
      [categoryId]: {
        ...current[categoryId],
        customItems: current[categoryId].customItems.map((item) =>
          item.id === itemId ? { ...item, [field]: value } : item,
        ),
      },
    }))
  }

  function addCustomSubscription(categoryId) {
    onSubscriptionsChange((current) => {
      const customItems = current[categoryId].customItems
      const nextId =
        customItems.reduce(
          (highestId, item) => Math.max(highestId, item.id),
          0,
        ) + 1

      return {
        ...current,
        [categoryId]: {
          ...current[categoryId],
          customItems: [
            ...customItems,
            {
              id: nextId,
              name: "",
              currency: incomeCurrency,
              amount: "",
              frequency: "monthly",
              nextBillingDate: "",
            },
          ],
        },
      }
    })
  }

  function deleteCustomSubscription(categoryId, itemId) {
    onSubscriptionsChange((current) => ({
      ...current,
      [categoryId]: {
        ...current[categoryId],
        customItems: current[categoryId].customItems.filter(
          (item) => item.id !== itemId,
        ),
      },
    }))
  }

  function updateDebt(debtId, field, value) {
    onDebtsChange((current) => ({
      ...current,
      [debtId]: {
        ...current[debtId],
        [field]: value,
      },
    }))
  }

  function updateCustomDebt(debtId, field, value) {
    onDebtsChange((current) => ({
      ...current,
      customDebts: current.customDebts.map((debt) =>
        debt.id === debtId ? { ...debt, [field]: value } : debt,
      ),
    }))
  }

  function addCustomDebt() {
    onDebtsChange((current) => {
      const nextId =
        current.customDebts.reduce(
          (highestId, debt) => Math.max(highestId, debt.id),
          0,
        ) + 1

      return {
        ...current,
        customDebts: [
          ...current.customDebts,
          {
            id: nextId,
            name: "",
            balance: "",
            paymentAmount: "",
            interestRate: "",
            frequency: "monthly",
            nextPaymentDate: "",
          },
        ],
      }
    })
  }

  function deleteCustomDebt(debtId) {
    onDebtsChange((current) => ({
      ...current,
      customDebts: current.customDebts.filter((debt) => debt.id !== debtId),
    }))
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
            className="setup-field select-with-inset-arrow housing-frequency"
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

  function renderSubscriptionFields(item, idPrefix, onChange, includeName = false) {
    return (
      <div
        className={`subscription-fields${includeName ? " custom-subscription-fields" : ""}`}
      >
        {includeName && (
          <div className="utility-field-group custom-subscription-name">
            <label htmlFor={`${idPrefix}-name`}>Name</label>
            <input
              className="setup-field"
              id={`${idPrefix}-name`}
              type="text"
              required
              value={item.name}
              onChange={(event) => onChange("name", event.target.value)}
              placeholder="Subscription name"
            />
          </div>
        )}
        <div className="utility-field-group">
          <label htmlFor={`${idPrefix}-currency`}>Currency</label>
          <select
            className="setup-field select-with-inset-arrow"
            id={`${idPrefix}-currency`}
            value={item.currency || incomeCurrency}
            onChange={(event) => onChange("currency", event.target.value)}
          >
            {CURRENCIES.map((currency) => (
              <option key={currency.code} value={currency.code}>
                {currency.code} ({currency.symbol})
              </option>
            ))}
          </select>
        </div>
        <div className="utility-field-group">
          <label htmlFor={`${idPrefix}-amount`}>Amount</label>
          <input
            className="setup-field"
            id={`${idPrefix}-amount`}
            type="number"
            min="0"
            step="0.01"
            inputMode="decimal"
            required
            value={item.amount}
            onChange={(event) =>
              updateHousingAmount(event.target.value, (value) =>
                onChange("amount", value),
              )
            }
            placeholder="0.00"
          />
        </div>
        <div className="utility-field-group">
          <label htmlFor={`${idPrefix}-frequency`}>Billing frequency</label>
          <select
            className="setup-field select-with-inset-arrow"
            id={`${idPrefix}-frequency`}
            value={item.frequency}
            onChange={(event) => onChange("frequency", event.target.value)}
          >
            {SUBSCRIPTION_FREQUENCIES.map((frequency) => (
              <option key={frequency.value} value={frequency.value}>
                {frequency.label}
              </option>
            ))}
          </select>
        </div>
        <div className="utility-field-group">
          <label htmlFor={`${idPrefix}-date`}>Next billing date</label>
          <input
            className="setup-field"
            id={`${idPrefix}-date`}
            type="date"
            value={item.nextBillingDate}
            onChange={(event) => onChange("nextBillingDate", event.target.value)}
          />
        </div>
      </div>
    )
  }

  function renderDebtFields(debt, idPrefix, onChange, includeName = false) {
    return (
      <div className={`debt-fields${includeName ? " custom-debt-fields" : ""}`}>
        {includeName && (
          <div className="utility-field-group custom-debt-name">
            <label htmlFor={`${idPrefix}-name`}>Name</label>
            <input
              className="setup-field"
              id={`${idPrefix}-name`}
              type="text"
              required
              value={debt.name}
              onChange={(event) => onChange("name", event.target.value)}
              placeholder="Debt name"
            />
          </div>
        )}
        <div className="utility-field-group">
          <label htmlFor={`${idPrefix}-balance`}>
            Current balance ({incomeCurrency})
          </label>
          <input
            className="setup-field"
            id={`${idPrefix}-balance`}
            type="number"
            min="0"
            step="0.01"
            inputMode="decimal"
            required
            value={debt.balance}
            onChange={(event) =>
              updateHousingAmount(event.target.value, (value) =>
                onChange("balance", value),
              )
            }
            placeholder="0.00"
          />
        </div>
        <div className="utility-field-group">
          <label htmlFor={`${idPrefix}-payment`}>
            Regular payment amount ({incomeCurrency})
          </label>
          <input
            className="setup-field"
            id={`${idPrefix}-payment`}
            type="number"
            min="0"
            step="0.01"
            inputMode="decimal"
            required
            value={debt.paymentAmount}
            onChange={(event) =>
              updateHousingAmount(event.target.value, (value) =>
                onChange("paymentAmount", value),
              )
            }
            placeholder="0.00"
          />
        </div>
        <div className="utility-field-group">
          <label htmlFor={`${idPrefix}-interest`}>
            Interest rate (%) <span className="setup-field-hint">Optional</span>
          </label>
          <input
            className="setup-field"
            id={`${idPrefix}-interest`}
            type="number"
            min="0"
            max="100"
            step="0.01"
            inputMode="decimal"
            value={debt.interestRate}
            onChange={(event) => {
              const { value } = event.target
              if (
                value === "" ||
                (Number.isFinite(Number(value)) &&
                  Number(value) >= 0 &&
                  Number(value) <= 100)
              ) {
                onChange("interestRate", value)
              }
            }}
            placeholder="e.g. 5.5"
          />
        </div>
        <div className="utility-field-group">
          <label htmlFor={`${idPrefix}-frequency`}>Payment frequency</label>
          <select
            className="setup-field select-with-inset-arrow"
            id={`${idPrefix}-frequency`}
            value={debt.frequency}
            onChange={(event) => onChange("frequency", event.target.value)}
          >
            {DEBT_PAYMENT_FREQUENCIES.map((frequency) => (
              <option key={frequency.value} value={frequency.value}>
                {frequency.label}
              </option>
            ))}
          </select>
        </div>
        <div className="utility-field-group debt-date-field">
          <label htmlFor={`${idPrefix}-date`}>
            Next payment date <span className="setup-field-hint">Optional</span>
          </label>
          <input
            className="setup-field"
            id={`${idPrefix}-date`}
            type="date"
            value={debt.nextPaymentDate}
            onChange={(event) => onChange("nextPaymentDate", event.target.value)}
          />
        </div>
      </div>
    )
  }

  function renderCustomSubscriptionItems(categoryId) {
    return subscriptions[categoryId].customItems.map((item) => {
      const idPrefix = `custom-subscription-${categoryId}-${item.id}`

      return (
        <div className="custom-subscription-card" key={item.id}>
          {renderSubscriptionFields(
            item,
            idPrefix,
            (field, value) =>
              updateCustomSubscription(categoryId, item.id, field, value),
            true,
          )}
          <button
            className="utility-delete-button"
            type="button"
            aria-label={`Delete ${item.name || "custom subscription"}`}
            onClick={() => deleteCustomSubscription(categoryId, item.id)}
          >
            Delete
          </button>
        </div>
      )
    })
  }

  if (financialStep === 8) {
    return (
      <CarSetup
        vehicle={vehicle}
        onVehicleChange={onVehicleChange}
        incomeCurrency={incomeCurrency}
      />
    )
  }

  if (financialStep === 7) {
    return (
      <div className="debt-setup">
        <p className="setup-field-hint">
          Select any debts you currently owe and enter their payment details.
        </p>
        <div className="debt-list">
          {DEBT_TYPES.map((debtType) => {
            const debt = debts[debtType.id]

            return (
              <section
                className={`debt-card${debt.enabled ? " is-enabled" : ""}`}
                key={debtType.id}
              >
                <label className="utility-toggle">
                  <input
                    type="checkbox"
                    checked={debt.enabled}
                    onChange={(event) =>
                      updateDebt(debtType.id, "enabled", event.target.checked)
                    }
                  />
                  <span>{debtType.label}</span>
                </label>
                {debt.enabled && (
                  renderDebtFields(debt, `debt-${debtType.id}`, (field, value) =>
                    updateDebt(debtType.id, field, value),
                  )
                )}
              </section>
            )
          })}
        </div>
        <section className="custom-debts">
          <div className="custom-utilities-heading">
            <h3>Other (custom)</h3>
            <button
              className="utility-add-button"
              type="button"
              onClick={addCustomDebt}
            >
              + Add other debt
            </button>
          </div>
          {debts.customDebts.map((debt) => (
            <div className="custom-debt-card" key={debt.id}>
              {renderDebtFields(
                debt,
                `custom-debt-${debt.id}`,
                (field, value) => updateCustomDebt(debt.id, field, value),
                true,
              )}
              <button
                className="utility-delete-button"
                type="button"
                aria-label={`Delete ${debt.name || "custom debt"}`}
                onClick={() => deleteCustomDebt(debt.id)}
              >
                Delete
              </button>
            </div>
          ))}
        </section>
      </div>
    )
  }

  if (financialStep === 6) {
    return (
      <div className="subscription-setup">
        <p className="setup-field-hint">
          Select subscriptions you pay for and enter their billing details.
        </p>
        {SUBSCRIPTION_CATEGORIES.map((category) => {
          const categorySubscriptions = subscriptions[category.id]

          return (
            <details className="subscription-category" key={category.id}>
              <summary className="subscription-category-title">
                {category.title}
              </summary>
              <div className="subscription-list">
                {category.items.map((subscription) => {
                  const item = categorySubscriptions.items[subscription.id]
                  const idPrefix = `subscription-${category.id}-${subscription.id}`

                  return (
                    <section
                      className={`subscription-item-card${item.enabled ? " is-enabled" : ""}`}
                      key={subscription.id}
                    >
                      <label className="utility-toggle">
                        <input
                          type="checkbox"
                          checked={item.enabled}
                          onChange={(event) =>
                            updateSubscription(
                              category.id,
                              subscription.id,
                              "enabled",
                              event.target.checked,
                            )
                          }
                        />
                        <span>{subscription.label}</span>
                      </label>
                      {item.enabled &&
                        renderSubscriptionFields(
                          item,
                          idPrefix,
                          (field, value) =>
                            updateSubscription(
                              category.id,
                              subscription.id,
                              field,
                              value,
                            ),
                        )}
                    </section>
                  )
                })}
              </div>

              <div className="custom-subscriptions">
                <button
                  className="utility-add-button subscription-add-button"
                  type="button"
                  onClick={() => addCustomSubscription(category.id)}
                >
                  + Add {category.title}
                </button>
                {renderCustomSubscriptionItems(category.id)}
              </div>
            </details>
          )
        })}
        <div className="standalone-subscriptions">
          <button
            className="utility-add-button subscription-add-button"
            type="button"
            onClick={() =>
              addCustomSubscription(OTHER_SUBSCRIPTION_CATEGORY_ID)
            }
          >
            + Add custom subscription
          </button>
          {renderCustomSubscriptionItems(OTHER_SUBSCRIPTION_CATEGORY_ID)}
        </div>
      </div>
    )
  }

  if (financialStep === 5) {
    return (
      <div className="insurance-setup">
        <p className="setup-field-hint">
          Select each type of insurance you pay for, then enter its amount,
          frequency, and next payment date.
        </p>

        <div className="insurance-list">
          {INSURANCE_TYPES.map((insuranceType) => {
            const policy = insurance[insuranceType.id]

            return (
              <section
                className={`insurance-card${policy.enabled ? " is-enabled" : ""}`}
                key={insuranceType.id}
              >
                <label className="utility-toggle">
                  <input
                    type="checkbox"
                    checked={policy.enabled}
                    onChange={(event) =>
                      updateInsurance(
                        insuranceType.id,
                        "enabled",
                        event.target.checked,
                      )
                    }
                  />
                  <span>{insuranceType.label}</span>
                </label>

                {policy.enabled && (
                  <div className="insurance-fields">
                    <div className="utility-field-group">
                      <label htmlFor={`insurance-${insuranceType.id}-amount`}>
                        Amount ({incomeCurrency})
                      </label>
                      <input
                        className="setup-field"
                        id={`insurance-${insuranceType.id}-amount`}
                        type="number"
                        min="0"
                        step="0.01"
                        inputMode="decimal"
                        required
                        value={policy.amount}
                        onChange={(event) =>
                          updateHousingAmount(event.target.value, (value) =>
                            updateInsurance(
                              insuranceType.id,
                              "amount",
                              value,
                            ),
                          )
                        }
                        placeholder="0.00"
                      />
                    </div>
                    <div className="utility-field-group">
                      <label htmlFor={`insurance-${insuranceType.id}-frequency`}>
                        Frequency
                      </label>
                      <select
                        className="setup-field select-with-inset-arrow"
                        id={`insurance-${insuranceType.id}-frequency`}
                        value={policy.frequency}
                        onChange={(event) =>
                          updateInsurance(
                            insuranceType.id,
                            "frequency",
                            event.target.value,
                          )
                        }
                      >
                        {PAYMENT_FREQUENCIES.map((frequency) => (
                          <option key={frequency.value} value={frequency.value}>
                            {frequency.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="utility-field-group insurance-date-field">
                      <label htmlFor={`insurance-${insuranceType.id}-date`}>
                        Next payment date
                      </label>
                      <input
                        className="setup-field"
                        id={`insurance-${insuranceType.id}-date`}
                        type="date"
                        value={policy.nextPaymentDate}
                        onChange={(event) =>
                          updateInsurance(
                            insuranceType.id,
                            "nextPaymentDate",
                            event.target.value,
                          )
                        }
                      />
                    </div>
                  </div>
                )}
              </section>
            )
          })}
        </div>

        <section className="custom-insurance">
          <div className="custom-utilities-heading">
            <h3>Other (custom)</h3>
            <button
              className="utility-add-button"
              type="button"
              onClick={addCustomInsurance}
            >
              + Add insurance
            </button>
          </div>
          {insurance.customInsurance.map((policy) => (
            <div className="custom-insurance-card" key={policy.id}>
              <div className="custom-insurance-fields">
                <div className="utility-field-group custom-insurance-name">
                  <label htmlFor={`custom-insurance-${policy.id}-name`}>
                    Name
                  </label>
                  <input
                    className="setup-field"
                    id={`custom-insurance-${policy.id}-name`}
                    type="text"
                    required
                    value={policy.name}
                    onChange={(event) =>
                      updateCustomInsurance(
                        policy.id,
                        "name",
                        event.target.value,
                      )
                    }
                    placeholder="Insurance name"
                  />
                </div>
                <div className="utility-field-group">
                  <label htmlFor={`custom-insurance-${policy.id}-amount`}>
                    Amount ({incomeCurrency})
                  </label>
                  <input
                    className="setup-field"
                    id={`custom-insurance-${policy.id}-amount`}
                    type="number"
                    min="0"
                    step="0.01"
                    inputMode="decimal"
                    required
                    value={policy.amount}
                    onChange={(event) =>
                      updateHousingAmount(event.target.value, (value) =>
                        updateCustomInsurance(policy.id, "amount", value),
                      )
                    }
                    placeholder="0.00"
                  />
                </div>
                <div className="utility-field-group">
                  <label htmlFor={`custom-insurance-${policy.id}-frequency`}>
                    Frequency
                  </label>
                  <select
                    className="setup-field select-with-inset-arrow"
                    id={`custom-insurance-${policy.id}-frequency`}
                    value={policy.frequency}
                    onChange={(event) =>
                      updateCustomInsurance(
                        policy.id,
                        "frequency",
                        event.target.value,
                      )
                    }
                  >
                    <option value="">Optional</option>
                    {PAYMENT_FREQUENCIES.map((frequency) => (
                      <option key={frequency.value} value={frequency.value}>
                        {frequency.label}
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  className="utility-delete-button"
                  type="button"
                  aria-label={`Delete ${policy.name || "custom insurance"}`}
                  onClick={() => deleteCustomInsurance(policy.id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </section>
      </div>
    )
  }

  if (financialStep === 4) {
    return (
      <div className="utilities-setup">
        <p className="setup-field-hint">
          Select each utility you pay for, then enter its amount, frequency,
          and next payment date.
        </p>

        <div className="utility-list">
          {UTILITY_TYPES.map((utilityType) => {
            const utility = utilities[utilityType.id]

            return (
              <section
                className={`utility-card${utility.enabled ? " is-enabled" : ""}`}
                key={utilityType.id}
              >
                <label className="utility-toggle">
                  <input
                    type="checkbox"
                    checked={utility.enabled}
                    onChange={(event) =>
                      updateUtility(
                        utilityType.id,
                        "enabled",
                        event.target.checked,
                      )
                    }
                  />
                  <span>{utilityType.label}</span>
                </label>

                {utility.enabled && (
                  <div className="utility-fields">
                    <div className="utility-field-group">
                      <label htmlFor={`utility-${utilityType.id}-amount`}>
                        Amount ({incomeCurrency})
                      </label>
                      <input
                        className="setup-field"
                        id={`utility-${utilityType.id}-amount`}
                        type="number"
                        min="0"
                        step="0.01"
                        inputMode="decimal"
                        required
                        value={utility.amount}
                        onChange={(event) =>
                          updateHousingAmount(event.target.value, (value) =>
                            updateUtility(utilityType.id, "amount", value),
                          )
                        }
                        placeholder="0.00"
                      />
                    </div>
                    <div className="utility-field-group">
                      <label htmlFor={`utility-${utilityType.id}-frequency`}>
                        Frequency
                      </label>
                      <select
                        className="setup-field select-with-inset-arrow"
                        id={`utility-${utilityType.id}-frequency`}
                        value={utility.frequency}
                        onChange={(event) =>
                          updateUtility(
                            utilityType.id,
                            "frequency",
                            event.target.value,
                          )
                        }
                      >
                        {UTILITY_FREQUENCIES.map((frequency) => (
                          <option key={frequency.value} value={frequency.value}>
                            {frequency.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="utility-field-group utility-date-field">
                      <label htmlFor={`utility-${utilityType.id}-date`}>
                        Next payment date
                      </label>
                      <input
                        className="setup-field"
                        id={`utility-${utilityType.id}-date`}
                        type="date"
                        value={utility.nextPaymentDate}
                        onChange={(event) =>
                          updateUtility(
                            utilityType.id,
                            "nextPaymentDate",
                            event.target.value,
                          )
                        }
                      />
                    </div>
                  </div>
                )}
              </section>
            )
          })}
        </div>

        <section className="custom-utilities">
          <div className="custom-utilities-heading">
            <h3>Other (custom)</h3>
            <button
              className="utility-add-button"
              type="button"
              onClick={addCustomUtility}
            >
              + Add utility
            </button>
          </div>
          {utilities.customUtilities.map((utility) => (
            <div className="custom-utility-card" key={utility.id}>
              <div className="custom-utility-fields">
                <div className="utility-field-group custom-utility-name">
                  <label htmlFor={`custom-utility-${utility.id}-name`}>
                    Name
                  </label>
                  <input
                    className="setup-field"
                    id={`custom-utility-${utility.id}-name`}
                    type="text"
                    required
                    value={utility.name}
                    onChange={(event) =>
                      updateCustomUtility(
                        utility.id,
                        "name",
                        event.target.value,
                      )
                    }
                    placeholder="Utility name"
                  />
                </div>
                <div className="utility-field-group">
                  <label htmlFor={`custom-utility-${utility.id}-amount`}>
                    Amount ({incomeCurrency})
                  </label>
                  <input
                    className="setup-field"
                    id={`custom-utility-${utility.id}-amount`}
                    type="number"
                    min="0"
                    step="0.01"
                    inputMode="decimal"
                    required
                    value={utility.amount}
                    onChange={(event) =>
                      updateHousingAmount(event.target.value, (value) =>
                        updateCustomUtility(utility.id, "amount", value),
                      )
                    }
                    placeholder="0.00"
                  />
                </div>
                <div className="utility-field-group">
                  <label htmlFor={`custom-utility-${utility.id}-frequency`}>
                    Frequency
                  </label>
                  <select
                    className="setup-field select-with-inset-arrow"
                    id={`custom-utility-${utility.id}-frequency`}
                    value={utility.frequency}
                    onChange={(event) =>
                      updateCustomUtility(
                        utility.id,
                        "frequency",
                        event.target.value,
                      )
                    }
                  >
                    <option value="">Optional</option>
                    {UTILITY_FREQUENCIES.map((frequency) => (
                      <option key={frequency.value} value={frequency.value}>
                        {frequency.label}
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  className="utility-delete-button"
                  type="button"
                  aria-label={`Delete ${utility.name || "custom utility"}`}
                  onClick={() => deleteCustomUtility(utility.id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </section>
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
              className="setup-field select-with-inset-arrow income-currency"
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
          <section className="custom-income">
            <div className="custom-income-heading">
              <h3>Other (custom)</h3>
              <button
                className="income-add-button"
                type="button"
                onClick={addCustomIncome}
              >
                + Add Income
              </button>
            </div>
            {customIncomes.map((income, index) => (
              <div className="custom-income-card" key={income.id}>
                <div className="income-input-row">
                  <select
                    className="setup-field select-with-inset-arrow income-currency"
                    aria-label={`Currency for additional income ${index + 1}`}
                    value={income.currency}
                    onChange={(event) =>
                      updateCustomIncome(
                        income.id,
                        "currency",
                        event.target.value,
                      )
                    }
                  >
                    {CURRENCIES.map((currency) => (
                      <option key={currency.code} value={currency.code}>
                        {currency.code} ({currency.symbol})
                      </option>
                    ))}
                  </select>
                  <input
                    className="setup-field income-amount"
                    id={`custom-income-${income.id}-amount`}
                    type="number"
                    min="0"
                    step="0.01"
                    inputMode="decimal"
                    value={income.amount}
                    onChange={(event) =>
                      updateCustomIncome(
                        income.id,
                        "amount",
                        event.target.value,
                      )
                    }
                    placeholder="0.00"
                    aria-label={`Additional income ${index + 1} amount`}
                  />
                </div>
                <button
                  className="income-delete-button"
                  type="button"
                  aria-label={`Remove additional income ${index + 1}`}
                  onClick={() => removeCustomIncome(income.id)}
                >
                  Remove
                </button>
              </div>
            ))}
          </section>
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