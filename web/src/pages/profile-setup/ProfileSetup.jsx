import { useState } from "react"
import SetupCard from "../../components/SetupCard"
import FinancialSetup from "./FinancialSetup"
import SpendingHabit from "./SpendingHabit"
import { createInitialSubscriptions } from "./subscriptionSetupData"

const financialSubtitles = [
  "Household size",
  "Total Income",
  "Living Situation",
  "Utilities",
  "Insurance",
  "Subscriptions & Fixed Lifestyle Expenses",
  "Debt & Financial Obligations",
  "Your vehicle expenses",
]

const setupSteps = [
  { section: "profile", title: "Your profile" },
  ...Array.from({ length: 8 }, (_, index) => ({
    section: "financial",
    title: "Financial setup",
    subtitle: financialSubtitles[index],
    detail: `Step ${index + 1} of 8`,
  })),
  {
    section: "lifestyle",
    title: "Lifestyle & spending habits",
    subtitle: "Help us understand your everyday spending",
  },
  { section: "goals", title: "Savings & investment goals" },
]

function areUtilitiesComplete(utilities) {
  const selectedUtilitiesHaveAmounts = Object.entries(utilities)
    .filter(([key]) => key !== "customUtilities")
    .every(([, utility]) => !utility.enabled || utility.amount.trim() !== "")

  const customUtilitiesAreComplete = utilities.customUtilities.every(
    (utility) => utility.name.trim() !== "" && utility.amount.trim() !== "",
  )

  return selectedUtilitiesHaveAmounts && customUtilitiesAreComplete
}

function areInsuranceComplete(insurance) {
  const selectedInsuranceHaveAmounts = Object.entries(insurance)
    .filter(([key]) => key !== "customInsurance")
    .every(([, policy]) => !policy.enabled || policy.amount.trim() !== "")

  const customInsuranceIsComplete = insurance.customInsurance.every(
    (policy) => policy.name.trim() !== "" && policy.amount.trim() !== "",
  )

  return selectedInsuranceHaveAmounts && customInsuranceIsComplete
}

function areSubscriptionsComplete(subscriptions) {
  return Object.values(subscriptions).every(({ items, customItems }) => {
    const selectedItemsHaveAmounts = Object.values(items).every(
      (item) => !item.enabled || item.amount.trim() !== "",
    )
    const customItemsAreComplete = customItems.every(
      (item) => item.name.trim() !== "" && item.amount.trim() !== "",
    )

    return selectedItemsHaveAmounts && customItemsAreComplete
  })
}

function areDebtsComplete(debts) {
  const selectedDebtsAreComplete = Object.entries(debts)
    .filter(([key]) => key !== "customDebts")
    .every(
      ([, debt]) =>
        !debt.enabled ||
        (debt.balance.trim() !== "" && debt.paymentAmount.trim() !== ""),
    )

  const customDebtsAreComplete = debts.customDebts.every(
    (debt) =>
      debt.name.trim() !== "" &&
      debt.balance.trim() !== "" &&
      debt.paymentAmount.trim() !== "",
  )

  return selectedDebtsAreComplete && customDebtsAreComplete
}

function areVehicleExpensesComplete(vehicle) {
  if (!vehicle.carStatus) return false
  if (vehicle.carStatus === "no") return true

  const fuelCostIsComplete = vehicle.fuelCost.amount.trim() !== ""
  const selectedOtherCostsAreComplete = Object.values(
    vehicle.otherCosts,
  ).every((cost) => !cost.enabled || cost.amount.trim() !== "")

  return fuelCostIsComplete && selectedOtherCostsAreComplete
}

