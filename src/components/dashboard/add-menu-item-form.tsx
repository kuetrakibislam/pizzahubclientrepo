"use client"

import { useEffect, useRef, useState, type FormEvent } from "react"
import {
  CircleAlertIcon,
  CircleCheckIcon,
  ImagePlusIcon,
  PlusIcon,
  RotateCcwIcon,
  XIcon,
} from "lucide-react"

import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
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
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select"
import { Spinner } from "@/components/ui/spinner"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { PizzaMark } from "@/components/layout/pizza-mark"

const categories = ["Classic", "Vegetarian", "Meat Lovers", "Gourmet", "Sides", "Desserts"] as const
const prepTimes = ["5–10 min", "10–20 min", "20–30 min", "30–45 min", "45+ min"] as const
const defaultTags = ["Wood-fired", "Bestseller"]
const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000"
const apiServerUrl = process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:5000"

type Category = (typeof categories)[number]

function parsePrice(value: string) {
  const trimmed = value.trim()
  if (!/^\d+(\.\d{1,2})?$/.test(trimmed)) return Number.NaN
  return Number.parseFloat(trimmed)
}

function formatPrice(value: string) {
  const parsed = parsePrice(value)
  return Number.isFinite(parsed) && parsed > 0 ? `$${parsed.toFixed(2)}` : "$0.00"
}

