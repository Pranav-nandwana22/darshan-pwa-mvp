"use client"

import * as React from "react"
import { motion, AnimatePresence } from "motion/react"
import {
  BadgeAlert,
  TriangleAlert,
  OctagonAlert,
  CircleAlert,
  ListFilter,
  ShieldAlert,
  ClockAlert,
  Flame,
  CloudAlert,
  BellOff,
} from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"

type Severity = "danger" | "high" | "caution"
type AlertType =
  | "weather"
  | "earthquake"
  | "flood"
  | "wildfire"
  | "landslide"
  | "health"
  | "crowd"
  | "volcano"

export interface AlertItem {
  id: string
  title: string
  description: string
  location: string
  timestamp: string
  severity: Severity
  type: AlertType
}

export interface AlertsListProps {
  className?: string
  style?: React.CSSProperties
  alerts?: AlertItem[]
  defaultTypeFilter?: "all" | AlertType
  defaultSeverityFilter?: "all" | Severity
}

const DEFAULT_ALERTS: AlertItem[] = [
  {
    id: "uk_a1",
    title: "Avalanche/Landslide Risk",
    description:
      "Fresh snow and loosened slopes reported above Kedarnath trail. Avoid narrow ridge paths and heed local advisories.",
    location: "Kedarnath, Rudraprayag",
    timestamp: "Just now",
    severity: "danger",
    type: "landslide",
  },
  {
    id: "uk_a2",
    title: "Flood Watch – Alaknanda",
    description:
      "Upstream release may raise river levels. Avoid river crossings and stay off low-lying banks.",
    location: "Rudraprayag",
    timestamp: "6 min ago",
    severity: "high",
    type: "flood",
  },
  {
    id: "uk_a3",
    title: "Rockfall Caution",
    description:
      "Intermittent rockfall near Charan Paduka approach; use helmets and pass quickly through exposed sections.",
    location: "Badrinath, Chamoli",
    timestamp: "18 min ago",
    severity: "caution",
    type: "landslide",
  },
  {
    id: "uk_a4",
    title: "Slope Instability Advisory",
    description:
      "Minor subsidence and cracks observed. Heavy vehicles advised to avoid steep approach roads.",
    location: "Joshimath, Chamoli",
    timestamp: "30 min ago",
    severity: "high",
    type: "landslide",
  },
  {
    id: "uk_a5",
    title: "High Altitude Weather Alert",
    description:
      "Gusty winds and sleet expected after noon. Carry warm layers; visibility may reduce quickly.",
    location: "Mana Village, near Badrinath",
    timestamp: "1 hr ago",
    severity: "caution",
    type: "weather",
  },
  {
    id: "uk_a6",
    title: "Pilgrim Crowd Surge Risk",
    description:
      "Peak darshan window expected this evening. Use staggered entry; follow volunteer guidance.",
    location: "Kedarnath Temple Complex",
    timestamp: "2 hr ago",
    severity: "high",
    type: "crowd",
  },
  {
    id: "uk_a7",
    title: "Health Advisory – Altitude Fatigue",
    description:
      "Reports of headache and dizziness at >3,000m. Hydrate, ascend slowly, and seek medical help if symptoms persist.",
    location: "Kedarnath & Badrinath routes",
    timestamp: "3 hr ago",
    severity: "caution",
    type: "health",
  },
  {
    id: "uk_a8",
    title: "Rainfall Alert – Char Dham Corridor",
    description:
      "Scattered showers forecast. Trails may become slippery; avoid after-dark movement on exposed paths.",
    location: "Chamoli & Rudraprayag",
    timestamp: "Today, 16:20",
    severity: "high",
    type: "weather",
  },
]

const severityStyles: Record<
  Severity,
  {
    bg: string
    dot: string
    text: string
    ring: string
    icon: React.ReactNode
    label: string
  }
> = {
  danger: {
    bg: "bg-[#ef4444]/15",
    dot: "bg-[#ef4444]",
    text: "text-[#fecaca]",
    ring: "ring-[#ef4444]/30",
    icon: <OctagonAlert className="h-3.5 w-3.5" aria-hidden="true" />,
    label: "Danger",
  },
  high: {
    bg: "bg-[#f59e0b]/15",
    dot: "bg-[#f59e0b]",
    text: "text-[#fde68a]",
    ring: "ring-[#f59e0b]/25",
    icon: <CircleAlert className="h-3.5 w-3.5" aria-hidden="true" />,
    label: "High Alert",
  },
  caution: {
    bg: "bg-[#f4c76b]/15",
    dot: "bg-[#f4c76b]",
    text: "text-[#ffe9b4]",
    ring: "ring-[#f4c76b]/20",
    icon: <TriangleAlert className="h-3.5 w-3.5" aria-hidden="true" />,
    label: "Caution",
  },
}

const typeMeta: Record<
  AlertType,
  { icon: React.ReactNode; label: string; toneClass: string }
