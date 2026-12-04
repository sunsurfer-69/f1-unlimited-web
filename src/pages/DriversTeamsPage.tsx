import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin } from 'lucide-react';
import { supabase } from '../lib/supabase';

export default function DriversTeamsPage() {
  const [division, setDivision] = useState<'División 1' | 'División 2'>('División 1');
  const [teams, setTeams] = useState<any[]>([]);
  const [drivers, setDrivers] = useState<any[]>([]);

  useEffect(() => {
    Promise.all([
      supabase.from('teams').select('*').order('name'),
      supabase.from('drivers').select('*').order('driver_number'),
    ]).then(([tRes, dRes]) => {
      if (tRes.data) setTeams(tRes.data);
      if (dRes.data) setDrivers(dRes.data);
    });
  }, []);

  const divTeams = teams.filter((t) => t.division === division);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#232836] pb-4">
        <h1 className="font-display text-3xl sm:text-4xl font-black uppercase italic">
          Parrilla de <span className="text-[#E10600]">Pilotos y Escuderías</span>
        </h1>
        <div className="flex rounded-lg border border-[#232836] bg-[#151821] p-1">
          {(['División 1', 'División 2'] as const).map((div) => (
            <button
              key={div}
              onClick={() => setDivision(div)}
              className={`rounded-md px-5 py-2 font-display text-sm font-bold uppercase transition ${
                division === div ? 'bg-[#E10600] text-white' : 'text-gray-400 hover:text-white'
              }`}
            >
              {div}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-8">
        {divTeams.map((team) => {
          const teamDrivers = drivers.filter((d) => d.team_id === team.id);
          return (
            <div
              key={team.id}
              className="rounded-xl border border-[#232836] bg-[#151821] overflow-hidden"
            >
              <div
                className="flex flex-wrap items-center justify-between gap-4 px-6 py-4 border-b border-[#232836]"
                style={{ borderLeft: `6px solid ${team.color_hex || '#E10600'}` }}
              >
                <div className="flex items-center gap-3">
                  {team.logo_url && (
                    <img src={team.logo_url} alt={team.name} className="h-9 w-9 object-contain" />
                  )}
                  <div>
                    <Link
                      to={`/escuderia/${team.id}`}
                      className="font-display text-2xl font-black uppercase text-white hover:text-[#E10600] transition"
                    >
                      {team.name}
                    </Link>
                    {team.headquarters && (
                      <p className="flex items-center gap-1 text-xs text-gray-400">
                        <MapPin className="h-3 w-3" /> {team.headquarters}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <span className="font-display text-sm font-bold text-gray-400">
                    {team.constructor_points} PTS
                  </span>
                  <Link
                    to={`/escuderia/${team.id}`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#232836] bg-[#0B0D12] px-3.5 py-2 font-display text-xs font-bold uppercase text-white hover:border-[#E10600] transition"
                  >
                    Ver Escudería <ArrowRight className="h-3.5 w-3.5 text-[#E10600]" />
                  </Link>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-6">
                {teamDrivers.map((d) => (
                  <div
                    key={d.id}
                    className="relative rounded-lg border border-[#232836] bg-[#0B0D12] p-4 flex gap-4 items-start"
                  >
                    <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-[#151821] border border-[#232836] flex items-center justify-center font-display text-2xl font-black text-gray-500">
                      {d.avatar_url ? (
                        <img
                          src={d.avatar_url}
                          alt={d.display_name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        `#${d.driver_number || '?'}`
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase ${
                            d.role_in_team === 'Titular'
                              ? 'bg-[#E10600]/20 text-[#E10600]'
                              : 'bg-gray-700/40 text-gray-300'
                          }`}
                        >
                          {d.role_in_team || 'Titular'}
                        </span>
                        <span className="font-display text-xl font-black text-gray-500">
                          #{d.driver_number || '-'}
                        </span>
                      </div>
                      <h3 className="mt-1 font-display text-lg font-bold text-white truncate">
                        {d.display_name}{' '}
                        {d.nationality && (
                          <span className="text-xs text-gray-400">({d.nationality})</span>
                        )}
                      </h3>
                      <p className="mt-1 text-xs text-gray-400 line-clamp-2">
                        {d.bio || 'Piloto oficial de la parrilla.'}
                      </p>
                    </div>
                  </div>
                ))}
                {teamDrivers.length === 0 && (
                  <p className="text-sm text-gray-500">Sin pilotos asignados aún.</p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
