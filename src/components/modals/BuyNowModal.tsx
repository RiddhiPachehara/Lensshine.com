import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Eye, Shield, Sun, Palette, Upload, FileText, Mail, ArrowLeft, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';

interface BuyNowModalProps {
  isOpen: boolean;
  onClose: () => void;
  productId: string;
}

type LensType = 'power' | 'zero' | 'frame';
type PowerType = 'anti-glare' | 'blue-block' | 'photochromic' | 'color';
type LensOption = 'standard' | 'premium' | 'luxury';
type PowerStrength = 'free' | 'paid';
type PrescriptionMethod = 'upload' | 'manual' | 'email';

const BuyNowModal: React.FC<BuyNowModalProps> = ({ isOpen, onClose, productId }) => {
  const { toast } = useToast();
  const [currentStep, setCurrentStep] = useState(1);
  const [selections, setSelections] = useState({
    lensType: null as LensType | null,
    powerType: null as PowerType | null,
    lensOption: null as LensOption | null,
    powerStrength: null as PowerStrength | null,
    prescriptionMethod: null as PrescriptionMethod | null,
  });

  const handleNext = () => {
    if (currentStep < 4) setCurrentStep(currentStep + 1);
  };

  const handleBack = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1);
  };

  const handleFinish = () => {
    toast({
      title: "Configuration saved! ✓",
      description: "Proceeding to cart..."
    });
    onClose();
    // Navigate to cart with selections
  };

  const isStepValid = () => {
    switch (currentStep) {
      case 1: return selections.lensType !== null;
      case 2: return selections.powerType !== null;
      case 3: return selections.lensOption !== null;
      case 4: return selections.powerStrength !== null && selections.prescriptionMethod !== null;
      default: return false;
    }
  };

  const lensTypes = [
    {
      id: 'power' as LensType,
      icon: Eye,
      title: 'With Power / Single Vision',
      subtitle: 'Corrective lenses for vision problems',
    },
    {
      id: 'zero' as LensType,
      icon: Shield,
      title: 'Zero Power',
      subtitle: 'Clear lenses without prescription',
    },
    {
      id: 'frame' as LensType,
      icon: Eye,
      title: 'Frame Only',
      subtitle: 'Just the frame, no lenses',
    },
  ];

  const powerTypes = [
    {
      id: 'anti-glare' as PowerType,
      icon: Shield,
      title: 'Anti-Glare Lenses',
      subtitle: 'Positive, Negative or Cylindrical',
    },
    {
      id: 'blue-block' as PowerType,
      icon: Shield,
      title: 'Blue Block Lenses',
      subtitle: 'Positive, Negative or Cylindrical',
    },
    {
      id: 'photochromic' as PowerType,
      icon: Sun,
      title: 'Photochromic Lenses',
      subtitle: 'Positive, Negative or Cylindrical',
    },
    {
      id: 'color' as PowerType,
      icon: Palette,
      title: 'Colour Lenses',
      subtitle: 'Positive, Negative or Cylindrical',
    },
  ];

  const lensOptions = [
    {
      id: 'standard' as LensOption,
      title: 'Standard',
      description: 'Basic lens coating and material',
      price: '₹0',
    },
    {
      id: 'premium' as LensOption,
      title: 'Premium',
      description: 'Enhanced coating and thinner material',
      price: '₹999',
    },
    {
      id: 'luxury' as LensOption,
      title: 'Luxury',
      description: 'Ultra-thin with premium coating',
      price: '₹1999',
    },
  ];

  const powerStrengths = [
    {
      id: 'free' as PowerStrength,
      title: 'Up to ±5',
      subtitle: 'Free',
      description: 'Standard power range',
    },
    {
      id: 'paid' as PowerStrength,
      title: 'Up to ±10',
      subtitle: '₹999',
      description: 'Extended power range',
    },
  ];

  const prescriptionMethods = [
    {
      id: 'upload' as PrescriptionMethod,
      icon: Upload,
      title: 'Upload File',
      description: 'Upload prescription image or PDF',
    },
    {
      id: 'manual' as PrescriptionMethod,
      icon: FileText,
      title: 'Enter Manually',
      description: 'Fill in prescription details',
    },
    {
      id: 'email' as PrescriptionMethod,
      icon: Mail,
      title: 'Email Later',
      description: 'Send prescription via email',
    },
  ];

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          onClick={(e) => e.stopPropagation()}
          className="bg-white dark:bg-card rounded-2xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl"
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
              Configure Your Lenses
            </h2>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
            >
              <X className="h-5 w-5" />
            </Button>
          </div>

          {/* Progress Bar */}
          <div className="mb-8">
            <div className="flex justify-between text-sm text-gray-500 dark:text-gray-400 mb-2">
              <span>Step {currentStep} of 4</span>
              <span>{Math.round((currentStep / 4) * 100)}% Complete</span>
            </div>
            <Progress value={(currentStep / 4) * 100} className="h-2" />
          </div>

          {/* Step 1: Lens Type */}
          {currentStep === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <h3 className="text-xl font-semibold mb-6 text-gray-900 dark:text-white">
                Choose Lens Type
              </h3>
              <div className="grid gap-4">
                {lensTypes.map((type) => {
                  const Icon = type.icon;
                  const isSelected = selections.lensType === type.id;
                  return (
                    <button
                      key={type.id}
                      onClick={() => setSelections(prev => ({ ...prev, lensType: type.id }))}
                      className={`p-4 rounded-2xl border-2 transition-all text-left ${
                        isSelected
                          ? 'border-sky-500 bg-sky-50 dark:bg-sky-900/20 shadow-lg'
                          : 'border-gray-200 dark:border-gray-700 hover:border-sky-300 dark:hover:border-sky-600'
                      }`}
                    >
                      <div className="flex items-start gap-4">
                        <div className={`p-3 rounded-xl ${
                          isSelected ? 'bg-sky-500 text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400'
                        }`}>
                          <Icon className="h-6 w-6" />
                        </div>
                        <div>
                          <h4 className="font-semibold text-gray-900 dark:text-white">{type.title}</h4>
                          <p className="text-sm text-gray-600 dark:text-gray-400">{type.subtitle}</p>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}

          {/* Step 2: Power Type */}
          {currentStep === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <h3 className="text-xl font-semibold mb-6 text-gray-900 dark:text-white">
                Select Power Type
              </h3>
              <div className="grid gap-4">
                {powerTypes.map((type) => {
                  const Icon = type.icon;
                  const isSelected = selections.powerType === type.id;
                  return (
                    <button
                      key={type.id}
                      onClick={() => setSelections(prev => ({ ...prev, powerType: type.id }))}
                      className={`p-4 rounded-2xl border-2 transition-all text-left ${
                        isSelected
                          ? 'border-sky-500 bg-sky-50 dark:bg-sky-900/20 shadow-lg'
                          : 'border-gray-200 dark:border-gray-700 hover:border-sky-300 dark:hover:border-sky-600'
                      }`}
                    >
                      <div className="flex items-start gap-4">
                        <div className={`p-3 rounded-xl ${
                          isSelected ? 'bg-sky-500 text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400'
                        }`}>
                          <Icon className="h-6 w-6" />
                        </div>
                        <div>
                          <h4 className="font-semibold text-gray-900 dark:text-white">{type.title}</h4>
                          <p className="text-sm text-gray-600 dark:text-gray-400">{type.subtitle}</p>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}

          {/* Step 3: Lens Options */}
          {currentStep === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <h3 className="text-xl font-semibold mb-6 text-gray-900 dark:text-white">
                Choose Lens Options
              </h3>
              <div className="grid gap-4">
                {lensOptions.map((option) => {
                  const isSelected = selections.lensOption === option.id;
                  return (
                    <button
                      key={option.id}
                      onClick={() => setSelections(prev => ({ ...prev, lensOption: option.id }))}
                      className={`p-6 rounded-2xl border-2 transition-all text-left ${
                        isSelected
                          ? 'border-sky-500 bg-sky-50 dark:bg-sky-900/20 shadow-lg'
                          : 'border-gray-200 dark:border-gray-700 hover:border-sky-300 dark:hover:border-sky-600'
                      }`}
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-semibold text-lg text-gray-900 dark:text-white">{option.title}</h4>
                          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{option.description}</p>
                        </div>
                        <span className="text-lg font-bold text-sky-600 dark:text-sky-400">{option.price}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}

          {/* Step 4: Add Power */}
          {currentStep === 4 && (
            <motion.div
              key="step4"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <h3 className="text-xl font-semibold mb-6 text-gray-900 dark:text-white">
                Add Power & Prescription
              </h3>
              
              <div className="space-y-6">
                {/* Power Strength */}
                <div>
                  <h4 className="font-medium text-gray-900 dark:text-white mb-3">Power Strength</h4>
                  <div className="grid grid-cols-2 gap-3">
                    {powerStrengths.map((strength) => {
                      const isSelected = selections.powerStrength === strength.id;
                      return (
                        <button
                          key={strength.id}
                          onClick={() => setSelections(prev => ({ ...prev, powerStrength: strength.id }))}
                          className={`p-4 rounded-2xl border-2 transition-all text-center ${
                            isSelected
                              ? 'border-sky-500 bg-sky-50 dark:bg-sky-900/20 shadow-lg'
                              : 'border-gray-200 dark:border-gray-700 hover:border-sky-300 dark:hover:border-sky-600'
                          }`}
                        >
                          <div className="text-lg font-semibold text-gray-900 dark:text-white">{strength.title}</div>
                          <div className="text-sky-600 dark:text-sky-400 font-bold">{strength.subtitle}</div>
                          <div className="text-sm text-gray-600 dark:text-gray-400 mt-1">{strength.description}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Prescription Method */}
                <div>
                  <h4 className="font-medium text-gray-900 dark:text-white mb-3">Prescription Method</h4>
                  <div className="grid gap-3">
                    {prescriptionMethods.map((method) => {
                      const Icon = method.icon;
                      const isSelected = selections.prescriptionMethod === method.id;
                      return (
                        <button
                          key={method.id}
                          onClick={() => setSelections(prev => ({ ...prev, prescriptionMethod: method.id }))}
                          className={`p-4 rounded-2xl border-2 transition-all text-left ${
                            isSelected
                              ? 'border-sky-500 bg-sky-50 dark:bg-sky-900/20 shadow-lg'
                              : 'border-gray-200 dark:border-gray-700 hover:border-sky-300 dark:hover:border-sky-600'
                          }`}
                        >
                          <div className="flex items-center gap-4">
                            <div className={`p-3 rounded-xl ${
                              isSelected ? 'bg-sky-500 text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400'
                            }`}>
                              <Icon className="h-6 w-6" />
                            </div>
                            <div>
                              <h5 className="font-semibold text-gray-900 dark:text-white">{method.title}</h5>
                              <p className="text-sm text-gray-600 dark:text-gray-400">{method.description}</p>
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Navigation */}
          <div className="flex justify-between mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
            <Button
              onClick={handleBack}
              disabled={currentStep === 1}
              variant="outline"
              className="flex items-center gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </Button>

            {currentStep < 4 ? (
              <Button
                onClick={handleNext}
                disabled={!isStepValid()}
                className="flex items-center gap-2 bg-sky-500 hover:bg-sky-600 text-white"
              >
                Next
                <ArrowRight className="h-4 w-4" />
              </Button>
            ) : (
              <Button
                onClick={handleFinish}
                disabled={!isStepValid()}
                className="bg-sky-500 hover:bg-sky-600 text-white"
              >
                Add to Cart
              </Button>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default BuyNowModal;