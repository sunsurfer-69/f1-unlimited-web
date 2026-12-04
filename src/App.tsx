import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { supabase, Profile } from './lib/supabase';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import NewsPage from './pages/NewsPage';
import StandingsPage from './pages/StandingsPage';
import DriversTeamsPage from './pages/DriversTeamsPage';
import TeamDetailPage from './pages/TeamDetailPage';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';

export default function App() {
  const [profile, setProfile] = useState<Profile | null>(null);

  useEffect(() => {
    const fetchProfile = async (userId: string) => {
      const { data } = await supabase.from('profiles').select('*').eq('id', userId).single();
      setProfile(data || null);
    };

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) fetchProfile(session.user.id);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) fetchProfile(session.user.id);
      else setProfile(null);
    });

    return () => subscription.unsubscribe();
  }, []);

  return (
    <BrowserRouter>
      <div className="min-h-screen flex flex-col bg-[#0B0D12] text-white">
        <Navbar profile={profile} />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/noticias" element={<NewsPage />} />
            <Route path="/clasificaciones" element={<StandingsPage />} />
            <Route path="/pilotos" element={<DriversTeamsPage />} />
            <Route path="/escuderia/:id" element={<TeamDetailPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/panel" element={<DashboardPage profile={profile} />} />
          </Routes>
        </main>
        <footer className="border-t border-[#232836] py-6 text-center text-xs text-gray-500">
          © {new Date().getFullYear()} F1 Unlimited Online League · Todos los derechos reservados.
        </footer>
      </div>
    </BrowserRouter>
  );
}
