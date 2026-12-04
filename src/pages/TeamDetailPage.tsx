import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, MapPin, Calendar, Shield, Trophy, UserCheck, Car } from 'lucide-react';
import { supabase } from '../lib/supabase';

export default function TeamDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [team, setTeam] = useState<any>(null);
  const [principal, setPrincipal] = useState<any>(null);
  const [drivers, setDrivers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;

    const loadTeamDetail = async () => {
      setLoading(true);
      const { data: teamData } = await supabase
        .from('teams')
        .select('*')
        .eq('id', id)
        .single();

      if (teamData) {
        setTeam(teamData);

        const [driversRes, principalRes] = await Promise.all([
          supabase
            .from('drivers')
            .select('*')
            .eq('team_id', teamData.id)
            .order('role_in_team', { ascending: false }), // Titular antes que Reserva
          teamData.team_principal_id
            ? supabase
                .from('profiles')
                .select('id, email, username, role')
                .eq('id', teamData.team_principal_id)
                .single()
            : Promise.resolve({ data: null }),
        ]);

        if (driversRes.data) setDrivers(driversRes.data);
        if (principalRes.data) setPrincipal(principalRes.data);
      }
      setLoading(false);
    };

    loadTeamDetail();
  }, [id]);

  if (loading) {
    return <div className="p-16 text-center text-gray-400">Cargando telemetría de escudería...</div>;
  }

  if (!team) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center space-y-4">
        <p className="text-gray-400">Escudería no encontrada.</p>
        <Link to="/pilotos" className="text-[#E10600] hover:underline text-sm font-bold">
          ← Volver a Pilotos y Escuderías
        </Link>
      </div>
    );
  }

  const teamColor = team.color_hex || '#E10600';
  const mainDrivers = drivers.filter((d) => d.role_in_team === 'Titular');
  const reserveDrivers = drivers.filter((d) => d.role_in_team !== 'Titular');

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-10">
      {/* Botón Volver */}
      <Link
        to="/pilotos"
        className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gray-400 hover:text-white transition"
      >
        <ArrowLeft className="h-4 w-4" /> Volver a Parrilla
      </Link>

      {/* CABECERA HERO DE LA ESCUDERÍA */}
      <section
        className="relative overflow-hidden rounded-2xl border border-[#232836] bg-[#151821] p-6 sm:p-10 shadow-2xl"
        style={{ borderTop: `4px solid ${teamColor}` }}
      >
        {/* Resplandor sutil del color del equipo */}
        <div
          className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full opacity-15 blur-3xl"
          style={{ backgroundColor: teamColor }}
        />

        <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
            {/* Logo Escudería */}
            <div className="flex h-24 w-24 sm:h-28 sm:w-28 shrink-0 items-center justify-center rounded-2xl border border-[#232836] bg-[#0B0D12] p-3 shadow-inner">
              {team.logo_url ? (
                <img
                  src={team.logo_url}
                  alt={team.name}
                  className="h-full w-full object-contain"
                />
              ) : (
                <Shield className="h-12 w-12" style={{ color: teamColor }} />
              )}
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="rounded px-2.5 py-0.5 font-display text-xs font-bold uppercase tracking-widest text-white"
                  style={{ backgroundColor: teamColor }}
                >
                  {team.division}
                </span>
                <span className="rounded border border-[#232836] bg-[#0B0D12] px-2.5 py-0.5 font-display text-xs font-bold uppercase text-gray-300">
                  Constructor Oficial
                </span>
              </div>

              <h1 className="font-display text-4xl sm:text-5xl font-black uppercase italic tracking-tight text-white">
                {team.name}
              </h1>

              {/* Datos técnicos: Sede, Año creación, Jefe de equipo */}
              <div className="pt-2 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-gray-300">
                <span className="flex items-center gap-1.5">
                  <MapPin className="h-4 w-4" style={{ color: teamColor }} />
                  <strong className="text-gray-400 font-medium">Sede:</strong>{' '}
                  {team.headquarters || 'No especificada'}
                </span>
                <span className="flex items-center gap-1.5">
                  <Calendar className="h-4 w-4" style={{ color: teamColor }} />
                  <strong className="text-gray-400 font-medium">Fundación:</strong>{' '}
                  {team.founded_year || '—'}
                </span>
                <span className="flex items-center gap-1.5">
                  <UserCheck className="h-4 w-4" style={{ color: teamColor }} />
                  <strong className="text-gray-400 font-medium">Jefe de Equipo:</strong>{' '}
                  {principal ? principal.username || principal.email.split('@')[0] : 'Vacante'}
                </span>
              </div>
            </div>
          </div>

          {/* Bloque Puntos Constructores */}
          <div className="flex lg:flex-col items-center lg:items-end justify-between rounded-xl border border-[#232836] bg-[#0B0D12] px-6 py-4">
            <span className="flex items-center gap-1.5 font-display text-xs font-bold uppercase tracking-wider text-gray-400">
              <Trophy className="h-4 w-4" style={{ color: teamColor }} /> Puntos Temporada
            </span>
            <span className="font-display text-4xl font-black text-white">
              {team.constructor_points}{' '}
              <span className="text-sm font-bold text-gray-500">PTS</span>
            </span>
          </div>
        </div>
      </section>

      {/* MONOPLAZA OFICIAL */}
      <section className="space-y-4">
        <div className="flex items-center gap-2 border-b border-[#232836] pb-3">
          <Car className="h-5 w-5" style={{ color: teamColor }} />
          <h2 className="font-display text-2xl font-black uppercase italic">
            Monoplaza <span style={{ color: teamColor }}>Oficial</span>
          </h2>
        </div>

        <div className="relative overflow-hidden rounded-2xl border border-[#232836] bg-gradient-to-b from-[#151821] to-[#0B0D12] p-6 sm:p-10 flex items-center justify-center min-h-[240px]">
          {team.car_url ? (
            <img
              src={team.car_url}
              alt={`Monoplaza ${team.name}`}
              className="max-h-80 w-full object-contain drop-shadow-[0_15px_25px_rgba(0,0,0,0.8)]"
            />
          ) : (
            <div className="text-center space-y-2 py-8">
              <Car className="mx-auto h-12 w-12 text-gray-600" />
              <p className="text-sm text-gray-500">
                Imagen del monoplaza aún no subida por la escudería.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* ALINEACIÓN DE PILOTOS TITULARES */}
      <section className="space-y-4">
        <div className="border-b border-[#232836] pb-3">
          <h2 className="font-display text-2xl font-black uppercase italic">
            Alineación de <span style={{ color: teamColor }}>Pilotos</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {mainDrivers.map((driver) => (
            <div
              key={driver.id}
              className="group relative overflow-hidden rounded-2xl border border-[#232836] bg-[#151821] p-6 flex flex-col sm:flex-row gap-6 items-center sm:items-start transition hover:border-gray-600"
              style={{ borderLeft: `5px solid ${teamColor}` }}
            >
              {/* Dorsal gigante de fondo */}
              <span className="pointer-events-none absolute right-4 bottom-1 font-display text-7xl font-black italic text-white/[0.04]">
                {driver.driver_number || ''}
              </span>

              {/* Avatar */}
              <div className="h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-[#232836] bg-[#0B0D12] flex items-center justify-center font-display text-3xl font-black text-gray-600">
                {driver.avatar_url ? (
                  <img
                    src={driver.avatar_url}
                    alt={driver.display_name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  `#${driver.driver_number || '?'}`
                )}
              </div>

              <div className="flex-1 text-center sm:text-left space-y-2">
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                  <span
                    className="rounded px-2 py-0.5 text-[10px] font-bold uppercase text-white"
                    style={{ backgroundColor: teamColor }}
                  >
                    Piloto Titular
                  </span>
                  {driver.nationality && (
                    <span className="rounded bg-[#0B0D12] border border-[#232836] px-2 py-0.5 text-[10px] font-bold uppercase text-gray-300">
                      {driver.nationality}
                    </span>
                  )}
                </div>

                <div className="flex items-baseline justify-center sm:justify-start gap-3">
                  <span
                    className="font-display text-2xl font-black"
                    style={{ color: teamColor }}
                  >
                    #{driver.driver_number || '-'}
                  </span>
                  <h3 className="font-display text-2xl font-bold text-white">
                    {driver.display_name}
                  </h3>
                </div>

                <p className="text-xs text-gray-400 leading-relaxed">
                  {driver.bio || 'Piloto titular oficial de la escudería.'}
                </p>

                <div className="pt-2">
                  <span className="font-display text-sm font-bold text-white">
                    {driver.points} <span className="text-xs font-normal text-gray-400">PTS en el campeonato</span>
                  </span>
                </div>
              </div>
            </div>
          ))}

          {mainDrivers.length === 0 && (
            <p className="col-span-full text-sm text-gray-500">
              No hay pilotos titulares asignados todavía a esta escudería.
            </p>
          )}
        </div>

        {/* Pilotos Reserva (si existen) */}
        {reserveDrivers.length > 0 && (
          <div className="pt-4 space-y-3">
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-gray-400">
              Pilotos Reserva / Probadores
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {reserveDrivers.map((res) => (
                <div
                  key={res.id}
                  className="flex items-center justify-between rounded-xl border border-[#232836] bg-[#151821] px-4 py-3"
                >
                  <div>
                    <p className="font-display font-bold text-white">
                      #{res.driver_number || '-'} {res.display_name}
                    </p>
                    <p className="text-xs text-gray-400">{res.nationality || 'Reserva'}</p>
                  </div>
                  <span className="rounded bg-gray-800 px-2 py-0.5 text-[10px] font-bold uppercase text-gray-300">
                    Reserva
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
