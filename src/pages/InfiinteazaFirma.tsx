import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import FormWizard from '../components/FormWizard';
import { useAuth } from '../contexts/AuthContext';
import { supabase, applications } from '../services/supabase';
import Step1TipFirma from '../components/steps/Step1TipFirma';
import Step2VectorFiscal from '../components/steps/Step2VectorFiscal';
import Step3Denumiri from '../components/steps/Step3Denumiri';
import Step4Asociati from '../components/steps/Step4Asociati';
import Step5CapitalSocial from '../components/steps/Step5CapitalSocial';
import Step6BeneficiariReali from '../components/steps/Step6BeneficiariReali';
import Step7SediuSocial from '../components/steps/Step7SediuSocial';
import Step8Review from '../components/steps/Step8Review';

const steps = [
  { number: 1, title: 'Tip Firmă', description: 'Alege forma juridică' },
  { number: 2, title: 'Vector Fiscal', description: 'Coduri CAEN' },
  { number: 3, title: 'Denumiri', description: '3 variante' },
  { number: 4, title: 'Asociați', description: 'PF sau PJ' },
  { number: 5, title: 'Capital Social', description: 'Aport și cote' },
  { number: 6, title: 'Beneficiari', description: 'Beneficiari reali' },
  { number: 7, title: 'Sediu Social', description: 'Adresă firmă' },
  { number: 8, title: 'Finalizare', description: 'Verificare și trimitere' }
];

interface FormData {
  company_type: string | null;
  tax_regime: string | null;
  is_micro: boolean;
  capital_amount: number | null;
  headquarters_type: string | null;
  headquarters_address: any;
  name_options: Array<{ variant: string; order: number }>;
  fiscal_codes: Array<{ code: string; description: string; is_primary: boolean }>;
  associates: Array<any>;
  beneficiaries: Array<any>;
}

