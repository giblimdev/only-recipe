// @/app/dev/layout.tsx
import type { ReactNode } from "react";
import Link from "next/link";

export const metadata = {
  title: "Dev — Inventaire",
};

const links = [
  { href: "/genesis", label: "Genesis" },
  { href: "/dev/Cmd", label: "Cmd" },
  { href: "/dev/link/Ia", label: "IA" },
  { href: "/dev/link/references", label: "Références" },
  { href: "/dev/schema", label: "schema" },
];

export default function DevLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <header className="border-b bg-white">
        <nav className="max-w-7xl mx-auto px-6 h-14 flex items-center gap-6">
          <Link href="/dev" className="font-semibold text-gray-900">
            Dev
          </Link>
          <ul className="flex items-center gap-4 text-sm">
            {links.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  className="text-gray-600 hover:text-gray-900 transition-colors"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      <main className="flex-1">{children}</main>
    </div>
  );
}
