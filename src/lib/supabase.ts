import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Faltan VITE_SUPABASE_URL o VITE_SUPABASE_ANON_KEY en las variables de entorno.');
}

export const supabase = createClient(supabaseUrl || '', supabaseAnonKey || '');

export type UserRole = 'admin' | 'staff' | 'team_principal' | 'driver' | 'editor' | 'viewer';

export interface Profile {
  id: string;
  email: string;
  username: string;
  role: UserRole;
  approved: boolean;
  team_id: string | null;
}