const InfiinteazaFirma = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { id } = useParams();
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [applicationId, setApplicationId] = useState<string | null>(id || null);
  const [formData, setFormData] = useState<FormData>({
    company_type: null,
    tax_regime: null,
    is_micro: false,
    capital_amount: null,
    headquarters_type: null,
    headquarters_address: null,
    name_options: [],
    fiscal_codes: [],
    associates: [],
    beneficiaries: []
  });

  useEffect(() => {
    if (id) {
      loadApplication(id);
    }
  }, [id]);

  const loadApplication = async (appId: string) => {
    try {
      setLoading(true);
      const { data, error } = await applications.getById(appId);

      if (error) {
        console.error('Error loading application:', error);
        toast.error('Eroare la încărcarea cererii');
        return;
      }

      if (data) {
        setApplicationId(data.id);
        setCurrentStep(data.current_step || 1);

        const [namesRes, codesRes, associatesRes, beneficiariesRes] = await Promise.all([
          supabase.from('name_options').select('*').eq('application_id', appId).order('preference_order'),
          supabase.from('fiscal_codes').select('*').eq('application_id', appId),
          supabase.from('associates').select('*').eq('application_id', appId).order('created_at'),
          supabase.from('real_beneficiaries').select('*').eq('application_id', appId).order('created_at')
        ]);

        setFormData({
          company_type: data.company_type,
          tax_regime: data.tax_regime,
          is_micro: data.is_micro || false,
          capital_amount: data.capital_amount,
          headquarters_type: data.headquarters_type,
          headquarters_address: data.headquarters_address,
          name_options: namesRes.data?.map(n => ({
            variant: n.name_variant,
            order: n.preference_order
          })) || [],
          fiscal_codes: codesRes.data?.map(c => ({
            code: c.caen_code,
            description: c.caen_description,
            is_primary: c.is_primary
          })) || [],
          associates: associatesRes.data || [],
          beneficiaries: beneficiariesRes.data || []
        });
      }
    } catch (error) {
      console.error('Error loading application:', error);
      toast.error('Eroare la încărcarea cererii');
    } finally {
      setLoading(false);
    }
  };

  const saveProgress = async (stepData: Partial<FormData>, nextStep?: number) => {
    if (!user?.id) {
      toast.error('Trebuie să fii autentificat');
      return;
    }

    try {
      setLoading(true);

      const updatedData = { ...formData, ...stepData };
      setFormData(updatedData);

      const applicationData = {
        user_id: user.id,
        company_type: updatedData.company_type,
        tax_regime: updatedData.tax_regime,
        is_micro: updatedData.is_micro,
        capital_amount: updatedData.capital_amount,
        headquarters_type: updatedData.headquarters_type,
        headquarters_address: updatedData.headquarters_address,
        current_step: nextStep || currentStep,
        status: nextStep === 9 ? 'submitted' : 'draft'
      };

      let appId = applicationId;

      if (appId) {
        const { error } = await applications.update(appId, applicationData);
        if (error) {
          console.error('Update error:', error);
          throw new Error('Failed to update application');
        }
      } else {
        const { data, error } = await applications.create(applicationData);
        if (error) {
          console.error('Create error:', error);
          throw new Error('Failed to create application');
        }
        if (data?.id) {
          appId = data.id;
          setApplicationId(appId);
          navigate(`/infiinteaza/${appId}`, { replace: true });
        } else {
          throw new Error('No application ID returned');
        }
      }

      if (nextStep) {
        setCurrentStep(nextStep);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }

      toast.success('Progres salvat');
    } catch (error: any) {
      console.error('Error saving progress:', error);
      toast.error(error.message || 'Eroare la salvare');
    } finally {
      setLoading(false);
    }
  };

  const handleNext = async (stepData: Partial<FormData>) => {
    await saveProgress(stepData, currentStep + 1);
  };

  const handleBack = () => {
    setCurrentStep(prev => Math.max(1, prev - 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async () => {
    try {
      setLoading(true);
      if (!applicationId) throw new Error('No application ID');

      await applications.update(applicationId, { status: 'submitted' });
      toast.success('Cerere trimisă cu succes!');
      navigate('/cereri');
    } catch (error) {
      console.error('Error submitting:', error);
      toast.error('Eroare la trimiterea cererii');
    } finally {
      setLoading(false);
    }
  };

  if (loading && !formData.company_type) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
      </div>
    );
  }

  return (
    <div className="py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-100">Înființează o Firmă Nouă</h1>
        <p className="mt-2 text-gray-400">
          Completează pașii de mai jos pentru a înregistra o nouă societate în România
        </p>
      </div>

      <FormWizard currentStep={currentStep} totalSteps={8} steps={steps}>
        {currentStep === 1 && (
          <Step1TipFirma
            data={formData}
            onNext={handleNext}
            loading={loading}
          />
        )}
        {currentStep === 2 && (
          <Step2VectorFiscal
            data={formData}
            applicationId={applicationId}
            onNext={handleNext}
            onBack={handleBack}
            loading={loading}
          />
        )}
        {currentStep === 3 && (
          <Step3Denumiri
            data={formData}
            applicationId={applicationId}
            onNext={handleNext}
            onBack={handleBack}
            loading={loading}
          />
        )}
        {currentStep === 4 && (
          <Step4Asociati
            data={formData}
            applicationId={applicationId}
            onNext={handleNext}
            onBack={handleBack}
            loading={loading}
          />
        )}
        {currentStep === 5 && (
          <Step5CapitalSocial
            data={formData}
            applicationId={applicationId}
            onNext={handleNext}
            onBack={handleBack}
            loading={loading}
          />
        )}
        {currentStep === 6 && (
          <Step6BeneficiariReali
            data={formData}
            applicationId={applicationId}
            onNext={handleNext}
            onBack={handleBack}
            loading={loading}
          />
        )}
        {currentStep === 7 && (
          <Step7SediuSocial
            data={formData}
            onNext={handleNext}
            onBack={handleBack}
            loading={loading}
          />
        )}
        {currentStep === 8 && (
          <Step8Review
            data={formData}
            applicationId={applicationId}
            onBack={handleBack}
            onSubmit={handleSubmit}
            loading={loading}
          />
        )}
      </FormWizard>
    </div>
  );
};

export default InfiinteazaFirma;
