"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Crosshair, LocationEdit, FileCheck2, CircleX, CircleCheck, CircleDot, Earth, Undo } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";

type Severity = "low" | "medium" | "high";
type IncidentType = "fire" | "flood" | "earthquake" | "landslide" | "medical" | "other";
type ReportStatus = "pending" | "approved" | "rejected";

interface ReportItem {
  id: string;
  type: IncidentType;
  severity: Severity;
  description: string;
  createdAt: string;
  status: ReportStatus;
  lat: number;
  lng: number;
}

interface ReportIncidentProps {
  className?: string;
  onReportModeChange?: (active: boolean) => void;
  onStartLocationSelect?: () => void;
  onCancelLocationSelect?: () => void;
  onSubmitReport?: (report: ReportItem) => void;
  initialReports?: ReportItem[];
}

const INCIDENT_TYPES: { label: string; value: IncidentType }[] = [
  { label: "Fire", value: "fire" },
  { label: "Flood", value: "flood" },
  { label: "Earthquake", value: "earthquake" },
  { label: "Landslide", value: "landslide" },
  { label: "Medical", value: "medical" },
  { label: "Other", value: "other" },
];

const SEVERITY_LEVELS: { label: string; value: Severity }[] = [
  { label: "Low", value: "low" },
  { label: "Medium", value: "medium" },
  { label: "High", value: "high" },
];

function statusStyles(status: ReportStatus) {
  switch (status) {
    case "approved":
      return {
        bg: "bg-[color:var(--surface-2)]",
        ring: "ring-1 ring-[color:var(--success)]/30",
        dot: "text-[color:var(--success)]",
        text: "text-[color:var(--success)]",
        label: "Resolved",
        icon: CircleCheck,
      };
    case "rejected":
      return {
        bg: "bg-[color:var(--surface-2)]",
        ring: "ring-1 ring-[color:var(--danger)]/30",
        dot: "text-[color:var(--danger)]",
        text: "text-[color:var(--danger)]",
        label: "Rejected",
        icon: CircleX,
      };
    default:
      return {
        bg: "bg-[color:var(--surface-2)]",
        ring: "ring-1 ring-[color:var(--warning)]/30",
        dot: "text-[color:var(--warning)]",
        text: "text-[color:var(--warning)]",
        label: "Pending",
        icon: CircleDot,
      };
  }
}

