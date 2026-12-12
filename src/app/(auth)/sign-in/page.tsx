import type { Metadata } from "next"

import { AuthShell } from "@/components/auth/auth-shell"
import { SignInForm } from "@/components/auth/sign-in-form"

export const metadata: Metadata = {
  title: "Sign In | PizzaHub",
  description: "Welcome back! Sign in to order fresh pizza from local shops.",
}

function safeCallbackUrl(value: string | string[] | undefined) {
  const raw = Array.isArray(value) ? value[0] : value

  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) {
    return null
  }

  return raw
}

export default async function SignInPage({
  searchParams,
}: PageProps<"/sign-in">) {
  const params = await searchParams
  const callbackUrl = safeCallbackUrl(params.callbackUrl)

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
      <SignInForm callbackUrl={callbackUrl} />
    </AuthShell>
  )
}
