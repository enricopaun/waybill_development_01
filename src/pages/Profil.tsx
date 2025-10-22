import { useState, useEffect } from 'react';
import { User, Mail, Phone, Save } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { profiles } from '../services/supabase';
import { toast } from 'sonner';

const Profil = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState('');

  useEffect(() => {
    if (user) {
      loadProfile();
    }
  }, [user]);

  const loadProfile = async () => {
    try {
      const { data, error } = await profiles.get(user?.id);
      if (error) throw error;
      if (data) {
        setFullName(data.full_name || '');
        setEmail(data.email || '');
        setPhone(data.phone || '');
      }
    } catch (error) {
      console.error('Error loading profile:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { error } = await profiles.update(user?.id, {
        full_name: fullName,
        phone: phone,
        updated_at: new Date().toISOString()
      });

      if (error) throw error;
      toast.success('Profil actualizat cu succes');
    } catch (error) {
      console.error('Error updating profile:', error);
      toast.error('Eroare la actualizarea profilului');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-100">Profil</h1>
        <p className="mt-2 text-gray-400">Gestionează informațiile contului tău</p>
      </div>

      <div className="bg-[#171717] rounded-lg border border-gray-800 p-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              <div className="flex items-center gap-2">
                <User className="h-4 w-4" />
                Nume Complet
              </div>
            </label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-4 py-2 bg-black border border-gray-700 rounded-lg text-gray-100 focus:ring-2 focus:ring-white focus:border-white"
              placeholder="Ion Popescu"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4" />
                Email
              </div>
            </label>
            <input
              type="email"
              value={email}
              disabled
              className="w-full px-4 py-2 border border-gray-700 rounded-lg bg-gray-800 text-gray-500 cursor-not-allowed"
            />
            <p className="mt-1 text-xs text-gray-500">
              Adresa de email nu poate fi modificată
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4" />
                Telefon
              </div>
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-4 py-2 bg-black border border-gray-700 rounded-lg text-gray-100 focus:ring-2 focus:ring-white focus:border-white"
              placeholder="07XX XXX XXX"
            />
          </div>

          <div className="pt-4 border-t">
            <button
              type="submit"
              disabled={loading}
              className="
                inline-flex items-center gap-2 px-6 py-3 bg-white text-black font-medium rounded-lg
                hover:bg-gray-200 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed
              "
            >
              <Save className="h-5 w-5" />
              {loading ? 'Se salvează...' : 'Salvează Modificările'}
            </button>
          </div>
        </form>
      </div>

      <div className="mt-6 bg-[#171717] rounded-lg border border-gray-800 p-6">
        <h2 className="text-lg font-semibold text-gray-100 mb-2">Informații Cont</h2>
        <div className="space-y-2 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-gray-400">Rol:</span>
            <span className="font-medium text-gray-100">Utilizator</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-gray-400">Cont creat:</span>
            <span className="font-medium text-gray-100">
              {user?.created_at ? new Date(user.created_at).toLocaleDateString('ro-RO') : '-'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profil;
