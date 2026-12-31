import type { LucideIcon } from "lucide-react";
import {
  Bell,
  BookOpenCheck,
  BriefcaseBusiness,
  Building2,
  Calculator,
  ClipboardCheck,
  ClipboardList,
  Cpu,
  Eye,
  FileText,
  LayoutDashboard,
  MapPinned,
  Monitor,
  PencilRuler,
  Radar,
  Ruler,
  Settings,
  Users2,
  Workflow
} from "lucide-react";

import type { AppRole } from "@/lib/rbac";
import { hasRequiredRole, routeAccess } from "@/lib/rbac";

export type AppNavigationItem = {
  group: "workspace" | "administration";
  title: string;
  href: string;
  description: string;
  icon: LucideIcon;
  allowedRoles: readonly AppRole[];
};

export const appNavigation: AppNavigationItem[] = [
  { group: "workspace", title: "Crecimiento", href: "/growth", description: "Oportunidades, proyectos, cotizaciones, documentos y resultados.", icon: BriefcaseBusiness, allowedRoles: routeAccess.growth },
  { group: "workspace", title: "Dashboard", href: "/dashboard", description: "Operational overview and deployment summary.", icon: LayoutDashboard, allowedRoles: routeAccess.dashboard },
  { group: "workspace", title: "Organizations", href: "/organizations", description: "Tenant and customer account structure.", icon: Building2, allowedRoles: routeAccess.organizations },
  { group: "workspace", title: "Command Map", href: "/command-map", description: "Global NOC visibility across clients, projects, and site health.", icon: Radar, allowedRoles: routeAccess.commandMap },
  { group: "workspace", title: "Projects", href: "/projects", description: "Installed projects, rollouts, and managed handoffs.", icon: BriefcaseBusiness, allowedRoles: routeAccess.projects },
  { group: "workspace", title: "Company Operations", href: "/operations", description: "Technicians, scheduling, time, invoices, expenses and job profitability.", icon: Workflow, allowedRoles: routeAccess.companyOperations },
  { group: "workspace", title: "Bids", href: "/bids", description: "Organize bid packages, revisions, due dates, and source documents.", icon: ClipboardList, allowedRoles: routeAccess.bids },
  { group: "workspace", title: "Site Surveys", href: "/site-surveys", description: "Guide technicians through multi-discipline field surveys, photos and site points.", icon: ClipboardCheck, allowedRoles: routeAccess.siteSurveys },
  { group: "workspace", title: "Design Studio", href: "/design-studio", description: "Lay out CCTV, access, network and cable paths on an interactive plan.", icon: Ruler, allowedRoles: routeAccess.designStudio },
  { group: "workspace", title: "MenuBoard", href: "/menuboard", description: "Manage digital menu screens, pairing, prices, and published content.", icon: Monitor, allowedRoles: routeAccess.menuBoard },
  { group: "workspace", title: "Device Catalog", href: "/device-catalog", description: "Reusable security and network device library with tenant-safe revisions.", icon: BookOpenCheck, allowedRoles: routeAccess.deviceCatalog },
  { group: "workspace", title: "Takeoffs", href: "/takeoffs", description: "Count drawing scope and turn approved quantities into an editable BOM.", icon: PencilRuler, allowedRoles: routeAccess.takeoffs },
  { group: "workspace", title: "Estimates", href: "/estimates", description: "Price low-voltage jobs, protect margin, and prepare proposals.", icon: Calculator, allowedRoles: routeAccess.estimates },
  { group: "workspace", title: "Proposals", href: "/proposals", description: "Turn approved pricing into polished client-facing proposals.", icon: FileText, allowedRoles: routeAccess.proposals },
  { group: "workspace", title: "Sites", href: "/sites", description: "Location inventory and deployment mapping.", icon: MapPinned, allowedRoles: routeAccess.sites },
  { group: "workspace", title: "Devices", href: "/devices", description: "Hardware inventory, status, and health history.", icon: Cpu, allowedRoles: routeAccess.devices },
  { group: "workspace", title: "Alerts", href: "/alerts", description: "Operational events and incident triage.", icon: Bell, allowedRoles: routeAccess.alerts },
  { group: "workspace", title: "Viewer Portal", href: "/viewer", description: "Read-only client monitoring and summary views.", icon: Eye, allowedRoles: routeAccess.viewer },
  { group: "administration", title: "Users", href: "/users", description: "Identity and access placeholders for future delivery.", icon: Users2, allowedRoles: routeAccess.users },
  { group: "administration", title: "Settings", href: "/settings", description: "Environment and tenant settings placeholders.", icon: Settings, allowedRoles: routeAccess.settings }
];

export function navigationForRole(role: AppRole) {
  return appNavigation.filter((item) => hasRequiredRole(role, item.allowedRoles));
}
