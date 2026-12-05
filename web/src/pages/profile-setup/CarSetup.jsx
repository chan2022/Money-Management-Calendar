import { useEffect, useRef, useState } from "react"
import { CURRENCIES } from "../../constants/currencies"

const VEHICLE_OPTIONS = [
  { value: "no", label: "No" },
  { value: "own", label: "Own" },
  { value: "lease", label: "Lease" },
  { value: "loan", label: "Still paying loan" },
]

const FUEL_TYPES = [
  { value: "petrol", label: "Petrol" },
  { value: "diesel", label: "Diesel" },
  { value: "electric", label: "Electric" },
]

const DEFAULT_UNIT_PRICES = {
  EUR: { petrol: 1.8, diesel: 1.7, electric: 0.3 },
  USD: { petrol: 0.95, diesel: 0.98, electric: 0.16 },
  KRW: { petrol: 1650, diesel: 1550, electric: 300 },
  GBP: { petrol: 1.5, diesel: 1.6, electric: 0.28 },
  JPY: { petrol: 175, diesel: 165, electric: 30 },
}

const DEFAULT_EFFICIENCY = {
  petrol: 12,
  diesel: 15,
  electric: 18,
}

const USAGE_TRIP_MULTIPLIERS = {
  commute: 2,
  daily: 1,
  mixed: 1.5,
}

function getDefaultUnitPrice(currency, fuelType) {
  return DEFAULT_UNIT_PRICES[currency]?.[fuelType] ??
    DEFAULT_UNIT_PRICES.EUR[fuelType]
}

function CurrencySelect({ id, value, onChange }) {
  return (
    <select
      className="setup-field select-with-inset-arrow vehicle-currency"
      id={id}
      aria-label="Currency"
      value={value}
      onChange={(event) => onChange(event.target.value)}
    >
      {CURRENCIES.map((currency) => (
        <option key={currency.code} value={currency.code}>
          {currency.code} ({currency.symbol})
        </option>
      ))}
    </select>
  )
}

function estimateMonthlyCost(vehicle) {
  const { calculator, fuelCost } = vehicle
  const distance = Number(calculator.distance)
  const daysPerWeek = Number(calculator.daysPerWeek)
  const unitPrice =
    calculator.unitPrice === ""
      ? getDefaultUnitPrice(fuelCost.currency, calculator.fuelType)
      : Number(calculator.unitPrice)
  const efficiency =
    calculator.efficiency === ""
      ? DEFAULT_EFFICIENCY[calculator.fuelType]
      : Number(calculator.efficiency)

  if (
    calculator.distance === "" ||
    !Number.isFinite(distance) ||
    distance < 0 ||
    calculator.daysPerWeek === "" ||
    !Number.isFinite(daysPerWeek) ||
    daysPerWeek < 0 ||
    daysPerWeek > 7 ||
    !Number.isFinite(unitPrice) ||
    unitPrice < 0 ||
    !Number.isFinite(efficiency) ||
    efficiency <= 0
  ) {
    return null
  }

  const distanceInKm =
    calculator.distanceUnit === "miles" ? distance * 1.60934 : distance
  const monthlyDistance =
    distanceInKm *
    USAGE_TRIP_MULTIPLIERS[calculator.usage] *
    daysPerWeek *
    (52 / 12)

  const monthlyFuelUse =
    calculator.fuelType === "electric"
      ? (monthlyDistance * efficiency) / 100
      : monthlyDistance / efficiency

  return monthlyFuelUse * unitPrice
}

function formatCurrency(value, currency) {
  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(value)
}

