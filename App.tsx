import React, { useState } from 'react';
import { ViewMode } from './types';
import { Landing } from './components/Landing';
import { Dashboard } from './components/Dashboard';
import { MentorWorkspace } from './components/MentorWorkspace';
import { PracticeArena } from './components/PracticeArena';
import { Profile } from './components/Profile';

const App = () => {
  const [view, setView] = useState<ViewMode>('LANDING');

  return (
    <>
      {view === 'LANDING' && <Landing onStart={() => setView('DASHBOARD')} />}
      {view === 'DASHBOARD' && <Dashboard setView={setView} />}
      {view === 'MENTOR' && <MentorWorkspace onBack={() => setView('DASHBOARD')} />}
      {view === 'PRACTICE' && <PracticeArena onBack={() => setView('DASHBOARD')} />}
      {view === 'PROFILE' && <Profile onBack={() => setView('DASHBOARD')} />}
    </>
  );
};

export default App;