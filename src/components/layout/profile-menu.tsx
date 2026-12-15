"use client"

import Link from "next/link"
import {
  ChartColumnIcon,
  ChevronDownIcon,
  LogOutIcon,
  SettingsIcon,
} from "lucide-react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Separator } from "@/components/ui/separator"
import { authClient } from "@/lib/auth-client"

import { initialsFor, ProfileSummary, type ProfileUser } from "./profile-summary"

export function ProfileMenu({ user }: { user: ProfileUser }) {
  async function handleSignOut() {
    await authClient.signOut()

    // A full document load clears the client router cache and every page
    // state preserved by Activity, so the next sign-in starts from scratch.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- intentional full reload, see above
    window.location.assign("/")
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`Open profile menu for ${user.name}`}
        className="ml-1 flex items-center gap-2 rounded-full p-1 pr-2 outline-none transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <Avatar className="size-9 bg-[#f0911d] text-white after:border-white/20">
          {user.image ? <AvatarImage src={user.image} alt="" /> : null}
          <AvatarFallback className="bg-[#f0911d] text-xs font-bold text-white">
            {initialsFor(user.name)}
          </AvatarFallback>
        </Avatar>

        <span className="hidden text-sm font-bold text-foreground sm:inline">
          Profile
        </span>
        <ChevronDownIcon className="size-3.5 text-muted-foreground" />
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        sideOffset={10}
        className="w-72 rounded-2xl p-0 shadow-xl ring-1 ring-foreground/10"
      >
        <div className="p-4">
          <ProfileSummary user={user} />
        </div>

        <Separator />

        <DropdownMenuGroup className="p-1">
          <DropdownMenuItem
            render={<Link href="/dashboard" />}
            className="gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium"
          >
            <ChartColumnIcon className="size-4 text-brand" />
            Dashboard
          </DropdownMenuItem>

          <DropdownMenuItem
            render={<Link href="/dashboard?section=profile-settings" />}
            className="gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium"
          >
            <SettingsIcon className="size-4 text-muted-foreground" />
            Profile Settings
          </DropdownMenuItem>
        </DropdownMenuGroup>

        <Separator />

        <DropdownMenuGroup className="p-1">
          <DropdownMenuItem
            variant="destructive"
            onClick={handleSignOut}
            className="gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium"
          >
            <LogOutIcon className="size-4" />
            Logout
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
