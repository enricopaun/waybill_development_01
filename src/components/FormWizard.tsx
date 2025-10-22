import { ReactNode } from 'react';
import { Check } from 'lucide-react';

interface Step {
  number: number;
  title: string;
  description: string;
}

interface FormWizardProps {
  currentStep: number;
  totalSteps: number;
  steps: Step[];
  children: ReactNode;
  onStepClick?: (stepNumber: number) => void;
}

const FormWizard = ({ currentStep, totalSteps, steps, children, onStepClick }: FormWizardProps) => {
  const completedSteps = currentStep - 1;
  const progressPercentage = (completedSteps / totalSteps) * 100;

  const currentStepData = steps.find(step => step.number === currentStep);

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6 bg-[#171717] rounded-lg border border-gray-800 p-4">
        <div className="flex items-center justify-between mb-2">
          <div>
            <h3 className="text-sm font-medium text-gray-400">Progres formular</h3>
            <p className="text-2xl font-bold text-white">
              Pasul {currentStep} din {totalSteps}
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-400">Completat</p>
            <p className="text-2xl font-bold text-gray-100">{Math.round(progressPercentage)}%</p>
          </div>
        </div>
        <div className="w-full bg-gray-800 rounded-full h-2 overflow-hidden">
          <div
            className="bg-white h-full rounded-full transition-all duration-500 ease-out"
            style={{ width: `${progressPercentage}%` }}
          />
        </div>
      </div>

      <div className="bg-[#171717] border-2 border-white rounded-lg shadow-lg shadow-white/20 mb-6">
        <div className="p-6 border-b border-gray-800">
          <div className="flex items-center gap-4">
            <div className="flex-shrink-0 w-14 h-14 rounded-full bg-white text-black flex items-center justify-center font-bold text-xl">
              {currentStep}
            </div>
            <div className="flex-1">
              <h2 className="text-2xl font-bold text-white">{currentStepData?.title}</h2>
              <p className="text-gray-400 mt-1">{currentStepData?.description}</p>
            </div>
          </div>
        </div>

        <div className="p-6">
          {children}
        </div>
      </div>

      <div className="flex items-center justify-center gap-2 mb-8">
        {steps.map((step) => {
          const isCompleted = currentStep > step.number;
          const isCurrent = currentStep === step.number;
          const isClickable = isCompleted && onStepClick;

          return (
            <button
              key={step.number}
              onClick={() => isClickable && onStepClick(step.number)}
              disabled={!isClickable}
              className={`
                relative group flex items-center justify-center transition-all duration-300
                ${isCurrent ? 'w-12 h-12' : 'w-10 h-10'}
              `}
              title={`${step.title} - ${step.description}`}
            >
              <div
                className={`
                  w-full h-full rounded-full flex items-center justify-center font-semibold text-sm
                  transition-all duration-300
                  ${isCompleted ? 'bg-green-600 text-white hover:bg-green-500 cursor-pointer' : ''}
                  ${isCurrent ? 'bg-white text-black ring-4 ring-white/30' : ''}
                  ${!isCompleted && !isCurrent ? 'bg-gray-800 text-gray-500' : ''}
                `}
              >
                {isCompleted ? (
                  <Check className="h-5 w-5" />
                ) : (
                  <span>{step.number}</span>
                )}
              </div>

              <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
                <div className="bg-gray-800 text-gray-300 text-xs px-2 py-1 rounded border border-gray-700">
                  {step.title}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default FormWizard;
