"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { LogoutButton } from "./LogoutButton";

const NAV = [
  { href: "/admin", label: "Dashboard", exact: true },
  { href: "/admin/new", label: "New project" },
  { href: "/", label: "View site", external: true },
];

export function AdminShell({ email, children }: { email: string; children: ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="admin-shell">
      <aside className="admin-side">
        <div className="admin-brand">
          <b>Farhan Tareq</b>
          <small>Content studio</small>
        </div>
        <nav className="admin-nav">
          {NAV.map((item) => {
            const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
            if (item.external) {
              return (
                <a key={item.href} href={item.href} target="_blank" rel="noopener">
                  {item.label}
                </a>
              );
            }
            return (
              <Link key={item.href} href={item.href} className={active ? "active" : undefined}>
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="admin-side-foot">
          <span className="admin-user">{email}</span>
          <LogoutButton />
        </div>
      </aside>
      <main className="admin-main">{children}</main>
    </div>
  );
}
