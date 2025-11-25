import Link from 'next/link';
import { useRouter } from 'next/router';
import { PropsWithChildren } from 'react';

const NAV_LINKS = [
  { href: '/', label: 'Featured' },
  { href: '/search', label: 'Search' },
];

export default function Layout({ children }: PropsWithChildren) {
  const router = useRouter();

  return (
    <div className="min-h-screen">
      <header className="border-b bg-base-300">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
          <Link href="/" className="text-2xl font-semibold">
            🎬 Movie Explorer
          </Link>
          <nav className="flex gap-4 text-sm font-medium">
            {NAV_LINKS.map((link) => {
              const isActive = router.pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={isActive ? 'btn btn-primary' : 'btn btn-ghost'}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-6">
        {children}
      </main>
    </div>
  );
}

