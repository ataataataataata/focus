import { Route, Routes } from 'react-router-dom';
import { AppShell } from './components/AppShell';
import { useDocumentStatus } from './hooks/useDocumentStatus';
import { History } from './pages/History';
import { Home } from './pages/Home';
import { Settings } from './pages/Settings';

export function App() {
  useDocumentStatus();
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<Home />} />
        <Route path="history" element={<History />} />
        <Route path="settings" element={<Settings />} />
      </Route>
    </Routes>
  );
}
