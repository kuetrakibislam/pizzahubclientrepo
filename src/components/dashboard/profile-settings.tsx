"use client"

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react"
import {
  CircleAlertIcon,
  CircleCheckIcon,
  ImagePlusIcon,
  RefreshCwIcon,
  SaveIcon,
  Trash2Icon,
  UploadIcon,
} from "lucide-react"

import { Alert, AlertDescription } from "@/components/ui/alert"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { Spinner } from "@/components/ui/spinner"
import { toast } from "@/components/ui/toast"

import { apiFetch, uploadImage } from "@/lib/api"

type Profile = {
  id: string
  name: string | null
  email: string | null
  image: string | null
  role: "customer" | "vendor" | "admin"
  premium: boolean
  businessName: string | null
}

type ProfileResponse = { user: Profile }

const MAX_IMAGE_BYTES = 5 * 1024 * 1024

function initials(name: string | null | undefined) {
  const value = (name ?? "").trim()
  if (!value) return "PH"
  return value
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("")
}

export function ProfileSettings({ role }: { role: string }) {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [name, setName] = useState("")
  const [businessName, setBusinessName] = useState("")
  const [image, setImage] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    let active = true

    async function load() {
      try {
        const response = await apiFetch<ProfileResponse>("/api/profile", {
          signal: controller.signal,
        })
        if (!active) return
        setProfile(response.user)
        setName(response.user.name ?? "")
        setBusinessName(response.user.businessName ?? "")
        setImage(response.user.image ?? null)
        setError(null)
      } catch (requestError) {
        if (!active || controller.signal.aborted) return
        setError(
          requestError instanceof Error
            ? requestError.message
            : "We couldn't load your profile."
        )
      } finally {
        if (active) setLoading(false)
      }
    }

    void load()
    return () => {
      active = false
      controller.abort()
    }
  }, [reloadKey])

  async function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ""
    if (!file) return

    if (!file.type.startsWith("image/")) {
      setError("Please choose an image file.")
      return
    }

    if (file.size > MAX_IMAGE_BYTES) {
      setError("Images must be smaller than 5 MB.")
      return
    }

    setUploading(true)
    setError(null)
    setSaved(null)

    try {
      const url = await uploadImage(file)
      setImage(url)
      toast.add({
        title: "Image uploaded",
        description: "Save your profile to apply the new picture.",
        type: "success",
      })
    } catch (uploadError) {
      const message =
        uploadError instanceof Error
          ? uploadError.message
          : "The image could not be uploaded."
      setError(message)
      toast.add({ title: "Upload failed", description: message, type: "error" })
    } finally {
      setUploading(false)
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (saving || uploading) return

    const trimmedName = name.trim()
    if (!trimmedName) {
      setError("Please enter your name.")
      return
    }

    setSaving(true)
    setError(null)
    setSaved(null)

    try {
      const response = await apiFetch<ProfileResponse>("/api/profile", {
        method: "PATCH",
        body: JSON.stringify({
          name: trimmedName,
          image,
          ...(role === "vendor"
            ? { businessName: businessName.trim() || null }
            : {}),
        }),
      })

      setProfile(response.user)
      setName(response.user.name ?? "")
      setBusinessName(response.user.businessName ?? "")
      setImage(response.user.image ?? null)
      setSaved("Your profile has been updated.")
      toast.add({
        title: "Profile saved",
        description: "Your account details are up to date.",
        type: "success",
      })
    } catch (requestError) {
      const message =
        requestError instanceof Error
          ? requestError.message
          : "We couldn't save your profile."
      setError(message)
      toast.add({
        title: "Profile not saved",
        description: message,
        type: "error",
      })
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="mt-6 space-y-4" aria-busy="true">
        <span className="sr-only">Loading profile…</span>
        <Skeleton className="h-52 rounded-xl" />
      </div>
    )
  }

  if (!profile) {
    return (
      <div className="mt-6 rounded-xl border border-dashed border-brand/25 bg-background/60 p-6">
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-destructive/10 text-destructive">
              <CircleAlertIcon className="size-5" />
            </span>
            <div>
              <p className="text-sm font-bold">Couldn&apos;t load your profile</p>
              <p className="mt-0.5 text-sm text-muted-foreground">{error}</p>
            </div>
          </div>
          <Button
            variant="outline"
            onClick={() => {
              setLoading(true)
              setReloadKey((key) => key + 1)
            }}
            className="h-9 rounded-lg px-4 text-sm font-semibold"
          >
            <RefreshCwIcon aria-hidden="true" />
            Try again
          </Button>
        </div>
      </div>
    )
  }

  return (
    <Card className="mt-6">
      <CardHeader>
        <CardTitle className="text-base font-bold">Account details</CardTitle>
        <CardDescription>
          This is how you appear across PizzaHub. Your email is managed by Better
          Auth and can&apos;t be changed here.
        </CardDescription>
      </CardHeader>

      <CardContent>
        {error ? (
          <Alert variant="destructive" className="mb-4 bg-destructive/5">
            <CircleAlertIcon />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        ) : null}

        {saved ? (
          <Alert className="mb-4 border-emerald-600/30 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-200">
            <CircleCheckIcon />
            <AlertDescription>{saved}</AlertDescription>
          </Alert>
        ) : null}

        <form onSubmit={handleSubmit}>
          <FieldGroup className="gap-4">
            <div className="flex flex-wrap items-center gap-4">
              <Avatar size="lg" className="size-16">
                {image ? <AvatarImage src={image} alt={name || "Profile"} /> : null}
                <AvatarFallback className="bg-brand/10 text-base font-bold text-brand">
                  {initials(name)}
                </AvatarFallback>
              </Avatar>

              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  nativeButton={false}
                  disabled={uploading || saving}
                  render={
                    <label htmlFor="profile-image-upload" className="cursor-pointer" />
                  }
                  className="h-9 rounded-lg"
                >
                  {uploading ? <Spinner /> : <UploadIcon />}
                  {uploading ? "Uploading…" : "Change picture"}
                </Button>
                <input
                  id="profile-image-upload"
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  className="sr-only"
                  onChange={handleImageChange}
                  disabled={uploading || saving}
                />

                {image ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={uploading || saving}
                    onClick={() => setImage(null)}
                    className="h-9 rounded-lg text-destructive hover:bg-destructive/10 hover:text-destructive"
                  >
                    <Trash2Icon />
                    Remove
                  </Button>
                ) : null}
              </div>
            </div>

            <Field className="gap-1.5">
              <FieldLabel htmlFor="profile-name" className="font-semibold">
                Full name
              </FieldLabel>
              <Input
                id="profile-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                maxLength={120}
                required
                disabled={saving}
                className="h-11 rounded-lg px-3"
              />
            </Field>

            {role === "vendor" ? (
              <Field className="gap-1.5">
                <FieldLabel
                  htmlFor="profile-business"
                  className="font-semibold"
                >
                  Business name
                </FieldLabel>
                <Input
                  id="profile-business"
                  value={businessName}
                  onChange={(event) => setBusinessName(event.target.value)}
                  maxLength={120}
                  placeholder="e.g. Napoli Slice Co."
                  disabled={saving}
                  className="h-11 rounded-lg px-3"
                />
                <FieldDescription>
                  Shown to customers instead of your personal name on your
                  products.
                </FieldDescription>
              </Field>
            ) : null}

            <Field className="gap-1.5">
              <FieldLabel className="font-semibold">Email</FieldLabel>
              <Input
                value={profile.email ?? ""}
                readOnly
                disabled
                className="h-11 rounded-lg px-3"
              />
            </Field>

            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border/60 bg-muted/30 px-3 py-2 text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <ImagePlusIcon className="size-3.5" />
                Pictures are stored on ImgBB via the server.
              </span>
              <span className="font-semibold text-foreground">
                Role: {profile.role}
                {profile.premium ? " · Premium" : ""}
              </span>
            </div>

            <div className="flex justify-end">
              <Button
                type="submit"
                disabled={saving || uploading}
                className="h-10 rounded-lg bg-brand px-4 text-sm font-semibold text-brand-foreground hover:bg-brand/90"
              >
                {saving ? <Spinner /> : <SaveIcon aria-hidden="true" />}
                {saving ? "Saving…" : "Save changes"}
              </Button>
            </div>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  )
}
