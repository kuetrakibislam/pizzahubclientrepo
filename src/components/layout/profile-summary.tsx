import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import {
  normalizeDashboardRole,
  roleLabels,
} from "@/components/dashboard/nav"

export type ProfileUser = {
  name: string
  email: string
  image?: string | null
  role?: string | null
}

export function initialsFor(name: string) {
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("")

  return initials || "U"
}

export function ProfileSummary({ user }: { user: ProfileUser }) {
  const role = normalizeDashboardRole(user.role)

  return (
    <div className="flex items-center gap-3">
      <Avatar
        size="lg"
        className="size-14 bg-[#f0911d] text-white after:border-white/20"
      >
        {user.image ? <AvatarImage src={user.image} alt="" /> : null}
        <AvatarFallback className="bg-[#f0911d] text-base font-bold text-white">
          {initialsFor(user.name)}
        </AvatarFallback>
      </Avatar>

      <div className="min-w-0">
        <p className="truncate text-base leading-tight font-bold text-foreground">
          {user.name}
        </p>
        <p className="truncate text-sm text-muted-foreground">{user.email}</p>
        <Badge className="mt-1 h-5 rounded-full bg-[#f0911d] px-2 text-[0.7rem] font-semibold text-white">
          {roleLabels[role]}
        </Badge>
      </div>
    </div>
  )
}
