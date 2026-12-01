import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';

export default function LoginPage() {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    if (isRegister) {
      const { error } = await supabase.auth.signUp({ email, password });
      if (error) setMessage(error.message);
      else setMessage('Registro completado. Ya puedes iniciar sesión y esperar validación del admin.');
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setMessage('Credenciales incorrectas: ' + error.message);
      else navigate('/panel');
    }
    setLoading(false);
  };

  return (
    <div className="mx-auto flex min-h-[75vh] max-w-md items-center px-4">
      <div className="w-full rounded-2xl border border-[#232836] bg-[#151821] p-8 shadow-2xl">
        <h1 className="font-display text-3xl font-black uppercase italic text-white">
          {isRegister ? 'Crear Cuenta' : 'Acceso Paddock'}
        </h1>
        <p className="mt-1 text-sm text-gray-400">
          {isRegister
            ? 'Regístrate para que el administrador asigne tu rol en la liga.'
            : 'Inicia sesión para gestionar tu ficha, escudería o noticias.'}
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase text-gray-400 mb-1">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-[#232836] bg-[#0B0D12] px-3.5 py-2.5 text-sm text-white focus:border-[#E10600] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-gray-400 mb-1">
              Contraseña
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border border-[#232836] bg-[#0B0D12] px-3.5 py-2.5 text-sm text-white focus:border-[#E10600] focus:outline-none"
            />
          </div>

          {message && (
            <div className="rounded-lg bg-[#E10600]/15 border border-[#E10600]/40 p-3 text-xs text-red-200">
              {message}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-[#E10600] py-3 font-display text-sm font-bold uppercase tracking-wider text-white hover:bg-red-700 transition disabled:opacity-50"
          >
            {loading ? 'Procesando...' : isRegister ? 'Registrarme' : 'Entrar al Paddock'}
          </button>
        </form>

        <button
          onClick={() => {
            setIsRegister(!isRegister);
            setMessage('');
          }}
          className="mt-5 w-full text-center text-xs text-gray-400 hover:text-white"
        >
          {isRegister ? '¿Ya tienes cuenta? Inicia sesión' : '¿No tienes cuenta? Regístrate aquí'}
        </button>
      </div>
    </div>
  );
}