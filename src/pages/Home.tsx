import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Trophy, Users, Calendar, ArrowRight, Tv, Youtube, Instagram, Twitter } from 'lucide-react';
import { supabase } from '../lib/supabase';
import CountdownCard from '../components/CountdownCard';

// Configura aquí tus enlaces reales de la liga
const SOCIAL_LINKS = {
  discord: 'https://discord.com',
  twitch: 'https://twitch.tv',
  youtube: 'https://youtube.com',
  twitter: 'https://x.com',
  instagram: 'https://instagram.com',
};

export default function Home() {
  const [races, setRaces] = useState<any[]>([]);
  const [news, setNews] = useState<any[]>([]);
  const [drivers, setDrivers] = useState<any[]>([]);
  const [teams, setTeams] = useState<any[]>([]);
  const [activeDiv, setActiveDiv] = useState<'División 1' | 'División 2'>('División 1');
  const [calendarDiv, setCalendarDiv] = useState<'División 1' | 'División 2'>('División 1');

  useEffect(() => {
    const loadData = async () => {
      const [racesRes, newsRes, driversRes, teamsRes] = await Promise.all([
        supabase.from('races').select('*').order('round_number', { ascending: true }),
        supabase
          .from('news')
          .select('*')
          .eq('status', 'published')
          .order('created_at', { ascending: false })
          .limit(3),
        supabase.from('drivers').select('*, teams(name, color_hex)').order('points', { ascending: false }),
        supabase.from('teams').select('*').order('constructor_points', { ascending: false }),
      ]);

      if (racesRes.data) setRaces(racesRes.data);
      if (newsRes.data) setNews(newsRes.data);
      if (driversRes.data) setDrivers(driversRes.data);
      if (teamsRes.data) setTeams(teamsRes.data);
    };
    loadData();
  }, []);

  const nextRaceDiv1 =
    races.find((r) => r.division === 'División 1' && r.status === 'scheduled') || null;
  const nextRaceDiv2 =
    races.find((r) => r.division === 'División 2' && r.status === 'scheduled') || null;

  const topDrivers = drivers.filter((d) => d.division === activeDiv).slice(0, 5);
  const topTeams = teams.filter((t) => t.division === activeDiv).slice(0, 5);
  const filteredRaces = races.filter((r) => r.division === calendarDiv);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-14">
      {/* HERO + DISCORD + REDES + CUENTAS ATRÁS */}
      <section className="space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 rounded-2xl border border-[#232836] bg-gradient-to-r from-[#151821] via-[#151821] to-[#1e1218] p-6 sm:p-10">
          <div className="max-w-2xl space-y-3">
            <span className="inline-block rounded bg-[#E10600]/20 px-3 py-1 font-display text-xs font-bold uppercase tracking-widest text-[#E10600]">
              Temporada Oficial Online
            </span>
            <h1 className="font-display text-4xl sm:text-5xl font-black uppercase italic tracking-tight text-white">
              Compite al límite en <span className="text-[#E10600]">F1 Unlimited</span>
            </h1>
            <p className="text-gray-300 text-sm sm:text-base">
              Dos divisiones competitivas, retransmisiones en directo, comisarios activos y gestión de escuderías. Únete a la parrilla.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center gap-4">
            <a
              href={SOCIAL_LINKS.discord}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-center gap-2 rounded-lg bg-[#5865F2] hover:bg-[#4752C4] px-6 py-3.5 font-display text-base font-bold uppercase tracking-wider text-white shadow-lg transition"
            >
              Inscríbete en la Liga (Discord)
            </a>
            <div className="flex items-center justify-center gap-3">
              <a href={SOCIAL_LINKS.twitch} target="_blank" rel="noreferrer" className="rounded-lg border border-[#232836] bg-[#0B0D12] p-2.5 text-gray-300 hover:text-[#9B00E8] hover:border-[#9B00E8] transition" title="Twitch">
                <Tv className="h-5 w-5" />
              </a>
              <a href={SOCIAL_LINKS.youtube} target="_blank" rel="noreferrer" className="rounded-lg border border-[#232836] bg-[#0B0D12] p-2.5 text-gray-300 hover:text-[#E10600] hover:border-[#E10600] transition" title="YouTube">
                <Youtube className="h-5 w-5" />
              </a>
              <a href={SOCIAL_LINKS.twitter} target="_blank" rel="noreferrer" className="rounded-lg border border-[#232836] bg-[#0B0D12] p-2.5 text-gray-300 hover:text-white hover:border-white transition" title="X / Twitter">
                <Twitter className="h-5 w-5" />
              </a>
              <a href={SOCIAL_LINKS.instagram} target="_blank" rel="noreferrer" className="rounded-lg border border-[#232836] bg-[#0B0D12] p-2.5 text-gray-300 hover:text-pink-500 hover:border-pink-500 transition" title="Instagram">
                <Instagram className="h-5 w-5" />
              </a>
            </div>
          </div>
        </div>

        {/* Dos cuentas atrás */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <CountdownCard division="División 1" race={nextRaceDiv1} />
          <CountdownCard division="División 2" race={nextRaceDiv2} />
        </div>
      </section>

      {/* ÚLTIMAS NOTICIAS */}
      <section className="space-y-6">
        <div className="flex items-center justify-between border-b border-[#232836] pb-3">
          <h2 className="font-display text-2xl sm:text-3xl font-black uppercase italic">
            Últimas <span className="text-[#E10600]">Noticias</span>
          </h2>
          <Link
            to="/noticias"
            className="flex items-center gap-1 text-sm font-semibold text-[#E10600] hover:underline"
          >
            Ver todas <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {news.length === 0 ? (
          <p className="text-gray-400 text-sm">Aún no hay noticias publicadas.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {news.map((item) => (
              <article
                key={item.id}
                className="flex flex-col justify-between overflow-hidden rounded-xl border border-[#232836] bg-[#151821] hover:border-[#E10600]/60 transition"
              >
                <div>
                  {item.cover_url ? (
                    <img src={item.cover_url} alt={item.title} className="h-44 w-full object-cover" />
                  ) : (
                    <div className="h-44 w-full bg-gradient-to-br from-[#1f2433] to-[#0B0D12] flex items-center justify-center font-display text-gray-600 uppercase">
                      F1 Unlimited News
                    </div>
                  )}
                  <div className="p-5">
                    <h3 className="font-display text-xl font-bold text-white line-clamp-2">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm text-gray-400 line-clamp-3">{item.summary}</p>
                  </div>
                </div>
                <div className="px-5 pb-5">
                  <Link
                    to={`/noticias?id=${item.id}`}
                    className="inline-flex items-center gap-1 text-sm font-bold text-[#E10600] hover:text-red-400"
                  >
                    Leer crónica completa <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* MINI-CLASIFICACIONES (DIVISIÓN 1 / DIVISIÓN 2) */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#232836] pb-3">
          <h2 className="font-display text-2xl sm:text-3xl font-black uppercase italic">
            Clasificación <span className="text-[#E10600]">General</span>
          </h2>
          <div className="flex rounded-lg border border-[#232836] bg-[#151821] p-1">
            {(['División 1', 'División 2'] as const).map((div) => (
              <button
                key={div}
                onClick={() => setActiveDiv(div)}
                className={`rounded-md px-4 py-1.5 font-display text-sm font-bold uppercase transition ${
                  activeDiv === div ? 'bg-[#E10600] text-white' : 'text-gray-400 hover:text-white'
                }`}
              >
                {div}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Top 5 Pilotos */}
          <div className="rounded-xl border border-[#232836] bg-[#151821] p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="flex items-center gap-2 font-display text-lg font-bold uppercase">
                <Trophy className="h-5 w-5 text-[#E10600]" /> Top 5 Pilotos
              </h3>
              <Link to="/clasificaciones" className="text-xs text-gray-400 hover:text-white">
                Tabla completa →
              </Link>
            </div>
            <div className="space-y-2.5">
              {topDrivers.map((d, idx) => (
                <div
                  key={d.id}
                  className="flex items-center justify-between rounded-lg bg-[#0B0D12] px-4 py-2.5 border border-[#232836]"
                >
                  <div className="flex items-center gap-3">
                    <span className="font-display text-lg font-black text-gray-500 w-5">
                      {idx + 1}
                    </span>
                    <span
                      className="h-4 w-1.5 rounded-full"
                      style={{ backgroundColor: d.teams?.color_hex || '#E10600' }}
                    />
                    <div>
                      <p className="font-semibold text-sm text-white">{d.display_name}</p>
                      <p className="text-xs text-gray-400">{d.teams?.name || 'Sin escudería'}</p>
                    </div>
                  </div>
                  <span className="font-display text-lg font-black text-white">
                    {d.points} <span className="text-xs font-normal text-gray-400">PTS</span>
                  </span>
                </div>
              ))}
              {topDrivers.length === 0 && (
                <p className="text-sm text-gray-500 py-4 text-center">Sin datos en {activeDiv}.</p>
              )}
            </div>
          </div>

          {/* Top 5 Constructores */}
          <div className="rounded-xl border border-[#232836] bg-[#151821] p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="flex items-center gap-2 font-display text-lg font-bold uppercase">
                <Users className="h-5 w-5 text-[#9B00E8]" /> Top 5 Constructores
              </h3>
              <Link to="/clasificaciones" className="text-xs text-gray-400 hover:text-white">
                Tabla completa →
              </Link>
            </div>
            <div className="space-y-2.5">
              {topTeams.map((t, idx) => (
                <div
                  key={t.id}
                  className="flex items-center justify-between rounded-lg bg-[#0B0D12] px-4 py-2.5 border border-[#232836]"
                >
                  <div className="flex items-center gap-3">
                    <span className="font-display text-lg font-black text-gray-500 w-5">
                      {idx + 1}
                    </span>
                    <span
                      className="h-4 w-1.5 rounded-full"
                      style={{ backgroundColor: t.color_hex || '#E10600' }}
                    />
                    <p className="font-semibold text-sm text-white">{t.name}</p>
                  </div>
                  <span className="font-display text-lg font-black text-white">
                    {t.constructor_points}{' '}
                    <span className="text-xs font-normal text-gray-400">PTS</span>
                  </span>
                </div>
              ))}
              {topTeams.length === 0 && (
                <p className="text-sm text-gray-500 py-4 text-center">Sin escuderías en {activeDiv}.</p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* CALENDARIO DE TEMPORADA */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#232836] pb-3">
          <h2 className="flex items-center gap-2 font-display text-2xl sm:text-3xl font-black uppercase italic">
            <Calendar className="h-6 w-6 text-[#E10600]" /> Calendario Oficial
          </h2>
          <div className="flex rounded-lg border border-[#232836] bg-[#151821] p-1">
            {(['División 1', 'División 2'] as const).map((div) => (
              <button
                key={div}
                onClick={() => setCalendarDiv(div)}
                className={`rounded-md px-4 py-1.5 font-display text-sm font-bold uppercase transition ${
                  calendarDiv === div ? 'bg-[#E10600] text-white' : 'text-gray-400 hover:text-white'
                }`}
              >
                {div}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {filteredRaces.map((race) => (
            <div
              key={race.id}
              className="rounded-xl border border-[#232836] bg-[#151821] p-4 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="font-display font-bold uppercase text-gray-400">
                    Ronda {race.round_number}
                  </span>
                  <span
                    className={`rounded px-2 py-0.5 font-bold uppercase text-[10px] ${
                      race.status === 'completed'
                        ? 'bg-emerald-500/20 text-emerald-400'
                        : 'bg-amber-500/20 text-amber-400'
                    }`}
                  >
                    {race.status === 'completed' ? 'Finalizada' : 'Próxima'}
                  </span>
                </div>
                <h4 className="font-display text-lg font-bold text-white">{race.grand_prix}</h4>
                <p className="text-xs text-gray-400 mt-0.5">{race.circuit}</p>
              </div>
              <p className="mt-4 pt-3 border-t border-[#232836] text-xs font-medium text-gray-300">
                {new Date(race.race_date).toLocaleDateString('es-ES', {
                  weekday: 'short',
                  day: '2-digit',
                  month: 'long',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </p>
            </div>
          ))}
          {filteredRaces.length === 0 && (
            <p className="col-span-full text-center text-sm text-gray-500 py-6">
              Calendario aún no publicado para {calendarDiv}.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}