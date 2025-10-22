import { useState } from 'react';
import { Building2, HelpCircle, ChevronRight } from 'lucide-react';

interface Step1Props {
  data: any;
  onNext: (data: any) => void;
  loading: boolean;
}

const companyTypes = [
  {
    value: 'SRL',
    label: 'SRL - Societate cu Răspundere Limitată',
    description: 'Cea mai populară formă juridică în România. Ideal pentru majoritatea afacerilor.',
    minPartners: '1-50 asociați',
    minCapital: '200 RON',
    liability: 'Limitată la capitalul social'
  },
  {
    value: 'SRL-D',
    label: 'SRL-D - SRL cu Asociat Unic',
    description: 'Variantă de SRL pentru un singur asociat. Simplă și eficientă.',
    minPartners: '1 asociat unic',
    minCapital: '200 RON',
    liability: 'Limitată la capitalul social'
  },
  {
    value: 'PFA',
    label: 'PFA - Persoană Fizică Autorizată',
    description: 'Pentru activități independente. Nu necesită capital social.',
    minPartners: '1 persoană',
    minCapital: '0 RON',
    liability: 'Nelimitată'
  },
  {
    value: 'II',
    label: 'II - Întreprindere Individuală',
    description: 'Formă simplă pentru afaceri mici. Răspundere nelimitată.',
    minPartners: '1 persoană',
    minCapital: '0 RON',
    liability: 'Nelimitată'
  }
];

