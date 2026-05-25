"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { href: "/dashboard", label: "Overview" },
  { href: "/dashboard/profile", label: "Profile" },
  { href: "/dashboard/api-key", label: "API Key" },
  { href: "/dashboard/docs", label: "Docs" },
  { href: "/dashboard/usage", label: "Usage" },
  { href: "/dashboard/logs", label: "Logs" },
  { href: "/dashboard/billing", label: "Billing" },
  { href: "/dashboard/integration", label: "Integration" },
];

export function DashboardNav() {
  const pathname = usePathname();

  return (
    <div className="border-t border-[#F9DFDF] bg-white md:border-t-0">
      <div className="mx-auto max-w-6xl px-6">
        <nav className="-mb-px flex gap-6 overflow-x-auto py-3 text-sm font-medium md:py-0">
          {navItems.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`whitespace-nowrap border-b-2 py-4 transition-colors ${
                  isActive
                    ? "border-[#F5AFAF] text-zinc-900"
                    : "border-transparent text-zinc-600 hover:border-[#F9DFDF] hover:text-zinc-900"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
