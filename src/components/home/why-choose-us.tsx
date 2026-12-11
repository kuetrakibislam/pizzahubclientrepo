import { cn } from "cn"

import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

const features = [
  {
    emoji: "🛵",
    title: "Fast Delivery",
    description: "Hot pizza at your door, scheduled for the date you choose.",
    tone: "bg-[linear-gradient(140deg,#f8a710_0%,#ef6c0c_55%,#d24a08_100%)]",
  },
  {
    emoji: "🏪",
    title: "Local Pizza Shops",
    description: "Order from verified restaurants in your own city.",
    tone: "bg-[linear-gradient(140deg,#f8a710_0%,#ef6c0c_55%,#d24a08_100%)]",
  },
  {
    emoji: "💳",
    title: "Secure Payments",
    description: "Vendor subscriptions are protected by Stripe checkout.",
    tone: "bg-[linear-gradient(140deg,#f8a710_0%,#ef6c0c_55%,#d24a08_100%)]",
  },
  {
    emoji: "✅",
    title: "Approved Quality",
    description: "Every menu item is reviewed by our admins before it goes live.",
    tone: "bg-[linear-gradient(140deg,#4fae3f_0%,#2f8f3c_55%,#1f7a30_100%)]",
  },
] as const

export function WhyChooseUs() {
  return (
    <section className="bg-peach py-14 sm:py-16 lg:py-20">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold tracking-[0.22em] text-brand uppercase sm:text-sm">
            Why Us
          </p>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-balance text-foreground sm:text-4xl lg:text-[2.6rem] lg:leading-tight">
            Why Choose <span className="text-brand">PizzaHub?</span>
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:mt-12 lg:grid-cols-4">
          {features.map((feature) => (
            <Card
              key={feature.title}
              className="gap-4 rounded-xl bg-card p-5 shadow-sm ring-1 ring-foreground/10 sm:p-6"
            >
              <span
                aria-hidden="true"
                className={cn(
                  "flex size-11 items-center justify-center rounded-lg text-xl shadow-sm sm:size-12 sm:text-2xl",
                  feature.tone
                )}
              >
                {feature.emoji}
              </span>

              <CardHeader className="gap-1.5 px-0">
                <CardTitle className="text-base font-bold text-foreground sm:text-lg">
                  {feature.title}
                </CardTitle>
                <CardDescription className="text-sm leading-relaxed">
                  {feature.description}
                </CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}
