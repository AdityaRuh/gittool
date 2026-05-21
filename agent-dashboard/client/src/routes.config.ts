import { LayoutDashboard, type LucideIcon } from "lucide-react";
import type { ComponentType } from "react";

import OverviewTab from "@/tabs/overview";

export type DashboardRoute = {
  id: string;
  label: string;
  icon?: LucideIcon;
  Component: ComponentType;
  hint?: string;
};

export const routes: DashboardRoute[] = [
  {
    id: "overview",
    label: "Repository",
    icon: LayoutDashboard,
    Component: OverviewTab,
    hint: "Latest repository report, focused findings, and historical comparison"
  }
];

export const defaultRouteId = "overview";
