'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function PublicNavbar({
  centerContent = null,
  rightContent = null,
  mobileMenu = null,
  forceScrolled = false,
}) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className={`lnd-nav${scrolled || forceScrolled ? ' is-scrolled' : ''}`}>
      <div className="lnd-nav-inner">
        <Link href="/" className="lnd-nav-logo" aria-label="ReportARG, inicio">
          <img src="/logo.png" alt="ReportARG" />
        </Link>

        {centerContent}

        {rightContent && <div className="lnd-nav-actions">{rightContent}</div>}
      </div>

      {mobileMenu}
    </header>
  );
}

