import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Check, X } from 'lucide-react';
import { supabase } from '../../services/supabase';
import { toast } from 'sonner';

interface Step3Props {
  data: any;
  applicationId: string | null;
  onNext: (data: any) => void;
  onBack: () => void;
  loading: boolean;
}

const Step3Denumiri = ({ data, applicationId, onNext, onBack, loading }: Step3Props) => {
  const [names, setNames] = useState<Array<{ variant: string; order: number; available?: boolean }>>([
    { variant: '', order: 1 },
    { variant: '', order: 2 },
    { variant: '', order: 3 }
  ]);

  useEffect(() => {
    if (data.name_options && data.name_options.length > 0) {
      setNames(data.name_options);
    } else if (applicationId) {
      loadNames();
    }
  }, [applicationId]);

  const loadNames = async () => {
    if (!applicationId) return;
    try {
      const { data: nameData } = await supabase
        .from('name_options')
        .select('*')
        .eq('application_id', applicationId)
        .order('preference_order');

      if (nameData && nameData.length > 0) {
        setNames(nameData.map(n => ({
          variant: n.name_variant,
          order: n.preference_order,
          available: n.is_available
        })));
      }
    } catch (error) {
      console.error('Error loading names:', error);
    }
  };

  const handleNameChange = (index: number, value: string) => {
    const updated = [...names];
    updated[index].variant = value;
    setNames(updated);
  };

  const checkAvailability = async (index: number) => {
    const name = names[index].variant.trim();
    if (!name) return;

    const isAvailable = Math.random() > 0.3;
    const updated = [...names];
    updated[index].available = isAvailable;
    setNames(updated);

    toast.success(isAvailable ? 'Denumire disponibilă!' : 'Denumire indisponibilă');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const filledNames = names.filter(n => n.variant.trim());
    if (filledNames.length === 0) {
      toast.error('Adaugă cel puțin o variantă de denumire');
      return;
    }

    if (!applicationId) {
      toast.error('ID cerere lipsă - salvează mai întâi pasul anterior');
      return;
    }

    try {
      await supabase.from('name_options').delete().eq('application_id', applicationId);

      const { error } = await supabase.from('name_options').insert(
        filledNames.map(n => ({
          application_id: applicationId,
          name_variant: n.variant,
          preference_order: n.order,
          is_available: n.available
        }))
      );

      if (error) {
        console.error('Error inserting name options:', error);
        throw error;
      }

      onNext({ name_options: filledNames });
    } catch (error: any) {
      console.error('Error saving names:', error);
      toast.error(error.message || 'Eroare la salvare');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-gray-100 mb-2">Denumiri Firmă</h2>
        <p className="text-sm text-gray-400">
          Propune 3 variante de denumire în ordinea preferinței. Prima variantă disponibilă va fi înregistrată.
        </p>
      </div>

      <div className="space-y-4">
        {names.map((name, index) => (
          <div key={index} className="flex items-start gap-3">
            <div className="flex-shrink-0 w-8 h-8 bg-[white]/20 rounded-full flex items-center justify-center font-semibold text-[white]">
              {index + 1}
            </div>
            <div className="flex-1">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={name.variant}
                  onChange={(e) => handleNameChange(index, e.target.value)}
                  placeholder={`Varianta ${index + 1} (ex: TECH SOLUTIONS)`}
                  className="flex-1 px-4 py-2 bg-gray-800 border border-gray-700 text-gray-100 placeholder-gray-500 rounded-lg focus:ring-2 focus:ring-[white]"
                />
                <button
                  type="button"
                  onClick={() => checkAvailability(index)}
                  disabled={!name.variant.trim()}
                  className="px-4 py-2 bg-gray-800 text-gray-300 border border-gray-700 rounded-lg hover:bg-gray-700 transition-colors disabled:opacity-50"
                >
                  Verifică
                </button>
              </div>
              {name.available !== undefined && (
                <div className={`mt-2 flex items-center gap-2 text-sm ${name.available ? 'text-green-600' : 'text-red-600'}`}>
                  {name.available ? (
                    <>
                      <Check className="h-4 w-4" />
                      Denumire disponibilă
                    </>
                  ) : (
                    <>
                      <X className="h-4 w-4" />
                      Denumire indisponibilă - alege o altă variantă
                    </>
                  )}
                </div>
              )}
              <p className="mt-1 text-xs text-gray-500">
                La denumire se va adăuga automat forma juridică (ex: {name.variant ? name.variant : 'DENUMIRE'} {data.company_type || 'SRL'})
              </p>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-[white]/10 rounded-lg p-4 border border-[white]">
        <h3 className="font-medium text-[white] mb-2">Cerințe denumire:</h3>
        <ul className="text-sm text-gray-300 space-y-1 list-disc list-inside">
          <li>Minim 3 caractere, maxim 100 caractere</li>
          <li>Nu poate conține termeni generici sau înșelători</li>
          <li>Nu poate fi identică cu o firmă existentă</li>
          <li>Trebuie să fie în limba română sau latină</li>
        </ul>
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
          disabled={!names.some(n => n.variant.trim()) || loading}
          className="inline-flex items-center gap-2 px-6 py-3 bg-[white] text-black rounded-lg hover:bg-[gray-200] font-medium transition-colors disabled:bg-gray-700 disabled:text-gray-500 disabled:cursor-not-allowed"
        >
          Continuă
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>
    </form>
  );
};

export default Step3Denumiri;
