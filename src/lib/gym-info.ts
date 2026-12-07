// Single source of truth for opening hours and membership prices.
// Update values here and they change everywhere on the site.

export type HoursRow = { days: string; time: string }

export const HOURS = {
  ladies: [
    { days: "Mon – Sat", time: "6am – 10pm" },
    { days: "Sunday", time: "Closed" },
  ],
  men: [
    { days: "Mon – Sat", time: "Open 24 hours" },
    { days: "Sunday", time: "Closes at 6pm" },
  ],
} satisfies Record<string, HoursRow[]>

export type PricePlan = { months: number; price: number }

export const PRICES = {
  ladies: [
    { months: 1, price: 4000 },
    { months: 2, price: 7000 },
    { months: 3, price: 9000 },
  ],
  men: [
    { months: 1, price: 4000 },
    { months: 2, price: 7500 },
    { months: 3, price: 10000 },
  ],
} satisfies Record<string, PricePlan[]>

export const BOXING_SURCHARGE = 500

export const formatKsh = (amount: number) => `Ksh ${amount.toLocaleString("en-US")}`

/** How much a multi-month plan saves compared with paying month by month. */
export const savings = (plans: PricePlan[], plan: PricePlan) =>
  plans[0].price * plan.months - plan.price
