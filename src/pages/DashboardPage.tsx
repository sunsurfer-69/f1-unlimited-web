import { useEffect, useState } from 'react';
import { Upload, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';
import { supabase, Profile, UserRole } from '../lib/supabase';

export default function DashboardPage({ profile }: { profile: Profile | null }) {
  const [tab, setTab] = useState<string>('');
  const [feedback, setFeedback] = useState('');
  const [uploading, setUploading] = useState(false);

  // Estados de datos
  const [myDriver, setMyDriver] = useState<any>(null);
  const [myTeam, setMyTeam] = useState<any>(null);
  const [teamDrivers, setTeamDrivers] = useState<any[]>([]);
  const [newsList, setNewsList] = useState<any[]>([]);
  const [allProfiles, setAllProfiles] = useState<any[]>([]);
  const [allTeams, setAllTeams] = useState<any[]>([]);
  const [allDrivers, setAllDrivers] = useState<any[]>([]);
  const [allRaces, setAllRaces] = useState<any[]>([]);

  // Edición de escudería seleccionada en Gestión Deportiva (Staff/Admin)
  const [editingTeam, setEditingTeam] = useState<any>(null);

  // Formularios
  const [newsForm, setNewsForm] = useState({ title: '', summary: '', cover_url: '', content: '' });
  const [newTeam, setNewTeam] = useState({
    name: '',
    division: 'División 1',
    color_hex: '#E10600',
    founded_year: '',
    headquarters: '',
    team_principal_id: '',
    logo_url: '',
    car_url: '',
  });
  const [newRace, setNewRace] = useState({
    round_number: 1,
    division: 'División 1',
    grand_prix: '',
    circuit: '',
    race_date: '',
  });
  const [newDriver, setNewDriver] = useState({
    display_name: '',
    driver_number: 1,
    team_id: '',
    division: 'División 1',
    role_in_team: 'Titular',
  });

  useEffect(() => {
    if (!profile || !profile.approved) return;

    if (profile.role === 'driver') setTab('driver');
    else if (profile.role === 'team_principal') setTab('team');
    else if (profile.role === 'editor') setTab('editor');
    else if (profile.role === 'staff' || profile.role === 'admin') setTab('sport');

    loadRoleData();
  }, [profile]);

  const loadRoleData = async () => {
    if (!profile) return;

    if (profile.role === 'driver') {
      const { data } = await supabase.from('drivers').select('*').eq('user_id', profile.id).single();
      if (data) setMyDriver(data);
    }

    if (profile.role === 'team_principal' && profile.team_id) {
      const [tRes, dRes] = await Promise.all([
        supabase.from('teams').select('*').eq('id', profile.team_id).single(),
        supabase.from('drivers').select('*').eq('team_id', profile.team_id),
      ]);
      if (tRes.data) setMyTeam(tRes.data);
      if (dRes.data) setTeamDrivers(dRes.data);
    }

    if (['editor', 'staff', 'admin'].includes(profile.role)) {
      const { data } = await supabase
        .from('news')
        .select('*')
        .order('created_at', { ascending: false });
      if (data) setNewsList(data);
    }

    if (['staff', 'admin'].includes(profile.role)) {
      const [tRes, dRes, rRes, pRes] = await Promise.all([
        supabase.from('teams').select('*').order('division'),
        supabase.from('drivers').select('*').order('points', { ascending: false }),
        supabase.from('races').select('*').order('round_number'),
        supabase.from('profiles').select('*').order('created_at'),
      ]);
      if (tRes.data) setAllTeams(tRes.data);
      if (dRes.data) setAllDrivers(dRes.data);
      if (rRes.data) setAllRaces(rRes.data);
      if (pRes.data) setAllProfiles(pRes.data);
    }
  };

  if (!profile) {
    return (
      <div className="p-10 text-center text-gray-400">Debes iniciar sesión para acceder al panel.</div>
    );
  }

  if (!profile.approved || profile.role === 'viewer') {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="rounded-2xl border border-[#232836] bg-[#151821] p-8">
          <h2 className="font-display text-2xl font-black uppercase text-white">
            Cuenta Pendiente de Validación
          </h2>
          <p className="mt-3 text-sm text-gray-300">
            Tu cuenta está registrada. Un administrador debe aprobar tu perfil y asignarte tu rol en la liga.
          </p>
        </div>
      </div>
    );
  }

  const notify = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(''), 3500);
  };

  // --- SUBIDA DE IMÁGENES AL BUCKET team-assets ---
  const uploadTeamAsset = async (file: File, folder: 'logos' | 'cars'): Promise<string | null> => {
    setUploading(true);
    const ext = file.name.split('.').pop();
    const fileName = `${folder}/${Date.now()}-${Math.random().toString(36).substring(2, 8)}.${ext}`;

    const { error } = await supabase.storage.from('team-assets').upload(fileName, file, {
      upsert: true,
    });

    setUploading(false);
    if (error) {
      notify('Error al subir imagen: ' + error.message);
      return null;
    }

    const { data } = supabase.storage.from('team-assets').getPublicUrl(fileName);
    return data.publicUrl;
  };

  // Candidatos válidos para Jefe de Equipo (pilotos o jefes de equipo registrados)
  const eligiblePrincipals = allProfiles.filter(
    (p) => p.role === 'driver' || p.role === 'team_principal'
  );

  // --- ACCIONES ---
  const saveDriverProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!myDriver) return;
    await supabase
      .from('drivers')
      .update({
        display_name: myDriver.display_name,
        driver_number: Number(myDriver.driver_number),
        nationality: myDriver.nationality,
        bio: myDriver.bio,
        avatar_url: myDriver.avatar_url,
      })
      .eq('id', myDriver.id);
    notify('Ficha de piloto actualizada correctamente.');
  };

  const saveTeamInfo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!myTeam) return;
    await supabase
      .from('teams')
      .update({
        name: myTeam.name,
        color_hex: myTeam.color_hex,
        logo_url: myTeam.logo_url,
        car_url: myTeam.car_url,
        founded_year: myTeam.founded_year ? Number(myTeam.founded_year) : null,
        headquarters: myTeam.headquarters,
      })
      .eq('id', myTeam.id);
    notify('Datos de escudería guardados.');
  };

  const saveEditedTeamAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTeam) return;
    await supabase
      .from('teams')
      .update({
        name: editingTeam.name,
        division: editingTeam.division,
        color_hex: editingTeam.color_hex,
        logo_url: editingTeam.logo_url,
        car_url: editingTeam.car_url,
        founded_year: editingTeam.founded_year ? Number(editingTeam.founded_year) : null,
        headquarters: editingTeam.headquarters,
        team_principal_id: editingTeam.team_principal_id || null,
        constructor_points: Number(editingTeam.constructor_points || 0),
      })
      .eq('id', editingTeam.id);

    // Si se asignó un jefe de equipo, vinculamos también su profile.team_id
    if (editingTeam.team_principal_id) {
      await supabase
        .from('profiles')
        .update({ team_id: editingTeam.id })
        .eq('id', editingTeam.team_principal_id);
    }

    setEditingTeam(null);
    loadRoleData();
    notify('Escudería actualizada correctamente.');
  };

  const updateTeamDriver = async (driverId: string, field: string, value: any) => {
    await supabase.from('drivers').update({ [field]: value }).eq('id', driverId);
    loadRoleData();
    notify('Alineación actualizada.');
  };

  const submitNews = async (status: 'draft' | 'pending_review') => {
    if (!newsForm.title || !newsForm.content) return;
    await supabase.from('news').insert({
      ...newsForm,
      author_id: profile.id,
      status,
    });
    setNewsForm({ title: '', summary: '', cover_url: '', content: '' });
    loadRoleData();
    notify(status === 'draft' ? 'Borrador guardado.' : 'Noticia enviada a revisión.');
  };

  const moderateNews = async (id: string, status: 'published' | 'rejected') => {
    await supabase.from('news').update({ status }).eq('id', id);
    loadRoleData();
    notify(`Noticia marcada como ${status}.`);
  };

  const updateProfileAdmin = async (id: string, updates: Partial<Profile>) => {
    await supabase.from('profiles').update(updates).eq('id', id);
    loadRoleData();
    notify('Permisos de usuario actualizados.');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#232836] pb-4">
        <div>
          <h1 className="font-display text-3xl font-black uppercase italic">
            Área Personal · <span className="text-[#E10600]">{profile.role}</span>
          </h1>
          <p className="text-xs text-gray-400">{profile.email}</p>
        </div>

        {/* Pestañas dinámicas */}
        <div className="flex flex-wrap gap-2">
          {profile.role === 'driver' && (
            <button onClick={() => setTab('driver')} className={`px-4 py-2 rounded font-display text-xs font-bold uppercase ${tab === 'driver' ? 'bg-[#E10600]' : 'bg-[#151821]'}`}>
              Mi Ficha de Piloto
            </button>
          )}
          {profile.role === 'team_principal' && (
            <button onClick={() => setTab('team')} className={`px-4 py-2 rounded font-display text-xs font-bold uppercase ${tab === 'team' ? 'bg-[#E10600]' : 'bg-[#151821]'}`}>
              Mi Escudería
            </button>
          )}
          {['editor', 'staff', 'admin'].includes(profile.role) && (
            <button onClick={() => setTab('editor')} className={`px-4 py-2 rounded font-display text-xs font-bold uppercase ${tab === 'editor' ? 'bg-[#E10600]' : 'bg-[#151821]'}`}>
              Redacción Noticias
            </button>
          )}
          {['staff', 'admin'].includes(profile.role) && (
            <>
              <button onClick={() => setTab('sport')} className={`px-4 py-2 rounded font-display text-xs font-bold uppercase ${tab === 'sport' ? 'bg-[#E10600]' : 'bg-[#151821]'}`}>
                Escuderías y Deportes
              </button>
              <button onClick={() => setTab('moderation')} className={`px-4 py-2 rounded font-display text-xs font-bold uppercase ${tab === 'moderation' ? 'bg-[#E10600]' : 'bg-[#151821]'}`}>
                Moderación Noticias
              </button>
            </>
          )}
          {profile.role === 'admin' && (
            <button onClick={() => setTab('users')} className={`px-4 py-2 rounded font-display text-xs font-bold uppercase ${tab === 'users' ? 'bg-[#E10600]' : 'bg-[#151821]'}`}>
              Usuarios y Permisos
            </button>
          )}
        </div>
      </div>

      {feedback && (
        <div className="rounded-lg bg-emerald-500/20 border border-emerald-500/40 px-4 py-3 text-sm text-emerald-200">
          {feedback}
        </div>
      )}

      {/* 1. TAB PILOTO */}
      {tab === 'driver' && (
        <div className="max-w-xl rounded-xl border border-[#232836] bg-[#151821] p-6">
          {myDriver ? (
            <form onSubmit={saveDriverProfile} className="space-y-4">
              <h2 className="font-display text-xl font-bold uppercase">Editar Mi Ficha</h2>
              <input
                placeholder="Nombre en pista"
                value={myDriver.display_name || ''}
                onChange={(e) => setMyDriver({ ...myDriver, display_name: e.target.value })}
                className="w-full rounded border border-[#232836] bg-[#0B0D12] p-2.5 text-sm"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="number"
                  placeholder="Dorsal"
                  value={myDriver.driver_number || ''}
                  onChange={(e) => setMyDriver({ ...myDriver, driver_number: e.target.value })}
                  className="rounded border border-[#232836] bg-[#0B0D12] p-2.5 text-sm"
                />
                <input
                  placeholder="Nacionalidad (ej. ES)"
                  value={myDriver.nationality || ''}
                  onChange={(e) => setMyDriver({ ...myDriver, nationality: e.target.value })}
                  className="rounded border border-[#232836] bg-[#0B0D12] p-2.5 text-sm"
                />
              </div>
              <input
                placeholder="URL de Avatar / Foto"
                value={myDriver.avatar_url || ''}
                onChange={(e) => setMyDriver({ ...myDriver, avatar_url: e.target.value })}
                className="w-full rounded border border-[#232836] bg-[#0B0D12] p-2.5 text-sm"
              />
              <textarea
                placeholder="Biografía corta"
                rows={3}
                value={myDriver.bio || ''}
                onChange={(e) => setMyDriver({ ...myDriver, bio: e.target.value })}
                className="w-full rounded border border-[#232836] bg-[#0B0D12] p-2.5 text-sm"
              />
              <button type="submit" className="rounded bg-[#E10600] px-5 py-2.5 font-display text-sm font-bold uppercase">
                Guardar Cambios
              </button>
            </form>
          ) : (
            <p className="text-sm text-gray-400">
              Tu usuario aún no está vinculado a ninguna ficha de piloto. Pídelo a un administrador.
            </p>
          )}
        </div>
      )}

      {/* 2. TAB JEFE DE EQUIPO */}
      {tab === 'team' && (
        <div className="space-y-6">
          {myTeam ? (
            <>
              <form onSubmit={saveTeamInfo} className="max-w-2xl rounded-xl border border-[#232836] bg-[#151821] p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-xl font-bold uppercase">Ficha de {myTeam.name}</h2>
                  <Link
                    to={`/escuderia/${myTeam.id}`}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#E10600] hover:underline"
                  >
                    Ver página pública <ExternalLink className="h-3.5 w-3.5" />
                  </Link>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">Nombre Escudería</label>
                    <input
                      value={myTeam.name}
                      onChange={(e) => setMyTeam({ ...myTeam, name: e.target.value })}
                      className="w-full rounded border border-[#232836] bg-[#0B0D12] p-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">Color Oficial</label>
                    <input
                      type="color"
                      value={myTeam.color_hex || '#E10600'}
                      onChange={(e) => setMyTeam({ ...myTeam, color_hex: e.target.value })}
                      className="h-10 w-full rounded border border-[#232836] bg-[#0B0D12] p-1"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">Año de Creación</label>
                    <input
                      type="number"
                      placeholder="Ej. 2024"
                      value={myTeam.founded_year || ''}
                      onChange={(e) => setMyTeam({ ...myTeam, founded_year: e.target.value })}
                      className="w-full rounded border border-[#232836] bg-[#0B0D12] p-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">Sede</label>
                    <input
                      placeholder="Ej. Madrid, España"
                      value={myTeam.headquarters || ''}
                      onChange={(e) => setMyTeam({ ...myTeam, headquarters: e.target.value })}
                      className="w-full rounded border border-[#232836] bg-[#0B0D12] p-2.5 text-sm"
                    />
                  </div>
                </div>

                {/* Subida Logo */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <div className="rounded-lg border border-[#232836] bg-[#0B0D12] p-3 space-y-2">
                    <label className="block text-xs font-bold uppercase text-gray-400">Logo Escudería</label>
                    {myTeam.logo_url && (
                      <img src={myTeam.logo_url} alt="Logo" className="h-14 object-contain" />
                    )}
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded bg-[#151821] border border-[#232836] px-3 py-1.5 text-xs font-semibold hover:border-[#E10600]">
                      <Upload className="h-3.5 w-3.5" /> {uploading ? 'Subiendo...' : 'Subir Logo'}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          const url = await uploadTeamAsset(file, 'logos');
                          if (url) setMyTeam({ ...myTeam, logo_url: url });
                        }}
                      />
                    </label>
                  </div>

                  {/* Subida Foto Coche */}
                  <div className="rounded-lg border border-[#232836] bg-[#0B0D12] p-3 space-y-2">
                    <label className="block text-xs font-bold uppercase text-gray-400">Foto del Coche</label>
                    {myTeam.car_url && (
                      <img src={myTeam.car_url} alt="Coche" className="h-14 object-contain" />
                    )}
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded bg-[#151821] border border-[#232836] px-3 py-1.5 text-xs font-semibold hover:border-[#E10600]">
                      <Upload className="h-3.5 w-3.5" /> {uploading ? 'Subiendo...' : 'Subir Monoplaza'}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          const url = await uploadTeamAsset(file, 'cars');
                          if (url) setMyTeam({ ...myTeam, car_url: url });
                        }}
                      />
                    </label>
                  </div>
                </div>

                <button type="submit" disabled={uploading} className="rounded bg-[#E10600] px-5 py-2.5 font-display text-xs font-bold uppercase">
                  Guardar Ficha de Escudería
                </button>
              </form>

              <div className="rounded-xl border border-[#232836] bg-[#151821] p-6 space-y-3">
                <h3 className="font-display text-lg font-bold uppercase">Pilotos de mi Escudería</h3>
                {teamDrivers.map((d) => (
                  <div key={d.id} className="flex flex-wrap items-center justify-between gap-3 rounded bg-[#0B0D12] p-3 border border-[#232836]">
                    <span className="font-semibold text-sm">{d.display_name} (#{d.driver_number})</span>
                    <select
                      value={d.role_in_team}
                      onChange={(e) => updateTeamDriver(d.id, 'role_in_team', e.target.value)}
                      className="rounded border border-[#232836] bg-[#151821] px-3 py-1.5 text-xs"
                    >
                      <option value="Titular">Titular</option>
                      <option value="Reserva">Reserva</option>
                    </select>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <p className="text-sm text-gray-400">No tienes una escudería asignada todavía.</p>
          )}
        </div>
      )}

      {/* 3. TAB REDACCIÓN */}
      {tab === 'editor' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-xl border border-[#232836] bg-[#151821] p-6 space-y-4">
            <h2 className="font-display text-xl font-bold uppercase">Nueva Noticia</h2>
            <input
              placeholder="Titular"
              value={newsForm.title}
              onChange={(e) => setNewsForm({ ...newsForm, title: e.target.value })}
              className="w-full rounded border border-[#232836] bg-[#0B0D12] p-2.5 text-sm"
            />
            <input
              placeholder="Resumen corto"
              value={newsForm.summary}
              onChange={(e) => setNewsForm({ ...newsForm, summary: e.target.value })}
              className="w-full rounded border border-[#232836] bg-[#0B0D12] p-2.5 text-sm"
            />
            <input
              placeholder="URL imagen de portada"
              value={newsForm.cover_url}
              onChange={(e) => setNewsForm({ ...newsForm, cover_url: e.target.value })}
              className="w-full rounded border border-[#232836] bg-[#0B0D12] p-2.5 text-sm"
            />
            <textarea
              placeholder="Cuerpo de la noticia..."
              rows={6}
              value={newsForm.content}
              onChange={(e) => setNewsForm({ ...newsForm, content: e.target.value })}
              className="w-full rounded border border-[#232836] bg-[#0B0D12] p-2.5 text-sm"
            />
            <div className="flex gap-3">
              <button onClick={() => submitNews('draft')} className="rounded border border-[#232836] px-4 py-2 text-xs font-bold uppercase">
                Guardar Borrador
              </button>
              <button onClick={() => submitNews('pending_review')} className="rounded bg-[#E10600] px-4 py-2 text-xs font-bold uppercase">
                Enviar a Validación
              </button>
            </div>
          </div>

          <div className="rounded-xl border border-[#232836] bg-[#151821] p-6 space-y-3">
            <h2 className="font-display text-xl font-bold uppercase">Mis Envíos</h2>
            {newsList
              .filter((n) => n.author_id === profile.id)
              .map((n) => (
                <div key={n.id} className="flex items-center justify-between rounded bg-[#0B0D12] p-3 border border-[#232836]">
                  <span className="text-sm font-medium">{n.title}</span>
                  <span className="rounded bg-gray-800 px-2 py-1 text-[10px] uppercase font-bold">
                    {n.status}
                  </span>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* 4. TAB MODERACIÓN NOTICIAS (STAFF / ADMIN) */}
      {tab === 'moderation' && (
        <div className="rounded-xl border border-[#232836] bg-[#151821] p-6 space-y-4">
          <h2 className="font-display text-xl font-bold uppercase">Moderación de Noticias</h2>
          {newsList.map((n) => (
            <div key={n.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded bg-[#0B0D12] p-4 border border-[#232836]">
              <div>
                <span className="text-[10px] font-bold uppercase text-[#E10600]">{n.status}</span>
                <h3 className="font-bold text-white">{n.title}</h3>
                <p className="text-xs text-gray-400">{n.summary}</p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => moderateNews(n.id, 'published')}
                  className="rounded bg-emerald-600 px-3 py-1.5 text-xs font-bold uppercase text-white"
                >
                  Aprobar y Publicar
                </button>
                <button
                  onClick={() => moderateNews(n.id, 'rejected')}
                  className="rounded bg-red-900/60 px-3 py-1.5 text-xs font-bold uppercase text-red-200"
                >
                  Rechazar
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 5. TAB ESCUDERÍAS Y GESTIÓN DEPORTIVA (STAFF / ADMIN) */}
      {tab === 'sport' && (
        <div className="space-y-8">
          {/* CREACIÓN Y EDICIÓN COMPLETA DE ESCUDERÍAS */}
          <div className="rounded-xl border border-[#232836] bg-[#151821] p-6 space-y-6">
            <h2 className="font-display text-xl font-bold uppercase">
              Gestión de Escuderías (Logo, Coche, Sede, Año y Jefe de Equipo)
            </h2>

            {/* Formulario Crear Nueva Escudería */}
            <div className="rounded-xl border border-[#232836] bg-[#0B0D12] p-4 space-y-4">
              <h3 className="font-display text-sm font-bold uppercase text-gray-300">
                Crear Nueva Escudería
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                <input
                  placeholder="Nombre escudería"
                  value={newTeam.name}
                  onChange={(e) => setNewTeam({ ...newTeam, name: e.target.value })}
                  className="rounded border border-[#232836] bg-[#151821] p-2 text-xs"
                />
                <select
                  value={newTeam.division}
                  onChange={(e) => setNewTeam({ ...newTeam, division: e.target.value })}
                  className="rounded border border-[#232836] bg-[#151821] p-2 text-xs"
                >
                  <option>División 1</option>
                  <option>División 2</option>
                </select>
                <input
                  type="number"
                  placeholder="Año creación (ej. 2024)"
                  value={newTeam.founded_year}
                  onChange={(e) => setNewTeam({ ...newTeam, founded_year: e.target.value })}
                  className="rounded border border-[#232836] bg-[#151821] p-2 text-xs"
                />
                <input
                  placeholder="Sede (ej. Madrid)"
                  value={newTeam.headquarters}
                  onChange={(e) => setNewTeam({ ...newTeam, headquarters: e.target.value })}
                  className="rounded border border-[#232836] bg-[#151821] p-2 text-xs"
                />
                <select
                  value={newTeam.team_principal_id}
                  onChange={(e) => setNewTeam({ ...newTeam, team_principal_id: e.target.value })}
                  className="rounded border border-[#232836] bg-[#151821] p-2 text-xs"
                >
                  <option value="">Jefe de Equipo (Opcional)</option>
                  {eligiblePrincipals.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.email} ({p.role})
                    </option>
                  ))}
                </select>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={newTeam.color_hex}
                    onChange={(e) => setNewTeam({ ...newTeam, color_hex: e.target.value })}
                    className="h-8 w-10 rounded bg-transparent"
                  />
                  <button
                    onClick={async () => {
                      if (!newTeam.name) return;
                      const { data } = await supabase
                        .from('teams')
                        .insert({
                          name: newTeam.name,
                          division: newTeam.division,
                          color_hex: newTeam.color_hex,
                          founded_year: newTeam.founded_year ? Number(newTeam.founded_year) : null,
                          headquarters: newTeam.headquarters || null,
                          team_principal_id: newTeam.team_principal_id || null,
                          logo_url: newTeam.logo_url || null,
                          car_url: newTeam.car_url || null,
                        })
                        .select()
                        .single();

                      if (data && newTeam.team_principal_id) {
                        await supabase
                          .from('profiles')
                          .update({ team_id: data.id })
                          .eq('id', newTeam.team_principal_id);
                      }

                      setNewTeam({
                        name: '',
                        division: 'División 1',
                        color_hex: '#E10600',
                        founded_year: '',
                        headquarters: '',
                        team_principal_id: '',
                        logo_url: '',
                        car_url: '',
                      });
                      loadRoleData();
                      notify('Escudería creada.');
                    }}
                    className="flex-1 rounded bg-[#E10600] py-2 text-xs font-bold uppercase"
                  >
                    Crear
                  </button>
                </div>
              </div>

              {/* Subida rápida Logo y Coche al crear */}
              <div className="flex flex-wrap items-center gap-4 text-xs">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded border border-[#232836] bg-[#151821] px-3 py-1.5 hover:border-[#E10600]">
                  <Upload className="h-3.5 w-3.5" />
                  {newTeam.logo_url ? 'Logo cargado ✓' : 'Subir Logo'}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const url = await uploadTeamAsset(file, 'logos');
                      if (url) setNewTeam({ ...newTeam, logo_url: url });
                    }}
                  />
                </label>

                <label className="inline-flex cursor-pointer items-center gap-2 rounded border border-[#232836] bg-[#151821] px-3 py-1.5 hover:border-[#E10600]">
                  <Upload className="h-3.5 w-3.5" />
                  {newTeam.car_url ? 'Foto coche cargada ✓' : 'Subir Foto Coche'}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const url = await uploadTeamAsset(file, 'cars');
                      if (url) setNewTeam({ ...newTeam, car_url: url });
                    }}
                  />
                </label>
              </div>
            </div>

            {/* Modal / Bloque de Edición de Escudería existente */}
            {editingTeam && (
              <form
                onSubmit={saveEditedTeamAdmin}
                className="rounded-xl border border-[#E10600] bg-[#0B0D12] p-5 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-base font-bold uppercase text-[#E10600]">
                    Editando: {editingTeam.name}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setEditingTeam(null)}
                    className="text-xs text-gray-400 hover:text-white"
                  >
                    Cancelar
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] text-gray-400 mb-1">Nombre</label>
                    <input
                      value={editingTeam.name}
                      onChange={(e) => setEditingTeam({ ...editingTeam, name: e.target.value })}
                      className="w-full rounded border border-[#232836] bg-[#151821] p-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-gray-400 mb-1">División</label>
                    <select
                      value={editingTeam.division}
                      onChange={(e) => setEditingTeam({ ...editingTeam, division: e.target.value })}
                      className="w-full rounded border border-[#232836] bg-[#151821] p-2 text-xs"
                    >
                      <option>División 1</option>
                      <option>División 2</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] text-gray-400 mb-1">Puntos Constructor</label>
                    <input
                      type="number"
                      value={editingTeam.constructor_points}
                      onChange={(e) =>
                        setEditingTeam({ ...editingTeam, constructor_points: e.target.value })
                      }
                      className="w-full rounded border border-[#232836] bg-[#151821] p-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-gray-400 mb-1">Año Creación</label>
                    <input
                      type="number"
                      value={editingTeam.founded_year || ''}
                      onChange={(e) =>
                        setEditingTeam({ ...editingTeam, founded_year: e.target.value })
                      }
                      className="w-full rounded border border-[#232836] bg-[#151821] p-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-gray-400 mb-1">Sede</label>
                    <input
                      value={editingTeam.headquarters || ''}
                      onChange={(e) =>
                        setEditingTeam({ ...editingTeam, headquarters: e.target.value })
                      }
                      className="w-full rounded border border-[#232836] bg-[#151821] p-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-gray-400 mb-1">
                      Jefe de Equipo (Piloto o Jefe registrado)
                    </label>
                    <select
                      value={editingTeam.team_principal_id || ''}
                      onChange={(e) =>
                        setEditingTeam({ ...editingTeam, team_principal_id: e.target.value })
                      }
                      className="w-full rounded border border-[#232836] bg-[#151821] p-2 text-xs"
                    >
                      <option value="">Sin Jefe de Equipo</option>
                      {eligiblePrincipals.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.email} ({p.role})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-4 pt-2 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="text-gray-400">Color:</span>
                    <input
                      type="color"
                      value={editingTeam.color_hex || '#E10600'}
                      onChange={(e) =>
                        setEditingTeam({ ...editingTeam, color_hex: e.target.value })
                      }
                      className="h-8 w-12 bg-transparent"
                    />
                  </div>

                  <label className="inline-flex cursor-pointer items-center gap-2 rounded border border-[#232836] bg-[#151821] px-3 py-1.5 hover:border-[#E10600]">
                    <Upload className="h-3.5 w-3.5" />
                    {editingTeam.logo_url ? 'Cambiar Logo' : 'Subir Logo'}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const url = await uploadTeamAsset(file, 'logos');
                        if (url) setEditingTeam({ ...editingTeam, logo_url: url });
                      }}
                    />
                  </label>

                  <label className="inline-flex cursor-pointer items-center gap-2 rounded border border-[#232836] bg-[#151821] px-3 py-1.5 hover:border-[#E10600]">
                    <Upload className="h-3.5 w-3.5" />
                    {editingTeam.car_url ? 'Cambiar Foto Coche' : 'Subir Foto Coche'}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const url = await uploadTeamAsset(file, 'cars');
                        if (url) setEditingTeam({ ...editingTeam, car_url: url });
                      }}
                    />
                  </label>

                  <button
                    type="submit"
                    disabled={uploading}
                    className="ml-auto rounded bg-[#E10600] px-5 py-2 font-bold uppercase text-white"
                  >
                    {uploading ? 'Subiendo archivo...' : 'Guardar Cambios'}
                  </button>
                </div>
              </form>
            )}

            {/* Listado de escuderías */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {allTeams.map((t) => (
                <div
                  key={t.id}
                  className="flex items-center justify-between rounded-lg bg-[#0B0D12] p-3.5 border border-[#232836]"
                  style={{ borderLeft: `4px solid ${t.color_hex || '#E10600'}` }}
                >
                  <div className="flex items-center gap-3">
                    {t.logo_url && (
                      <img src={t.logo_url} alt={t.name} className="h-8 w-8 object-contain" />
                    )}
                    <div>
                      <p className="font-bold text-sm text-white">
                        {t.name}{' '}
                        <span className="text-xs font-normal text-gray-400">({t.division})</span>
                      </p>
                      <p className="text-[11px] text-gray-500">
                        {t.headquarters || 'Sin sede'} · {t.founded_year || 'Año N/D'} ·{' '}
                        {t.constructor_points} PTS
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Link
                      to={`/escuderia/${t.id}`}
                      className="rounded border border-[#232836] p-1.5 text-gray-400 hover:text-white"
                      title="Ver página"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </Link>
                    <button
                      onClick={() => setEditingTeam(t)}
                      className="rounded bg-[#151821] border border-[#232836] px-3 py-1.5 text-xs font-bold uppercase hover:border-[#E10600]"
                    >
                      Editar Ficha
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* PILOTOS Y PUNTOS */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-xl border border-[#232836] bg-[#151821] p-6 space-y-4">
              <h2 className="font-display text-lg font-bold uppercase">Pilotos y Asignación a Escudería</h2>
              <div className="grid grid-cols-2 gap-2">
                <input
                  placeholder="Nombre piloto"
                  value={newDriver.display_name}
                  onChange={(e) => setNewDriver({ ...newDriver, display_name: e.target.value })}
                  className="rounded border border-[#232836] bg-[#0B0D12] p-2 text-xs"
                />
                <select
                  value={newDriver.team_id}
                  onChange={(e) => setNewDriver({ ...newDriver, team_id: e.target.value })}
                  className="rounded border border-[#232836] bg-[#0B0D12] p-2 text-xs"
                >
                  <option value="">Selecciona escudería</option>
                  {allTeams.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} ({t.division})
                    </option>
                  ))}
                </select>
                <select
                  value={newDriver.division}
                  onChange={(e) => setNewDriver({ ...newDriver, division: e.target.value })}
                  className="rounded border border-[#232836] bg-[#0B0D12] p-2 text-xs"
                >
                  <option>División 1</option>
                  <option>División 2</option>
                </select>
                <button
                  onClick={async () => {
                    if (!newDriver.display_name) return;
                    await supabase.from('drivers').insert({
                      ...newDriver,
                      team_id: newDriver.team_id || null,
                    });
                    setNewDriver({
                      display_name: '',
                      driver_number: 1,
                      team_id: '',
                      division: 'División 1',
                      role_in_team: 'Titular',
                    });
                    loadRoleData();
                  }}
                  className="rounded bg-[#E10600] px-3 py-2 text-xs font-bold uppercase"
                >
                  Añadir Piloto
                </button>
              </div>
              <div className="space-y-2 max-h-72 overflow-y-auto">
                {allDrivers.map((d) => (
                  <div
                    key={d.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded bg-[#0B0D12] p-2.5 text-xs"
                  >
                    <span className="font-semibold">{d.display_name}</span>
                    <div className="flex items-center gap-2">
                      <select
                        value={d.team_id || ''}
                        onChange={async (e) => {
                          await supabase
                            .from('drivers')
                            .update({ team_id: e.target.value || null })
                            .eq('id', d.id);
                          loadRoleData();
                          notify('Escudería del piloto actualizada');
                        }}
                        className="rounded border border-[#232836] bg-[#151821] p-1"
                      >
                        <option value="">Sin equipo</option>
                        {allTeams.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.name}
                          </option>
                        ))}
                      </select>
                      <input
                        type="number"
                        defaultValue={d.points}
                        onBlur={async (e) => {
                          await supabase
                            .from('drivers')
                            .update({ points: Number(e.target.value) })
                            .eq('id', d.id);
                          notify('Puntos de piloto actualizados');
                        }}
                        className="w-16 rounded border border-[#232836] bg-[#151821] p-1 text-right"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* CALENDARIO */}
            <div className="rounded-xl border border-[#232836] bg-[#151821] p-6 space-y-4">
              <h2 className="font-display text-lg font-bold uppercase">Calendario de Carreras</h2>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  placeholder="Ronda"
                  value={newRace.round_number}
                  onChange={(e) => setNewRace({ ...newRace, round_number: Number(e.target.value) })}
                  className="rounded border border-[#232836] bg-[#0B0D12] p-2 text-xs"
                />
                <select
                  value={newRace.division}
                  onChange={(e) => setNewRace({ ...newRace, division: e.target.value })}
                  className="rounded border border-[#232836] bg-[#0B0D12] p-2 text-xs"
                >
                  <option>División 1</option>
                  <option>División 2</option>
                </select>
                <input
                  placeholder="Gran Premio (ej. GP España)"
                  value={newRace.grand_prix}
                  onChange={(e) => setNewRace({ ...newRace, grand_prix: e.target.value })}
                  className="rounded border border-[#232836] bg-[#0B0D12] p-2 text-xs"
                />
                <input
                  placeholder="Circuito"
                  value={newRace.circuit}
                  onChange={(e) => setNewRace({ ...newRace, circuit: e.target.value })}
                  className="rounded border border-[#232836] bg-[#0B0D12] p-2 text-xs"
                />
                <input
                  type="datetime-local"
                  value={newRace.race_date}
                  onChange={(e) => setNewRace({ ...newRace, race_date: e.target.value })}
                  className="col-span-2 rounded border border-[#232836] bg-[#0B0D12] p-2 text-xs"
                />
              </div>
              <button
                onClick={async () => {
                  if (!newRace.grand_prix || !newRace.race_date) return;
                  await supabase.from('races').insert({
                    ...newRace,
                    race_date: new Date(newRace.race_date).toISOString(),
                  });
                  setNewRace({
                    round_number: 1,
                    division: 'División 1',
                    grand_prix: '',
                    circuit: '',
                    race_date: '',
                  });
                  loadRoleData();
                }}
                className="rounded bg-[#E10600] px-4 py-2 text-xs font-bold uppercase"
              >
                Añadir Carrera
              </button>

              <div className="space-y-2 max-h-56 overflow-y-auto">
                {allRaces.map((r) => (
                  <div
                    key={r.id}
                    className="flex items-center justify-between rounded bg-[#0B0D12] p-2.5 text-xs"
                  >
                    <span>
                      R{r.round_number} · {r.division} · <strong>{r.grand_prix}</strong>
                    </span>
                    <button
                      onClick={async () => {
                        const nextStatus = r.status === 'scheduled' ? 'completed' : 'scheduled';
                        await supabase.from('races').update({ status: nextStatus }).eq('id', r.id);
                        loadRoleData();
                      }}
                      className="rounded border border-[#232836] px-2.5 py-1 uppercase font-bold"
                    >
                      {r.status === 'scheduled' ? 'Marcar Finalizada' : 'Finalizada'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 6. TAB ADMIN USUARIOS Y PERMISOS */}
      {tab === 'users' && profile.role === 'admin' && (
        <div className="rounded-xl border border-[#232836] bg-[#151821] p-6 overflow-x-auto">
          <h2 className="font-display text-xl font-bold uppercase mb-4">Usuarios y Permisos</h2>
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#232836] text-gray-400 uppercase">
              <tr>
                <th className="py-2 px-3">Email</th>
                <th className="py-2 px-3">Aprobado</th>
                <th className="py-2 px-3">Rol</th>
                <th className="py-2 px-3">Escudería (Jefe Equipo)</th>
                <th className="py-2 px-3">Vincular a Piloto</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#232836]">
              {allProfiles.map((u) => {
                const linkedDriver = allDrivers.find((d) => d.user_id === u.id);
                return (
                  <tr key={u.id}>
                    <td className="py-3 px-3 font-medium text-white">{u.email}</td>
                    <td className="py-3 px-3">
                      <input
                        type="checkbox"
                        checked={u.approved}
                        onChange={(e) => updateProfileAdmin(u.id, { approved: e.target.checked })}
                      />
                    </td>
                    <td className="py-3 px-3">
                      <select
                        value={u.role}
                        onChange={(e) =>
                          updateProfileAdmin(u.id, { role: e.target.value as UserRole })
                        }
                        className="rounded border border-[#232836] bg-[#0B0D12] p-1.5"
                      >
                        <option value="viewer">viewer</option>
                        <option value="driver">driver</option>
                        <option value="team_principal">team_principal</option>
                        <option value="editor">editor</option>
                        <option value="staff">staff</option>
                        <option value="admin">admin</option>
                      </select>
                    </td>
                    <td className="py-3 px-3">
                      <select
                        value={u.team_id || ''}
                        onChange={(e) =>
                          updateProfileAdmin(u.id, { team_id: e.target.value || null })
                        }
                        className="rounded border border-[#232836] bg-[#0B0D12] p-1.5"
                      >
                        <option value="">Ninguna</option>
                        {allTeams.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.name} ({t.division})
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3 px-3">
                      <select
                        value={linkedDriver?.id || ''}
                        onChange={async (e) => {
                          if (linkedDriver) {
                            await supabase
                              .from('drivers')
                              .update({ user_id: null })
                              .eq('id', linkedDriver.id);
                          }
                          if (e.target.value) {
                            await supabase
                              .from('drivers')
                              .update({ user_id: u.id })
                              .eq('id', e.target.value);
                          }
                          loadRoleData();
                          notify('Piloto vinculado');
                        }}
                        className="rounded border border-[#232836] bg-[#0B0D12] p-1.5"
                      >
                        <option value="">Sin ficha de piloto</option>
                        {allDrivers.map((d) => (
                          <option key={d.id} value={d.id}>
                            {d.display_name} ({d.division})
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
