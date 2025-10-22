import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Info } from 'lucide-react';
import { supabase } from '../../services/supabase';
import { toast } from 'sonner';

const Step5CapitalSocial = ({ data, applicationId, onNext, onBack, loading }: any) => {
  const [capitalAmount, setCapitalAmount] = useState<number>(data.capital_amount || 200);
  const [associates, setAssociates] = useState<any[]>([]);

  useEffect(() => {
    if (applicationId) {
      loadAssociates();
    }
  }, [applicationId]);

  const loadAssociates = async () => {
    if (!applicationId) return;

    try {
      const { data: associatesData, error } = await supabase
        .from('associates')
        .select('*')
        .eq('application_id', applicationId)
        .order('created_at');

      if (error) throw error;
      if (associatesData) {
        setAssociates(associatesData);
      }
    } catch (error) {
      console.error('Error loading associates:', error);
      toast.error('Eroare la încărcarea asociaților');
    }
  };

  const getMinimumCapital = () => {
    const companyType = data.company_type;
    if (companyType === 'SRL' || companyType === 'SRL-D') return 200;
    if (companyType === 'SA') return 90000;
    return 0;
  };

  const calculateShareValue = (percentage: number) => {
    return (capitalAmount * percentage) / 100;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const minCapital = getMinimumCapital();
    if (capitalAmount < minCapital) {
      toast.error(`Capitalul minim pentru ${data.company_type} este ${minCapital} RON`);
      return;
    }

    if (associates.length === 0) {
      toast.error('Trebuie să adaugi asociați mai întâi');
      return;
    }

    if (!applicationId) {
      toast.error('ID cerere lipsă - salvează mai întâi pasul anterior');
      return;
    }

    try {
      for (const associate of associates) {
        const newShareValue = calculateShareValue(parseFloat(associate.share_percentage));
        const { error } = await supabase
          .from('associates')
          .update({ share_value: newShareValue })
          .eq('id', associate.id);

        if (error) {
          console.error('Error updating associate share value:', error);
          throw error;
        }
      }

      onNext({ capital_amount: capitalAmount });
    } catch (error: any) {
      console.error('Error updating capital:', error);
      toast.error(error.message || 'Eroare la salvare');
    }
  };

  const minCapital = getMinimumCapital();

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-gray-100 mb-2">Capital Social și Aport</h2>
        <p className="text-sm text-gray-400">Definește capitalul social și verifică distribuția</p>
      </div>

      <div className="bg-white/10 rounded-lg border border-white p-4">
        <div className="flex gap-3">
          <Info className="h-5 w-5 text-blue-400 flex-shrink-0 mt-0.5" />
          <div>
            <h3 className="font-medium text-blue-400 mb-1">Capital social minim</h3>
            <p className="text-sm text-gray-300">
              Pentru {data.company_type || 'SRL'}, capitalul social minim este de{' '}
              <span className="font-bold">{minCapital} RON</span>
            </p>
          </div>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Capital social total (RON) <span className="text-red-500">*</span>
        </label>
        <input
          type="number"
          value={capitalAmount}
          onChange={(e) => setCapitalAmount(parseFloat(e.target.value) || 0)}
          min={minCapital}
          step="1"
          className="w-full px-4 py-3 bg-gray-800 border border-gray-700 text-gray-100 rounded-lg focus:ring-2 focus:ring-[white] text-lg font-semibold"
        />
        <p className="mt-1 text-xs text-gray-500">Capitalul trebuie să fie minim {minCapital} RON</p>
      </div>

      {associates.length > 0 && (
        <div>
          <h3 className="font-medium text-gray-100 mb-3">Distribuție Capital Social</h3>
          <div className="bg-gray-800 rounded-lg border border-gray-700 overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-700">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-300">Asociat</th>
                  <th className="px-4 py-3 text-center text-sm font-medium text-gray-300">Cotă (%)</th>
                  <th className="px-4 py-3 text-right text-sm font-medium text-gray-300">Valoare (RON)</th>
                  <th className="px-4 py-3 text-center text-sm font-medium text-gray-300">Tip Aport</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-700">
                {associates.map((associate, index) => {
                  const shareValue = calculateShareValue(parseFloat(associate.share_percentage));
                  return (
                    <tr key={index}>
                      <td className="px-4 py-3 text-sm text-gray-100">{associate.full_name}</td>
                      <td className="px-4 py-3 text-sm text-gray-400 text-center">
                        {parseFloat(associate.share_percentage).toFixed(2)}%
                      </td>
                      <td className="px-4 py-3 text-sm font-medium text-[white] text-right">
                        {shareValue.toFixed(2)}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-400 text-center capitalize">
                        {associate.contribution_type === 'cash' ? 'Numerar' : associate.contribution_type === 'goods' ? 'Bunuri' : 'Altele'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot className="bg-gray-700">
                <tr>
                  <td className="px-4 py-3 text-sm font-medium text-gray-100">Total</td>
                  <td className="px-4 py-3 text-sm font-bold text-[white] text-center">100%</td>
                  <td className="px-4 py-3 text-sm font-bold text-[white] text-right">
                    {capitalAmount.toFixed(2)}
                  </td>
                  <td className="px-4 py-3"></td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      )}

      {associates.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          <p>Trebuie să adaugi asociați mai întâi în pasul anterior</p>
        </div>
      )}

      <div className="flex justify-between border-t border-gray-800 pt-4 mt-6">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 px-6 py-3 border border-gray-700 text-gray-300 rounded-lg hover:bg-gray-800 transition-colors"
        >
          <ChevronLeft className="h-5 w-5" />
          Înapoi
        </button>
        <button
          type="submit"
          disabled={loading || capitalAmount < minCapital || associates.length === 0}
          className="inline-flex items-center gap-2 px-6 py-3 bg-[white] text-black rounded-lg hover:bg-[gray-200] font-medium transition-colors disabled:bg-gray-700 disabled:text-gray-500 disabled:cursor-not-allowed"
        >
          Continuă
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>
    </form>
  );
};

export default Step5CapitalSocial;
