export type NavItem = {
  label: string;
  href: string;
  disabled?: boolean;
};

/**
 * Primary application navigation — scoped to the authenticated product shell.
 * Add simulations, reports, and audit routes here as phases land.
 */
/**
 * Tighter nav for presentation altitude — walkthrough-first, fewer lateral jumps during demos.
 */
export const presentationWalkthroughNavItems: NavItem[] = [
  { label: "Walkthrough", href: "/dashboard/present" },
  { label: "Overview", href: "/dashboard" },
  { label: "Risk posture", href: "/dashboard/risk" },
  { label: "Guided simulations", href: "/dashboard/simulations/guided" },
  { label: "Simulations", href: "/dashboard/simulations" },
  { label: "Boardroom", href: "/dashboard/boardroom" },
];

export const dashboardNavItems: NavItem[] = [
  { label: "Overview", href: "/dashboard" },
  { label: "Risk graph", href: "/dashboard/risk" },
  { label: "Resilience journey", href: "/dashboard/resilience-journey" },
  { label: "Strategic planning", href: "/dashboard/strategic-planning" },
  { label: "Benchmarking", href: "/dashboard/operational-benchmarking" },
  { label: "Simulations", href: "/dashboard/simulations" },
  { label: "Guided briefing", href: "/dashboard/simulations/guided" },
  { label: "Scenario presets", href: "/dashboard/simulations/presets" },
  { label: "Reports", href: "/dashboard/reports" },
  { label: "Boardroom", href: "/dashboard/boardroom" },
  { label: "Walkthrough", href: "/dashboard/present" },
  { label: "Organization", href: "/dashboard/organization" },
];
