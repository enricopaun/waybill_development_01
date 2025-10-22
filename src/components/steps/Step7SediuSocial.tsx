import { useState } from 'react';
import { ChevronLeft, ChevronRight, Building2, Home } from 'lucide-react';
import { toast } from 'sonner';
import FileUpload from '../FileUpload';

const Step7SediuSocial = ({ data, applicationId, onNext, onBack, loading }: any) => {
  const [headquartersType, setHeadquartersType] = useState<'hosted' | 'own'>(
    data.headquarters_type || 'own'
  );
  const [address, setAddress] = useState({
    street: '',
    number: '',
    building: '',
    floor: '',
    apartment: '',
    city: '',
    county: '',
    postalCode: '',
    ...((data.headquarters_address as any) || {})
  });

  const validateAddress = (): string | null => {
    if (!address.street.trim()) return 'Strada obligatorie';
    if (!address.number.trim()) return 'Număr obligatoriu';
    if (!address.city.trim()) return 'Oraș obligatoriu';
    if (!address.county.trim()) return 'Județ obligatoriu';
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const validationError = validateAddress();
    if (validationError) {
      toast.error(validationError);
      return;
    }

    onNext({
      headquarters_type: headquartersType,
      headquarters_address: address
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-gray-100 mb-2">Sediu Social</h2>
        <p className="text-sm text-gray-400">Alege sediul social al firmei</p>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-300 mb-3">
          Tip sediu <span className="text-red-500 ml-1">*</span>
        </label>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() => setHeadquartersType('own')}
            className={`
              p-4 rounded-lg border-2 transition-all text-left
              ${headquartersType === 'own'
                ? 'border-[white] bg-[white]/10'
                : 'border-gray-700 hover:border-gray-600'
              }
            `}
          >
            <Home className="h-6 w-6 mb-2 text-[white]" />
            <h3 className="font-semibold text-gray-100 mb-1">Sediu Propriu</h3>
            <p className="text-sm text-gray-400">
              Folosești un spațiu pe care îl deții sau închiriezi
            </p>
          </button>

          <button
            type="button"
            onClick={() => setHeadquartersType('hosted')}
            className={`
              p-4 rounded-lg border-2 transition-all text-left
              ${headquartersType === 'hosted'
                ? 'border-[white] bg-[white]/10'
                : 'border-gray-700 hover:border-gray-600'
              }
            `}
          >
            <Building2 className="h-6 w-6 mb-2 text-amber-500" />
            <h3 className="font-semibold text-gray-100 mb-1">Sediu Găzduit</h3>
            <p className="text-sm text-gray-400">
              Sediu la incubator sau spațiu de coworking
            </p>
          </button>
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="font-medium text-gray-100">Adresă Completă</h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Stradă <span className="text-red-500 ml-1">*</span>
            </label>
            <input
              type="text"
              value={address.street}
              onChange={(e) => setAddress({ ...address, street: e.target.value })}
              placeholder="Calea Victoriei"
              className="w-full px-3 py-2 bg-gray-800 border border-gray-700 text-gray-100 rounded-lg focus:ring-2 focus:ring-[white]"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Număr <span className="text-red-500 ml-1">*</span>
            </label>
            <input
              type="text"
              value={address.number}
              onChange={(e) => setAddress({ ...address, number: e.target.value })}
              placeholder="123"
              className="w-full px-3 py-2 bg-gray-800 border border-gray-700 text-gray-100 rounded-lg focus:ring-2 focus:ring-[white]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Bloc/Clădire
            </label>
            <input
              type="text"
              value={address.building}
              onChange={(e) => setAddress({ ...address, building: e.target.value })}
              placeholder="A1"
              className="w-full px-3 py-2 bg-gray-800 border border-gray-700 text-gray-100 rounded-lg focus:ring-2 focus:ring-[white]"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Etaj
            </label>
            <input
              type="text"
              value={address.floor}
              onChange={(e) => setAddress({ ...address, floor: e.target.value })}
              placeholder="2"
              className="w-full px-3 py-2 bg-gray-800 border border-gray-700 text-gray-100 rounded-lg focus:ring-2 focus:ring-[white]"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Apartament
            </label>
            <input
              type="text"
              value={address.apartment}
              onChange={(e) => setAddress({ ...address, apartment: e.target.value })}
              placeholder="5"
              className="w-full px-3 py-2 bg-gray-800 border border-gray-700 text-gray-100 rounded-lg focus:ring-2 focus:ring-[white]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Oraș <span className="text-red-500 ml-1">*</span>
            </label>
            <input
              type="text"
              value={address.city}
              onChange={(e) => setAddress({ ...address, city: e.target.value })}
              placeholder="București"
              className="w-full px-3 py-2 bg-gray-800 border border-gray-700 text-gray-100 rounded-lg focus:ring-2 focus:ring-[white]"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Județ <span className="text-red-500 ml-1">*</span>
            </label>
            <input
              type="text"
              value={address.county}
              onChange={(e) => setAddress({ ...address, county: e.target.value })}
              placeholder="București / Ilfov"
              className="w-full px-3 py-2 bg-gray-800 border border-gray-700 text-gray-100 rounded-lg focus:ring-2 focus:ring-[white]"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Cod Poștal
            </label>
            <input
              type="text"
              value={address.postalCode}
              onChange={(e) => setAddress({ ...address, postalCode: e.target.value })}
              placeholder="010101"
              className="w-full px-3 py-2 bg-gray-800 border border-gray-700 text-gray-100 rounded-lg focus:ring-2 focus:ring-[white]"
            />
          </div>
        </div>
      </div>

      {applicationId && (
        <div>
          <FileUpload
            applicationId={applicationId}
            documentType="headquarters_proof"
            label={
              headquartersType === 'hosted'
                ? 'Contract găzduire / Rezervare sediu'
                : 'Act proprietate / Contract închiriere / Acord folosință'
            }
            description={
              headquartersType === 'hosted'
                ? 'Contract semnat cu incubatorul sau spațiul de coworking'
                : 'Document care dovedește dreptul de folosință al sediului (act proprietate, contract închiriere, sau acord de folosință de la proprietar)'
            }
            required
            maxFiles={3}
          />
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
          disabled={loading}
          className="inline-flex items-center gap-2 px-6 py-3 bg-[white] text-black rounded-lg hover:bg-[gray-200] font-medium transition-colors disabled:bg-gray-700 disabled:text-gray-500 disabled:cursor-not-allowed"
        >
          Continuă
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>
    </form>
  );
};

export default Step7SediuSocial;