export function AddMenuItemForm() {
  const [name, setName] = useState("")
  const [category, setCategory] = useState<Category>(categories[0])
  const [price, setPrice] = useState("")
  const [originalPrice, setOriginalPrice] = useState("")
  const [description, setDescription] = useState("")
  const [imageUrl, setImageUrl] = useState("")
  const [imageFile, setImageFile] = useState<{ name: string; url: string } | null>(null)
  const [prepTime, setPrepTime] = useState<string>(prepTimes[1])
  const [available, setAvailable] = useState(true)
  const [vegetarian, setVegetarian] = useState(false)
  const [tagInput, setTagInput] = useState("")
  const [tags, setTags] = useState<string[]>([...defaultTags])
  const [errors, setErrors] = useState<{
    name?: string
    price?: string
    originalPrice?: string
  }>({})
  const [submittedName, setSubmittedName] = useState<string | null>(null)
  const [serverError, setServerError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [fileInputKey, setFileInputKey] = useState(0)
  const imageObjectUrlRef = useRef<string | null>(null)

  useEffect(() => {
    return () => {
      if (imageObjectUrlRef.current) {
        URL.revokeObjectURL(imageObjectUrlRef.current)
      }
    }
  }, [])

  const previewSrc = imageFile?.url || imageUrl.trim()
  const parsedPrice = parsePrice(price)
  const parsedOriginalPrice = parsePrice(originalPrice)
  const hasDiscount =
    Number.isFinite(parsedPrice) &&
    Number.isFinite(parsedOriginalPrice) &&
    parsedOriginalPrice > parsedPrice &&
    parsedPrice > 0
  const discount = hasDiscount
    ? Math.round(((parsedOriginalPrice - parsedPrice) / parsedOriginalPrice) * 100)
    : null

  function addTag() {
    const tag = tagInput.trim()
    if (!tag) return
    if (!tags.some((item) => item.toLowerCase() === tag.toLowerCase())) {
      setTags((current) => [...current, tag])
    }
    setTagInput("")
  }

  function selectImageFile(file: File | undefined) {
    if (imageObjectUrlRef.current) {
      URL.revokeObjectURL(imageObjectUrlRef.current)
      imageObjectUrlRef.current = null
    }

    if (!file) {
      setImageFile(null)
      return
    }

    const url = URL.createObjectURL(file)
    imageObjectUrlRef.current = url
    setImageFile({ name: file.name, url })
  }

  function clearImageFile() {
    selectImageFile(undefined)
    setFileInputKey((current) => current + 1)
  }

  function resetForm() {
    setName("")
    setCategory(categories[0])
    setPrice("")
    setOriginalPrice("")
    setDescription("")
    setImageUrl("")
    clearImageFile()
    setPrepTime(prepTimes[1])
    setAvailable(true)
    setVegetarian(false)
    setTagInput("")
    setTags([...defaultTags])
    setErrors({})
    setServerError(null)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSubmitting) return

    const nextErrors: {
      name?: string
      price?: string
      originalPrice?: string
    } = {}
    if (!name.trim()) {
      nextErrors.name = "Please enter an item name."
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      nextErrors.price = "Please enter a valid price greater than 0."
    }
    if (
      originalPrice.trim() &&
      (!Number.isFinite(parsedOriginalPrice) ||
        parsedOriginalPrice <= parsedPrice)
    ) {
      nextErrors.originalPrice =
        "Original price must be valid and higher than the price."
    }

    setErrors(nextErrors)
    setSubmittedName(null)
    setServerError(null)
    if (Object.keys(nextErrors).length > 0) return

    setIsSubmitting(true)

    try {
      const res = await fetch(`${apiServerUrl}/add-menuitem`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          name: name.trim(),
          category,
          price: parsedPrice,
          originalPrice: Number.isFinite(parsedOriginalPrice)
            ? parsedOriginalPrice
            : null,
          description: description.trim() || null,
          imageUrl: imageUrl.trim() || null,
          imageFileName: imageFile?.name ?? null,
          prepTime,
          available,
          vegetarian,
          tags,
        }),
      })

      if (!res.ok) {
        const errorData = (await res.json().catch(() => null)) as {
          message?: string
        } | null
        throw new Error(
          errorData?.message ?? `Request failed with status ${res.status}.`
        )
      }

      await res.json().catch(() => null)

      setSubmittedName(name.trim())
      resetForm()
    } catch (error) {
      setServerError(
        error instanceof Error
          ? error.message
          : "Could not add this item. Please try again."
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6">
      {submittedName ? (
        <Alert className="mb-4 border-brand/30 bg-brand/5 text-foreground">
          <CircleCheckIcon className="text-brand" />
          <AlertDescription>
            <span className="font-semibold">“{submittedName}” added.</span> It
            has been sent to the menu — check My Menu Items to see it listed.
          </AlertDescription>
        </Alert>
      ) : null}

      {serverError ? (
        <Alert variant="destructive" className="mb-4 bg-destructive/5">
          <CircleAlertIcon />
          <AlertDescription>{serverError}</AlertDescription>
        </Alert>
      ) : null}

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_21rem] lg:gap-6">
        <Card className="py-0">
          <CardHeader className="gap-1 border-b py-5">
            <CardTitle className="text-base font-bold sm:text-lg">
              Item details
            </CardTitle>
            <CardDescription>
              Tell customers what it is, what it costs and how it looks.
            </CardDescription>
          </CardHeader>

          <CardContent className="py-5">
            <FieldGroup className="gap-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field className="gap-1.5 sm:col-span-2">
                  <FieldLabel htmlFor="menu-item-name" className="font-semibold">
                    Item name *
                  </FieldLabel>
                  <Input
                    id="menu-item-name"
                    value={name}
                    onChange={(event) => {
                      setName(event.target.value)
                      if (errors.name) {
                        setErrors((current) => ({ ...current, name: undefined }))
                      }
                    }}
                    placeholder="Margherita Pizza"
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? "menu-item-name-error" : undefined}
                    className="h-11 rounded-lg px-3"
                  />
                  {errors.name ? (
                    <FieldError id="menu-item-name-error">{errors.name}</FieldError>
                  ) : null}
                </Field>

                <Field className="gap-1.5">
                  <FieldLabel htmlFor="menu-item-category" className="font-semibold">
                    Category *
                  </FieldLabel>
                  <NativeSelect
                    id="menu-item-category"
                    value={category}
                    onChange={(event) => setCategory(event.target.value as Category)}
                    className="w-full"
                  >
                    {categories.map((item) => (
                      <NativeSelectOption key={item} value={item}>
                        {item}
                      </NativeSelectOption>
                    ))}
                  </NativeSelect>
                </Field>

                <Field className="gap-1.5">
                  <FieldLabel htmlFor="menu-item-prep-time" className="font-semibold">
                    Preparation time
                  </FieldLabel>
                  <NativeSelect
                    id="menu-item-prep-time"
                    value={prepTime}
                    onChange={(event) => setPrepTime(event.target.value)}
                    className="w-full"
                  >
                    {prepTimes.map((item) => (
                      <NativeSelectOption key={item} value={item}>
                        {item}
                      </NativeSelectOption>
                    ))}
                  </NativeSelect>
                </Field>

                <Field className="gap-1.5">
                  <FieldLabel htmlFor="menu-item-price" className="font-semibold">
                    Price ($) *
                  </FieldLabel>
                  <Input
                    id="menu-item-price"
                    value={price}
                    onChange={(event) => {
                      setPrice(event.target.value)
                      if (errors.price) {
                        setErrors((current) => ({ ...current, price: undefined }))
                      }
                    }}
                    placeholder="12.99"
                    inputMode="decimal"
                    aria-invalid={Boolean(errors.price)}
                    aria-describedby={errors.price ? "menu-item-price-error" : undefined}
                    className="h-11 rounded-lg px-3"
                  />
                  {errors.price ? (
                    <FieldError id="menu-item-price-error">{errors.price}</FieldError>
                  ) : null}
                </Field>

                <Field className="gap-1.5">
                  <FieldLabel htmlFor="menu-item-original-price" className="font-semibold">
                    Original price ($)
                  </FieldLabel>
                  <Input
                    id="menu-item-original-price"
                    value={originalPrice}
                    onChange={(event) => {
                      setOriginalPrice(event.target.value)
                      if (errors.originalPrice) {
                        setErrors((current) => ({
                          ...current,
                          originalPrice: undefined,
                        }))
                      }
                    }}
                    placeholder="16.99"
                    inputMode="decimal"
                    aria-invalid={Boolean(errors.originalPrice)}
                    aria-describedby={
                      errors.originalPrice ? "menu-item-original-price-error" : undefined
                    }
                    className="h-11 rounded-lg px-3"
                  />
                  {errors.originalPrice ? (
                    <FieldError id="menu-item-original-price-error">
                      {errors.originalPrice}
                    </FieldError>
                  ) : (
                    <FieldDescription>
                      Optional — shows a discount badge when it is higher.
                    </FieldDescription>
                  )}
                </Field>
              </div>

              <Field className="gap-1.5">
                <FieldLabel htmlFor="menu-item-description" className="font-semibold">
                  Description
                </FieldLabel>
                <Textarea
                  id="menu-item-description"
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder="Fresh mozzarella, San Marzano tomatoes and basil on a wood-fired crust…"
                  rows={4}
                  className="rounded-lg px-3 py-2.5"
                />
                <FieldDescription>
                  A short, tasty description helps customers decide faster.
                </FieldDescription>
              </Field>

              <Field className="gap-1.5">
                <FieldLabel htmlFor="menu-item-tags" className="font-semibold">
                  Tags &amp; ingredients
                </FieldLabel>
                <div className="flex gap-2">
                  <Input
                    id="menu-item-tags"
                    value={tagInput}
                    onChange={(event) => setTagInput(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        event.preventDefault()
                        addTag()
                      }
                    }}
                    placeholder="e.g. Spicy, Gluten-free"
                    className="h-11 min-w-0 flex-1 rounded-lg px-3"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={addTag}
                    className="h-11 shrink-0 rounded-lg"
                  >
                    <PlusIcon />
                    Add
                  </Button>
                </div>
                {tags.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {tags.map((tag) => (
                      <Badge
                        key={tag}
                        variant="secondary"
                        className="gap-1 rounded-full py-1 pr-1.5 pl-2.5"
                      >
                        {tag}
                        <button
                          type="button"
                          aria-label={`Remove ${tag}`}
                          onClick={() =>
                            setTags((current) =>
                              current.filter((item) => item !== tag)
                            )
                          }
                          className="rounded-full outline-none hover:text-destructive focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <XIcon className="size-3.5" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                ) : null}
              </Field>

              <Field className="gap-1.5">
                <FieldLabel htmlFor="menu-item-image-url" className="font-semibold">
                  Photo URL
                </FieldLabel>
                <Input
                  id="menu-item-image-url"
                  value={imageUrl}
                  onChange={(event) => setImageUrl(event.target.value)}
                  placeholder="https://…"
                  inputMode="url"
                  className="h-11 rounded-lg px-3"
                />
              </Field>

              <div>
                <input
                  key={fileInputKey}
                  id="menu-item-image-file"
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={(event) => {
                    selectImageFile(event.target.files?.[0])
                  }}
                />
                <label
                  htmlFor="menu-item-image-file"
                  className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-brand/40 bg-brand/5 px-4 py-6 text-center transition-colors hover:bg-brand/10 focus-within:ring-3 focus-within:ring-ring/50"
                >
                  <ImagePlusIcon className="size-6 text-brand" />
                  <span className="text-sm font-semibold">
                    {imageFile ? imageFile.name : "Upload a photo"}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    PNG or JPG — or paste a photo URL above
                  </span>
                </label>
                {imageFile ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={clearImageFile}
                    className="mt-2 text-destructive hover:text-destructive"
                  >
                    <XIcon />
                    Remove photo
                  </Button>
                ) : null}
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="flex items-center justify-between gap-3 rounded-xl border px-4 py-3.5">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold">Available now</p>
                    <p className="text-xs text-muted-foreground">
                      Show it on your live menu
                    </p>
                  </div>
                  <Switch
                    checked={available}
                    onCheckedChange={setAvailable}
                    aria-label="Available now"
                  />
                </div>
                <div className="flex items-center justify-between gap-3 rounded-xl border px-4 py-3.5">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold">Vegetarian</p>
                    <p className="text-xs text-muted-foreground">
                      Mark it meat-free
                    </p>
                  </div>
                  <Switch
                    checked={vegetarian}
                    onCheckedChange={setVegetarian}
                    aria-label="Vegetarian"
                  />
                </div>
              </div>

              <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:items-center sm:justify-end">
                <Button
                  type="button"
                  variant="outline"
                  onClick={resetForm}
                  disabled={isSubmitting}
                  className="h-11 w-full rounded-lg sm:w-auto"
                >
                  <RotateCcwIcon />
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="h-11 w-full rounded-lg bg-brand px-5 text-sm font-semibold text-brand-foreground shadow-sm hover:bg-brand/90 sm:w-auto"
                >
                  {isSubmitting ? (
                    <>
                      <Spinner />
                      Adding…
                    </>
                  ) : (
                    <>
                      <PlusIcon />
                      Add Menu Item
                    </>
                  )}
                </Button>
              </div>
            </FieldGroup>
          </CardContent>
        </Card>

        <div className="lg:sticky lg:top-24">
          <p className="mb-2 text-[0.7rem] font-bold tracking-[0.2em] text-brand uppercase">
            Live preview
          </p>
          <Card className="overflow-hidden py-0">
            <div
              role="img"
              aria-label={name.trim() || "Menu item preview"}
              className="relative flex aspect-[4/3] items-center justify-center bg-peach bg-cover bg-center"
              style={previewSrc ? { backgroundImage: `url(${JSON.stringify(previewSrc)})` } : undefined}
            >
              {!previewSrc ? <PizzaMark className="size-20 opacity-70" /> : null}
              <Badge className="absolute top-3 left-3 rounded-full bg-brand text-brand-foreground">
                {category}
              </Badge>
                  {hasDiscount ? (
                <Badge className="absolute top-3 right-3 rounded-full bg-foreground text-background">
                  −{discount}%
                </Badge>
              ) : null}
            </div>
            <CardContent className="space-y-2.5 py-4">
              <div className="flex flex-wrap items-center gap-1.5">
                {vegetarian ? (
                  <Badge variant="outline" className="border-emerald-600/40 text-emerald-700 dark:text-emerald-400">
                    Vegetarian
                  </Badge>
                ) : null}
                <Badge variant="outline" className="text-muted-foreground">
                  {prepTime}
                </Badge>
              </div>
              <CardTitle className="line-clamp-1 text-lg font-extrabold">
                {name.trim() || "Your item name"}
              </CardTitle>
              <p className="line-clamp-3 min-h-10 text-sm text-muted-foreground">
                {description.trim() ||
                  "Your description will appear here — make it sound irresistible."}
              </p>
              {tags.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {tags.slice(0, 4).map((tag) => (
                    <Badge key={tag} variant="secondary" className="rounded-full">
                      {tag}
                    </Badge>
                  ))}
                </div>
              ) : null}
              <div className="flex items-end justify-between gap-3 border-t pt-3">
                <p className="flex flex-wrap items-baseline gap-2">
                  <span className="text-xl font-extrabold text-brand">
                    {formatPrice(price)}
                  </span>
              {discount !== null && discount > 0 ? (
                    <span className="text-sm text-muted-foreground line-through">
                      {formatPrice(originalPrice)}
                    </span>
                  ) : null}
                </p>
                <Badge
                  variant={available ? "default" : "secondary"}
                  className={
                    available
                      ? "rounded-full bg-emerald-600 text-white hover:bg-emerald-600"
                      : "rounded-full"
                  }
                >
                  {available ? "Available" : "Unavailable"}
                </Badge>
              </div>
            </CardContent>
          </Card>

          {Object.keys(errors).length > 0 ? (
            <Alert variant="destructive" className="mt-3 bg-destructive/5">
              <CircleAlertIcon />
              <AlertDescription>
                Please fix the highlighted fields before adding this item.
              </AlertDescription>
            </Alert>
          ) : null}
        </div>
      </div>
    </form>
  )
}
