"use client"

import { useRef, useState, type FormEvent } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { CircleAlertIcon, EyeIcon, EyeOffIcon } from "lucide-react"

import { GoogleIcon } from "@/components/auth/google-icon"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group"
import { Spinner } from "@/components/ui/spinner"
import { signIn } from "@/lib/auth-client"

export function SignInForm({
  callbackUrl,
}: {
  callbackUrl?: string | null
}) {
  const router = useRouter()

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState<"email" | "google" | null>(null)
  // Guards against two submit events landing before React re-renders the
  // disabled button (for example a double click or held Enter key).
  const submittingRef = useRef(false)

  const isPending = pending !== null

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (submittingRef.current) return

    setError(null)

    const trimmedEmail = email.trim()

    if (!trimmedEmail) {
      setError("Please enter your email address.")
      return
    }

    if (!password) {
      setError("Please enter your password.")
      return
    }

    submittingRef.current = true
    setPending("email")

    try {
      const { error: authError } = await signIn.email({
        email: trimmedEmail,
        password,
      })

      if (authError) {
        setError(
          authError.message ?? "Those details didn't match. Please try again."
        )
        return
      }

      // Cache Components keeps this page mounted after navigating away, so
      // clear the form before leaving. Returning here (for example after
      // signing out) then shows an idle sign-in form instead of a stuck
      // "Signing in…" one with disabled fields.
      setEmail("")
      setPassword("")

      // The dashboard gate re-checks the session with the server before it
      // renders or redirects, so a stale client snapshot cannot bounce the
      // user back here. Redirect only after Better Auth reported success.
      router.push(callbackUrl ?? "/dashboard")
    } catch {
      setError("We couldn't sign you in. Please try again.")
    } finally {
      setPending(null)
      submittingRef.current = false
    }
  }

  async function handleGoogleSignIn() {
    if (submittingRef.current) return

    submittingRef.current = true
    setError(null)
    setPending("google")

    // Better Auth runs on the Express origin, so an absolute callback URL is
    // required to land back on the Next.js app after Google redirects.
    const origin = window.location.origin
    const target = callbackUrl?.startsWith("/") ? callbackUrl : "/dashboard"

    try {
      const { error: authError } = await signIn.social({
        provider: "google",
        callbackURL: `${origin}${target}`,
      })

      if (authError) {
        setError(
          authError.message ?? "Google sign in isn't available right now."
        )
        setPending(null)
      }
    } catch {
      setError("Google sign in isn't available right now.")
      setPending(null)
    } finally {
      submittingRef.current = false
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-7">
      {error ? (
        <Alert variant="destructive" className="mb-4 bg-destructive/5">
          <CircleAlertIcon />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : null}

      <FieldGroup className="gap-3.5">
        <Field className="gap-1.5">
          <FieldLabel htmlFor="email" className="font-semibold">
            Email
          </FieldLabel>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="jane@mail.com"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            disabled={isPending}
            className="h-11 rounded-lg px-3"
          />
        </Field>

        <Field className="gap-1.5">
          <FieldLabel htmlFor="password" className="font-semibold">
            Password
          </FieldLabel>
          <InputGroup className="h-11 rounded-lg">
            <InputGroupInput
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="••••••••"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              disabled={isPending}
              className="h-full px-3"
            />
            <InputGroupAddon align="inline-end">
              <InputGroupButton
                size="icon-sm"
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
                onClick={() => setShowPassword((visible) => !visible)}
                disabled={isPending}
              >
                {showPassword ? (
                  <EyeOffIcon className="size-4" />
                ) : (
                  <EyeIcon className="size-4" />
                )}
              </InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
        </Field>
      </FieldGroup>

      <Button
        type="submit"
        disabled={isPending}
        className="mt-5 h-11 w-full rounded-lg bg-brand text-sm font-semibold text-brand-foreground shadow-sm hover:bg-brand/90"
      >
        {pending === "email" ? (
          <>
            <Spinner />
            Signing in…
          </>
        ) : (
          "Sign In"
        )}
      </Button>

      <p className="my-3 text-center text-sm text-muted-foreground">— or —</p>

      <Button
        type="button"
        variant="outline"
        onClick={handleGoogleSignIn}
        disabled={isPending}
        className="h-11 w-full rounded-lg border-brand/60 text-sm font-semibold text-brand hover:bg-brand/5 hover:text-brand dark:border-brand/60 dark:bg-transparent dark:hover:bg-brand/10"
      >
        {pending === "google" ? (
          <>
            <Spinner />
            Connecting…
          </>
        ) : (
          <>
            <GoogleIcon className="size-4" />
            Continue with Google
          </>
        )}
      </Button>

      <p className="mt-4 text-center text-sm text-muted-foreground">
        New to PizzaHub?{" "}
        <Link
          href="/sign-up"
          className="font-semibold text-brand hover:underline"
        >
          Sign Up
        </Link>
      </p>

      <p className="mt-2 text-center text-xs text-muted-foreground sm:text-sm">
        Redirects by role: Customer · Vendor · Admin
      </p>
    </form>
  )
}