> = {
  weather: {
    icon: <CloudAlert className="h-4 w-4" aria-hidden="true" />,
    label: "Weather",
    toneClass: "text-[color:var(--chart-4)]",
  },
  earthquake: {
    icon: <ShieldAlert className="h-4 w-4" aria-hidden="true" />,
    label: "Earthquake",
    toneClass: "text-[color:var(--chart-5)]",
  },
  flood: {
    icon: <BadgeAlert className="h-4 w-4" aria-hidden="true" />,
    label: "Flood",
    toneClass: "text-cyan-300",
  },
  wildfire: {
    icon: <Flame className="h-4 w-4" aria-hidden="true" />,
    label: "Wildfire",
    toneClass: "text-orange-300",
  },
  landslide: {
    icon: <TriangleAlert className="h-4 w-4" aria-hidden="true" />,
    label: "Landslide",
    toneClass: "text-amber-300",
  },
  health: {
    icon: <ShieldAlert className="h-4 w-4" aria-hidden="true" />,
    label: "Health",
    toneClass: "text-emerald-300",
  },
  crowd: {
    icon: <CircleAlert className="h-4 w-4" aria-hidden="true" />,
    label: "Crowd",
    toneClass: "text-teal-300",
  },
  volcano: {
    icon: <OctagonAlert className="h-4 w-4" aria-hidden="true" />,
    label: "Volcano",
    toneClass: "text-rose-300",
  },
}

