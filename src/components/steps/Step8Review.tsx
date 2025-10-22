import { ChevronLeft, Send } from 'lucide-react';

const Step8Review = ({ data, applicationId, onBack, onSubmit, loading }: any) => {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-gray-100 mb-2">Verificare și Trimitere</h2>
        <p className="text-sm text-gray-400">Verifică toate informațiile înainte de trimitere</p>
      </div>
      
      <div className="bg-gray-800 rounded-lg p-6 space-y-4">
        <div>
          <h3 className="font-medium text-gray-300">Tip Firmă</h3>
          <p className="text-gray-100">{data.company_type} - {data.tax_regime}</p>
        </div>
        {data.fiscal_codes && data.fiscal_codes.length > 0 && (
          <div>
            <h3 className="font-medium text-gray-300">Coduri CAEN</h3>
            <p className="text-gray-100">{data.fiscal_codes.length} coduri selectate</p>
          </div>
        )}
      </div>

      <div className="flex justify-between border-t border-gray-800 pt-4 mt-6">
        <button type="button" onClick={onBack} className="inline-flex items-center gap-2 px-6 py-3 border border-gray-700 rounded-lg text-gray-300 hover:bg-gray-800 transition-colors">
          <ChevronLeft className="h-5 w-5" />
          Înapoi
        </button>
        <button
          type="button"
          onClick={onSubmit}
          disabled={loading}
          className="inline-flex items-center gap-2 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium transition-colors disabled:bg-gray-700 disabled:text-gray-500 disabled:cursor-not-allowed"
        >
          Trimite Cererea
          <Send className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
};

export default Step8Review;
