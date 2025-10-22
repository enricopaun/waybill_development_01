import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, Clock, CheckCircle, XCircle, PlusCircle, Trash2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { applications } from '../services/supabase';
import { toast } from 'sonner';

interface Application {
  id: string;
  company_type: string | null;
  status: string;
  current_step: number;
  created_at: string;
  updated_at: string;
}

const Cereri = () => {
  const { user } = useAuth();
  const [apps, setApps] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>('all');

  useEffect(() => {
    if (user) {
      fetchApplications();
    }
  }, [user]);

  const fetchApplications = async () => {
    try {
      const { data, error } = await applications.getAll(user?.id);
      if (error) throw error;
      if (data) setApps(data);
    } catch (error) {
      console.error('Error fetching applications:', error);
      toast.error('Eroare la încărcarea cererilor');
    } finally {
      setLoading(false);
    }
  };

  const deleteApplication = async (id: string) => {
    if (!confirm('Sigur dorești să ștergi această cerere?')) return;

    try {
      const { error } = await applications.delete(id);
      if (error) throw error;
      setApps(apps.filter(a => a.id !== id));
      toast.success('Cerere ștearsă');
    } catch (error) {
      console.error('Error deleting application:', error);
      toast.error('Eroare la ștergere');
    }
  };

  const getStatusBadge = (status: string) => {
    const badges = {
      draft: { label: 'Draft', color: 'bg-gray-100 text-gray-700', icon: Clock },
      in_progress: { label: 'În procesare', color: 'bg-blue-100 text-blue-700', icon: Clock },
      submitted: { label: 'Trimisă', color: 'bg-yellow-100 text-yellow-700', icon: Clock },
      completed: { label: 'Finalizată', color: 'bg-green-100 text-green-700', icon: CheckCircle },
      rejected: { label: 'Respinsă', color: 'bg-red-100 text-red-700', icon: XCircle }
    };

    const badge = badges[status as keyof typeof badges] || badges.draft;
    const Icon = badge.icon;

    return (
      <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${badge.color}`}>
        <Icon className="h-3 w-3" />
        {badge.label}
      </span>
    );
  };

  const filteredApps = filter === 'all' ? apps : apps.filter(a => a.status === filter);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-100">Cererile Mele</h1>
          <p className="mt-2 text-gray-400">Urmărește progresul cererilor de înființare</p>
        </div>
        <Link
          to="/infiinteaza"
          className="inline-flex items-center gap-2 px-4 py-2 bg-white text-black font-medium rounded-lg hover:bg-gray-200"
        >
          <PlusCircle className="h-5 w-5" />
          Cerere Nouă
        </Link>
      </div>

      <div className="flex gap-2">
        {[
          { value: 'all', label: 'Toate' },
          { value: 'draft', label: 'Draft' },
          { value: 'submitted', label: 'Trimise' },
          { value: 'completed', label: 'Finalizate' }
        ].map(f => (
          <button
            key={f.value}
            onClick={() => setFilter(f.value)}
            className={`
              px-4 py-2 rounded-lg font-medium text-sm transition-colors
              ${filter === f.value
                ? 'bg-white text-black font-medium'
                : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
              }
            `}
          >
            {f.label}
          </button>
        ))}
      </div>

      {filteredApps.length === 0 ? (
        <div className="bg-[#171717] rounded-lg border-2 border-dashed border-gray-800 p-12 text-center">
          <Building2 className="h-16 w-16 text-gray-600 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-100 mb-2">
            {filter === 'all' ? 'Nicio cerere' : `Nicio cerere ${filter}`}
          </h3>
          <p className="text-gray-400 mb-6">
            Începe procesul de înființare a primei tale firme
          </p>
          <Link
            to="/infiinteaza"
            className="inline-flex items-center gap-2 px-6 py-3 bg-white text-black font-medium rounded-lg hover:bg-gray-200"
          >
            <PlusCircle className="h-5 w-5" />
            Înființează Firmă
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filteredApps.map((app) => (
            <div
              key={app.id}
              className="bg-[#171717] rounded-lg border border-gray-800 p-6 hover:border-gray-700 transition-colors"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-4 flex-1">
                  <div className="w-12 h-12 bg-gray-800 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Building2 className="h-6 w-6 text-gray-400" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-semibold text-gray-100">
                        {app.company_type || 'Tip firmă neselectat'}
                      </h3>
                      {getStatusBadge(app.status)}
                    </div>
                    <p className="text-sm text-gray-400 mb-3">
                      Pas {app.current_step} din 8 completat
                    </p>
                    <div className="w-full bg-gray-800 rounded-full h-2">
                      <div
                        className="bg-white h-2 rounded-full transition-all"
                        style={{ width: `${(app.current_step / 8) * 100}%` }}
                      />
                    </div>
                    <p className="text-xs text-gray-500 mt-2">
                      Creat: {new Date(app.created_at).toLocaleDateString('ro-RO')}
                      {' • '}
                      Actualizat: {new Date(app.updated_at).toLocaleDateString('ro-RO')}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {app.status === 'draft' && (
                    <Link
                      to={`/infiinteaza/${app.id}`}
                      className="px-4 py-2 bg-white text-black font-medium rounded-lg hover:bg-gray-200 text-sm font-medium"
                    >
                      Continuă
                    </Link>
                  )}
                  {app.status === 'draft' && (
                    <button
                      onClick={() => deleteApplication(app.id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                      title="Șterge cererea"
                    >
                      <Trash2 className="h-5 w-5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Cereri;
