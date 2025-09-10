"use client";

import React from "react";
import MapView from "@/components/MapView";
import AlertsList from "@/components/AlertsList";
import ReportIncident from "@/components/ReportIncident";
import ChatBot from "@/components/ChatBot";
import UserProfile from "@/components/UserProfile";
import BottomNavigation from "@/components/BottomNavigation";
import { Toaster } from "sonner";

type TabKey = "home" | "alerts" | "report" | "chatbot" | "profile";

export default function Page() {
  const [active, setActive] = React.useState<TabKey>("home");
  const [unreadAlerts] = React.useState<number>(8);

  return (
    <div className="relative min-h-dvh bg-[#0f172a] text-slate-100 antialiased">
      {/* Main content area */}
      <main
        className={[
          "mx-auto w-full",
          "pb-24", // space for bottom nav
        ].join(" ")}
      >
        {/* Views */}
        <div className="relative">
          {/* Home / Map */}
          <section
            role="tabpanel"
            aria-labelledby="tab-home"
            className={[
              active === "home" ? "block" : "hidden",
              "px-3 pt-3",
            ].join(" ")}
          >
            <div className="w-full">
              <MapView
                className="h-[calc(100dvh-7.5rem)] rounded-xl border border-border bg-surface-1"
                enableReportButton
              />
            </div>
          </section>

          {/* Alerts */}
          <section
            role="tabpanel"
            aria-labelledby="tab-alerts"
            className={[
              active === "alerts" ? "block" : "hidden",
              "px-3 pt-3",
            ].join(" ")}
          >
            <AlertsList className="bg-surface-1" />
          </section>

          {/* Report */}
          <section
            role="tabpanel"
            aria-labelledby="tab-report"
            className={[
              active === "report" ? "block" : "hidden",
              "px-3 pt-3",
            ].join(" ")}
          >
            <ReportIncident />
          </section>

          {/* Chatbot */}
          <section
            role="tabpanel"
            aria-labelledby="tab-chatbot"
            className={[
              active === "chatbot" ? "block" : "hidden",
              "px-3 pt-3",
            ].join(" ")}
          >
            <ChatBot />
          </section>

          {/* Profile */}
          <section
            role="tabpanel"
            aria-labelledby="tab-profile"
            className={[
              active === "profile" ? "block" : "hidden",
              "px-3 pt-3",
            ].join(" ")}
          >
            <UserProfile />
          </section>
        </div>
      </main>

      {/* Bottom Navigation (persistent) */}
      <BottomNavigation
        active={active}
        onChange={setActive}
        unreadAlerts={unreadAlerts}
        aria-label="Primary"
      />

      {/* Global toasts */}
      <Toaster richColors theme="dark" position="top-center" />
    </div>
  );
}