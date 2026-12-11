'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { NAV } from '@/lib/nav';

const norm = (p) => (p.endsWith('/') ? p : p + '/');

export default function Nav() {
  const path = norm(usePathname() || '/');
  const [open, setOpen] = useState(false);       // menu mobile
  const [sub, setSub] = useState(null);          // sous-menu ouvert au clic

  useEffect(() => { setOpen(false); setSub(null); }, [path]);
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') { setSub(null); setOpen(false); } };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const isActive = (item) =>
    item.href === '/' ? path === '/' : path.startsWith(item.href) || item.children?.some((c) => path === c.href);

  return (
    <nav className="nav" aria-label="Menu principal">
      <button className="nav-toggle" aria-expanded={open} aria-controls="nav-list" onClick={() => setOpen(!open)}>
        <span aria-hidden="true">{open ? '✕' : '☰'}</span> Menu
      </button>
      <ul id="nav-list" className={`nav-list${open ? ' is-open' : ''}`}>
        {NAV.map((item) => (
          <li key={item.href} className={`nav-item${item.children ? ' has-sub' : ''}${sub === item.href ? ' sub-open' : ''}`}>
            <Link href={item.href} className={isActive(item) ? 'is-active' : undefined} aria-current={path === item.href ? 'page' : undefined}>
              {item.label}
            </Link>
            {item.children && (
              <>
                <button
                  className="sub-toggle"
                  aria-expanded={sub === item.href}
                  aria-label={`Afficher les pages de ${item.label}`}
                  onClick={() => setSub(sub === item.href ? null : item.href)}
                >
                  <span aria-hidden="true">▾</span>
                </button>
                <ul className="sub">
                  {item.children.map((c) => (
                    <li key={c.href}>
                      <Link href={c.href} aria-current={path === c.href ? 'page' : undefined}>{c.label}</Link>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}
