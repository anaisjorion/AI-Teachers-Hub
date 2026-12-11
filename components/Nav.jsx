'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { NAV } from '@/lib/nav';

const norm = (p) => (p.endsWith('/') ? p : p + '/');
const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

export default function Nav() {
  const path = norm(usePathname() || '/');
  const [open, setOpen] = useState(false);       // menu mobile
  const [sub, setSub] = useState(null);          // sous-menu ouvert au clic
  const [compact, setCompact] = useState(false); // le menu ne tient pas sur une ligne → bouton « Menu »
  const navRef = useRef(null);
  const measureRef = useRef(null);

  // Mesure la largeur réelle du menu complet (copie invisible) et passe en bouton « Menu »
  // dès qu'il ne tient plus dans l'en-tête, quelle que soit la taille de l'écran ou du texte.
  useIsoLayoutEffect(() => {
    const nav = navRef.current;
    const inner = nav?.parentElement;
    if (!inner || !measureRef.current) return;
    const check = () => {
      const brand = inner.querySelector('.brand');
      const cs = getComputedStyle(inner);
      const avail = inner.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)
        - (brand ? brand.offsetWidth : 0) - parseFloat(cs.columnGap || 0);
      setCompact(measureRef.current.scrollWidth > avail);
    };
    check();
    const ro = new ResizeObserver(check);
    ro.observe(inner);
    document.fonts?.ready.then(check);
    return () => ro.disconnect();
  }, []);
  useEffect(() => { if (!compact) setOpen(false); }, [compact]);

  useEffect(() => { setOpen(false); setSub(null); }, [path]);
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') { setSub(null); setOpen(false); } };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const isActive = (item) =>
    item.href === '/' ? path === '/' : path.startsWith(item.href) || item.children?.some((c) => path === c.href);

  return (
    <nav ref={navRef} className={`nav${compact ? ' is-compact' : ''}`} aria-label="Menu principal">
      <ul ref={measureRef} className="nav-measure" aria-hidden="true">
        {NAV.map((item) => (
          <li key={item.href} className="nav-item">
            <a>{item.label}</a>
            {item.children && <span className="sub-toggle">▾</span>}
          </li>
        ))}
      </ul>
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
