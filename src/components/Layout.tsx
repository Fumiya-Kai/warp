import type { ReactNode } from 'react';
import { NavLink } from 'react-router-dom';

// アプリ全体の外枠（コックピットのフレーム）と下部ナビゲーション。

export function Layout({
  children,
  showNav = true,
}: {
  children: ReactNode;
  showNav?: boolean;
}) {
  return (
    <div className="app-shell">
      <div className="topbar">
        <div className="brand">
          WARP
          <small>LEARNING NAVIGATION SYSTEM</small>
        </div>
      </div>
      {children}
      {showNav && <BottomNav />}
    </div>
  );
}

function BottomNav() {
  return (
    <nav className="bottom-nav">
      <NavLink to="/home" className={({ isActive }) => (isActive ? 'active' : '')}>
        <span className="ico">🚀</span>
        ホーム
      </NavLink>
      <NavLink to="/review" className={({ isActive }) => (isActive ? 'active' : '')}>
        <span className="ico">🛰️</span>
        復習
      </NavLink>
      <NavLink to="/mypage" className={({ isActive }) => (isActive ? 'active' : '')}>
        <span className="ico">📊</span>
        記録
      </NavLink>
    </nav>
  );
}
