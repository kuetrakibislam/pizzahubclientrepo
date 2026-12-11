import type { Metadata } from "next"

import { AuthShell } from "@/components/auth/auth-shell"
import { SignUpForm } from "@/components/auth/sign-up-form"

export const metadata: Metadata = {
  title: "Create Account | PizzaHub",
  description: "Join PizzaHub as a customer or a restaurant.",
}

export default function SignUpPage() {
  return (
    <AuthShell
      brandTitle={
        <>
          <span className="block">Join the</span>
          <span className="block">pizza club!</span>
        </>
      }
      heading="Create Account"
      description="Join PizzaHub as a customer or a restaurant."
    >
      <SignUpForm />
    </AuthShell>
  )
}
