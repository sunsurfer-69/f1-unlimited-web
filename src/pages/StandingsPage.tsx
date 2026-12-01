import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

export default function StandingsPage() {
  const [division, setDivision] = useState<'División 1' | 'División 2'>('División 1');
  const [drivers, setDrivers] = useState<any[]>([]);
  const [teams, setTeams] = useState<any[]>([]);

  useEffect(() => {
    Promise.all([
      supabase.from('drivers').select('*, teams(name, color_hex)').order('points', { ascending: false }),
      supabase.from('teams').select('*').order('constructor_points', { ascending: false }),
    ]).then(([dRes, tRes]) => {
      if (dRes.data) setDrivers(dRes.data);
      if (tRes.data) setTeams(tRes.data);
    });
  }, []);

  const divDrivers = drivers.filter((d) => d.division === division);
  const divTeams = teams.filter((t) => t.division === division);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#232836] pb-4">
        <h1 className="font-display text-3xl sm:text-4xl font-black uppercase italic">
          Clasificaciones <span className="text-[#E10600]">Oficiales</span>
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Tabla Pilotos */}
        <div className="lg:col-span-2 rounded-xl border border-[#232836] bg-[#151821] overflow-hidden">
          <div className="bg-[#0B0D12] px-5 py-3 border-b border-[#232836]">
            <h2 className="font-display text-lg font-bold uppercase">Mundial de Pilotos</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#232836] text-xs uppercase text-gray-400">
                <tr>
                  <th className="px-4 py-3">Pos</th>
                  <th className="px-4 py-3">Piloto</th>
                  <th className="px-4 py-3">Escudería</th>
                  <th className="px-4 py-3 text-right">Puntos</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#232836]">
                {divDrivers.map((d, i) => (
                  <tr key={d.id} className="hover:bg-[#0B0D12]/60">
                    <td className="px-4 py-3 font-display font-black text-gray-400">{i + 1}</td>
                    <td className="px-4 py-3 font-semibold text-white flex items-center gap-2">
                      <span
                        className="h-4 w-1 rounded-full"
                        style={{ backgroundColor: d.teams?.color_hex || '#E10600' }}
                      />
                      #{d.driver_number || '-'} {d.display_name}
                    </td>
                    <td className="px-4 py-3 text-gray-400">{d.teams?.name || '-'}</td>
                    <td className="px-4 py-3 text-right font-display text-base font-black text-white">
                      {d.points}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Tabla Constructores */}
        <div className="rounded-xl border border-[#232836] bg-[#151821] overflow-hidden h-fit">
          <div className="bg-[#0B0D12] px-5 py-3 border-b border-[#232836]">
            <h2 className="font-display text-lg font-bold uppercase">Mundial de Constructores</h2>
          </div>
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#232836] text-xs uppercase text-gray-400">
              <tr>
                <th className="px-4 py-3">Pos</th>
                <th className="px-4 py-3">Escudería</th>
                <th className="px-4 py-3 text-right">Puntos</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#232836]">
              {divTeams.map((t, i) => (
                <tr key={t.id} className="hover:bg-[#0B0D12]/60">
                  <td className="px-4 py-3 font-display font-black text-gray-400">{i + 1}</td>
                  <td className="px-4 py-3 font-semibold text-white flex items-center gap-2">
                    <span
                      className="h-4 w-1.5 rounded-full"
                      style={{ backgroundColor: t.color_hex || '#E10600' }}
                    />
                    {t.name}
                  </td>
                  <td className="px-4 py-3 text-right font-display text-base font-black text-white">
                    {t.constructor_points}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}