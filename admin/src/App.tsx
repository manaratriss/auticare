import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { DashboardLayout } from './layout/DashboardLayout';
import { Dashboard } from './pages/Dashboard';
import { Scoring } from './pages/Scoring';
import { ScoringDetail } from './pages/ScoringDetail';
import { UserManagement } from './pages/UserManagement';
import { ChildManagement } from './pages/ChildManagement';
import { Instructions } from './pages/Instructions';
import { InstructionEditor } from './pages/InstructionEditor';
import { Overview } from './pages/Overview';
import GamesManagement from './pages/GamesManagement';
import GameEditor from './pages/GameEditor';
import SkillCardsManagement from './pages/SkillCardsManagement';
import ChildSkillReport from './pages/ChildSkillReport';

import type { ReactNode } from 'react';

function ProtectedRoute({ children }: { children: ReactNode }) {
  const token = localStorage.getItem('token');
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route path="/" element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }>
          <Route index element={<Dashboard />} />
          <Route path="scoring" element={<Scoring />} />
          <Route path="scoring/:versionId" element={<ScoringDetail />} />
          <Route path="users" element={<UserManagement />} />
          <Route path="children" element={<ChildManagement />} />
          <Route path="children/:childId/skills" element={<ChildSkillReport />} />
          <Route path="instructions" element={<Instructions />} />
          <Route path="instructions/:subscaleId" element={<InstructionEditor />} />
          <Route path="overview" element={<Overview />} />
          <Route path="games" element={<GamesManagement />} />
          <Route path="games/:gameId" element={<GameEditor />} />
          <Route path="skill-cards" element={<SkillCardsManagement />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
