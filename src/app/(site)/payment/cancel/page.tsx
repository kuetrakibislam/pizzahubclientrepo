import type { Metadata } from "next"
import Link from "next/link"
import { CreditCardIcon, RotateCcwIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

export const metadata: Metadata = {
  title: "Payment cancelled | PizzaHub",
  description: "Your Vendor Premium checkout was cancelled.",
  robots: { index: false, follow: false },
}

export default function PaymentCancelPage() {
  return (
    <div className="mx-auto w-full max-w-xl px-4 py-12 sm:py-16">
      <Card>
        <CardHeader className="items-center text-center">
          <span className="flex size-14 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <CreditCardIcon className="size-7" />
          </span>
          <CardTitle className="text-2xl font-extrabold">
            Checkout cancelled
          </CardTitle>
          <CardDescription>
            You were not charged. Vendor Premium is still inactive, and your
            account is unchanged.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-2 sm:flex-row">
          <Button
            render={<Link href="/dashboard?section=premium" />}
            className="h-10 flex-1 rounded-lg bg-brand text-sm font-semibold text-brand-foreground hover:bg-brand/90"
          >
            <RotateCcwIcon aria-hidden="true" />
            Try Premium again
          </Button>
          <Button
            variant="outline"
            render={<Link href="/dashboard" />}
            className="h-10 flex-1 rounded-lg text-sm font-semibold"
          >
            Back to dashboard
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