function CarSetup({ vehicle, onVehicleChange, incomeCurrency }) {
  const [calculatorOpen, setCalculatorOpen] = useState(false)
  const dialogRef = useRef(null)
  const hasCar = vehicle.carStatus && vehicle.carStatus !== "no"
  const { calculator } = vehicle
  const estimatedMonthlyCost = estimateMonthlyCost(vehicle)
  const efficiencyUnit =
    calculator.fuelType === "electric" ? "kWh / 100 km" : "km / L"
  const fuelUnit = calculator.fuelType === "electric" ? "kWh" : "L"

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (calculatorOpen && !dialog.open) {
      dialog.showModal()
    } else if (!calculatorOpen && dialog.open) {
      dialog.close()
    }
  }, [calculatorOpen])

  function updateVehicle(field, value) {
    onVehicleChange((current) => ({ ...current, [field]: value }))
  }

  function updateCalculator(field, value) {
    onVehicleChange((current) => ({
      ...current,
      calculator: { ...current.calculator, [field]: value },
    }))
  }

  function updateFuelType(fuelType) {
    onVehicleChange((current) => ({
      ...current,
      calculator: {
        ...current.calculator,
        fuelType,
        unitPrice: String(
          getDefaultUnitPrice(current.fuelCost.currency, fuelType),
        ),
      },
    }))
  }

  function updateFuelCurrency(currency) {
    onVehicleChange((current) => ({
      ...current,
      fuelCost: { ...current.fuelCost, currency },
      calculator: {
        ...current.calculator,
        unitPrice: String(
          getDefaultUnitPrice(currency, current.calculator.fuelType),
        ),
      },
    }))
  }

  function updateOtherCost(costId, field, value) {
    onVehicleChange((current) => ({
      ...current,
      otherCosts: {
        ...current.otherCosts,
        [costId]: {
          ...current.otherCosts[costId],
          [field]: value,
        },
      },
    }))
  }

  function useEstimatedCost() {
    if (estimatedMonthlyCost === null) return

    onVehicleChange((current) => ({
      ...current,
      fuelCost: {
        ...current.fuelCost,
        amount: estimatedMonthlyCost.toFixed(2),
      },
    }))
    setCalculatorOpen(false)
  }

  const otherCostOptions = [
    { id: "parking", label: "Parking" },
    { id: "tolls", label: "Tolls" },
    { id: "maintenance", label: "Maintenance" },
  ]

  return (
    <div className="vehicle-setup">
      <fieldset className="living-situation-options vehicle-status-options">
        <legend>Do you have a car?</legend>
        {VEHICLE_OPTIONS.map((option) => (
          <label
            className={`living-situation-option${vehicle.carStatus === option.value ? " is-selected" : ""}`}
            key={option.value}
          >
            <input
              type="radio"
              name="vehicle-status"
              value={option.value}
              checked={vehicle.carStatus === option.value}
              onChange={() => updateVehicle("carStatus", option.value)}
            />
            <span>{option.label}</span>
          </label>
        ))}
      </fieldset>

      {hasCar && (
        <>
          <div className="setup-field-group">
            <label htmlFor="vehicle-year">
              Car year <span className="setup-field-hint">Optional</span>
            </label>
            <input
              className="setup-field vehicle-year-field"
              id="vehicle-year"
              type="number"
              min="1886"
              max="2100"
              step="1"
              value={vehicle.year}
              onChange={(event) => updateVehicle("year", event.target.value)}
              placeholder="e.g. 2022"
            />
          </div>

          <section className="vehicle-cost-section">
            <h3>Fuel / charging</h3>
            <div className="vehicle-cost-row">
              <div className="setup-field-group vehicle-cost-amount">
                <label htmlFor="vehicle-fuel-cost">
                  Monthly fuel / charging cost
                </label>
                <input
                  className="setup-field"
                  id="vehicle-fuel-cost"
                  type="number"
                  min="0"
                  step="0.01"
                  inputMode="decimal"
                  value={vehicle.fuelCost.amount}
                  onChange={(event) => {
                    const { value } = event.target
                    if (
                      value === "" ||
                      (Number.isFinite(Number(value)) && Number(value) >= 0)
                    ) {
                      updateVehicle("fuelCost", {
                        ...vehicle.fuelCost,
                        amount: value,
                      })
                    }
                  }}
                  placeholder="0.00"
                />
              </div>
              <div className="setup-field-group vehicle-cost-currency">
                <label htmlFor="vehicle-fuel-currency">Currency</label>
                <CurrencySelect
                  id="vehicle-fuel-currency"
                  value={vehicle.fuelCost.currency || incomeCurrency}
                  onChange={updateFuelCurrency}
                />
              </div>
            </div>
            <button
              className="vehicle-calculator-link"
              type="button"
              onClick={() => setCalculatorOpen(true)}
            >
              Calculate for me?
            </button>
          </section>

          <section className="vehicle-cost-section">
            <h3>Other monthly costs</h3>
            <div className="vehicle-other-costs">
              {otherCostOptions.map((option) => {
                const cost = vehicle.otherCosts[option.id]

                return (
                  <div
                    className={`vehicle-other-cost${cost.enabled ? " is-enabled" : ""}`}
                    key={option.id}
                  >
                    <label className="utility-toggle">
                      <input
                        type="checkbox"
                        checked={cost.enabled}
                        onChange={(event) =>
                          updateOtherCost(
                            option.id,
                            "enabled",
                            event.target.checked,
                          )
                        }
                      />
                      <span>{option.label}</span>
                    </label>
                    {cost.enabled && (
                      <div className="vehicle-cost-row">
                        <div className="setup-field-group vehicle-cost-amount">
                          <label htmlFor={`vehicle-${option.id}-amount`}>
                            Monthly amount
                          </label>
                          <input
                            className="setup-field"
                            id={`vehicle-${option.id}-amount`}
                            type="number"
                            min="0"
                            step="0.01"
                            inputMode="decimal"
                            value={cost.amount}
                            onChange={(event) => {
                              const { value } = event.target
                              if (
                                value === "" ||
                                (Number.isFinite(Number(value)) &&
                                  Number(value) >= 0)
                              ) {
                                updateOtherCost(option.id, "amount", value)
                              }
                            }}
                            placeholder="0.00"
                          />
                        </div>
                        <div className="setup-field-group vehicle-cost-currency">
                          <label htmlFor={`vehicle-${option.id}-currency`}>
                            Currency
                          </label>
                          <CurrencySelect
                            id={`vehicle-${option.id}-currency`}
                            value={cost.currency || incomeCurrency}
                            onChange={(value) =>
                              updateOtherCost(option.id, "currency", value)
                            }
                          />
                        </div>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </section>

          <div className="vehicle-management-notes">
            <p>Manage car insurance in the Insurance section.</p>
            <p>Manage car loan in the Debt section.</p>
          </div>
        </>
      )}

      <dialog
        className="vehicle-calculator-dialog"
        ref={dialogRef}
        aria-labelledby="vehicle-calculator-title"
        onClose={() => setCalculatorOpen(false)}
        onCancel={() => setCalculatorOpen(false)}
        onClick={(event) => {
          if (event.target === dialogRef.current) {
            setCalculatorOpen(false)
          }
        }}
      >
        <div className="vehicle-calculator-header">
          <h2 id="vehicle-calculator-title">Estimate monthly fuel cost</h2>
          <button
            className="vehicle-calculator-close"
            type="button"
            aria-label="Close fuel cost calculator"
            onClick={() => setCalculatorOpen(false)}
          >
            ×
          </button>
        </div>
        <div className="vehicle-calculator-fields">
          <div className="setup-field-group">
            <label htmlFor="calculator-fuel-type">Fuel type</label>
            <select
              className="setup-field select-with-inset-arrow"
              id="calculator-fuel-type"
              value={calculator.fuelType}
              onChange={(event) => updateFuelType(event.target.value)}
            >
              {FUEL_TYPES.map((fuelType) => (
                <option key={fuelType.value} value={fuelType.value}>
                  {fuelType.label}
                </option>
              ))}
            </select>
          </div>
          <div className="setup-field-group">
            <label htmlFor="calculator-usage">How do you mostly use the car?</label>
            <select
              className="setup-field select-with-inset-arrow"
              id="calculator-usage"
              value={calculator.usage}
              onChange={(event) => updateCalculator("usage", event.target.value)}
            >
              <option value="commute">Commute to work</option>
              <option value="daily">General daily use</option>
              <option value="mixed">Mixed</option>
            </select>
          </div>
          <div className="setup-field-group">
            <label htmlFor="calculator-distance">
              {calculator.usage === "daily"
                ? "Typical daily distance"
                : "Distance to work (one way)"}
            </label>
            <div className="vehicle-distance-row">
              <input
                className="setup-field"
                id="calculator-distance"
                type="number"
                min="0"
                step="0.1"
                inputMode="decimal"
                value={calculator.distance}
                onChange={(event) =>
                  updateCalculator("distance", event.target.value)
                }
                placeholder="e.g. 12"
              />
              <select
                className="setup-field select-with-inset-arrow"
                aria-label="Distance unit"
                value={calculator.distanceUnit}
                onChange={(event) =>
                  updateCalculator("distanceUnit", event.target.value)
                }
              >
                <option value="km">km</option>
                <option value="miles">miles</option>
              </select>
            </div>
          </div>
          <div className="setup-field-group">
            <label htmlFor="calculator-days">Days per week you drive</label>
            <input
              className="setup-field"
              id="calculator-days"
              type="number"
              min="0"
              max="7"
              step="1"
              value={calculator.daysPerWeek}
              onChange={(event) =>
                updateCalculator("daysPerWeek", event.target.value)
              }
            />
          </div>
          <div className="setup-field-group">
            <label htmlFor="calculator-efficiency">
              Average efficiency ({efficiencyUnit}){" "}
              <span className="setup-field-hint">Optional</span>
            </label>
            <input
              className="setup-field"
              id="calculator-efficiency"
              type="number"
              min="0.1"
              step="0.1"
              value={calculator.efficiency}
              onChange={(event) =>
                updateCalculator("efficiency", event.target.value)
              }
              placeholder={`Default: ${DEFAULT_EFFICIENCY[calculator.fuelType]}`}
            />
          </div>
          <div className="setup-field-group">
            <label htmlFor="calculator-unit-price">
              Price per {fuelUnit} ({vehicle.fuelCost.currency})
            </label>
            <input
              className="setup-field"
              id="calculator-unit-price"
              type="number"
              min="0"
              step="0.01"
              inputMode="decimal"
              value={
                calculator.unitPrice ||
                getDefaultUnitPrice(
                  vehicle.fuelCost.currency,
                  calculator.fuelType,
                )
              }
              onChange={(event) => {
                const { value } = event.target
                if (
                  value === "" ||
                  (Number.isFinite(Number(value)) && Number(value) >= 0)
                ) {
                  updateCalculator("unitPrice", value)
                }
              }}
            />
            <span className="setup-field-hint">
              Approximate default; adjust to your local price.
            </span>
          </div>
        </div>
        <p className="vehicle-estimate">
          {estimatedMonthlyCost === null
            ? "Enter your distance and driving days to see an estimate."
            : `Estimated monthly cost: ${formatCurrency(estimatedMonthlyCost, vehicle.fuelCost.currency)}`}
        </p>
        <p className="setup-field-hint vehicle-calculator-assumption">
          Estimate uses a round trip for commuting, one trip per day for daily
          use, or a blended 1.5 trips per day for mixed use. Fuel efficiency
          defaults to {DEFAULT_EFFICIENCY[calculator.fuelType]}{" "}
          {efficiencyUnit}.
        </p>
        <div className="vehicle-calculator-actions">
          <button
            className="setup-button setup-button-secondary"
            type="button"
            onClick={() => setCalculatorOpen(false)}
          >
            Cancel
          </button>
          <button
            className="setup-button setup-button-primary"
            type="button"
            disabled={estimatedMonthlyCost === null}
            onClick={useEstimatedCost}
          >
            Use this amount
          </button>
        </div>
      </dialog>
    </div>
  )
}

export default CarSetup
