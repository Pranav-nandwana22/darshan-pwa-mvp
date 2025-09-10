"use client";

import React from "react";
import {
  LocateFixed,
  BadgeAlert,
  BadgePlus,
  MessageSquareDot,
  CircleDot,
} from "lucide-react";
import clsx from "clsx";

type TabKey = "home" | "alerts" | "report" | "chatbot" | "profile";

export interface BottomNavigationProps {
  active?: TabKey;
  onChange?: (tab: TabKey) => void;
  unreadAlerts?: number;
  className?: string;
  style?: React.CSSProperties;
  /**
   * If true, disables the Report action (e.g., when offline or lacking permissions)
   */
  disableReport?: boolean;
  /**
   * Accessible label for the navigation region
   */
  "aria-label"?: string;
}

const TABS: Array<{
  key: TabKey;
  label: string;
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
}> = [
  { key: "home", label: "Home", icon: LocateFixed },
  { key: "alerts", label: "Alerts", icon: BadgeAlert },
  { key: "report", label: "Report", icon: BadgePlus },
  { key: "chatbot", label: "Chatbot", icon: MessageSquareDot },
  { key: "profile", label: "Profile", icon: CircleDot },
];

function isActive(current: TabKey | undefined, key: TabKey) {
  return current === key;
}

export default function BottomNavigation({
  active,
  onChange,
  unreadAlerts = 0,
  className,
  style,
  disableReport = false,
  "aria-label": ariaLabel = "Primary",
}: BottomNavigationProps) {
  return (
    <nav
      role="navigation"
      aria-label={`${ariaLabel} bottom navigation`}
      className={clsx(
        "fixed inset-x-0 bottom-0 z-50",
        "bg-secondary/95 backdrop-blur supports-[backdrop-filter]:bg-secondary/80",
        "border-t border-border",
        className
      )}
      style={{
        paddingBottom: "max(env(safe-area-inset-bottom, 0px), 0px)",
        ...style,
      }}
    >
      <div className="mx-auto w-full max-w-full">
        <ul
          role="tablist"
          aria-orientation="horizontal"
          className={clsx(
            "grid grid-cols-5 items-stretch",
            "px-2 py-1.5"
          )}
        >
          {TABS.map(({ key, label, icon: Icon }) => {
            const activeState = isActive(active, key);
            const isReport = key === "report";

            // Dynamic badge for Alerts
            const showAlertsBadge = key === "alerts" && unreadAlerts > 0;

            return (
              <li key={key} className="min-w-0">
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeState}
                  aria-label={label + (key === "alerts" && unreadAlerts > 0 ? `, ${unreadAlerts} unread` : "")}
                  disabled={isReport && disableReport}
                  onClick={() => onChange?.(key)}
                  className={clsx(
                    "group relative w-full",
                    "flex flex-col items-center justify-center",
                    "rounded-xl outline-none",
                    "transition-all duration-200",
                    "focus-visible:ring-2 focus-visible:ring-offset-0 focus-visible:ring-[var(--ring)]",
                    // Touch target
                    isReport ? "h-14 py-2" : "h-12 py-1.5",
                    // Active/inactive states
                    activeState
                      ? "text-foreground"
                      : "text-muted-foreground hover:text-foreground",
                    // Disabled report
                    isReport && disableReport
                      ? "opacity-60 cursor-not-allowed"
                      : "cursor-pointer"
                  )}
                >
                  {/* Active background highlight */}
                  <span
                    aria-hidden="true"
                    className={clsx(
                      "absolute inset-x-2 -z-10 rounded-lg transition-all duration-300",
                      activeState
                        ? "top-1 bottom-1 bg-[color:var(--surface-2)] shadow-[0_0_0_1px_var(--color-border)_inset]"
                        : "top-2 bottom-2 bg-transparent"
                    )}
                  />
                  {/* Special elevated style for Report */}
                  {isReport && (
                    <span
                      aria-hidden="true"
                      className={clsx(
                        "absolute -top-2 size-12 rounded-full",
                        "bg-primary text-primary-foreground",
                        "shadow-[0_8px_24px_rgba(46,211,183,0.35)]",
                        "transition-transform duration-200",
                        disableReport
                          ? ""
                          : "group-active:scale-95"
                      )}
                    />
                  )}

                  {/* Icon + optional badge */}
                  <span
                    className={clsx(
                      "relative flex items-center justify-center",
                      isReport ? "mt-0 h-6" : "mt-0 h-6"
                    )}
                  >
                    <Icon
                      aria-hidden="true"
                      className={clsx(
                        "transition-colors duration-200",
                        isReport
                          ? "text-primary-foreground"
                          : activeState
                          ? "text-[color:var(--primary)]"
                          : "text-muted-foreground",
                        isReport ? "size-[22px]" : "size-[22px]"
                      )}
                    />
                    {showAlertsBadge && (
                      <>
                        <span
                          className={clsx(
                            "absolute -right-2 -top-1 inline-flex min-w-[1.25rem] items-center justify-center",
                            "rounded-full bg-[color:var(--danger)] px-1.5 py-0.5",
                            "text-[10px] font-semibold leading-none text-[color:var(--destructive-foreground)]",
                            "ring-1 ring-[color:var(--color-border)]"
                          )}
                          aria-label={`${unreadAlerts} unread alerts`}
                          aria-live="polite"
                        >
                          {unreadAlerts > 99 ? "99+" : unreadAlerts}
                        </span>
                        <span className="sr-only" role="status">
                          {unreadAlerts} unread alerts
                        </span>
                      </>
                    )}
                  </span>

                  {/* Label */}
                  <span
                    className={clsx(
                      "mt-1 min-w-0 truncate text-[11px] font-medium",
                      isReport
                        ? "text-primary-foreground"
                        : activeState
                        ? "text-foreground"
                        : "text-muted-foreground"
                    )}
                  >
                    {label}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}