export default function AlertsList({
  className,
  style,
  alerts = DEFAULT_ALERTS,
  defaultTypeFilter = "all",
  defaultSeverityFilter = "all",
}: AlertsListProps) {
  const [typeFilter, setTypeFilter] = React.useState<"all" | AlertType>(defaultTypeFilter)
  const [severityFilter, setSeverityFilter] = React.useState<"all" | Severity>(defaultSeverityFilter)
  const [items, setItems] = React.useState<AlertItem[]>(alerts)

  // Allow external alerts prop updates without hydration mismatches
  React.useEffect(() => {
    setItems(alerts)
  }, [alerts])

  const filtered = React.useMemo(() => {
    return items.filter((a) => {
      const typeOk = typeFilter === "all" || a.type === typeFilter
      const sevOk = severityFilter === "all" || a.severity === severityFilter
      return typeOk && sevOk
    })
  }, [items, typeFilter, severityFilter])

  return (
    <section
      className={[
        "w-full max-w-full",
        "rounded-xl",
        "bg-[color:var(--surface-1)]",
        "p-3 sm:p-4",
        "border border-[color:var(--border)]",
        className || "",
      ].join(" ")}
      style={style}
      aria-label="Active disaster alerts"
    >
      <header className="mb-3 sm:mb-4 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <h2 className="text-base sm:text-lg font-semibold tracking-tight text-foreground">
            Active Alerts
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Live updates for nearby tourist and pilgrimage areas
          </p>
        </div>

        <div className="hidden sm:flex items-center gap-1.5">
          <ListFilter className="h-4 w-4 text-[color:var(--chart-4)]" aria-hidden="true" />
          <span className="text-xs text-muted-foreground">Filters</span>
        </div>
      </header>

      <div
        className="mb-3 grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3"
        role="group"
        aria-label="Filter alerts"
      >
        <Select
          value={typeFilter}
          onValueChange={(v) => setTypeFilter(v as "all" | AlertType)}
        >
          <SelectTrigger
            className={[
              "h-10",
              "bg-[color:var(--surface-2)]",
              "border border-[color:var(--border)]",
              "text-foreground",
              "placeholder:text-muted-foreground",
              "focus:ring-2 focus:ring-[color:var(--ring)]",
            ].join(" ")}
            aria-label="Filter by type"
          >
            <SelectValue placeholder="All types" />
          </SelectTrigger>
          <SelectContent className="bg-[color:var(--surface-2)] border border-[color:var(--border)]">
            <SelectItem value="all">All types</SelectItem>
            <SelectItem value="weather">Weather</SelectItem>
            <SelectItem value="earthquake">Earthquake</SelectItem>
            <SelectItem value="flood">Flood</SelectItem>
            <SelectItem value="wildfire">Wildfire</SelectItem>
            <SelectItem value="landslide">Landslide</SelectItem>
            <SelectItem value="health">Health</SelectItem>
            <SelectItem value="crowd">Crowd</SelectItem>
            <SelectItem value="volcano">Volcano</SelectItem>
          </SelectContent>
        </Select>

        <Select
          value={severityFilter}
          onValueChange={(v) => setSeverityFilter(v as "all" | Severity)}
        >
          <SelectTrigger
            className={[
              "h-10",
              "bg-[color:var(--surface-2)]",
              "border border-[color:var(--border)]",
              "text-foreground",
              "placeholder:text-muted-foreground",
              "focus:ring-2 focus:ring-[color:var(--ring)]",
            ].join(" ")}
            aria-label="Filter by severity"
          >
            <SelectValue placeholder="All severities" />
          </SelectTrigger>
          <SelectContent className="bg-[color:var(--surface-2)] border border-[color:var(--border)]">
            <SelectItem value="all">All severities</SelectItem>
            <SelectItem value="danger">Danger (Red)</SelectItem>
            <SelectItem value="high">High Alert (Orange)</SelectItem>
            <SelectItem value="caution">Caution (Yellow)</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div
        className={[
          "relative",
          "rounded-lg",
          "bg-[color:var(--surface-2)]/50",
          "border border-[color:var(--border)]/70",
          "overflow-hidden",
        ].join(" ")}
      >
        <div
          className="max-h-[52vh] sm:max-h-[58vh] overflow-y-auto overscroll-contain pr-1"
          role="feed"
          aria-busy="false"
        >
          <AnimatePresence initial={false}>
            {filtered.length === 0 ? (
              <motion.div
                key="empty"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18, ease: "easeOut" }}
                className="flex flex-col items-center justify-center text-center py-10 sm:py-14 px-4"
                role="status"
                aria-live="polite"
              >
                <div
                  className="mb-3 inline-flex h-12 w-12 items-center justify-center rounded-full bg-[color:var(--surface-1)] border border-[color:var(--border)] text-muted-foreground"
                  aria-hidden="true"
                >
                  <BellOff className="h-6 w-6" />
                </div>
                <h3 className="text-sm sm:text-base font-semibold">No active alerts</h3>
                <p className="mt-1 text-xs sm:text-sm text-muted-foreground max-w-md">
                  You're all caught up. New alerts will appear here with live updates.
                </p>
              </motion.div>
            ) : (
              filtered.map((alert) => {
                const sev = severityStyles[alert.severity]
                const type = typeMeta[alert.type]
                return (
                  <motion.article
                    key={alert.id}
                    layout
                    initial={{ opacity: 0, y: 8, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8, scale: 0.98 }}
                    transition={{ duration: 0.18, ease: "easeOut" }}
                    className={[
                      "group relative",
                      "border-b border-[color:var(--border)]/70 last:border-b-0",
                      "focus-within:bg-[color:var(--surface-1)]/40",
                    ].join(" ")}
                    role="article"
                    aria-roledescription="alert card"
                  >
                    <div
                      className={[
                        "flex w-full items-start gap-3 sm:gap-4",
                        "px-3 sm:px-4 py-3.5 sm:py-4",
                        "bg-[color:var(--surface-1)]",
                        "transition-colors",
                        "hover:bg-[color:var(--surface-2)]/60",
                      ].join(" ")}
                    >
                      <div
                        className={[
                          "mt-0.5 shrink-0",
                          "rounded-lg",
                          "p-2",
                          "border border-[color:var(--border)]",
                          "bg-[color:var(--surface-2)]",
                          "text-[color:var(--primary)]",
                          "shadow-sm",
                          "transition-transform",
                          "group-hover:scale-[1.02]",
                        ].join(" ")}
                        aria-hidden="true"
                      >
                        <BadgeAlert className="h-5 w-5" />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          <h3 className="min-w-0 text-sm sm:text-base font-semibold leading-6 text-foreground break-words">
                            {alert.title}
                          </h3>
                          <span
                            className={[
                              "inline-flex items-center gap-1",
                              "rounded-full px-2.5 py-1",
                              "text-[11px] sm:text-xs font-medium",
                              sev.bg,
                              sev.text,
                              "ring-1",
                              sev.ring,
                            ].join(" ")}
                            aria-label={`Severity: ${sev.label}`}
                            title={sev.label}
                          >
                            <span className={["h-1.5 w-1.5 rounded-full", sev.dot].join(" ")} />
                            {sev.icon}
                            {sev.label}
                          </span>

                          <Badge
                            variant="secondary"
                            className={[
                              "inline-flex items-center gap-1",
                              "rounded-full",
                              "bg-[color:var(--surface-2)]",
                              "text-[11px] sm:text-xs",
                              "border border-[color:var(--border)]",
                            ].join(" ")}
                            aria-label={`Type: ${type.label}`}
                          >
                            <span className={type.toneClass}>{type.icon}</span>
                            <span className="text-foreground/90">{type.label}</span>
                          </Badge>
                        </div>

                        <p className="mt-1.5 text-xs sm:text-sm text-muted-foreground break-words">
                          {alert.description}
                        </p>

                        <div className="mt-2.5 flex flex-wrap items-center gap-3 text-xs sm:text-[13px] text-muted-foreground">
                          <div className="inline-flex items-center gap-1.5">
                            <ShieldAlert className="h-3.5 w-3.5 text-[color:var(--chart-4)]" aria-hidden="true" />
                            <span className="truncate">{alert.location}</span>
                          </div>
                          <div className="inline-flex items-center gap-1.5">
                            <ClockAlert className="h-3.5 w-3.5 text-[color:var(--chart-2)]" aria-hidden="true" />
                            <time dateTime={alert.timestamp} className="text-muted-foreground">
                              {alert.timestamp}
                            </time>
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.article>
                )
              })
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}