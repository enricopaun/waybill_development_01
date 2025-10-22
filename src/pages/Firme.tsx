import { useEffect, useState } from 'react';
import { Building2, CheckCircle, Calendar } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { businesses } from '../services/supabase';
import { toast } from 'sonner';

interface Business {
  id: string;
  company_name: string;
  cui: string | null;
  registration_number: string | null;
  company_type: string;
  tax_regime: string;
  is_micro: boolean;
  capital_amount: number;
  headquarters_address: string;
  registration_date: string | null;
  is_active: boolean;
  created_at: string;
}

const Firme = () => {
  const { user } = useAuth();
  const [firms, setFirms] = useState<Business[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchBusinesses();
    }
  }, [user]);

  const fetchBusinesses = async () => {
    try {
      const { data, error } = await businesses.getAll(user?.id);
      if (error) throw error;
      if (data) setFirms(data);
    } catch (error) {
      console.error('Error fetching businesses:', error);
      toast.error('Eroare la încărcarea firmelor');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-100">Firmele Mele</h1>
        <p className="mt-2 text-gray-400">Lista firmelor tale înregistrate</p>
      </div>

      {firms.length === 0 ? (
        <div className="bg-[#171717] rounded-lg border-2 border-dashed border-gray-800 p-12 text-center">
          <Building2 className="h-16 w-16 text-gray-600 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-100 mb-2">Nicio firmă înregistrată</h3>
          <p className="text-gray-400">
            După finalizarea procesului de înființare, firmele tale vor apărea aici
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {firms.map((firm) => (
            <div
              key={firm.id}
              className="bg-[#171717] rounded-lg border border-gray-800 p-6 hover:shadow-lg transition-shadow"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-start gap-3">
                  <div className="w-12 h-12 bg-gray-800 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Building2 className="h-6 w-6 text-gray-400" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-100">{firm.company_name}</h3>
                    <p className="text-sm text-gray-400">{firm.company_type}</p>
                  </div>
                </div>
                {firm.is_active && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-700">
                    <CheckCircle className="h-3 w-3" />
                    Activă
                  </span>
                )}
              </div>

              <div className="space-y-2">
                {firm.cui && (
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-400">CUI:</span>
                    <span className="font-medium text-gray-100">{firm.cui}</span>
                  </div>
                )}
                {firm.registration_number && (
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-400">Nr. Înregistrare:</span>
                    <span className="font-medium text-gray-100">{firm.registration_number}</span>
                  </div>
                )}
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-400">Regim Fiscal:</span>
                  <span className="font-medium text-gray-100">
                    {firm.is_micro ? 'Microîntreprindere' : firm.tax_regime === 'profit' ? 'Impozit pe profit' : 'Impozit pe venit'}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-400">Capital Social:</span>
                  <span className="font-medium text-gray-100">{firm.capital_amount} RON</span>
                </div>
                {firm.registration_date && (
                  <div className="flex items-center gap-2 text-sm text-gray-400 pt-2 border-t border-gray-800">
                    <Calendar className="h-4 w-4" />
                    Înregistrată: {new Date(firm.registration_date).toLocaleDateString('ro-RO')}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Firme;
