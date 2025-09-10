"use client"

import * as React from "react"
import { CircleUserRound, Phone, ContactRound, IdCard, Nfc } from "lucide-react"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Switch } from "@/components/ui/switch"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"

type UserStats = {
  reportsSubmitted: number
  alertsReceived: number
}

export interface UserProfileProps {
  className?: string
  name?: string
  role?: string
  phone?: string
  emergencyContactName?: string
  emergencyContactPhone?: string
  appVersion?: string
  isOffline?: boolean
  stats?: UserStats
  defaultNotifications?: boolean
  defaultLocationSharing?: boolean
}

export default function UserProfile({
  className,
  name = "Alex Johnson",
  role = "Field Responder",
  phone = "+1 (555) 010-2200",
  emergencyContactName = "Taylor Reed",
  emergencyContactPhone = "+1 (555) 019-8833",
  appVersion = "v1.3.2",
  isOffline = false,
  stats = { reportsSubmitted: 18, alertsReceived: 42 },
  defaultNotifications = true,
  defaultLocationSharing = false,
}: UserProfileProps) {
  const [notifications, setNotifications] = React.useState<boolean>(defaultNotifications)
  const [locationSharing, setLocationSharing] = React.useState<boolean>(defaultLocationSharing)

  const handleLogout = () => {
    toast.message("Logged out", {
      description: "This is a placeholder. Implement auth logic to sign out.",
    })
  }

  const handleCall = (label: string, num: string) => {
    toast.message(`Call ${label}`, {
      description: num,
    })
  }

  const handleUpdateCheck = () => {
    toast.message("Checking for updates…", {
      description: "You are on the latest version.",
    })
  }

  const handleSetting = (label: string) => {
    toast.message(label, {
      description: "This action is a placeholder in the demo.",
    })
  }

  return (
    <section
      className={cn(
        "w-full max-w-full bg-background",
        className
      )}
      aria-label="User profile"
    >
      <div className="space-y-4">
        {/* Profile Card */}
        <Card className="bg-card border-border">
          <CardHeader className="flex flex-row items-start gap-4">
            <div className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-surface-2 ring-1 ring-border">
              <CircleUserRound aria-hidden="true" className="h-8 w-8 text-muted-foreground" />
              <span className="sr-only">User avatar</span>
            </div>
            <div className="min-w-0 flex-1">
              <CardTitle className="text-base sm:text-lg md:text-xl leading-none truncate">
                {name}
              </CardTitle>
              <div className="mt-1 flex flex-wrap items-center gap-2">
                <Badge variant="secondary" className="bg-secondary text-secondary-foreground">
                  <IdCard className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
                  <span className="truncate">{role}</span>
                </Badge>
                <div className="text-muted-foreground text-sm flex items-center gap-1.5 min-w-0">
                  <Phone className="h-4 w-4" aria-hidden="true" />
                  <span className="truncate">{phone}</span>
                </div>
              </div>
            </div>
            <div className="flex sm:items-center sm:justify-center">
              <Button
                type="button"
                size="sm"
                variant="secondary"
                className="bg-secondary text-secondary-foreground hover:bg-secondary/80"
                onClick={() => handleCall(name, phone)}
                aria-label={`Call ${name}`}
              >
                <Phone className="mr-2 h-4 w-4" aria-hidden="true" />
                Call
              </Button>
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            <Separator className="my-3 bg-border" />
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              <div className="rounded-lg bg-surface-1 p-3 ring-1 ring-border">
                <p className="text-xs text-muted-foreground">Reports submitted</p>
                <p className="mt-1 text-2xl font-semibold font-heading">{stats.reportsSubmitted}</p>
              </div>
              <div className="rounded-lg bg-surface-1 p-3 ring-1 ring-border">
                <p className="text-xs text-muted-foreground">Alerts received</p>
                <p className="mt-1 text-2xl font-semibold font-heading">{stats.alertsReceived}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Emergency Contact */}
        <Card className="bg-card border-border">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <ContactRound className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
              <CardTitle className="text-base sm:text-lg">Emergency contact</CardTitle>
            </div>
            <CardDescription className="text-muted-foreground">
              Use in case of emergency or when you cannot be reached.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="font-medium leading-none">{emergencyContactName}</p>
              <p className="mt-1 text-sm text-muted-foreground break-words">{emergencyContactPhone}</p>
            </div>
            <Button
              type="button"
              size="sm"
              variant="secondary"
              className="bg-secondary text-secondary-foreground hover:bg-secondary/80"
              onClick={() => handleCall(emergencyContactName, emergencyContactPhone)}
              aria-label={`Call emergency contact ${emergencyContactName}`}
            >
              <Phone className="mr-2 h-4 w-4" aria-hidden="true" />
              Call
            </Button>
          </CardContent>
        </Card>

        {/* Preferences */}
        <Card className="bg-card border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-base sm:text-lg">Preferences</CardTitle>
            <CardDescription className="text-muted-foreground">
              Control notifications and sharing behavior.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="font-medium leading-none">Notifications</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Get critical alerts and activity updates.
                </p>
              </div>
              <Switch
                checked={notifications}
                onCheckedChange={(v) => {
                  setNotifications(v)
                  toast.message("Notifications", {
                    description: v ? "Enabled" : "Disabled",
                  })
                }}
                aria-label="Toggle notifications"
              />
            </div>
            <Separator className="bg-border" />
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="font-medium leading-none">Location sharing</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Share your live location during active responses.
                </p>
              </div>
              <Switch
                checked={locationSharing}
                onCheckedChange={(v) => {
                  setLocationSharing(v)
                  toast.message("Location sharing", {
                    description: v ? "Enabled" : "Disabled",
                  })
                }}
                aria-label="Toggle location sharing"
              />
            </div>
          </CardContent>
        </Card>

        {/* App Information */}
        <Card className="bg-card border-border">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <Nfc className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
              <CardTitle className="text-base sm:text-lg">App information</CardTitle>
            </div>
            <CardDescription className="text-muted-foreground">
              Version details and connectivity status.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between gap-4">
              <div className="flex min-w-0 items-center gap-2">
                <span className="text-sm text-muted-foreground">Version</span>
                <Badge className="bg-primary text-primary-foreground hover:bg-primary/90">{appVersion}</Badge>
              </div>
              <Button
                type="button"
                size="sm"
                variant="secondary"
                className="bg-secondary text-secondary-foreground hover:bg-secondary/80"
                onClick={handleUpdateCheck}
              >
                Check updates
              </Button>
            </div>

            <Separator className="bg-border" />

            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <span
                  className={cn(
                    "inline-block h-2.5 w-2.5 rounded-full",
                    isOffline ? "bg-warning" : "bg-success"
                  )}
                  aria-hidden="true"
                />
                <p className="text-sm">
                  {isOffline ? "Offline mode" : "Online"}
                </p>
              </div>
              <span className="sr-only" aria-live="polite">
                Status {isOffline ? "offline" : "online"}
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Settings & Logout */}
        <Card className="bg-card border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-base sm:text-lg">Settings</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="grid grid-cols-1 gap-2">
              <Button
                variant="ghost"
                className="justify-start bg-transparent hover:bg-surface-1 text-foreground"
                onClick={() => handleSetting("Account settings")}
              >
                <CircleUserRound className="mr-2 h-4 w-4 text-muted-foreground" aria-hidden="true" />
                Account settings
              </Button>
              <Button
                variant="ghost"
                className="justify-start bg-transparent hover:bg-surface-1 text-foreground"
                onClick={() => handleSetting("Privacy & security")}
              >
                <IdCard className="mr-2 h-4 w-4 text-muted-foreground" aria-hidden="true" />
                Privacy & security
              </Button>
            </div>
            <Separator className="my-2 bg-border" />
            <Button
              type="button"
              variant="destructive"
              className="w-full"
              onClick={handleLogout}
              aria-label="Log out"
            >
              Log out
            </Button>
          </CardContent>
        </Card>
      </div>
    </section>
  )
}