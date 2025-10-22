import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PlusCircle, Building2, ClipboardList, CheckCircle, Clock, XCircle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../services/supabase';

interface Application {
  id: string;
  company_type: string | null;
  status: string;
  current_step: number;
  created_at: string;
}

interface Business {
  id: string;
  company_name: string;
  cui: string | null;
  company_type: string;
  is_active: boolean;
}

const Dashboard = () => {
  const { user } = useAuth();
  const [applications, setApplications] = useState<Application[]>([]);
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user]);

  const fetchData = async () => {
    try {
      const [appsResult, businessesResult] = await Promise.all([
        supabase
          .from('business_applications')
          .select('*')
          .eq('user_id', user?.id)
          .order('created_at', { ascending: false })
          .limit(5),
        supabase
          .from('businesses')
          .select('*')
          .eq('user_id', user?.id)
          .order('created_at', { ascending: false })
      ]);

      if (appsResult.data) setApplications(appsResult.data);
      if (businessesResult.data) setBusinesses(businessesResult.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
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

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-100">Bun venit!</h1>
        <p className="mt-2 text-gray-400">
          Platformă completă pentru înființarea și gestionarea afacerilor în România
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-[#171717] rounded-lg p-6 border border-gray-800">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-400">Cereri Active</p>
              <p className="text-3xl font-bold text-white mt-2">
                {applications.filter(a => ['draft', 'in_progress', 'submitted'].includes(a.status)).length}
              </p>
            </div>
            <ClipboardList className="h-12 w-12 text-gray-600" />
          </div>
        </div>

        <div className="bg-[#171717] rounded-lg p-6 border border-gray-800">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-400">Firme Active</p>
              <p className="text-3xl font-bold text-white mt-2">
                {businesses.filter(b => b.is_active).length}
              </p>
            </div>
            <Building2 className="h-12 w-12 text-gray-600" />
          </div>
        </div>

        <div className="bg-[#171717] rounded-lg p-6 border border-gray-800">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-400">Total Cereri</p>
              <p className="text-3xl font-bold text-white mt-2">{applications.length}</p>
            </div>
            <CheckCircle className="h-12 w-12 text-gray-600" />
          </div>
        </div>
      </div>

      <div className="bg-[#171717] rounded-lg border border-gray-800 p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-gray-100">Acțiuni Rapide</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Link
            to="/infiinteaza"
            className="flex items-center gap-4 p-4 rounded-lg border-2 border-dashed border-gray-700 hover:border-gray-600 hover:bg-gray-800/50 transition-all group"
          >
            <div className="flex-shrink-0 w-12 h-12 bg-gray-800 rounded-lg flex items-center justify-center group-hover:bg-gray-700 transition-colors">
              <PlusCircle className="h-6 w-6 text-gray-400" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-100">Înființează o firmă nouă</h3>
              <p className="text-sm text-gray-400">Începe procesul de înființare în câțiva pași simpli</p>
            </div>
          </Link>

          <Link
            to="/cereri"
            className="flex items-center gap-4 p-4 rounded-lg border border-gray-800 hover:border-gray-700 hover:bg-gray-800/50 transition-all"
          >
            <div className="flex-shrink-0 w-12 h-12 bg-gray-800 rounded-lg flex items-center justify-center">
              <ClipboardList className="h-6 w-6 text-gray-400" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-100">Vezi cererile tale</h3>
              <p className="text-sm text-gray-400">Urmărește progresul cererilor de înființare</p>
            </div>
          </Link>
        </div>
      </div>

      {applications.length > 0 && (
        <div className="bg-[#171717] rounded-lg border border-gray-800 p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-100">Cereri Recente</h2>
            <Link to="/cereri" className="text-sm text-white hover:text-gray-300 font-medium">
              Vezi toate
            </Link>
          </div>
          <div className="space-y-3">
            {applications.map((app) => (
              <Link
                key={app.id}
                to={`/infiinteaza/${app.id}`}
                className="flex items-center justify-between p-4 rounded-lg border border-gray-800 hover:border-gray-700 hover:bg-gray-800/50 transition-all"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-gray-800 rounded-lg flex items-center justify-center">
                    <Building2 className="h-5 w-5 text-gray-400" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-100">
                      {app.company_type || 'Tip firmă neselectat'}
                    </p>
                    <p className="text-sm text-gray-400">
                      Pas {app.current_step} din 8 • {new Date(app.created_at).toLocaleDateString('ro-RO')}
                    </p>
                  </div>
                </div>
                <div>{getStatusBadge(app.status)}</div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {businesses.length > 0 && (
        <div className="bg-[#171717] rounded-lg border border-gray-800 p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-100">Firmele Tale</h2>
            <Link to="/firme" className="text-sm text-white hover:text-gray-300 font-medium">
              Vezi toate
            </Link>
          </div>
          <div className="space-y-3">
            {businesses.map((business) => (
              <div
                key={business.id}
                className="flex items-center justify-between p-4 rounded-lg border border-gray-800"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-gray-800 rounded-lg flex items-center justify-center">
                    <Building2 className="h-5 w-5 text-gray-400" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-100">{business.company_name}</p>
                    <p className="text-sm text-gray-400">
                      {business.company_type} {business.cui && `• CUI: ${business.cui}`}
                    </p>
                  </div>
                </div>
                {business.is_active && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-700">
                    <CheckCircle className="h-3 w-3" />
                    Activă
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {applications.length === 0 && businesses.length === 0 && (
        <div className="bg-[#171717] rounded-lg border-2 border-dashed border-gray-800 p-12 text-center">
          <Building2 className="h-16 w-16 text-gray-600 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-100 mb-2">Începe să construiești</h3>
          <p className="text-gray-400 mb-6">
            Nu ai încă nicio cerere de înființare. Începe procesul acum!
          </p>
          <Link
            to="/infiinteaza"
            className="inline-flex items-center gap-2 px-6 py-3 bg-white text-black font-medium rounded-lg hover:bg-gray-200 transition-colors font-medium"
          >
            <PlusCircle className="h-5 w-5" />
            Înființează prima ta firmă
          </Link>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
