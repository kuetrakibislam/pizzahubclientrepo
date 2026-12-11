import { Badge } from "@/components/ui/badge"

const steps = [
  {
    title: "Browse the Menu",
    description: "Search and filter pizzas by category, location and price.",
  },
  {
    title: "Choose Your Pizza",
    description: "Open the item to see photos, details and the vendor.",
  },
  {
    title: "Place Your Order",
    description: "Pick a delivery date, add your address and confirm.",
  },
  {
    title: "Track & Enjoy",
    description: "Follow the status from Pending to Accepted and enjoy.",
  },
] as const

export function HowItWorks() {
  return (
    <section className="bg-peach py-14 sm:py-16 lg:py-20">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold tracking-[0.22em] text-brand uppercase sm:text-sm">
            Simple Process
          </p>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-balance text-foreground sm:text-4xl lg:text-[2.6rem] lg:leading-tight">
            How PizzaHub <span className="text-brand">Works</span>
          </h2>
        </div>

        <div className="relative mt-10 lg:mt-14">
          <div
            aria-hidden="true"
            className="absolute top-7 right-[12.5%] left-[12.5%] hidden border-t-2 border-dashed border-brand/30 lg:block"
          />

          <ol className="relative grid grid-cols-1 gap-9 sm:grid-cols-2 sm:gap-x-6 sm:gap-y-10 lg:grid-cols-4 lg:gap-6">
            {steps.map((step, index) => (
              <li
                key={step.title}
                className="flex flex-col items-center text-center"
              >
                <Badge
                  aria-hidden="true"
                  className="h-14 w-14 rounded-full bg-[linear-gradient(145deg,#d64f30_0%,#b83c20_100%)] text-xl font-bold text-white shadow-[0_8px_20px_rgba(184,60,32,0.25)] ring-8 ring-brand/10"
                >
                  {index + 1}
                </Badge>

                <h3 className="mt-5 text-base font-bold text-foreground sm:text-lg">
                  {step.title}
                </h3>
                <p className="mt-1.5 max-w-[16rem] text-sm leading-relaxed text-muted-foreground">
                  {step.description}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
