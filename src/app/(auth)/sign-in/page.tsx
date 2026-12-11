import type { Metadata } from "next"

import { AuthShell } from "@/components/auth/auth-shell"
import { SignInForm } from "@/components/auth/sign-in-form"

export const metadata: Metadata = {
  title: "Sign In | PizzaHub",
  description: "Welcome back! Sign in to order fresh pizza from local shops.",
}

export default function SignInPage() {
  return (
    <AuthShell
      brandTitle={
        <>
          <span className="block">Welcome back,</span>
          <span className="block">pizza lover!</span>
        </>
      }
      heading="Sign In"
      description="Welcome back! Enter your details."
    >
      <SignInForm />
    </AuthShell>
  )
}
