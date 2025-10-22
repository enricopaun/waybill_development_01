import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Plus, Trash2, Info, User } from 'lucide-react';
import { supabase } from '../../services/supabase';
import { toast } from 'sonner';
import { validation } from '../../utils/validation';
import FileUpload from '../FileUpload';

interface Beneficiary {
  id?: string;
  full_name: string;
  cnp: string;
  citizenship: string;
  address: string;
  control_nature: string;
  control_percentage: number;
}

const Step6BeneficiariReali = ({ data, applicationId, onNext, onBack, loading }: any) => {
  const [beneficiaries, setBeneficiaries] = useState<Beneficiary[]>([]);
  const [expandedIndex, setExpandedIndex] = useState<number | null>(0);
  const [associates, setAssociates] = useState<any[]>([]);
  const [autoDetected, setAutoDetected] = useState(false);

  useEffect(() => {
    if (applicationId) {
      loadData();
    }
  }, [applicationId]);

  const loadData = async () => {
    if (!applicationId) return;

    try {
      const [beneficiariesRes, associatesRes] = await Promise.all([
        supabase.from('real_beneficiaries').select('*').eq('application_id', applicationId),
        supabase.from('associates').select('*').eq('application_id', applicationId)
      ]);

      if (associatesRes.data) {
        setAssociates(associatesRes.data);

        if (!beneficiariesRes.data || beneficiariesRes.data.length === 0) {
          autoDetectBeneficiaries(associatesRes.data);
        } else {
          setBeneficiaries(beneficiariesRes.data.map(b => ({
            id: b.id,
            full_name: b.full_name,
            cnp: b.cnp,
            citizenship: b.citizenship,
            address: b.address,
            control_nature: b.control_nature,
            control_percentage: parseFloat(b.control_percentage)
          })));
        }
      }
    } catch (error) {
      console.error('Error loading data:', error);
      toast.error('Eroare la încărcarea datelor');
    }
  };

  const autoDetectBeneficiaries = (associatesList: any[]) => {
    const individualAssociates = associatesList.filter(
      a => a.type === 'individual' && parseFloat(a.share_percentage) >= 25
    );

    if (individualAssociates.length > 0 && !autoDetected) {
      const detected = individualAssociates.map(a => ({
        full_name: a.full_name,
        cnp: a.cnp,
        citizenship: 'România',
        address: a.address,
        control_nature: `Deține ${parseFloat(a.share_percentage).toFixed(2)}% din acțiuni/cote sociale`,
        control_percentage: parseFloat(a.share_percentage)
      }));
      setBeneficiaries(detected);
      setAutoDetected(true);
      toast.success(`Detectat automat ${detected.length} beneficiar(i) real(i)`);
    } else if (individualAssociates.length === 0 && associatesList.length > 0 && !autoDetected) {
      addBeneficiary();
    }
  };

  const addBeneficiary = () => {
    const newBeneficiary: Beneficiary = {
      full_name: '',
      cnp: '',
      citizenship: 'România',
      address: '',
      control_nature: '',
      control_percentage: 0
    };
    setBeneficiaries([...beneficiaries, newBeneficiary]);
    setExpandedIndex(beneficiaries.length);
  };

  const removeBeneficiary = (index: number) => {
    const confirmed = window.confirm('Ștergi acest beneficiar real?');
    if (!confirmed) return;
    setBeneficiaries(beneficiaries.filter((_, i) => i !== index));
  };

  const updateBeneficiary = (index: number, field: keyof Beneficiary, value: any) => {
    const updated = [...beneficiaries];
    updated[index] = { ...updated[index], [field]: value };
    setBeneficiaries(updated);
  };

  const validateBeneficiaries = (): string | null => {
    if (beneficiaries.length === 0) {
      return 'Adaugă cel puțin un beneficiar real';
    }

    for (let i = 0; i < beneficiaries.length; i++) {
      const ben = beneficiaries[i];

      if (!ben.full_name.trim()) {
        return `Beneficiarul ${i + 1}: Nume obligatoriu`;
      }

      const cnpValidation = validation.cnp(ben.cnp);
      if (!cnpValidation.valid) {
        return `Beneficiarul ${i + 1}: ${cnpValidation.error}`;
      }

      if (!ben.citizenship.trim()) {
        return `Beneficiarul ${i + 1}: Cetățenie obligatorie`;
      }

      if (!ben.address.trim()) {
        return `Beneficiarul ${i + 1}: Adresă obligatorie`;
      }

      if (!ben.control_nature.trim()) {
        return `Beneficiarul ${i + 1}: Natura controlului obligatorie`;
      }

      const percentValidation = validation.percentage(ben.control_percentage);
      if (!percentValidation.valid) {
        return `Beneficiarul ${i + 1}: ${percentValidation.error}`;
      }
    }

    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const validationError = validateBeneficiaries();
    if (validationError) {
      toast.error(validationError);
      return;
    }

    if (!applicationId) {
      toast.error('ID cerere lipsă - salvează mai întâi pasul anterior');
      return;
    }

    try {
      await supabase.from('real_beneficiaries').delete().eq('application_id', applicationId);

      const beneficiariesData = beneficiaries.map(b => ({
        application_id: applicationId,
        full_name: b.full_name,
        cnp: b.cnp,
        citizenship: b.citizenship,
        address: b.address,
        control_nature: b.control_nature,
        control_percentage: b.control_percentage
      }));

      const { error } = await supabase.from('real_beneficiaries').insert(beneficiariesData);
      if (error) {
        console.error('Error inserting beneficiaries:', error);
        throw error;
      }

      onNext({ beneficiaries });
    } catch (error: any) {
      console.error('Error saving beneficiaries:', error);
      toast.error(error.message || 'Eroare la salvarea beneficiarilor');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-gray-100 mb-2">Beneficiari Reali</h2>
        <p className="text-sm text-gray-400">Declarație beneficiari reali conform legislației AML</p>
      </div>

      <div className="bg-amber-600/10 rounded-lg border border-amber-600 p-4">
        <div className="flex gap-3">
          <Info className="h-5 w-5 text-amber-400 flex-shrink-0 mt-0.5" />
          <div>
            <h3 className="font-medium text-amber-400 mb-1">Ce este un beneficiar real?</h3>
            <p className="text-sm text-gray-300">
              Beneficiarul real este persoana fizică care deține/controlează în final entitatea, fie prin:
            </p>
            <ul className="text-sm text-gray-300 mt-2 space-y-1 list-disc list-inside">
              <li>Deținere directă/indirectă de peste 25% din acțiuni/drepturi de vot</li>
              <li>Control prin alte mijloace asupra deciziilor</li>
              <li>Poziție de conducere (dacă nu există alt beneficiar identificat)</li>
            </ul>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {beneficiaries.map((beneficiary, index) => (
          <div key={index} className="border border-gray-700 rounded-lg overflow-hidden bg-gray-800">
            <div
              className="p-4 flex items-center justify-between cursor-pointer hover:bg-gray-750"
              onClick={() => setExpandedIndex(expandedIndex === index ? null : index)}
            >
              <div className="flex items-center gap-3">
                <User className="h-5 w-5 text-[white]" />
                <div>
                  <p className="font-medium text-gray-100">
                    {beneficiary.full_name || `Beneficiar ${index + 1}`}
                  </p>
                  <p className="text-sm text-gray-400">
                    {beneficiary.control_percentage > 0 ? `${beneficiary.control_percentage}% control` : 'Completează datele'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  removeBeneficiary(index);
                }}
                className="text-red-500 hover:text-red-400 p-2"
              >
                <Trash2 className="h-5 w-5" />
              </button>
            </div>

            {expandedIndex === index && (
              <div className="p-4 border-t border-gray-700 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">
                      Nume complet <span className="text-red-500 ml-1">*</span>
                    </label>
                    <input
                      type="text"
                      value={beneficiary.full_name}
                      onChange={(e) => updateBeneficiary(index, 'full_name', e.target.value)}
                      placeholder="Ion Popescu"
                      className="w-full px-3 py-2 bg-gray-900 border border-gray-700 text-gray-100 rounded-lg focus:ring-2 focus:ring-[white]"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">
                      CNP <span className="text-red-500 ml-1">*</span>
                    </label>
                    <input
                      type="text"
                      value={beneficiary.cnp}
                      onChange={(e) => updateBeneficiary(index, 'cnp', e.target.value)}
                      placeholder="1234567890123"
                      maxLength={13}
                      className="w-full px-3 py-2 bg-gray-900 border border-gray-700 text-gray-100 rounded-lg focus:ring-2 focus:ring-[white]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">
                      Cetățenie <span className="text-red-500 ml-1">*</span>
                    </label>
                    <input
                      type="text"
                      value={beneficiary.citizenship}
                      onChange={(e) => updateBeneficiary(index, 'citizenship', e.target.value)}
                      placeholder="România"
                      className="w-full px-3 py-2 bg-gray-900 border border-gray-700 text-gray-100 rounded-lg focus:ring-2 focus:ring-[white]"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">
                      Procent control (%) <span className="text-red-500 ml-1">*</span>
                    </label>
                    <input
                      type="number"
                      value={beneficiary.control_percentage}
                      onChange={(e) => updateBeneficiary(index, 'control_percentage', parseFloat(e.target.value) || 0)}
                      min="0"
                      max="100"
                      step="0.01"
                      className="w-full px-3 py-2 bg-gray-900 border border-gray-700 text-gray-100 rounded-lg focus:ring-2 focus:ring-[white]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">
                    Adresă completă <span className="text-red-500 ml-1">*</span>
                  </label>
                  <textarea
                    value={beneficiary.address}
                    onChange={(e) => updateBeneficiary(index, 'address', e.target.value)}
                    placeholder="Str. Exemplu, Nr. 1, Ap. 1, București, Sector 1"
                    rows={2}
                    className="w-full px-3 py-2 bg-gray-900 border border-gray-700 text-gray-100 rounded-lg focus:ring-2 focus:ring-[white]"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">
                    Natura controlului <span className="text-red-500 ml-1">*</span>
                  </label>
                  <textarea
                    value={beneficiary.control_nature}
                    onChange={(e) => updateBeneficiary(index, 'control_nature', e.target.value)}
                    placeholder="Ex: Deține 50% din acțiunile societății și are drept de vot majoritar"
                    rows={2}
                    className="w-full px-3 py-2 bg-gray-900 border border-gray-700 text-gray-100 rounded-lg focus:ring-2 focus:ring-[white]"
                  />
                </div>

                {applicationId && (
                  <div>
                    <FileUpload
                      applicationId={applicationId}
                      documentType={`beneficiary_${index}_id`}
                      label="Carte de identitate beneficiar real"
                      description="Copie CI a beneficiarului real"
                      required
                      maxFiles={2}
                    />
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={addBeneficiary}
        className="w-full py-3 border-2 border-dashed border-gray-600 rounded-lg text-gray-400 hover:border-[white] hover:text-[white] transition-colors flex items-center justify-center gap-2"
      >
        <Plus className="h-5 w-5" />
        Adaugă beneficiar real
      </button>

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
          disabled={loading || beneficiaries.length === 0}
          className="inline-flex items-center gap-2 px-6 py-3 bg-[white] text-black rounded-lg hover:bg-[gray-200] font-medium transition-colors disabled:bg-gray-700 disabled:text-gray-500 disabled:cursor-not-allowed"
        >
          Continuă
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>
    </form>
  );
};

export default Step6BeneficiariReali;
