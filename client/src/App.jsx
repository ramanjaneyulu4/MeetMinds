import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import MeetingDetail from './pages/MeetingDetail';
import NewMeeting from './pages/NewMeeting';
import SearchResults from './pages/SearchResults';
import { Home, Plus, Search } from 'lucide-react';

function App() {
  return (
    <Router>
      <div className="min-h-screen flex flex-col">
        <header className="bg-white shadow-sm p-4 sticky top-0 z-10">
          <div className="max-w-7xl mx-auto flex justify-between items-center">
            <Link to="/" className="text-2xl font-bold text-indigo-600 flex items-center gap-2">
              <Home size={28} /> MeetMinds
            </Link>
            <nav className="flex gap-4">
              <Link to="/search" className="flex items-center gap-1 text-slate-600 hover:text-indigo-600">
                <Search size={20} /> Search
              </Link>
              <Link to="/new" className="flex items-center gap-1 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition">
                <Plus size={20} /> New Meeting
              </Link>
            </nav>
          </div>
        </header>

        <main className="flex-1 max-w-7xl mx-auto w-full p-6">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/meeting/:id" element={<MeetingDetail />} />
            <Route path="/new" element={<NewMeeting />} />
            <Route path="/search" element={<SearchResults />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
