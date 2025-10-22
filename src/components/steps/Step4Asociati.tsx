import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Plus, Trash2, User, Building } from 'lucide-react';
import { supabase } from '../../services/supabase';
import { toast } from 'sonner';
import { validation } from '../../utils/validation';
import FileUpload from '../FileUpload';

interface Associate {
  id?: string;
  type: 'individual' | 'legal';
  full_name: string;
  cnp: string;
  cui: string;
  address: string;
  share_percentage: number;
  share_value: number;
  contribution_type: 'cash' | 'goods' | 'other';
  contribution_description: string;
  legal_representative: string;
  phone?: string;
  email?: string;
}

const Step4Asociati = ({ data, applicationId, onNext, onBack, loading }: any) => {
  const [associates, setAssociates] = useState<Associate[]>([]);
  const [expandedIndex, setExpandedIndex] = useState<number | null>(0);
  const [documentsLoaded, setDocumentsLoaded] = useState(false);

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

      if (associatesData && associatesData.length > 0) {
        setAssociates(associatesData.map(a => ({
          id: a.id,
          type: a.type,
          full_name: a.full_name,
          cnp: a.cnp || '',
          cui: a.cui || '',
          address: a.address,
          share_percentage: parseFloat(a.share_percentage),
          share_value: parseFloat(a.share_value),
          contribution_type: a.contribution_type,
          contribution_description: a.contribution_description || '',
          legal_representative: a.legal_representative || '',
          phone: '',
          email: ''
        })));
      } else {
        addAssociate();
      }
      setDocumentsLoaded(true);
    } catch (error) {
      console.error('Error loading associates:', error);
      toast.error('Eroare la încărcarea asociaților');
      addAssociate();
    }
  };

  const addAssociate = () => {
    const newAssociate: Associate = {
      type: 'individual',
      full_name: '',
      cnp: '',
      cui: '',
      address: '',
      share_percentage: 0,
      share_value: 0,
      contribution_type: 'cash',
      contribution_description: '',
      legal_representative: ''
    };
    setAssociates([...associates, newAssociate]);
    setExpandedIndex(associates.length);
  };

  const removeAssociate = (index: number) => {
    if (associates.length === 1) {
      toast.error('Trebuie să existe cel puțin un asociat');
      return;
    }
    const confirmed = window.confirm('Ștergi acest asociat?');
    if (!confirmed) return;

    setAssociates(associates.filter((_, i) => i !== index));
    if (expandedIndex === index) {
      setExpandedIndex(null);
    }
  };

  const updateAssociate = (index: number, field: keyof Associate, value: any) => {
    const updated = [...associates];
    updated[index] = { ...updated[index], [field]: value };
    setAssociates(updated);
  };

  const calculateShareValue = (percentage: number) => {
    const capitalAmount = data.capital_amount || 200;
    return (capitalAmount * percentage) / 100;
  };

  const validateAssociates = (): string | null => {
    if (associates.length === 0) {
      return 'Adaugă cel puțin un asociat';
    }

    for (let i = 0; i < associates.length; i++) {
      const assoc = associates[i];

      if (!assoc.full_name.trim()) {
        return `Asociatul ${i + 1}: Nume obligatoriu`;
      }

      if (assoc.type === 'individual') {
        const cnpValidation = validation.cnp(assoc.cnp);
        if (!cnpValidation.valid) {
          return `Asociatul ${i + 1}: ${cnpValidation.error}`;
        }
      } else {
        const cuiValidation = validation.cui(assoc.cui);
        if (!cuiValidation.valid) {
          return `Asociatul ${i + 1}: ${cuiValidation.error}`;
        }
        if (!assoc.legal_representative.trim()) {
          return `Asociatul ${i + 1}: Reprezentant legal obligatoriu`;
        }
      }

      if (!assoc.address.trim()) {
        return `Asociatul ${i + 1}: Adresă obligatorie`;
      }

      const percentValidation = validation.percentage(assoc.share_percentage);
      if (!percentValidation.valid) {
        return `Asociatul ${i + 1}: ${percentValidation.error}`;
      }
    }

    const percentages = associates.map(a => a.share_percentage);
    const totalValidation = validation.totalPercentage(percentages);
    if (!totalValidation.valid) {
      return totalValidation.error || 'Totalul cotelor trebuie să fie 100%';
    }

    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const validationError = validateAssociates();
    if (validationError) {
      toast.error(validationError);
      return;
    }

    if (!applicationId) {
      toast.error('ID cerere lipsă - salvează mai întâi pasul anterior');
      return;
    }

    try {
      await supabase.from('associates').delete().eq('application_id', applicationId);

      const associatesData = associates.map(a => ({
        application_id: applicationId,
        type: a.type,
        full_name: a.full_name,
        cnp: a.type === 'individual' ? a.cnp : null,
        cui: a.type === 'legal' ? a.cui : null,
        address: a.address,
        share_percentage: a.share_percentage,
        share_value: calculateShareValue(a.share_percentage),
        contribution_type: a.contribution_type,
        contribution_description: a.contribution_description || null,
        legal_representative: a.type === 'legal' ? a.legal_representative : null
      }));

      const { error } = await supabase
        .from('associates')
        .insert(associatesData);

      if (error) {
        console.error('Error inserting associates:', error);
        throw error;
      }

      onNext({ associates });
    } catch (error: any) {
      console.error('Error saving associates:', error);
      toast.error(error.message || 'Eroare la salvarea asociaților');
    }
  };

  const totalPercentage = associates.reduce((sum, a) => sum + (a.share_percentage || 0), 0);

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-gray-100 mb-2">Asociați</h2>
        <p className="text-sm text-gray-400">
          Adaugă toți asociații firmei (persoane fizice sau juridice) și cotele lor de participare
        </p>
      </div>

      {associates.length > 0 && (
        <div className="bg-[white]/10 rounded-lg border border-[white] p-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-medium text-[white]">Total cote: {totalPercentage.toFixed(2)}%</h3>
              <p className="text-xs text-gray-400 mt-1">
                {totalPercentage === 100 ? 'Corecte ✓' : 'Trebuie să totalizeze 100%'}
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-400">Asociați adăugați</p>
              <p className="text-2xl font-bold text-[white]">{associates.length}</p>
            </div>
          </div>
        </div>
      )}

      <div className="space-y-4">
        {associates.map((associate, index) => (
          <div
            key={index}
            className="border border-gray-700 rounded-lg overflow-hidden bg-gray-800"
          >
            <div
              className="p-4 flex items-center justify-between cursor-pointer hover:bg-gray-750"
              onClick={() => setExpandedIndex(expandedIndex === index ? null : index)}
            >
              <div className="flex items-center gap-3">
                {associate.type === 'individual' ? (
                  <User className="h-5 w-5 text-[white]" />
                ) : (
                  <Building className="h-5 w-5 text-amber-500" />
                )}
                <div>
                  <p className="font-medium text-gray-100">
                    {associate.full_name || `Asociat ${index + 1}`}
                  </p>
                  <p className="text-sm text-gray-400">
                    {associate.type === 'individual' ? 'Persoană fizică' : 'Persoană juridică'} •{' '}
                    {associate.share_percentage}%
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  removeAssociate(index);
                }}
                className="text-red-500 hover:text-red-400 p-2"
              >
                <Trash2 className="h-5 w-5" />
              </button>
            </div>

            {expandedIndex === index && (
              <div className="p-4 border-t border-gray-700 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Tip asociat
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => updateAssociate(index, 'type', 'individual')}
                      className={`
                        p-3 rounded-lg border-2 transition-all
                        ${associate.type === 'individual'
                          ? 'border-[white] bg-[white]/10'
                          : 'border-gray-600 hover:border-gray-500'
                        }
                      `}
                    >
                      <User className="h-5 w-5 mx-auto mb-1" />
                      <p className="text-sm font-medium">Persoană Fizică</p>
                    </button>
                    <button
                      type="button"
                      onClick={() => updateAssociate(index, 'type', 'legal')}
                      className={`
                        p-3 rounded-lg border-2 transition-all
                        ${associate.type === 'legal'
                          ? 'border-[white] bg-[white]/10'
                          : 'border-gray-600 hover:border-gray-500'
                        }
                      `}
                    >
                      <Building className="h-5 w-5 mx-auto mb-1" />
                      <p className="text-sm font-medium">Persoană Juridică</p>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">
                      {associate.type === 'individual' ? 'Nume complet' : 'Denumire firmă'}
                      <span className="text-red-500 ml-1">*</span>
                    </label>
                    <input
                      type="text"
                      value={associate.full_name}
                      onChange={(e) => updateAssociate(index, 'full_name', e.target.value)}
                      placeholder={associate.type === 'individual' ? 'Ion Popescu' : 'SC TECH SRL'}
                      className="w-full px-3 py-2 bg-gray-900 border border-gray-700 text-gray-100 rounded-lg focus:ring-2 focus:ring-[white]"
                    />
                  </div>

                  {associate.type === 'individual' ? (
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-1">
                        CNP <span className="text-red-500 ml-1">*</span>
                      </label>
                      <input
                        type="text"
                        value={associate.cnp}
                        onChange={(e) => updateAssociate(index, 'cnp', e.target.value)}
                        placeholder="1234567890123"
                        maxLength={13}
                        className="w-full px-3 py-2 bg-gray-900 border border-gray-700 text-gray-100 rounded-lg focus:ring-2 focus:ring-[white]"
                      />
                    </div>
                  ) : (
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-1">
                        CUI <span className="text-red-500 ml-1">*</span>
                      </label>
                      <input
                        type="text"
                        value={associate.cui}
                        onChange={(e) => updateAssociate(index, 'cui', e.target.value)}
                        placeholder="12345678"
                        className="w-full px-3 py-2 bg-gray-900 border border-gray-700 text-gray-100 rounded-lg focus:ring-2 focus:ring-[white]"
                      />
                    </div>
                  )}
                </div>

                {associate.type === 'legal' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">
                      Reprezentant legal <span className="text-red-500 ml-1">*</span>
                    </label>
                    <input
                      type="text"
                      value={associate.legal_representative}
                      onChange={(e) => updateAssociate(index, 'legal_representative', e.target.value)}
                      placeholder="Nume administrator"
                      className="w-full px-3 py-2 bg-gray-900 border border-gray-700 text-gray-100 rounded-lg focus:ring-2 focus:ring-[white]"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">
                    Adresă completă <span className="text-red-500 ml-1">*</span>
                  </label>
                  <textarea
                    value={associate.address}
                    onChange={(e) => updateAssociate(index, 'address', e.target.value)}
                    placeholder="Str. Exemplu, Nr. 1, Ap. 1, București, Sector 1"
                    rows={2}
                    className="w-full px-3 py-2 bg-gray-900 border border-gray-700 text-gray-100 rounded-lg focus:ring-2 focus:ring-[white]"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">
                      Cotă participare (%) <span className="text-red-500 ml-1">*</span>
                    </label>
                    <input
                      type="number"
                      value={associate.share_percentage}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value) || 0;
                        updateAssociate(index, 'share_percentage', val);
                      }}
                      min="0"
                      max="100"
                      step="0.01"
                      className="w-full px-3 py-2 bg-gray-900 border border-gray-700 text-gray-100 rounded-lg focus:ring-2 focus:ring-[white]"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">
                      Valoare cotă (RON)
                    </label>
                    <input
                      type="number"
                      value={calculateShareValue(associate.share_percentage).toFixed(2)}
                      disabled
                      className="w-full px-3 py-2 bg-gray-800 border border-gray-700 text-gray-400 rounded-lg cursor-not-allowed"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">
                    Tip aport
                  </label>
                  <select
                    value={associate.contribution_type}
                    onChange={(e) => updateAssociate(index, 'contribution_type', e.target.value)}
                    className="w-full px-3 py-2 bg-gray-900 border border-gray-700 text-gray-100 rounded-lg focus:ring-2 focus:ring-[white]"
                  >
                    <option value="cash">Numerar</option>
                    <option value="goods">Bunuri</option>
                    <option value="other">Altele</option>
                  </select>
                </div>

                {associate.contribution_type !== 'cash' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">
                      Descriere aport
                    </label>
                    <textarea
                      value={associate.contribution_description}
                      onChange={(e) => updateAssociate(index, 'contribution_description', e.target.value)}
                      placeholder="Descrie bunurile sau serviciile aduse ca aport..."
                      rows={2}
                      className="w-full px-3 py-2 bg-gray-900 border border-gray-700 text-gray-100 rounded-lg focus:ring-2 focus:ring-[white]"
                    />
                  </div>
                )}

                {applicationId && documentsLoaded && (
                  <div>
                    <FileUpload
                      applicationId={applicationId}
                      documentType={`associate_${index}_${associate.type === 'individual' ? 'id' : 'aga'}`}
                      label={
                        associate.type === 'individual'
                          ? 'Carte de identitate'
                          : 'Hotărâre AGA & Certificat de înregistrare'
                      }
                      description={
                        associate.type === 'individual'
                          ? 'Copie CI a asociatului'
                          : 'Decizie AGA privind participarea la nou-înființată și certificat înregistrare firmă'
                      }
                      required
                      maxFiles={3}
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
        onClick={addAssociate}
        className="w-full py-3 border-2 border-dashed border-gray-600 rounded-lg text-gray-400 hover:border-[white] hover:text-[white] transition-colors flex items-center justify-center gap-2"
      >
        <Plus className="h-5 w-5" />
        Adaugă asociat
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
          disabled={loading || associates.length === 0}
          className="inline-flex items-center gap-2 px-6 py-3 bg-[white] text-black rounded-lg hover:bg-[gray-200] font-medium transition-colors disabled:bg-gray-700 disabled:text-gray-500 disabled:cursor-not-allowed"
        >
          Continuă
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>
    </form>
  );
};

export default Step4Asociati;
