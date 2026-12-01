import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, Flag, User, LogOut, LogIn } from 'lucide-react';
import { supabase, Profile } from '../lib/supabase';

interface NavbarProps {
  profile: Profile | null;
}

export default function Navbar({ profile }: NavbarProps) {
  const [open, setOpen] = useState(false);
  const location = useLocation();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    window.location.href = '/';
  };

  const navLinks = [
    { name: 'Noticias', path: '/noticias' },
    { name: 'Clasificaciones', path: '/clasificaciones' },
    { name: 'Pilotos / Escuderías', path: '/pilotos' },
  ];

  const isActive = (path: string) => location.pathname === path;

  return (
    <header className="sticky top-0 z-50 border-b border-[#232836] bg-[#0B0D12]/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="flex h-9 w-9 items-center justify-center rounded bg-[#E10600] text-white shadow-lg shadow-[#E10600]/20">
            <Flag className="h-5 w-5" />
          </div>
          <span className="font-display text-2xl font-black italic tracking-wider text-white">
            F1 <span className="text-[#E10600]">UNLIMITED</span>
          </span>
        </Link>

        {/* Links Desktop */}
        <nav className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className={`font-display text-base font-bold uppercase tracking-wide transition-colors ${
                isActive(link.path)
                  ? 'text-[#E10600] border-b-2 border-[#E10600] pb-1'
                  : 'text-gray-300 hover:text-white'
              }`}
            >
              {link.name}
            </Link>
          ))}
        </nav>

        {/* Botón Derecho */}
        <div className="hidden md:flex items-center gap-3">
          {profile ? (
            <>
              <Link
                to="/panel"
                className="flex items-center gap-2 rounded bg-[#151821] border border-[#232836] px-4 py-2 text-sm font-semibold text-white hover:border-[#E10600] transition"
              >
                <User className="h-4 w-4 text-[#E10600]" />
                Área Personal
              </Link>
              <button
                onClick={handleLogout}
                title="Cerrar sesión"
                className="rounded border border-[#232836] p-2 text-gray-400 hover:text-white hover:border-red-500 transition"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className="flex items-center gap-2 rounded bg-[#E10600] px-5 py-2 font-display text-sm font-bold uppercase tracking-wider text-white hover:bg-red-700 transition"
            >
              <LogIn className="h-4 w-4" />
              Login
            </Link>
          )}
        </div>

        {/* Botón menú móvil */}
        <button
          onClick={() => setOpen(!open)}
          className="md:hidden rounded p-2 text-gray-300 hover:bg-[#151821]"
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Menú Móvil */}
      {open && (
        <div className="md:hidden border-t border-[#232836] bg-[#151821] px-4 py-4 space-y-3">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              onClick={() => setOpen(false)}
              className="block py-2 font-display text-lg font-bold uppercase text-gray-200 hover:text-[#E10600]"
            >
              {link.name}
            </Link>
          ))}
          <div className="pt-3 border-t border-[#232836]">
            {profile ? (
              <div className="flex items-center gap-3">
                <Link
                  to="/panel"
                  onClick={() => setOpen(false)}
                  className="flex-1 text-center rounded bg-[#E10600] py-2.5 font-display font-bold uppercase text-white"
                >
                  Área Personal
                </Link>
                <button
                  onClick={handleLogout}
                  className="rounded border border-[#232836] px-4 py-2.5 text-sm text-gray-300"
                >
                  Salir
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                onClick={() => setOpen(false)}
                className="block w-full text-center rounded bg-[#E10600] py-2.5 font-display font-bold uppercase text-white"
              >
                Login Pilotos / Staff
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}