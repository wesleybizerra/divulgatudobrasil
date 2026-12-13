import { Outlet } from 'react-router-dom';
import { Header } from './Header';
import { Footer } from './Footer';
import { CinematicBackground } from '../components/CinematicBackground';
import { useLocation } from 'react-router-dom';

export function MainLayout() {
  const location = useLocation();

  // Pages that should have cinematic background
  const hasCinematicBg = location.pathname === '/' || location.pathname === '/categorias';

  return (
    <div className="min-h-screen bg-bg-primary">
      {/* Cinematic Background for landing pages */}
      {hasCinematicBg && <CinematicBackground intensity="subtle" />}

      {/* Header */}
      <Header />

      {/* Main Content */}
      <main className="relative z-10" id="main-content" role="main">
        <Outlet />
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
}

export default MainLayout;