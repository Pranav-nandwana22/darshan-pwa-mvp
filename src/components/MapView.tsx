"use client"

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react"
import dynamic from "next/dynamic"
import { LocateFixed, MapPinPlus, Compass } from "lucide-react"
import { toast } from "sonner"
import "leaflet/dist/leaflet.css"
import type { LatLngExpression } from "leaflet"
import L from "leaflet"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import clsx from "clsx"

// React-Leaflet dynamic pieces to avoid SSR issues
const MapContainer = dynamic(() => import("react-leaflet").then((m) => m.MapContainer), { ssr: false })
const TileLayer = dynamic(() => import("react-leaflet").then((m) => m.TileLayer), { ssr: false })
const Marker = dynamic(() => import("react-leaflet").then((m) => m.Marker), { ssr: false })
const Circle = dynamic(() => import("react-leaflet").then((m) => m.Circle), { ssr: false })
const Popup = dynamic(() => import("react-leaflet").then((m) => m.Popup), { ssr: false })
const useMapEvents = dynamic(() => import("react-leaflet").then((m) => m.useMapEvents as any), { ssr: false }) as unknown as typeof import("react-leaflet")["useMapEvents"]

type ZoneLevel = "danger" | "high" | "caution"

type Zone = {
  id: string
  position: LatLngExpression
  radius: number // meters
  level: ZoneLevel
  label: string
}

type ResourceType = "hospital" | "shelter" | "police"

type ResourcePoint = {
  id: string
  type: ResourceType
  name: string
  position: LatLngExpression
  info?: string
}

type Incident = {
  id: string
  position: LatLngExpression
  title: string
  description: string
  timestamp: string
}

export interface MapViewProps {
  className?: string
  style?: React.CSSProperties
  initialCenter?: LatLngExpression
  initialZoom?: number
  enableReportButton?: boolean
}

const ZONE_COLORS: Record<ZoneLevel, { stroke: string; fill: string }> = {
  danger: { stroke: "#ef4444", fill: "rgba(239, 68, 68, 0.2)" },
  high: { stroke: "#f59e0b", fill: "rgba(245, 158, 11, 0.18)" },
  caution: { stroke: "#f4c76b", fill: "rgba(244, 199, 107, 0.16)" },
}

const RESOURCE_COLORS: Record<ResourceType, string> = {
  hospital: "#2ed3b7",
  shelter: "#10b981",
  police: "#64d7c2",
}

function useDivIcon(html: string, options?: Partial<L.DivIconOptions>) {
  return useMemo(
    () =>
      new L.DivIcon({
        className: "custom-div-icon",
        html,
        iconSize: [28, 28],
        iconAnchor: [14, 28],
        popupAnchor: [0, -24],
        ...options,
      }),
    [html, options?.iconSize, options?.iconAnchor, options?.popupAnchor]
  )
}

