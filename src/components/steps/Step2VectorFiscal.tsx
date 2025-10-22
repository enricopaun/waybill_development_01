import { useState, useEffect } from 'react';
import { Search, Plus, X, ChevronLeft, ChevronRight, Star } from 'lucide-react';
import { supabase } from '../../services/supabase';
import { toast } from 'sonner';

interface Step2Props {
  data: any;
  applicationId: string | null;
  onNext: (data: any) => void;
  onBack: () => void;
  loading: boolean;
}

interface CAENCode {
  code: string;
  description: string;
  is_primary: boolean;
}

const popularCodes = [
  { code: '6201', description: 'Activități de realizare a soft-ului la comandă' },
  { code: '6202', description: 'Activități de consultanță în tehnologia informației' },
  { code: '4619', description: 'Activități de intermediere comercială (comerț online)' },
  { code: '4791', description: 'Comerț cu amănuntul prin intermediul caselor de comenzi' },
  { code: '7022', description: 'Activități de consultanță pentru afaceri și management' },
  { code: '7311', description: 'Activități ale agențiilor de publicitate' },
  { code: '4120', description: 'Lucrări de construcții a clădirilor rezidențiale' },
  { code: '4941', description: 'Transporturi rutiere de mărfuri' }
];

const Step2VectorFiscal = ({ data, applicationId, onNext, onBack, loading }: Step2Props) => {
  const [selectedCodes, setSelectedCodes] = useState<CAENCode[]>(data.fiscal_codes || []);
  const [searchTerm, setSearchTerm] = useState('');
  const [customCode, setCustomCode] = useState('');
  const [customDescription, setCustomDescription] = useState('');

  useEffect(() => {
    if (applicationId && selectedCodes.length === 0) {
      loadFiscalCodes();
    }
  }, [applicationId]);

  const loadFiscalCodes = async () => {
    if (!applicationId) return;
    try {
      const { data: codes } = await supabase
        .from('fiscal_codes')
        .select('*')
        .eq('application_id', applicationId);

      if (codes && codes.length > 0) {
        setSelectedCodes(codes.map(c => ({
          code: c.caen_code,
          description: c.caen_description,
          is_primary: c.is_primary
        })));
      }
    } catch (error) {
      console.error('Error loading fiscal codes:', error);
    }
  };

  const addCode = (code: string, description: string) => {
    if (selectedCodes.some(c => c.code === code)) {
      toast.error('Acest cod CAEN este deja adăugat');
      return;
    }

    const newCode: CAENCode = {
      code,
      description,
      is_primary: selectedCodes.length === 0
    };

    setSelectedCodes([...selectedCodes, newCode]);
    setCustomCode('');
    setCustomDescription('');
    setSearchTerm('');
  };

  const removeCode = (code: string) => {
    const filtered = selectedCodes.filter(c => c.code !== code);
    if (filtered.length > 0 && !filtered.some(c => c.is_primary)) {
      filtered[0].is_primary = true;
    }
    setSelectedCodes(filtered);
  };

  const setPrimary = (code: string) => {
    setSelectedCodes(selectedCodes.map(c => ({
      ...c,
      is_primary: c.code === code
    })));
  };

  const filteredPopular = popularCodes.filter(
    c => c.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
         c.code.includes(searchTerm)
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (selectedCodes.length === 0) {
      toast.error('Adaugă cel puțin un cod CAEN');
      return;
    }

    if (!applicationId) {
      toast.error('ID cerere lipsă - salvează mai întâi pasul anterior');
      return;
    }

    try {
      await supabase.from('fiscal_codes').delete().eq('application_id', applicationId);

      const { error } = await supabase.from('fiscal_codes').insert(
        selectedCodes.map(c => ({
          application_id: applicationId,
          caen_code: c.code,
          caen_description: c.description,
          is_primary: c.is_primary
        }))
      );

      if (error) {
        console.error('Error inserting fiscal codes:', error);
        throw error;
      }

      onNext({ fiscal_codes: selectedCodes });
    } catch (error: any) {
      console.error('Error saving fiscal codes:', error);
      toast.error(error.message || 'Eroare la salvare');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-gray-100 mb-2">Coduri CAEN - Vector Fiscal</h2>
        <p className="text-sm text-gray-400">
          Selectează activitățile pe care firma ta le va desfășura. Primul cod selectat va fi activitatea principală.
        </p>
      </div>

      {selectedCodes.length > 0 && (
        <div className="bg-[white]/10 rounded-lg border border-[white] p-4">
          <h3 className="font-medium text-[white] mb-3">Coduri CAEN Selectate ({selectedCodes.length})</h3>
          <div className="space-y-2">
            {selectedCodes.map((code) => (
              <div
                key={code.code}
                className="flex items-center justify-between bg-gray-800 rounded-lg p-3 border border-gray-700"
              >
                <div className="flex items-center gap-3 flex-1">
                  <button
                    type="button"
                    onClick={() => setPrimary(code.code)}
                    className={`
                      flex-shrink-0
                      ${code.is_primary ? 'text-yellow-500' : 'text-gray-300 hover:text-yellow-400'}
                    `}
                    title={code.is_primary ? 'Activitate principală' : 'Setează ca activitate principală'}
                  >
                    <Star className="h-5 w-5" fill={code.is_primary ? 'currentColor' : 'none'} />
                  </button>
                  <div>
                    <p className="font-mono font-medium text-gray-100">{code.code}</p>
                    <p className="text-sm text-gray-400">{code.description}</p>
                    {code.is_primary && (
                      <span className="inline-block mt-1 text-xs bg-yellow-600/20 text-yellow-400 px-2 py-0.5 rounded">
                        Activitate principală
                      </span>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => removeCode(code.code)}
                  className="text-red-500 hover:text-red-700 p-1"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div>
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Caută coduri CAEN populare..."
            className="w-full pl-10 pr-4 py-2 bg-gray-800 border border-gray-700 text-gray-100 placeholder-gray-500 rounded-lg focus:ring-2 focus:ring-[white] focus:border-[white]"
          />
        </div>

        <h3 className="font-medium text-gray-100 mb-3">Coduri CAEN Populare</h3>
        <div className="grid grid-cols-1 gap-2 max-h-64 overflow-y-auto">
          {filteredPopular.map((code) => (
            <button
              key={code.code}
              type="button"
              onClick={() => addCode(code.code, code.description)}
              disabled={selectedCodes.some(c => c.code === code.code)}
              className="
                text-left p-3 rounded-lg border border-gray-700 hover:border-[white] hover:bg-gray-800
                transition-colors disabled:opacity-50 disabled:cursor-not-allowed
              "
            >
              <p className="font-mono font-medium text-gray-100">{code.code}</p>
              <p className="text-sm text-gray-400">{code.description}</p>
            </button>
          ))}
        </div>
      </div>

      <div className="border-t border-gray-800 pt-6">
        <h3 className="font-medium text-gray-100 mb-3">Adaugă Cod CAEN Manual</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <input
            type="text"
            value={customCode}
            onChange={(e) => setCustomCode(e.target.value)}
            placeholder="Cod CAEN (ex: 6201)"
            className="px-4 py-2 bg-gray-800 border border-gray-700 text-gray-100 placeholder-gray-500 rounded-lg focus:ring-2 focus:ring-[white]"
          />
          <input
            type="text"
            value={customDescription}
            onChange={(e) => setCustomDescription(e.target.value)}
            placeholder="Descriere activitate"
            className="md:col-span-2 px-4 py-2 bg-gray-800 border border-gray-700 text-gray-100 placeholder-gray-500 rounded-lg focus:ring-2 focus:ring-[white]"
          />
        </div>
        <button
          type="button"
          onClick={() => {
            if (customCode && customDescription) {
              addCode(customCode, customDescription);
            }
          }}
          disabled={!customCode || !customDescription}
          className="
            mt-3 inline-flex items-center gap-2 px-4 py-2 bg-gray-800 text-gray-300 rounded-lg border border-gray-700
            hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed
          "
        >
          <Plus className="h-4 w-4" />
          Adaugă Cod
        </button>
      </div>

      <div className="flex justify-between pt-4 border-t border-gray-800 mt-6">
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
          disabled={selectedCodes.length === 0 || loading}
          className="
            inline-flex items-center gap-2 px-6 py-3 bg-[white] text-black rounded-lg
            hover:bg-[gray-200] transition-colors font-medium disabled:bg-gray-700 disabled:text-gray-500 disabled:cursor-not-allowed
          "
        >
          Continuă
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>
    </form>
  );
};

export default Step2VectorFiscal;
