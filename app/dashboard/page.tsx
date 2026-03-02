'use client';

import React from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import { User, LogOut, PlusCircle, Activity } from 'lucide-react';

export default function DashboardPage() {
  const [profile, setProfile] = React.useState<any>(null);
  const [loading, setLoading] = React.useState(true);
  const router = useRouter();

  React.useEffect(() => {
    async function getProfile() {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        router.push('/auth');
        return;
      }

      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (data) setProfile(data);
      setLoading(false);
    }

    getProfile();
  }, [router]);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push('/auth');
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 font-sans">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 font-sans p-6">
      <header className="max-w-4xl mx-auto flex justify-between items-center mb-10">
        <div>
          <h1 className="text-2xl font-black text-gray-900">Hola, {profile?.username || 'Usuario'} 👋</h1>
          <p className="text-gray-500">¿Cómo te sientes hoy?</p>
        </div>
        <button 
          onClick={handleSignOut}
          className="p-2 text-gray-400 hover:text-red-600 transition-colors"
          title="Cerrar sesión"
        >
          <LogOut className="w-6 h-6" />
        </button>
      </header>

      <main className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Card: Registro de Estado de Ánimo */}
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 flex flex-col items-center text-center">
          <div className="bg-blue-50 p-4 rounded-2xl mb-4">
            <PlusCircle className="w-8 h-8 text-blue-600" />
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">Nuevo Registro</h2>
          <p className="text-gray-500 mb-6 text-sm">Registra tu estado emocional del día.</p>
          <button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-2xl transition-all">
            Empezar
          </button>
        </div>

        {/* Card: Mis Estadísticas (Usando mood_entries) */}
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 flex flex-col items-center text-center">
          <div className="bg-purple-50 p-4 rounded-2xl mb-4">
            <Activity className="w-8 h-8 text-purple-600" />
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">Mi Historial</h2>
          <p className="text-gray-500 mb-6 text-sm">Consulta tu evolución emocional.</p>
          <button className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 rounded-2xl transition-all">
            Ver Gráficos
          </button>
        </div>
      </main>
    </div>
  );
}
