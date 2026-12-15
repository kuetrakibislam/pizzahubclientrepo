"use client"

import { useState, type ChangeEvent, type FormEvent } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  CircleAlertIcon,
  EyeIcon,
  EyeOffIcon,
  UploadIcon,
  XIcon,
} from "lucide-react"
import { cn } from "cn"

import { GoogleIcon } from "@/components/auth/google-icon"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldTitle,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group"
import { Spinner } from "@/components/ui/spinner"
import { uploadImage } from "@/lib/api"
import { signIn, signUp } from "@/lib/auth-client"

type SignupRole = "customer" | "vendor"

const MAX_IMAGE_BYTES = 5 * 1024 * 1024

const roles: { value: SignupRole; label: string; emoji: string }[] = [
  { value: "customer", label: "Customer", emoji: "🍕" },
  { value: "vendor", label: "Vendor", emoji: "🏪" },
]

export function SignUpForm() {
  const router = useRouter()

  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [role, setRole] = useState<SignupRole>("customer")
  const [image, setImage] = useState<string | null>(null)
  const [imageName, setImageName] = useState<string | null>(null)
  const [uploadingImage, setUploadingImage] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState<"email" | "google" | null>(null)

  const isPending = pending !== null || uploadingImage
  const passwordsMismatch =
    confirmPassword.length > 0 && confirmPassword !== password

  async function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    // Allow choosing the same file again after removing it.
    event.target.value = ""

    if (!file) return

    if (!file.type.startsWith("image/")) {
      setError("Please choose an image file for your profile picture.")
      return
    }

    if (file.size > MAX_IMAGE_BYTES) {
      setError("Profile images must be smaller than 5 MB.")
      return
    }

    setUploadingImage(true)
    setError(null)

    try {
      const url = await uploadImage(file)
      setImage(url)
      setImageName(file.name)
    } catch (uploadError) {
      setError(
        uploadError instanceof Error
          ? uploadError.message
          : "The image could not be uploaded. Please try another file."
      )
    } finally {
      setUploadingImage(false)
    }
  }

  function removeImage() {
    setImage(null)
    setImageName(null)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)

    const trimmedName = name.trim()
    const trimmedEmail = email.trim()

    if (!trimmedName) {
      setError("Please enter your full name.")
      return
    }

    if (!/^\S+@\S+\.\S+$/.test(trimmedEmail)) {
      setError("Please enter a valid email address.")
      return
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters long.")
      return
    }

    if (!/[a-z]/.test(password) || !/[A-Z]/.test(password)) {
      setError("Password must include both uppercase and lowercase letters.")
      return
    }

    if (password !== confirmPassword) {
      setError("Passwords don't match. Please retype them.")
      return
    }

    setPending("email")

    const { error: authError } = await signUp.email({
      name: trimmedName,
      email: trimmedEmail,
      password,
      role,
      ...(image ? { image } : {}),
    })

    if (authError) {
      setError(
        authError.message ?? "We couldn't create your account. Please try again."
      )
      setPending(null)
      return
    }

    // Cache Components keeps this page mounted after navigating away, so clear
    // the form and pending state first. Coming back here later should show a
    // fresh sign-up form, not "Creating account…" with disabled fields.
    setName("")
    setEmail("")
    setPassword("")
    setConfirmPassword("")
    setImage(null)
    setImageName(null)
    setPending(null)
    router.push("/dashboard")
  }

  async function handleGoogleSignIn() {
    setError(null)
    setPending("google")

    // Better Auth runs on the Express origin, so an absolute callback URL is
    // required to land back on the Next.js app after Google redirects.
    const { error: authError } = await signIn.social({
      provider: "google",
      callbackURL: `${window.location.origin}/dashboard`,
    })

    if (authError) {
      setError(
        authError.message ?? "Google sign up isn't available right now."
      )
      setPending(null)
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
          <FieldLabel htmlFor="full-name" className="font-semibold">
            Full Name
          </FieldLabel>
          <Input
            id="full-name"
            name="name"
            type="text"
            autoComplete="name"
            placeholder="Jane Doe"
            required
            value={name}
            onChange={(event) => setName(event.target.value)}
            disabled={isPending}
            className="h-11 rounded-lg px-3"
          />
        </Field>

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
              autoComplete="new-password"
              placeholder="•••••••• (6+, Aa)"
              required
              minLength={6}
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

        <Field
          className="gap-1.5"
          data-invalid={passwordsMismatch || undefined}
        >
          <FieldLabel htmlFor="confirm-password" className="font-semibold">
            Retype Password
          </FieldLabel>
          <InputGroup className="h-11 rounded-lg">
            <InputGroupInput
              id="confirm-password"
              name="confirm-password"
              type={showConfirmPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Re-enter your password"
              required
              minLength={6}
              aria-invalid={passwordsMismatch || undefined}
              aria-describedby={
                passwordsMismatch ? "confirm-password-error" : undefined
              }
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              disabled={isPending}
              className="h-full px-3"
            />
            <InputGroupAddon align="inline-end">
              <InputGroupButton
                size="icon-sm"
                aria-label={
                  showConfirmPassword
                    ? "Hide retype password"
                    : "Show retype password"
                }
                aria-pressed={showConfirmPassword}
                onClick={() => setShowConfirmPassword((visible) => !visible)}
                disabled={isPending}
              >
                {showConfirmPassword ? (
                  <EyeOffIcon className="size-4" />
                ) : (
                  <EyeIcon className="size-4" />
                )}
              </InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
          {passwordsMismatch ? (
            <FieldError id="confirm-password-error">
              Passwords don&apos;t match yet.
            </FieldError>
          ) : null}
        </Field>

        <Field className="gap-1.5">
          <FieldLabel htmlFor="profile-image" className="font-semibold">
            Profile Image{" "}
            <span className="font-normal text-muted-foreground">(optional)</span>
          </FieldLabel>

          {image ? (
            <div className="flex items-center gap-3 rounded-lg border border-input px-3 py-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={image}
                alt="Selected profile preview"
                className="size-10 shrink-0 rounded-full object-cover ring-2 ring-brand/20"
              />
              <span className="min-w-0 flex-1 truncate text-sm text-foreground">
                {imageName ?? "Profile image"}
              </span>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={removeImage}
                disabled={isPending}
                className="h-8 shrink-0 rounded-lg px-2 text-xs font-semibold text-destructive hover:bg-destructive/10 hover:text-destructive"
              >
                <XIcon className="size-3.5" aria-hidden="true" />
                Remove
              </Button>
            </div>
          ) : (
            <label
              htmlFor="profile-image"
              className={cn(
                "flex h-11 cursor-pointer items-center gap-2 rounded-lg border border-input px-3 text-sm text-muted-foreground transition-colors hover:bg-muted/40 focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50",
                isPending && "pointer-events-none opacity-60"
              )}
            >
              {uploadingImage ? (
                <Spinner className="size-4 shrink-0" />
              ) : (
                <UploadIcon className="size-4 shrink-0" />
              )}
              <span className="truncate">
                {uploadingImage ? "Uploading to ImgBB…" : "Upload or skip"}
              </span>
              <input
                id="profile-image"
                name="image"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                className="sr-only"
                onChange={handleImageChange}
                disabled={isPending}
              />
            </label>
          )}
          <p className="text-xs text-muted-foreground">
            JPG, PNG, WEBP or GIF up to 5 MB. Stored securely via ImgBB.
          </p>
        </Field>

        <Field className="gap-2">
          <FieldTitle className="font-semibold">Account Role</FieldTitle>
          <div className="flex flex-wrap gap-2">
            {roles.map((option) => {
              const isActive = role === option.value

              return (
                <Button
                  key={option.value}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setRole(option.value)}
                  disabled={isPending}
                  className={cn(
                    "h-8 gap-1.5 rounded-full px-3 text-xs font-semibold",
                    isActive
                      ? "bg-brand text-brand-foreground hover:bg-brand/90"
                      : "bg-muted text-muted-foreground hover:bg-muted/70 hover:text-foreground"
                  )}
                >
                  <span aria-hidden="true">{option.emoji}</span>
                  {option.label}
                </Button>
              )
            })}
          </div>
        </Field>
      </FieldGroup>

      <div className="mt-6 flex flex-col gap-3">
        <Button
          type="submit"
          disabled={isPending}
          className="h-11 w-full rounded-lg bg-brand text-sm font-semibold text-brand-foreground shadow-sm hover:bg-brand/90"
        >
          {pending === "email" ? (
            <>
              <Spinner />
              Creating account…
            </>
          ) : (
            "Sign Up"
          )}
        </Button>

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
      </div>

      <p className="mt-4 text-center text-sm text-muted-foreground">
        Have an account?{" "}
        <Link
          href="/sign-in"
          className="font-semibold text-brand hover:underline"
        >
          Sign In
        </Link>
      </p>
    </form>
  )
}