function ProfileSetup({ onComplete, onBackToSignup }) {
  const [stepIndex, setStepIndex] = useState(0)
  const [name, setName] = useState("")
  const [country, setCountry] = useState("")
  const [familyMemberCount, setFamilyMemberCount] = useState(1)
  const [monthlyIncome, setMonthlyIncome] = useState("")
  const [incomeCurrency, setIncomeCurrency] = useState("EUR")
  const [customIncomes, setCustomIncomes] = useState([])
  const [housing, setHousing] = useState({
    livingSituation: "",
    rentAmount: "",
    rentFrequency: "monthly",
    nextPaymentDate: "",
    homeownerCosts: {
      mortgage: { amount: "", frequency: "monthly" },
      propertyTax: { amount: "", frequency: "monthly" },
      homeInsurance: { amount: "", frequency: "monthly" },
      hoa: { amount: "", frequency: "monthly" },
      maintenance: { amount: "", frequency: "monthly" },
    },
    otherDescription: "",
    otherAmount: "",
    otherFrequency: "monthly",
  })
  const [utilities, setUtilities] = useState({
    electricity: { enabled: false, amount: "", frequency: "monthly", nextPaymentDate: "" },
    gas: { enabled: false, amount: "", frequency: "monthly", nextPaymentDate: "" },
    water: { enabled: false, amount: "", frequency: "monthly", nextPaymentDate: "" },
    internet: { enabled: false, amount: "", frequency: "monthly", nextPaymentDate: "" },
    mobilePhone: { enabled: false, amount: "", frequency: "monthly", nextPaymentDate: "" },
    trash: { enabled: false, amount: "", frequency: "monthly", nextPaymentDate: "" },
    customUtilities: [],
  })
  const [insurance, setInsurance] = useState({
    health: { enabled: false, amount: "", frequency: "monthly", nextPaymentDate: "" },
    vehicle: { enabled: false, amount: "", frequency: "monthly", nextPaymentDate: "" },
    homeRenters: { enabled: false, amount: "", frequency: "monthly", nextPaymentDate: "" },
    life: { enabled: false, amount: "", frequency: "monthly", nextPaymentDate: "" },
    customInsurance: [],
  })
  const [subscriptions, setSubscriptions] = useState(createInitialSubscriptions)
  const [debts, setDebts] = useState({
    creditCard: {
      enabled: false,
      balance: "",
      paymentAmount: "",
      interestRate: "",
      frequency: "monthly",
      nextPaymentDate: "",
    },
    studentLoan: {
      enabled: false,
      balance: "",
      paymentAmount: "",
      interestRate: "",
      frequency: "monthly",
      nextPaymentDate: "",
    },
    personalLoan: {
      enabled: false,
      balance: "",
      paymentAmount: "",
      interestRate: "",
      frequency: "monthly",
      nextPaymentDate: "",
    },
    carLoan: {
      enabled: false,
      balance: "",
      paymentAmount: "",
      interestRate: "",
      frequency: "monthly",
      nextPaymentDate: "",
    },
    customDebts: [],
  })
  const [vehicle, setVehicle] = useState(() => ({
    carStatus: "",
    year: "",
    fuelCost: { amount: "", currency: incomeCurrency },
    calculator: {
      fuelType: "petrol",
      usage: "commute",
      distance: "",
      distanceUnit: "km",
      daysPerWeek: "5",
      efficiency: "",
      unitPrice: "",
    },
    otherCosts: {
      parking: { enabled: false, amount: "", currency: incomeCurrency },
      tolls: { enabled: false, amount: "", currency: incomeCurrency },
      maintenance: { enabled: false, amount: "", currency: incomeCurrency },
    },
  }))
  const [spending, setSpending] = useState({
    groceriesAmount: "",
    groceriesCustomized: false,
    groceriesFrequency: "monthly",
    eatingOutAmount: "",
    eatingOutFrequency: "weekly",
    coffeeAmount: "",
    coffeeFrequency: "weekly",
    transportAmount: "",
    transportFrequency: "monthly",
    shoppingFrequency: "",
    shoppingAmount: "",
    shoppingAmountFrequency: "monthly",
    personalCareAmount: "",
    personalCareFrequency: "monthly",
    travelSaving: "",
    travelGoalAmount: "",
    travelGoalFrequency: "monthly",
    plannedTrip: "",
    entertainmentAmount: "",
    entertainmentFrequency: "monthly",
    personalGrowthAmount: "",
    personalGrowthFrequency: "monthly",
  })
  const currentStep = setupSteps[stepIndex]

  function goNext() {
    if (stepIndex === setupSteps.length - 1) {
      onComplete()
      return
    }

    setStepIndex((current) => current + 1)
  }

  function skipCurrentStepOrSection() {
    if (stepIndex === setupSteps.length - 1) {
      goNext()
      return
    }

    if (currentStep.section === "financial") {
      setStepIndex((current) => current + 1)
      return
    }

    const section = currentStep.section
    let nextIndex = stepIndex + 1

    while (
      nextIndex < setupSteps.length &&
      setupSteps[nextIndex].section === section
    ) {
      nextIndex += 1
    }

    setStepIndex(nextIndex)
  }

  function goBack() {
    if (stepIndex === 0) {
      onBackToSignup()
      return
    }

    setStepIndex((current) => current - 1)
  }

  return (
    <SetupCard
      title={currentStep.title}
      subtitle={currentStep.subtitle}
      stepLabel={`Step ${stepIndex + 1} of ${setupSteps.length}`}
      onBack={goBack}
      onNext={goNext}
      onSkip={skipCurrentStepOrSection}
      nextDisabled={
        (stepIndex === 3 && !housing.livingSituation) ||
        (stepIndex === 4 && !areUtilitiesComplete(utilities)) ||
        (stepIndex === 5 && !areInsuranceComplete(insurance)) ||
        (stepIndex === 6 && !areSubscriptionsComplete(subscriptions)) ||
        (stepIndex === 7 && !areDebtsComplete(debts)) ||
        (stepIndex === 8 && !areVehicleExpensesComplete(vehicle))
      }
      nextLabel={stepIndex === setupSteps.length - 1 ? "Finish" : "Next"}
    >
      {currentStep.section === "profile" ? (
        <div className="setup-fields">
          <div className="setup-field-group">
            <label htmlFor="profile-name">Name</label>
            <input
              className="setup-field"
              id="profile-name"
              type="text"
              autoComplete="name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Your name"
            />
          </div>
          <div className="setup-field-group">
            <label htmlFor="profile-country">Living country</label>
            <input
              className="setup-field"
              id="profile-country"
              type="text"
              autoComplete="country-name"
              value={country}
              onChange={(event) => setCountry(event.target.value)}
              placeholder="Your country"
            />
          </div>
        </div>
      ) : currentStep.section === "financial" && stepIndex <= 8 ? (
        <FinancialSetup
          financialStep={stepIndex}
          familyMemberCount={familyMemberCount}
          onFamilyMemberCountChange={setFamilyMemberCount}
          monthlyIncome={monthlyIncome}
          onMonthlyIncomeChange={setMonthlyIncome}
          incomeCurrency={incomeCurrency}
          onIncomeCurrencyChange={setIncomeCurrency}
          customIncomes={customIncomes}
          onCustomIncomesChange={setCustomIncomes}
          housing={housing}
          onHousingChange={setHousing}
          utilities={utilities}
          onUtilitiesChange={setUtilities}
          insurance={insurance}
          onInsuranceChange={setInsurance}
          subscriptions={subscriptions}
          onSubscriptionsChange={setSubscriptions}
          debts={debts}
          onDebtsChange={setDebts}
          vehicle={vehicle}
          onVehicleChange={setVehicle}
        />
      ) : currentStep.section === "lifestyle" ? (
        <SpendingHabit
          householdSize={familyMemberCount}
          incomeCurrency={incomeCurrency}
          spending={spending}
          onSpendingChange={setSpending}
        />
      ) : (
        <div className="setup-placeholder">
          {currentStep.detail && <p>{currentStep.detail}</p>}
          <p>Questions for this section will be added here.</p>
        </div>
      )}
    </SetupCard>
  )
}

export default ProfileSetup