const Step1TipFirma = ({ data, onNext, loading }: Step1Props) => {
  const [companyType, setCompanyType] = useState(data.company_type || '');
  const [taxRegime, setTaxRegime] = useState(data.tax_regime || '');
  const [isMicro, setIsMicro] = useState(data.is_micro || false);
  const [showTooltip, setShowTooltip] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyType || !taxRegime) {
      return;
    }
    onNext({ company_type: companyType, tax_regime: taxRegime, is_micro: isMicro });
  };

  const canBeMicro = ['SRL', 'SRL-D'].includes(companyType);

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <div className="flex items-center gap-2 mb-4">
          <Building2 className="h-6 w-6 text-[white]" />
          <h2 className="text-xl font-semibold text-gray-100">Alege Tipul de Firmă</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {companyTypes.map((type) => (
            <div
              key={type.value}
              onClick={() => setCompanyType(type.value)}
              className={`
                relative cursor-pointer rounded-lg border-2 p-4 transition-all
                ${companyType === type.value
                  ? 'border-[white] bg-[white]/10'
                  : 'border-gray-700 hover:border-gray-600 hover:bg-gray-800/50'
                }
              `}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="company_type"
                      value={type.value}
                      checked={companyType === type.value}
                      onChange={(e) => setCompanyType(e.target.value)}
                      className="h-4 w-4 text-[white] accent-[white]"
                    />
                    <label className="font-semibold text-gray-100 cursor-pointer">
                      {type.label}
                    </label>
                  </div>
                  <p className="mt-2 text-sm text-gray-400">{type.description}</p>
                  <div className="mt-3 space-y-1">
                    <p className="text-xs text-gray-500">
                      <span className="font-medium">Asociați:</span> {type.minPartners}
                    </p>
                    <p className="text-xs text-gray-500">
                      <span className="font-medium">Capital minim:</span> {type.minCapital}
                    </p>
                    <p className="text-xs text-gray-500">
                      <span className="font-medium">Răspundere:</span> {type.liability}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {companyType && (
        <div className="animate-fadeIn">
          <div className="flex items-center gap-2 mb-4">
            <h2 className="text-xl font-semibold text-gray-100">Regim Fiscal</h2>
            <button
              type="button"
              onMouseEnter={() => setShowTooltip('tax')}
              onMouseLeave={() => setShowTooltip(null)}
              className="relative"
            >
              <HelpCircle className="h-5 w-5 text-gray-400 hover:text-gray-300" />
              {showTooltip === 'tax' && (
                <div className="absolute left-0 top-6 z-10 w-64 rounded-lg bg-gray-800 border border-gray-700 p-3 text-xs text-gray-300 shadow-lg">
                  Regimul fiscal determină modul în care firma ta va plăti impozit pe venit.
                </div>
              )}
            </button>
          </div>

          <div className="space-y-3">
            <div
              onClick={() => setTaxRegime('profit')}
              className={`
                cursor-pointer rounded-lg border-2 p-4 transition-all
                ${taxRegime === 'profit'
                  ? 'border-[white] bg-[white]/10'
                  : 'border-gray-700 hover:border-gray-600'
                }
              `}
            >
              <div className="flex items-start gap-3">
                <input
                  type="radio"
                  name="tax_regime"
                  value="profit"
                  checked={taxRegime === 'profit'}
                  onChange={(e) => setTaxRegime(e.target.value)}
                  className="mt-1 h-4 w-4 accent-[white]"
                />
                <div className="flex-1">
                  <label className="font-semibold text-gray-100 cursor-pointer">
                    Impozit pe Profit (16%)
                  </label>
                  <p className="mt-1 text-sm text-gray-400">
                    Se aplică doar profitului net. Ideal pentru firme cu cheltuieli mari.
                  </p>
                </div>
              </div>
            </div>

            <div
              onClick={() => setTaxRegime('income')}
              className={`
                cursor-pointer rounded-lg border-2 p-4 transition-all
                ${taxRegime === 'income'
                  ? 'border-[white] bg-[white]/10'
                  : 'border-gray-700 hover:border-gray-600'
                }
              `}
            >
              <div className="flex items-start gap-3">
                <input
                  type="radio"
                  name="tax_regime"
                  value="income"
                  checked={taxRegime === 'income'}
                  onChange={(e) => setTaxRegime(e.target.value)}
                  className="mt-1 h-4 w-4 accent-[white]"
                />
                <div className="flex-1">
                  <label className="font-semibold text-gray-100 cursor-pointer">
                    Impozit pe Venit (1-3%)
                  </label>
                  <p className="mt-1 text-sm text-gray-400">
                    Se aplică asupra cifrei de afaceri. Mai simplu, dar poate fi mai costisitor.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {canBeMicro && taxRegime && (
        <div className="animate-fadeIn">
          <div className="rounded-lg border-2 border-green-600 bg-green-600/10 p-4">
            <div className="flex items-start gap-3">
              <input
                type="checkbox"
                id="is_micro"
                checked={isMicro}
                onChange={(e) => setIsMicro(e.target.checked)}
                className="mt-1 h-4 w-4 accent-green-600"
              />
              <div className="flex-1">
                <label htmlFor="is_micro" className="font-semibold text-green-400 cursor-pointer">
                  Regim Microîntreprindere (1% sau 3%)
                </label>
                <p className="mt-1 text-sm text-gray-300">
                  Impozit redus de 1% (cu 1+ angajat) sau 3% (fără angajați) pe cifra de afaceri.
                  Limită: 500.000 EUR/an.
                </p>
                <div className="mt-2 p-3 bg-gray-800/50 rounded border border-gray-700">
                  <p className="text-xs text-gray-400 font-medium mb-1">Condiții eligibilitate:</p>
                  <ul className="text-xs text-gray-400 space-y-0.5 list-disc list-inside">
                    <li>Cifră de afaceri sub 500.000 EUR</li>
                    <li>Capital social deținut peste 25% de persoane fizice</li>
                    <li>Nu trebuie să aibă acțiuni la bursă</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="flex justify-end pt-4 border-t border-gray-800 mt-6">
        <button
          type="submit"
          disabled={!companyType || !taxRegime || loading}
          className="
            inline-flex items-center gap-2 px-6 py-3 bg-[white] text-black rounded-lg
            hover:bg-[gray-200] transition-colors font-medium
            disabled:bg-gray-700 disabled:text-gray-500 disabled:cursor-not-allowed
          "
        >
          Continuă
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>
    </form>
  );
};

export default Step1TipFirma;
