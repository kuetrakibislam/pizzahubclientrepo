"use client"

import { useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import {
  CalendarDaysIcon,
  CheckCircle2Icon,
  CircleAlertIcon,
  LockKeyholeIcon,
  MapPinIcon,
  MessageSquareTextIcon,
  ShoppingBagIcon,
} from "lucide-react"

import { Alert, AlertDescription } from "@/components/ui/alert"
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
import { Spinner } from "@/components/ui/spinner"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"

import { ApiError, apiFetch } from "@/lib/api"
import { useSession } from "@/lib/auth-client"
import { formatPrice, type MenuItem } from "@/lib/menu"

type OrderFormProps = {
  item: MenuItem
}

type OrderResponse = {
  message: string
  order: {
    id: string
    itemId: string
    productName: string | null
    quantity: number
    totalAmount: number | null
    deliveryDate: string
    status: string
  }
}

function todayIsoDate() {
  const now = new Date()
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60_000)
  return local.toISOString().slice(0, 10)
}

export function MenuOrderForm({ item }: OrderFormProps) {
  const router = useRouter()
  const { data: session, isPending: sessionPending } = useSession()

  const [today] = useState(todayIsoDate)
  const [quantity, setQuantity] = useState(1)
  const [deliveryDate, setDeliveryDate] = useState("")
  const [address, setAddress] = useState("")
  const [message, setMessage] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const total = Math.round(item.price * quantity * 100) / 100

  const role = session?.user?.role
  const signedIn = Boolean(session?.user)
  const roleBlocked = signedIn && role !== "customer"
  const disabled = submitting || sessionPending || roleBlocked || !item.available

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (disabled) return

    setError(null)
    setSuccess(null)

    if (!signedIn) {
      // The form state stays in this component, but signing in elsewhere
      // replaces the page, so no pending state can get stuck.
      setSubmitting(false)
      const callbackUrl = `/menu/${item.id}`
      router.push(`/sign-in?callbackUrl=${encodeURIComponent(callbackUrl)}`)
      return
    }

    if (!deliveryDate) {
      setError("Please choose a delivery date.")
      return
    }

    if (deliveryDate < today) {
      setError("Delivery date must be today or later.")
      return
    }

    const trimmedAddress = address.trim()

    if (trimmedAddress.length < 5) {
      setError("Please enter a delivery address with at least 5 characters.")
      return
    }

    setSubmitting(true)

    try {
      const data = await apiFetch<OrderResponse>("/api/orders", {
        method: "POST",
        body: JSON.stringify({
          productId: item.id,
          quantity,
          deliveryDate,
          deliveryAddress: trimmedAddress,
          message: message.trim(),
        }),
      })

      const reference = data.order?.id
        ? `Order #${data.order.id.slice(-6).toUpperCase()}`
        : "Your order"

      setSuccess(
        `${reference} was placed for ${data.order?.quantity ?? quantity} × ${item.name}. The vendor will confirm it shortly.`
      )
      setMessage("")
      toast.add({
        title: "Order placed",
        description: "The vendor will confirm your order shortly.",
        type: "success",
      })
    } catch (requestError) {
      if (requestError instanceof ApiError && requestError.status === 401) {
        setSubmitting(false)
        const callbackUrl = `/menu/${item.id}`
        router.push(`/sign-in?callbackUrl=${encodeURIComponent(callbackUrl)}`)
        return
      }

      const message =
        requestError instanceof Error
          ? requestError.message
          : "Something went wrong. Please try again."

      setError(message)
      toast.add({
        title: "Order not placed",
        description: message,
        type: "error",
      })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Card className="gap-0 py-0 shadow-[0_18px_40px_-28px_rgba(43,24,16,0.5)] ring-1 ring-foreground/10">
      <CardHeader className="gap-1 border-b bg-muted/30 px-5 py-4">
        <CardTitle className="text-lg font-extrabold tracking-tight">
          Place Your Order
        </CardTitle>
        <CardDescription className="text-sm">
          Tell us where and when to deliver this dish.
        </CardDescription>
      </CardHeader>

      <CardContent className="px-5 py-5">
        <div className="space-y-2 rounded-lg bg-peach/70 px-3.5 py-3">
          <div className="flex items-center justify-between gap-3">
            <span className="text-sm font-medium text-foreground/80">
              Unit price
            </span>
            <span className="flex items-baseline gap-2">
              <span className="text-lg font-extrabold text-brand">
                {formatPrice(item.price)}
              </span>
              {item.originalPrice ? (
                <span className="text-xs font-medium text-muted-foreground line-through">
                  {formatPrice(item.originalPrice)}
                </span>
              ) : null}
            </span>
          </div>
          <div className="flex items-center justify-between gap-3 border-t border-brand/10 pt-2">
            <span className="text-sm font-semibold text-foreground">
              Order total
            </span>
            <span className="text-lg font-extrabold text-brand">
              {formatPrice(total)}
            </span>
          </div>
        </div>

        {!item.available ? (
          <Alert className="mt-4">
            <CircleAlertIcon />
            <AlertDescription>
              This item is currently unavailable, so ordering is paused.
            </AlertDescription>
          </Alert>
        ) : null}

        {roleBlocked ? (
          <Alert className="mt-4">
            <CircleAlertIcon />
            <AlertDescription>
              {role === "vendor"
                ? "Vendors cannot place customer orders."
                : "Admins cannot place orders."}
            </AlertDescription>
          </Alert>
        ) : null}

        {success ? (
          <Alert className="mt-4 border-emerald-600/30 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-200">
            <CheckCircle2Icon />
            <AlertDescription>{success}</AlertDescription>
          </Alert>
        ) : null}

        {error ? (
          <Alert variant="destructive" className="mt-4 bg-destructive/5">
            <CircleAlertIcon />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        ) : null}

        <form onSubmit={handleSubmit} className="mt-4">
          <FieldGroup className="gap-4">
            <Field className="gap-1.5">
              <FieldLabel
                htmlFor="quantity"
                className="gap-1.5 font-semibold"
              >
                <ShoppingBagIcon
                  className="size-4 text-brand"
                  aria-hidden="true"
                />
                Quantity
              </FieldLabel>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  aria-label="Decrease quantity"
                  onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                  disabled={disabled || quantity <= 1}
                  className="h-11 w-11 rounded-lg text-lg font-bold"
                >
                  −
                </Button>
                <Input
                  id="quantity"
                  name="quantity"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={50}
                  step={1}
                  value={quantity}
                  onChange={(event) => {
                    const next = Number.parseInt(event.target.value, 10)
                    setQuantity(
                      Number.isFinite(next)
                        ? Math.min(50, Math.max(1, next))
                        : 1
                    )
                  }}
                  disabled={disabled}
                  className="h-11 w-20 rounded-lg px-3 text-center font-semibold"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  aria-label="Increase quantity"
                  onClick={() => setQuantity((value) => Math.min(50, value + 1))}
                  disabled={disabled || quantity >= 50}
                  className="h-11 w-11 rounded-lg text-lg font-bold"
                >
                  +
                </Button>
                <span className="ml-1 text-sm text-muted-foreground">
                  {formatPrice(total)}
                </span>
              </div>
            </Field>

            <Field className="gap-1.5">
              <FieldLabel
                htmlFor="delivery-date"
                className="gap-1.5 font-semibold"
              >
                <CalendarDaysIcon
                  className="size-4 text-brand"
                  aria-hidden="true"
                />
                Delivery Date
              </FieldLabel>
              <Input
                id="delivery-date"
                name="deliveryDate"
                type="date"
                min={today}
                value={deliveryDate}
                onChange={(event) => setDeliveryDate(event.target.value)}
                disabled={disabled}
                className="h-11 rounded-lg px-3"
              />
            </Field>

            <Field className="gap-1.5">
              <FieldLabel
                htmlFor="delivery-address"
                className="gap-1.5 font-semibold"
              >
                <MapPinIcon
                  className="size-4 text-brand"
                  aria-hidden="true"
                />
                Delivery Address
              </FieldLabel>
              <Input
                id="delivery-address"
                name="deliveryAddress"
                type="text"
                autoComplete="street-address"
                placeholder="House, road, area, city"
                minLength={5}
                maxLength={300}
                value={address}
                onChange={(event) => setAddress(event.target.value)}
                disabled={disabled}
                className="h-11 rounded-lg px-3"
              />
            </Field>

            <Field className="gap-1.5">
              <FieldLabel
                htmlFor="delivery-message"
                className="gap-1.5 font-semibold"
              >
                <MessageSquareTextIcon
                  className="size-4 text-brand"
                  aria-hidden="true"
                />
                Special Instructions
                <span className="text-xs font-normal text-muted-foreground">
                  (optional)
                </span>
              </FieldLabel>
              <Textarea
                id="delivery-message"
                name="message"
                placeholder="Extra cheese, no onions, call on arrival…"
                maxLength={500}
                rows={3}
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                disabled={disabled}
                className="min-h-20 rounded-lg px-3 py-2.5"
              />
              <FieldDescription>
                {message.length}/500 characters
              </FieldDescription>
            </Field>
          </FieldGroup>

          <Button
            type="submit"
            disabled={disabled}
            className="mt-5 h-11 w-full rounded-lg bg-brand text-sm font-bold text-brand-foreground shadow-sm hover:bg-brand/90"
          >
            {submitting ? (
              <>
                <Spinner />
                Placing order…
              </>
            ) : (
              <>
                <ShoppingBagIcon aria-hidden="true" />
                Order Now
              </>
            )}
          </Button>

          <p className="mt-3 flex items-start gap-1.5 text-xs leading-relaxed text-muted-foreground">
            <LockKeyholeIcon
              className="mt-0.5 size-3.5 shrink-0"
              aria-hidden="true"
            />
            {signedIn
              ? "Your order starts as pending. The vendor will accept or cancel it, then mark it completed once delivered."
              : "You'll be asked to sign in before your order is sent to the kitchen."}
          </p>
        </form>
      </CardContent>
    </Card>
  )
}
