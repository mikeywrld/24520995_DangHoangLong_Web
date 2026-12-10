import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import { AppProvider, useAppState } from './context/AppProvider.jsx';
import { useWebMcpTools } from './hooks/useWebMcpTools.js';
import { Header } from './components/Header.jsx';
import { ConsentModal } from './components/ConsentModal.jsx';
import { EvidenceReelsPage } from './components/EvidenceReelsPage.jsx';
import { WebMcpCopilotPage } from './components/WebMcpCopilotPage.jsx';
import { ChatWorkspacePage } from './components/ChatWorkspacePage.jsx';

function Shell() {
  const { auth } = useAppState();
  useWebMcpTools({ token: auth.token });

  return (
    <div className="app-shell">
      <Header />
      <main className="main-content">
        <Routes>
          <Route path="/" element={<EvidenceReelsPage />} />
          <Route path="/copilot" element={<WebMcpCopilotPage />} />
          <Route path="/chat" element={<ChatWorkspacePage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <ConsentModal />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Shell />
      </BrowserRouter>
    </AppProvider>
  );
}
