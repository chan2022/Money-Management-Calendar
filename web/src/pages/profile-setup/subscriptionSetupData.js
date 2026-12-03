export const SUBSCRIPTION_CATEGORIES = [
  {
    id: "streaming",
    title: "Streaming",
    items: [
      { id: "netflix", label: "Netflix" },
      { id: "spotify", label: "Spotify" },
      { id: "disneyPlus", label: "Disney+" },
      { id: "hboMax", label: "HBO Max" },
      { id: "amazonPrime", label: "Amazon Prime" },
    ],
  },
  {
    id: "appsSoftware",
    title: "Apps & Software",
    items: [
      { id: "microsoft365", label: "Microsoft 365" },
      { id: "adobeCreativeCloud", label: "Adobe Creative Cloud" },
      { id: "notion", label: "Notion" },
    ],
  },
  {
    id: "fitness",
    title: "Gym / Fitness Memberships",
    items: [
      { id: "gymMembership", label: "Gym Membership" },
      { id: "yogaPilates", label: "Yoga / Pilates" },
    ],
  },
  {
    id: "cloudStorage",
    title: "Cloud Storage",
    items: [
      { id: "icloud", label: "iCloud" },
      { id: "googleOne", label: "Google One" },
      { id: "dropbox", label: "Dropbox" },
    ],
  },
  {
    id: "education",
    title: "Education / Learning",
    items: [
      { id: "coursera", label: "Coursera" },
      { id: "duolingo", label: "Duolingo" },
      { id: "otherCourses", label: "Other online courses" },
    ],
  },
  {
    id: "gaming",
    title: "Gaming",
    items: [
      { id: "xboxGamePass", label: "Xbox Game Pass" },
      { id: "playstationPlus", label: "PlayStation Plus" },
      { id: "nintendoOnline", label: "Nintendo Online" },
    ],
  },
]

export const OTHER_SUBSCRIPTION_CATEGORY_ID = "otherSubscriptions"

export const SUBSCRIPTION_FREQUENCIES = [
  { value: "monthly", label: "Monthly" },
  { value: "quarterly", label: "Quarterly" },
  { value: "yearly", label: "Yearly" },
]

export function createInitialSubscriptions() {
  return Object.fromEntries(
    [
      ...SUBSCRIPTION_CATEGORIES,
      { id: OTHER_SUBSCRIPTION_CATEGORY_ID, items: [] },
    ].map((category) => [
      category.id,
      {
        items: Object.fromEntries(
          category.items.map((item) => [
            item.id,
            {
              enabled: false,
              currency: "",
              amount: "",
              frequency: "monthly",
              nextBillingDate: "",
            },
          ]),
        ),
        customItems: [],
      },
    ]),
  )
}
