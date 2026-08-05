// Root application component with routing
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { AppShell } from './components/AppShell';
import { DashboardPage } from './pages/DashboardPage';
import { FlightDetailsPage } from './pages/FlightDetailsPage';
import { SettingsPage } from './pages/SettingsPage';

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <AppShell>
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/flight/:flightId" element={<FlightDetailsPage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Routes>
        </AppShell>
      </BrowserRouter>
    </MotionConfig>
  );
}