export default function ReportIncident({
  className,
  onReportModeChange,
  onStartLocationSelect,
  onCancelLocationSelect,
  onSubmitReport,
  initialReports,
}: ReportIncidentProps) {
  const [isReportMode, setIsReportMode] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState<null | { id: string }>(null);

  // Simulated picked location from map
  const [pickedLocation, setPickedLocation] = useState<null | { lat: number; lng: number }>(null);

  // Form state
  const [incidentType, setIncidentType] = useState<IncidentType | undefined>(undefined);
  const [severity, setSeverity] = useState<Severity | undefined>(undefined);
  const [description, setDescription] = useState("");

  const [errors, setErrors] = useState<{ incidentType?: string; severity?: string; description?: string }>({});

  const [reports, setReports] = useState<ReportItem[]>(
    initialReports ??
      [
        {
          id: "rpt_1001",
          type: "flood",
          severity: "high",
          description: "Rising water near the riverbank affecting nearby homes.",
          createdAt: new Date(Date.now() - 1000 * 60 * 60 * 4).toISOString(),
          status: "pending",
          lat: 37.775,
          lng: -122.4183,
        },
        {
          id: "rpt_1000",
          type: "fire",
          severity: "medium",
          description: "Small brush fire seen along the highway, smoke visible.",
          createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
          status: "approved",
          lat: 37.7749,
          lng: -122.4194,
        },
      ]
  );

  useEffect(() => {
    onReportModeChange?.(isReportMode);
  }, [isReportMode, onReportModeChange]);

  function resetForm() {
    setIncidentType(undefined);
    setSeverity(undefined);
    setDescription("");
    setErrors({});
  }

  function validate() {
    const next: typeof errors = {};
    if (!incidentType) next.incidentType = "Select an incident type";
    if (!severity) next.severity = "Select a severity level";
    if (!description.trim()) next.description = "Please describe the incident";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function handleSimulatePick() {
    onStartLocationSelect?.();
    // Simulate a map pick and open the form modal
    const lat = 37.7749 + (Math.random() - 0.5) * 0.02;
    const lng = -122.4194 + (Math.random() - 0.5) * 0.02;
    setPickedLocation({ lat, lng });
    setTimeout(() => {
      setIsFormOpen(true);
    }, 250);
  }

  function handleCancelReportMode() {
    setIsReportMode(false);
    setPickedLocation(null);
    onCancelLocationSelect?.();
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate() || !pickedLocation) return;

    setIsSubmitting(true);

    // Simulate server delay
    setTimeout(() => {
      const newReport: ReportItem = {
        id: `rpt_${Math.random().toString(36).slice(2, 8)}`,
        type: incidentType!,
        severity: severity!,
        description: description.trim(),
        createdAt: new Date().toISOString(),
        status: "pending",
        lat: pickedLocation.lat,
        lng: pickedLocation.lng,
      };
      setReports((prev) => [newReport, ...prev]);
      onSubmitReport?.(newReport);
      setIsSubmitting(false);
      setShowSuccess({ id: newReport.id });
      toast.success("Incident reported", { description: "Thank you for your report. Our team will review it shortly." });
      setIsFormOpen(false);
      resetForm();
      setPickedLocation(null);
      setIsReportMode(false);
    }, 1100);
  }

  // Auto-hide success banner
  useEffect(() => {
    if (!showSuccess) return;
    const t = setTimeout(() => setShowSuccess(null), 5000);
    return () => clearTimeout(t);
  }, [showSuccess]);

  const latest = useMemo(() => reports[0], [reports]);

  return (
    <section
      className={cn(
        "w-full max-w-full rounded-xl bg-card/80 backdrop-blur supports-[backdrop-filter]:bg-card/70 border border-border",
        "p-4 sm:p-5",
        className
      )}
      aria-label="Report an incident"
    >
      <header className="flex items-center gap-3">
        <div className="flex size-10 items-center justify-center rounded-lg bg-[color:var(--surface-2)] ring-1 ring-border">
          <Earth className="size-5 text-[color:var(--chart-4)]" aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <h3 className="text-base sm:text-lg font-semibold tracking-tight">Report Incident</h3>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Share hazards you see to help keep your community safe.
          </p>
        </div>
        <div className="ml-auto">
          <Button
            type="button"
            size="sm"
            variant={isReportMode ? "default" : "secondary"}
            className={cn(
              "transition-all",
              isReportMode
                ? "bg-[color:var(--primary)] text-[color:var(--primary-foreground)] hover:bg-[color:var(--primary)]/90"
                : "bg-[color:var(--surface-2)] hover:bg-[color:var(--surface-2)]/80"
            )}
            onClick={() => setIsReportMode((v) => !v)}
            aria-pressed={isReportMode}
          >
            <Crosshair className="mr-2 size-4" aria-hidden="true" />
            {isReportMode ? "Exit report mode" : "Enter report mode"}
          </Button>
        </div>
      </header>

      {isReportMode && (
        <div
          className={cn(
            "mt-4 rounded-lg border border-[color:var(--sidebar-border)]",
            "bg-[color:var(--surface-1)] text-sm"
          )}
          role="status"
          aria-live="polite"
        >
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 p-3 sm:p-4">
            <div className="flex items-center gap-2 min-w-0">
              <LocationEdit className="size-4 shrink-0 text-[color:var(--chart-1)]" aria-hidden="true" />
              <p className="text-foreground/90 text-sm">
                Tap on the map to drop a pin where the incident occurred, then submit details.
              </p>
            </div>
            <div className="flex items-center gap-2 sm:ml-auto">
              <Button
                size="sm"
                className="bg-[color:var(--chart-1)] text-[color:var(--primary-foreground)] hover:bg-[color:var(--chart-1)]/90"
                onClick={handleSimulatePick}
              >
                Pick location
              </Button>
              <Button size="sm" variant="ghost" className="text-muted-foreground hover:text-foreground" onClick={handleCancelReportMode}>
                <Undo className="mr-1.5 size-4" aria-hidden="true" />
                Cancel
              </Button>
            </div>
          </div>
          {pickedLocation && (
            <>
              <Separator className="bg-border" />
              <div className="flex items-center justify-between gap-3 p-3 sm:p-4 text-xs sm:text-sm text-muted-foreground">
                <span className="truncate">
                  Selected at{" "}
                  <span className="text-foreground">
                    {pickedLocation.lat.toFixed(5)}, {pickedLocation.lng.toFixed(5)}
                  </span>
                </span>
                <Button
                  size="xs"
                  variant="secondary"
                  onClick={() => setIsFormOpen(true)}
                  className="h-8 px-3"
                >
                  Continue
                </Button>
              </div>
            </>
          )}
        </div>
      )}

      {showSuccess && latest && (
        <div
          className={cn(
            "mt-4 rounded-lg border border-[color:var(--success)]/30",
            "bg-[color:var(--surface-2)] p-3 sm:p-4",
            "animate-in fade-in slide-in-from-top-2"
          )}
          role="status"
          aria-live="polite"
        >
          <div className="flex items-start gap-3">
            <div className="flex size-9 items-center justify-center rounded-md bg-[color:var(--success)]/10">
              <FileCheck2 className="size-5 text-[color:var(--success)]" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="font-medium text-sm">Report submitted</p>
              <p className="text-xs text-muted-foreground">
                Reference ID <span className="text-foreground">{latest.id}</span>. Thank you for contributing.
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="mt-5">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-semibold tracking-tight">Your recent reports</h4>
          <span className="text-xs text-muted-foreground">{reports.length} total</span>
        </div>
        <ul className="mt-3 space-y-2">
          {reports.map((r) => {
            const s = statusStyles(r.status);
            const Icon = s.icon;
            return (
              <li
                key={r.id}
                className={cn(
                  "group relative rounded-lg border border-border",
                  "bg-[color:var(--surface-1)] p-3 sm:p-4",
                  "hover:border-[color:var(--chart-4)]/30 transition-colors"
                )}
              >
                <div className="flex items-start gap-3">
                  <div className="mt-0.5">
                    <div className={cn("flex items-center gap-2 rounded-md px-2 py-1", s.bg, s.ring)}>
                      <Icon className={cn("size-3.5", s.dot)} aria-hidden="true" />
                      <span className={cn("text-[11px] font-medium", s.text)}>{s.label}</span>
                    </div>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <p className="text-sm font-medium capitalize">{r.type}</p>
                      <span className="text-[11px] text-muted-foreground">•</span>
                      <span className="text-xs text-muted-foreground capitalize">{r.severity} severity</span>
                      <span className="text-[11px] text-muted-foreground">•</span>
                      <span className="text-xs text-muted-foreground">
                        {new Date(r.createdAt).toLocaleString()}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-foreground/90 line-clamp-2 break-words">{r.description}</p>
                    <div className="mt-2 text-xs text-muted-foreground">
                      {r.lat.toFixed(4)}, {r.lng.toFixed(4)}
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      <Dialog open={isFormOpen} onOpenChange={(o) => setIsFormOpen(o)}>
        <DialogContent
          className={cn(
            "sm:max-w-md bg-popover text-popover-foreground border border-border",
            "data-[state=open]:animate-in data-[state=open]:fade-in data-[state=open]:zoom-in-95",
            "data-[state=closed]:animate-out data-[state=closed]:fade-out data-[state=closed]:zoom-out-95"
          )}
        >
          <DialogHeader>
            <DialogTitle className="text-base sm:text-lg">Report details</DialogTitle>
            <DialogDescription className="text-xs sm:text-sm">
              Provide information to help responders assess the situation.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-3">
              <div className="grid gap-1.5">
                <Label htmlFor="incidentType">Incident type</Label>
                <Select
                  value={incidentType}
                  onValueChange={(v: IncidentType) => {
                    setIncidentType(v);
                    setErrors((prev) => ({ ...prev, incidentType: undefined }));
                  }}
                >
                  <SelectTrigger id="incidentType" aria-invalid={!!errors.incidentType} className={cn(!!errors.incidentType && "ring-1 ring-[color:var(--danger)]/60")}>
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    {INCIDENT_TYPES.map((it) => (
                      <SelectItem key={it.value} value={it.value}>
                        {it.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.incidentType && (
                  <p className="text-[11px] text-[color:var(--danger)]">{errors.incidentType}</p>
                )}
              </div>

              <div className="grid gap-1.5">
                <Label htmlFor="severity">Severity</Label>
                <Select
                  value={severity}
                  onValueChange={(v: Severity) => {
                    setSeverity(v);
                    setErrors((prev) => ({ ...prev, severity: undefined }));
                  }}
                >
                  <SelectTrigger id="severity" aria-invalid={!!errors.severity} className={cn(!!errors.severity && "ring-1 ring-[color:var(--danger)]/60")}>
                    <SelectValue placeholder="Select severity" />
                  </SelectTrigger>
                  <SelectContent>
                    {SEVERITY_LEVELS.map((lv) => (
                      <SelectItem key={lv.value} value={lv.value}>
                        {lv.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.severity && (
                  <p className="text-[11px] text-[color:var(--danger)]">{errors.severity}</p>
                )}
              </div>

              <div className="grid gap-1.5">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  placeholder="What happened? Include useful details (landmarks, scale, injuries, etc.)"
                  value={description}
                  onChange={(e) => {
                    setDescription(e.target.value);
                    setErrors((prev) => ({ ...prev, description: undefined }));
                  }}
                  className={cn("min-h-28 resize-y", !!errors.description && "ring-1 ring-[color:var(--danger)]/60")}
                  aria-invalid={!!errors.description}
                />
                {errors.description && (
                  <p className="text-[11px] text-[color:var(--danger)]">{errors.description}</p>
                )}
              </div>

              {pickedLocation && (
                <div className="rounded-md bg-[color:var(--surface-2)] border border-border px-3 py-2">
                  <p className="text-xs text-muted-foreground">
                    Location:{" "}
                    <span className="text-foreground">
                      {pickedLocation.lat.toFixed(5)}, {pickedLocation.lng.toFixed(5)}
                    </span>
                  </p>
                </div>
              )}
            </div>

            <DialogFooter className="gap-2 sm:gap-3">
              <Button
                type="button"
                variant="ghost"
                className="text-muted-foreground hover:text-foreground"
                onClick={() => {
                  setIsFormOpen(false);
                }}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="bg-[color:var(--primary)] text-[color:var(--primary-foreground)] hover:bg-[color:var(--primary)]/90"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Submitting..." : "Submit report"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </section>
  );
}