function createDotHTML(color: string, withPulse = false) {
  return `
    <div style="
      width: 20px; height: 20px; border-radius: 50%;
      background: ${color};
      border: 2px solid rgba(0,0,0,0.25);
      box-shadow: 0 6px 18px rgba(0,0,0,0.35), 0 0 0 2px rgba(46,211,183,0.15);
      transform: translateY(4px);
      position: relative;
    ">
      ${withPulse ? `<span style="
        position:absolute; inset:-6px; border-radius:50%;
        border:2px solid ${color}; opacity:0.65; animation:pulse 1.6s ease-out infinite;
      "></span>` : ""}
    </div>
    <style>
      @keyframes pulse {
        0% { transform: scale(0.9); opacity: 0.7; }
        70% { transform: scale(1.4); opacity: 0; }
        100% { transform: scale(0.9); opacity: 0; }
      }
    </style>
  `
}

function createBadgeHTML(label: string, color: string) {
  return `
    <div style="
      background: ${color};
      color: #061312;
      font-weight: 700;
      font-family: var(--font-heading, ui-sans-serif);
      font-size: 11px;
      padding: 2px 6px;
      border-radius: 9999px;
      border: 2px solid rgba(0,0,0,0.3);
      transform: translateY(6px);
      box-shadow: 0 6px 18px rgba(0,0,0,0.35);
      white-space: nowrap;
    ">${label}</div>
  `
}

function createResourceHTML(type: ResourceType) {
  const color = RESOURCE_COLORS[type]
  const shape =
    type === "hospital"
      ? `<rect x="4" y="4" width="12" height="12" rx="3" ry="3" fill="${color}" />`
      : type === "shelter"
      ? `<circle cx="10" cy="10" r="8" fill="${color}" />`
      : `<polygon points="10,2 18,10 10,18 2,10" fill="${color}" />`
  const symbol =
    type === "hospital"
      ? `<path d="M10 5 v10 M5 10 h10" stroke="#061312" stroke-width="2" stroke-linecap="round" />`
      : type === "shelter"
      ? `<path d="M4 11 L10 6 L16 11 V16 H4 Z" fill="#061312" opacity="0.9" />`
      : `<path d="M7 10 h6 M10 7 v6" stroke="#061312" stroke-width="2" stroke-linecap="round" />`
  return `
    <div style="transform: translateY(6px); filter: drop-shadow(0 6px 18px rgba(0,0,0,0.35));">
      <svg width="24" height="24" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
        ${shape}
        ${symbol}
      </svg>
    </div>
  `
}

const defaultZones: Zone[] = [
  { id: "uk_z1", position: [30.7352, 79.0669], radius: 1200, level: "danger", label: "Kedarnath – Avalanche/Landslide Risk" },
  { id: "uk_z2", position: [30.2845, 78.9991], radius: 1000, level: "high", label: "Rudraprayag – Flood Watch" },
  { id: "uk_z3", position: [30.5530, 79.5666], radius: 900, level: "caution", label: "Badrinath – Rockfall Caution" },
  { id: "uk_z4", position: [30.5889, 79.5650], radius: 800, level: "caution", label: "Mana – High Altitude Caution" },
  { id: "uk_z5", position: [30.5450, 79.5666], radius: 700, level: "high", label: "Joshimath – Slope Instability" },
]

const defaultResources: ResourcePoint[] = [
  { id: "uk_r1", type: "hospital", name: "PHC Kedarnath (Seasonal)", position: [30.7345, 79.0660], info: "Basic first-aid" },
  { id: "uk_r2", type: "shelter", name: "GMVN Tourist Rest House", position: [30.7362, 79.0705], info: "Capacity: 150" },
  { id: "uk_r3", type: "police", name: "Kedarnath Police Post", position: [30.7338, 79.0652], info: "Emergency: 112" },
  { id: "uk_r4", type: "hospital", name: "District Hospital, Rudraprayag", position: [30.2849, 78.9840], info: "24/7 ER" },
  { id: "uk_r5", type: "shelter", name: "Yatri Niwas, Badrinath", position: [30.7416, 79.4930], info: "Capacity: 200" },
]

const DEFAULT_CENTER: LatLngExpression = [30.7352, 79.0669] // Kedarnath

function distanceMeters(a: L.LatLngExpression, b: L.LatLngExpression): number {
  const pa = L.latLng(a)
  const pb = L.latLng(b)
  return pa.distanceTo(pb)
}

export default function MapView({
  className,
  style,
  initialCenter = DEFAULT_CENTER,
  initialZoom = 13,
  enableReportButton = true,
}: MapViewProps) {
  const [userPos, setUserPos] = useState<LatLngExpression>([30.733, 79.065])
  const [userHeading, setUserHeading] = useState<number | null>(null)
  const [compassActive, setCompassActive] = useState(false)
  const [incidents, setIncidents] = useState<Incident[]>([])
  const [pendingIncidentPos, setPendingIncidentPos] = useState<LatLngExpression | null>(null)
  const [reportOpen, setReportOpen] = useState(false)
  const [reportTitle, setReportTitle] = useState("")
  const [reportDesc, setReportDesc] = useState("")
  const [reportMode, setReportMode] = useState(false)
  const [isClient, setIsClient] = useState(false)
  const lastAlertRef = useRef<{ zoneId: string | null; level: ZoneLevel | null }>({ zoneId: null, level: null })

  useEffect(() => {
    setIsClient(true)
  }, [])

  // Live geolocation (updates position and heading if available)
  useEffect(() => {
    if (typeof window === "undefined" || !("geolocation" in navigator)) return
    const id = navigator.geolocation.watchPosition(
      (pos) => {
        const { latitude, longitude, heading } = pos.coords
        setUserPos([latitude, longitude])
        if (typeof heading === "number" && !Number.isNaN(heading)) {
          setUserHeading(heading)
        }
      },
      () => {
        // ignore errors silently for demo
      },
      { enableHighAccuracy: true, maximumAge: 10_000, timeout: 20_000 }
    )
    return () => navigator.geolocation.clearWatch(id)
  }, [])

  // Optional device compass (for stationary heading)
  const enableCompass = useCallback(async () => {
    try {
      // iOS permission gate
      // @ts-ignore
      if (typeof DeviceOrientationEvent !== "undefined" && typeof DeviceOrientationEvent.requestPermission === "function") {
        // @ts-ignore
        const res = await DeviceOrientationEvent.requestPermission()
        if (res !== "granted") return
      }
      const handler = (e: DeviceOrientationEvent) => {
        const alpha = e.alpha // 0..360 deg
        if (typeof alpha === "number") {
          // alpha is degrees clockwise from device top to magnetic north; use it as heading
          setUserHeading(360 - alpha) // convert to compass bearing (0 = North)
        }
      }
      window.addEventListener("deviceorientation", handler)
      setCompassActive(true)
    } catch {
      // no-op
    }
  }, [])

  // Icons
  const userIcon = useDivIcon(
    `
    <div style="position:relative; width:28px; height:28px;">
      <div style="position:absolute; inset:0; display:flex; align-items:center; justify-content:center; transform: rotate(${userHeading ?? 0}deg); transform-origin: 50% 50%;">
        <svg width="22" height="22" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" style="filter: drop-shadow(0 2px 6px rgba(0,0,0,0.5));">
          <path d="M12 2 L15 10 L12 8 L9 10 Z" fill="rgba(46,211,183,0.95)" stroke="rgba(6,19,18,0.9)" stroke-width="1"/>
        </svg>
      </div>
      <div style="
        position:absolute; left:50%; top:50%; transform: translate(-50%,-50%);
        width: 22px; height: 22px; border-radius: 50%;
        background: linear-gradient(135deg, rgba(46,211,183,0.95), rgba(16,185,129,0.95));
        border: 2px solid rgba(6,19,18,0.9);
      "></div>
      <span style="position:absolute; left:50%; top:50%; transform: translate(-50%,-50%); inset:-6px; border-radius:50%; border:2px solid rgba(46,211,183,0.55); animation: pulse 1.8s ease-out infinite;"></span>
    </div>
    <style>
      @keyframes pulse { 0%{transform:scale(0.85);opacity:0.7} 70%{transform:scale(1.35);opacity:0} 100%{transform:scale(0.85);opacity:0} }
    </style>
  `,
    { iconSize: [28, 28], iconAnchor: [14, 14], popupAnchor: [0, -18] }
  )

  const incidentIcon = useDivIcon(createDotHTML("#f0b289", true))
  const hospitalIcon = useDivIcon(createResourceHTML("hospital"))
  const shelterIcon = useDivIcon(createResourceHTML("shelter"))
  const policeIcon = useDivIcon(createResourceHTML("police"))

  const resourceIconFor = useCallback(
    (t: ResourceType) => (t === "hospital" ? hospitalIcon : t === "shelter" ? shelterIcon : policeIcon),
    [hospitalIcon, shelterIcon, policeIcon]
  )

  // Danger zone entry detection
  useEffect(() => {
    const pos = userPos
    let inside: { zone: Zone; dist: number } | null = null
    for (const zone of defaultZones) {
      const dist = distanceMeters(pos, zone.position)
      if (dist <= zone.radius) {
        inside = { zone, dist }
        break
      }
    }
    const last = lastAlertRef.current
    if (inside && inside.zone.id !== last.zoneId) {
      lastAlertRef.current = { zoneId: inside.zone.id, level: inside.zone.level }
      const level = inside.zone.level
      if (level === "danger") {
        toast.error(`Entered Danger Zone: ${inside.zone.label}`, {
          description: "Proceed to the nearest safe location immediately.",
        })
      } else if (level === "high") {
        toast.warning(`High Alert Area: ${inside.zone.label}`, {
          description: "Remain vigilant and follow official guidance.",
        })
      } else {
        toast(`Caution Area: ${inside.zone.label}`, {
          description: "Conditions may change rapidly. Stay informed.",
        })
      }
    }
    if (!inside && last.zoneId) {
      lastAlertRef.current = { zoneId: null, level: null }
      toast("You left the risk area", { description: "You're now outside the marked zones." })
    }
  }, [userPos])

  const handleReportSubmit = useCallback(() => {
    if (!pendingIncidentPos) return
    const title = reportTitle.trim() || "Unspecified Incident"
    const desc = reportDesc.trim()
    const newIncident: Incident = {
      id: `i_${Date.now()}`,
      position: pendingIncidentPos,
      title,
      description: desc || "No description provided.",
      timestamp: new Date().toISOString(),
    }
    setIncidents((prev) => [newIncident, ...prev])
    setReportOpen(false)
    setPendingIncidentPos(null)
    setReportTitle("")
    setReportDesc("")
    toast.success("Incident reported", { description: "Thank you for your report." })
  }, [pendingIncidentPos, reportDesc, reportTitle])

  const handleReportCancel = useCallback(() => {
    setReportOpen(false)
    setPendingIncidentPos(null)
    setReportTitle("")
    setReportDesc("")
  }, [])

  // Map click handler component
  const MapClick = useCallback(
    function Inner() {
      const map = useMapEvents({
        click(e: L.LeafletMouseEvent) {
          if (!reportMode) return
          setPendingIncidentPos([e.latlng.lat, e.latlng.lng])
          setReportOpen(true)
        },
      })
      // expose for locate button
      ;(window as any).__leafletMap__ = map
      return null
    },
    [reportMode]
  )

  const centerOnUser = useCallback(() => {
    if (typeof window === "undefined") return
    const map: L.Map | undefined = (window as any).__leafletMap__
    if (map && userPos) {
      map.flyTo(userPos as any, Math.max(map.getZoom(), 15), { duration: 0.8 })
    }
  }, [userPos])

  if (!isClient) {
    return (
      <div className={clsx("w-full h-[60vh] rounded-lg bg-surface-1", className)} style={style} role="region" aria-label="Map loading" />
    )
  }

  return (
    <div className={clsx("relative w-full min-h-[60vh] rounded-lg overflow-hidden bg-surface-1", className)} style={style}>
      <MapContainer
        center={initialCenter}
        zoom={initialZoom}
        className="h-full w-full"
        zoomControl={true}
        scrollWheelZoom
        preferCanvas
        attributionControl={false}
        style={{ background: "#0f172a" }}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          // darken the tiles with CSS filter via className
          className="contrast-125 saturate-75 opacity-90"
        />
        {/* Zones */}
        {defaultZones.map((z) => (
          <Circle
            key={z.id}
            center={z.position}
            radius={z.radius}
            pathOptions={{
              color: ZONE_COLORS[z.level].stroke,
              fillColor: ZONE_COLORS[z.level].fill,
              weight: 2,
              fillOpacity: 0.6,
            }}
          >
            <Popup className="!text-popover-foreground [&_.leaflet-popup-content-wrapper]:!bg-popover [&_.leaflet-popup-content-wrapper]:!text-popover-foreground [&_.leaflet-popup-tip]:!bg-popover">
              <div className="min-w-40 max-w-60">
                <p className="text-sm font-semibold text-popover-foreground">{z.label}</p>
                <p className="text-xs text-popover-foreground/80 mt-1 capitalize">Level: {z.level}</p>
                <p className="text-xs text-popover-foreground/80">Radius: {Math.round(z.radius)} m</p>
              </div>
            </Popup>
          </Circle>
        ))}

        {/* Resources */}
        {defaultResources.map((r) => (
          <Marker key={r.id} position={r.position} icon={resourceIconFor(r.type)}>
            <Popup className="!text-popover-foreground [&_.leaflet-popup-content-wrapper]:!bg-popover [&_.leaflet-popup-content-wrapper]:!text-popover-foreground [&_.leaflet-popup-tip]:!bg-popover">
              <div className="min-w-44 max-w-64">
                <p className="text-sm font-semibold text-popover-foreground">{r.name}</p>
                <div className="mt-1 flex items-center gap-2">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: RESOURCE_COLORS[r.type] }}
                    aria-hidden="true"
                  />
                  <span className="text-xs text-popover-foreground/80 capitalize">{r.type}</span>
                </div>
                {r.info ? <p className="text-xs text-popover-foreground/80 mt-1">{r.info}</p> : null}
              </div>
            </Popup>
          </Marker>
        ))}

        {/* User Marker */}
        <Marker
          position={userPos}
          draggable
          icon={userIcon}
          eventHandlers={{
            dragend: (e) => {
              const m = e.target as L.Marker
              const p = m.getLatLng()
              setUserPos([p.lat, p.lng])
            },
          }}
        >
          <Popup className="!text-popover-foreground [&_.leaflet-popup-content-wrapper]:!bg-popover [&_.leaflet-popup-content-wrapper]:!text-popover-foreground [&_.leaflet-popup-tip]:!bg-popover">
            <div className="min-w-40">
              <p className="text-sm font-semibold text-popover-foreground">Your Location</p>
              <p className="text-xs text-popover-foreground/80 mt-1 break-words">
                {Array.isArray(userPos) ? `${userPos[0].toFixed(5)}, ${userPos[1].toFixed(5)}` : ""}
              </p>
              {typeof userHeading === "number" && (
                <p className="text-xs text-popover-foreground/80">Heading: {Math.round(userHeading)}°</p>
              )}
              <Button variant="secondary" size="sm" className="mt-2" onClick={centerOnUser}>
                <LocateFixed className="h-4 w-4 mr-2" />
                Center here
              </Button>
            </div>
          </Popup>
        </Marker>

        {/* Incidents */}
        {incidents.map((i) => (
          <Marker key={i.id} position={i.position} icon={incidentIcon}>
            <Popup className="!text-popover-foreground [&_.leaflet-popup-content-wrapper]:!bg-popover [&_.leaflet-popup-content-wrapper]:!text-popover-foreground [&_.leaflet-popup-tip]:!bg-popover">
              <div className="min-w-48 max-w-72">
                <p className="text-sm font-semibold text-popover-foreground">{i.title}</p>
                <p className="text-xs text-popover-foreground/80 mt-1">{i.description}</p>
                <p className="text-[11px] text-popover-foreground/70 mt-2">
                  {new Date(i.timestamp).toLocaleString()}
                </p>
              </div>
            </Popup>
          </Marker>
        ))}

        {/* Map click capture */}
        <MapClick />
      </MapContainer>

      {/* Overlay Controls */}
      <div className="absolute top-3 right-3 z-[1000] flex flex-col gap-2">
        <button
          type="button"
          onClick={centerOnUser}
          aria-label="Center on my location"
          className="inline-flex items-center justify-center rounded-md bg-secondary text-secondary-foreground hover:bg-secondary/90 border border-border shadow-md transition-colors h-10 w-10"
        >
          <LocateFixed className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={enableCompass}
          aria-pressed={compassActive}
          aria-label="Enable compass heading"
          className={clsx(
            "inline-flex items-center justify-center rounded-md border shadow-md h-10 w-10 transition-all",
            compassActive
              ? "bg-primary text-primary-foreground border-transparent"
              : "bg-secondary text-secondary-foreground hover:bg-secondary/90 border-border"
          )}
        >
          <Compass className="h-5 w-5" />
        </button>

        {enableReportButton && (
          <button
            type="button"
            onClick={() => {
              setReportMode((v) => {
                const next = !v
                toast(next ? "Tap on the map to report" : "Report mode off", {
                  description: next
                    ? "Select a location to place your incident marker."
                    : "You can re-enable report mode anytime.",
                })
                return next
              })
            }}
            aria-pressed={reportMode}
            aria-label="Toggle report mode"
            className={clsx(
              "inline-flex items-center justify-center rounded-md border shadow-md h-10 w-10 transition-all",
              reportMode
                ? "bg-primary text-primary-foreground border-transparent"
                : "bg-secondary text-secondary-foreground hover:bg-secondary/90 border-border"
            )}
          >
            <MapPinPlus className="h-5 w-5" />
          </button>
        )}
      </div>

      {/* Soft gradient top/bottom edges for polish */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-background/60 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-background/60 to-transparent" />

      {/* Report Dialog */}
      <Dialog open={reportOpen} onOpenChange={setReportOpen}>
        <DialogContent className="bg-popover text-popover-foreground border-border">
          <DialogHeader>
            <DialogTitle>Report an incident</DialogTitle>
            <DialogDescription>Provide details to help responders and others nearby.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-2">
            <div className="grid gap-2">
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                placeholder="e.g., Road blockage, Fire sighting"
                value={reportTitle}
                onChange={(e) => setReportTitle(e.target.value)}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="desc">Description</Label>
              <Textarea
                id="desc"
                placeholder="Add helpful details like severity, nearby landmarks, or advice."
                value={reportDesc}
                onChange={(e) => setReportDesc(e.target.value)}
                className="min-h-24"
              />
            </div>
            {pendingIncidentPos && (
              <p className="text-xs text-muted-foreground">
                Location: {Array.isArray(pendingIncidentPos) ? `${pendingIncidentPos[0].toFixed(5)}, ${pendingIncidentPos[1].toFixed(5)}` : ""}
              </p>
            )}
          </div>
          <DialogFooter>
            <Button variant="secondary" onClick={handleReportCancel}>
              Cancel
            </Button>
            <Button onClick={handleReportSubmit}>Submit</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}