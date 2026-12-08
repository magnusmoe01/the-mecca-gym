import { Check, Clock, PlusCircle } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { BOXING_SURCHARGE, HOURS, PRICES, formatKsh, savings, type HoursRow, type PricePlan } from "@/lib/gym-info"
import LatestPhotos from "./latest-photos"

type PlanCardProps = {
  title: string
  tagline: string
  plans: PricePlan[]
  hours: HoursRow[]
  accent: string
}

function PlanCard({ title, tagline, plans, hours, accent }: PlanCardProps) {
  const [monthly, ...multiMonth] = plans

  return (
    <div
      className="flex flex-col bg-black p-8 rounded-xl border border-gray-800 transition-all duration-300 hover:border-[var(--accent)]"
      style={{ "--accent": accent } as React.CSSProperties}
    >
      <h3 className="text-2xl font-bold mb-2">{title}</h3>
      <p className="text-gray-400 mb-6">{tagline}</p>

      <div className="mb-6 space-y-3">
        <div>
          <span className="text-4xl font-bold text-white">{formatKsh(monthly.price)}</span>
          <span className="text-gray-400 text-lg"> /month</span>
        </div>
        <div className="space-y-2 text-base">
          {multiMonth.map((plan) => {
            const saved = savings(plans, plan)
            return (
              <div key={plan.months} className="bg-white/10 p-3 rounded-lg flex justify-between items-center gap-3">
                <span className="font-semibold text-white">{plan.months} months</span>
                <span className="flex items-center gap-2">
                  {saved > 0 && (
                    <span className="text-xs font-semibold px-2 py-0.5 rounded-full text-black" style={{ backgroundColor: accent }}>
                      Save {formatKsh(saved)}
                    </span>
                  )}
                  <span className="text-gray-200 font-semibold">{formatKsh(plan.price)}</span>
                </span>
              </div>
            )
          })}
        </div>
      </div>

      <ul className="space-y-4 mb-6">
        <li className="flex items-center">
          <Check className="h-5 w-5 mr-3 flex-shrink-0" style={{ color: accent }} />
          <span>Access to all gym equipment</span>
        </li>
        <li className="flex items-center">
          <Check className="h-5 w-5 mr-3 flex-shrink-0" style={{ color: accent }} />
          <span>Weekly group classes</span>
        </li>
        <li className="flex items-center">
          <Check className="h-5 w-5 mr-3 flex-shrink-0" style={{ color: accent }} />
          <span>Locker room access</span>
        </li>
        <li className="flex items-center">
          <PlusCircle className="h-5 w-5 mr-3 flex-shrink-0" style={{ color: accent }} />
          <span>Boxing at a surcharge of {formatKsh(BOXING_SURCHARGE)}/month</span>
        </li>
      </ul>

      <div className="mb-8 flex items-start gap-3 rounded-lg border border-gray-800 p-3 text-sm">
        <Clock className="h-5 w-5 flex-shrink-0" style={{ color: accent }} />
        <div className="space-y-0.5">
          {hours.map((row) => (
            <p key={row.days} className="text-gray-300">
              <span className="font-semibold text-white">{row.days}:</span> {row.time}
            </p>
          ))}
        </div>
      </div>

      <Link href="/start-now" className="mt-auto">
        <Button className="w-full bg-gradient-to-r from-[#FF3366] to-[#33CCCC] hover:from-[#FF3366]/90 hover:to-[#33CCCC]/90 text-white">
          Join Now
        </Button>
      </Link>
    </div>
  )
}

export default function Membership() {
  return (
    <section id="membership" className="py-16 bg-gray-950 scroll-mt-20">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            <span className="bg-gradient-to-r from-[#FF3366] to-[#33CCCC] text-transparent bg-clip-text">
              MEMBERSHIP PLANS
            </span>
          </h2>
          <p className="text-gray-400 max-w-2xl mx-auto">
            Simple pricing with no joining fee. Pay monthly, or save by paying for two or three months up front.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto px-4">
          <PlanCard
            title="Men's Membership"
            tagline="Discipline is the bridge between goals and gains."
            plans={PRICES.men}
            hours={HOURS.men}
            accent="#33CCCC"
          />
          <PlanCard
            title="Ladies Membership"
            tagline="Strong women lift each other — and themselves."
            plans={PRICES.ladies}
            hours={HOURS.ladies}
            accent="#FF3366"
          />
        </div>

        <LatestPhotos />
      </div>
    </section>
  )
}
