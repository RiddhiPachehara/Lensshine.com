import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronLeft, CheckCircle, Upload, Eye, Glasses } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface SelectLensesModalProps {
  isOpen: boolean;
  onClose: () => void;
  productId: string;
}

interface PrescriptionData {
  method: 'upload' | 'manual' | 'email';
  fileUrl?: string;
  manualData?: {
    rightEye: { sphere: string; cylinder: string; axis: string };
    leftEye: { sphere: string; cylinder: string; axis: string };
  };
}

const SelectLensesModal = ({ isOpen, onClose, productId }: SelectLensesModalProps) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [selections, setSelections] = useState({
    lensType: '',
    powerType: '',
    lensOptions: '',
    powerStrength: '',
    prescription: ''
  });
  const [showPrescriptionModal, setShowPrescriptionModal] = useState(false);
  const [prescriptionType, setPrescriptionType] = useState<'upload' | 'manual' | 'email' | ''>('');
  const [prescriptionFile, setPrescriptionFile] = useState<File | null>(null);
  const [manualPrescription, setManualPrescription] = useState({
    rightEye: { sphere: '', cylinder: '', axis: '' },
    leftEye: { sphere: '', cylinder: '', axis: '' }
  });

  const lensTypes = [
    {
      id: 'power',
      title: 'With Power / Single Vision',
      subtitle: 'Corrective lenses for vision needs',
      icon: <Glasses className="h-8 w-8" />
    },
    {
      id: 'zero',
      title: 'Zero Power',
      subtitle: 'Clear lenses without prescription',
      icon: <Eye className="h-8 w-8" />
    },
    {
      id: 'frame',
      title: 'Frame Only',
      subtitle: 'Just the frame without lenses',
      icon: <CheckCircle className="h-8 w-8" />
    }
  ];

  const powerTypes = [
    {
      id: 'anti-glare',
      title: 'Anti-Glare Lenses',
      subtitle: 'Positive, Negative or Cylindrical',
      price: 'Free'
    },
    {
      id: 'blue-block',
      title: 'Blue Block Lenses',
      subtitle: 'Positive, Negative or Cylindrical',
      price: '₹499'
    },
    {
      id: 'photochromic',
      title: 'Photochromic Lenses',
      subtitle: 'Positive, Negative or Cylindrical',
      price: '₹999'
    },
    {
      id: 'colour',
      title: 'Colour Lenses',
      subtitle: 'Positive, Negative or Cylindrical',
      price: '₹799'
    }
  ];

  const lensOptions = [
    {
      id: 'standard',
      title: 'Standard Package',
      description: 'Basic lens with minimal coating',
      price: 'Free'
    },
    {
      id: 'premium',
      title: 'Premium Package',
      description: 'Enhanced coating with better durability',
      price: '₹399'
    },
    {
      id: 'ultimate',
      title: 'Ultimate Package',
      description: 'All premium features included',
      price: '₹699'
    }
  ];

  const powerOptions = [
    {
      id: 'basic',
      title: 'Up to ±5 (Free)',
      subtitle: 'Standard power range',
      price: 'Free'
    },
    {
      id: 'extended',
      title: 'Up to ±10 (₹999)',
      subtitle: 'Extended power range',
      price: '₹999'
    }
  ];

  const prescriptionOptions = [
    {
      id: 'upload',
      title: 'Upload File',
      subtitle: 'Upload prescription image/PDF',
      icon: <Upload className="h-6 w-6" />
    },
    {
      id: 'manual',
      title: 'Enter Manually',
      subtitle: 'Input prescription details',
      icon: <Eye className="h-6 w-6" />
    },
    {
      id: 'email',
      title: 'Email Later',
      subtitle: 'Send prescription via email',
      icon: <CheckCircle className="h-6 w-6" />
    }
  ];

  const nextStep = () => {
    if (currentStep < 4) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const selectOption = (category: string, value: string) => {
    setSelections(prev => ({ ...prev, [category]: value }));
    setTimeout(() => nextStep(), 300);
  };

  const handlePrescriptionSelect = (type: 'upload' | 'manual' | 'email') => {
    setPrescriptionType(type);
    setSelections(prev => ({ ...prev, prescription: type }));
    
    if (type === 'email') {
      // Email later - just mark as selected
      setShowPrescriptionModal(false);
    } else {
      // Show the prescription input modal
      setShowPrescriptionModal(true);
    }
  };

  const handlePrescriptionFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setPrescriptionFile(e.target.files[0]);
    }
  };

  const handleManualPrescriptionSave = () => {
    setShowPrescriptionModal(false);
  };

  const handleFinish = () => {
    // Handle final selection submission
    const finalData = {
      ...selections,
      prescriptionFile: prescriptionFile ? prescriptionFile.name : null,
      manualPrescription: prescriptionType === 'manual' ? manualPrescription : null
    };
    console.log('Final selections:', finalData);
    onClose();
  };

  const resetModal = () => {
    setCurrentStep(1);
    setSelections({
      lensType: '',
      powerType: '',
      lensOptions: '',
      powerStrength: '',
      prescription: ''
    });
  };

  const handleClose = () => {
    resetModal();
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={handleClose}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: "spring", duration: 0.5 }}
            className="bg-card border border-border rounded-lg w-full max-w-md max-h-[90vh] overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-border">
              <div className="flex items-center gap-3">
                {currentStep > 1 && (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={prevStep}
                    className="h-8 w-8"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                )}
                <h2 className="font-serif text-2xl font-medium text-foreground">
                  Select Lenses
                </h2>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={handleClose}
                className="h-8 w-8"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            {/* Progress Bar */}
            <div className="px-6 py-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">
                  Step {currentStep} of 4
                </span>
                <span className="text-sm text-muted-foreground">
                  {Math.round((currentStep / 4) * 100)}%
                </span>
              </div>
              <div className="w-full bg-muted rounded-full h-2">
                <motion.div
                  className="bg-brand-primary h-2 rounded-full"
                  initial={{ width: '25%' }}
                  animate={{ width: `${(currentStep / 4) * 100}%` }}
                  transition={{ duration: 0.3 }}
                />
              </div>
            </div>

            {/* Content */}
            <div className="p-6 overflow-y-auto max-h-96">
              <AnimatePresence mode="wait">
                {/* Step 1: Lens Type */}
                {currentStep === 1 && (
                  <motion.div
                    key="step1"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="space-y-4"
                  >
                    <h3 className="text-lg font-semibold text-foreground mb-4">
                      Choose Lens Type
                    </h3>
                    {lensTypes.map((type) => (
                      <motion.button
                        key={type.id}
                        onClick={() => selectOption('lensType', type.id)}
                        className="w-full p-4 rounded-2xl bg-card hover:bg-card/80 border border-border text-left transition-all duration-200 hover:shadow-lg hover:scale-[1.02]"
                        whileHover={{ y: -2 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        <div className="flex items-center gap-4">
                          <div className="text-brand-primary">
                            {type.icon}
                          </div>
                          <div>
                            <h4 className="font-semibold text-foreground">
                              {type.title}
                            </h4>
                            <p className="text-sm text-muted-foreground">
                              {type.subtitle}
                            </p>
                          </div>
                        </div>
                      </motion.button>
                    ))}
                  </motion.div>
                )}

                {/* Step 2: Power Type */}
                {currentStep === 2 && (
                  <motion.div
                    key="step2"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="space-y-4"
                  >
                    <h3 className="text-lg font-semibold text-foreground mb-4">
                      Choose Power Type
                    </h3>
                    {powerTypes.map((type) => (
                      <motion.button
                        key={type.id}
                        onClick={() => selectOption('powerType', type.id)}
                        className="w-full p-4 rounded-2xl bg-card hover:bg-card/80 border border-border text-left transition-all duration-200 hover:shadow-lg hover:scale-[1.02]"
                        whileHover={{ y: -2 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <h4 className="font-semibold text-foreground">
                              {type.title}
                            </h4>
                            <p className="text-sm text-muted-foreground">
                              {type.subtitle}
                            </p>
                          </div>
                          <div className="text-brand-primary font-semibold">
                            {type.price}
                          </div>
                        </div>
                      </motion.button>
                    ))}
                  </motion.div>
                )}

                {/* Step 3: Lens Options */}
                {currentStep === 3 && (
                  <motion.div
                    key="step3"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="space-y-4"
                  >
                    <h3 className="text-lg font-semibold text-foreground mb-4">
                      Choose Lens Package
                    </h3>
                    {lensOptions.map((option) => (
                      <motion.button
                        key={option.id}
                        onClick={() => selectOption('lensOptions', option.id)}
                        className="w-full p-4 rounded-2xl bg-card hover:bg-card/80 border border-border text-left transition-all duration-200 hover:shadow-lg hover:scale-[1.02]"
                        whileHover={{ y: -2 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <h4 className="font-semibold text-foreground">
                              {option.title}
                            </h4>
                            <p className="text-sm text-muted-foreground">
                              {option.description}
                            </p>
                          </div>
                          <div className="text-brand-primary font-semibold">
                            {option.price}
                          </div>
                        </div>
                      </motion.button>
                    ))}
                  </motion.div>
                )}

                {/* Step 4: Add Power */}
                {currentStep === 4 && (
                  <motion.div
                    key="step4"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="space-y-6"
                  >
                    <h3 className="text-lg font-semibold text-foreground mb-4">
                      Add Power & Prescription
                    </h3>
                    
                    {/* Power Strength */}
                    <div>
                      <h4 className="font-medium text-foreground mb-3">
                        Power Strength
                      </h4>
                      <div className="space-y-3">
                        {powerOptions.map((option) => (
                          <motion.button
                            key={option.id}
                            onClick={() => setSelections(prev => ({ ...prev, powerStrength: option.id }))}
                            className={`w-full p-3 rounded-xl border text-left transition-all duration-200 ${
                              selections.powerStrength === option.id
                                ? 'border-brand-primary bg-brand-primary/10'
                                : 'border-border bg-card hover:bg-card/80'
                            }`}
                            whileHover={{ y: -1 }}
                            whileTap={{ scale: 0.98 }}
                          >
                            <div className="flex items-center justify-between">
                              <div>
                                <h5 className="font-medium text-foreground">
                                  {option.title}
                                </h5>
                                <p className="text-sm text-muted-foreground">
                                  {option.subtitle}
                                </p>
                              </div>
                              <div className="text-brand-primary font-semibold">
                                {option.price}
                              </div>
                            </div>
                          </motion.button>
                        ))}
                      </div>
                    </div>

                    {/* Prescription Options */}
                    <div>
                      <h4 className="font-medium text-foreground mb-3">
                        Prescription Method
                      </h4>
                      <div className="space-y-3">
                        {prescriptionOptions.map((option) => (
                          <motion.button
                            key={option.id}
                            onClick={() => handlePrescriptionSelect(option.id as 'upload' | 'manual' | 'email')}
                            className={`w-full p-3 rounded-xl border text-left transition-all duration-200 ${
                              selections.prescription === option.id
                                ? 'border-brand-primary bg-brand-primary/10'
                                : 'border-border bg-card hover:bg-card/80'
                            }`}
                            whileHover={{ y: -1 }}
                            whileTap={{ scale: 0.98 }}
                          >
                            <div className="flex items-center gap-3">
                              <div className="text-brand-primary">
                                {option.icon}
                              </div>
                              <div>
                                <h5 className="font-medium text-foreground">
                                  {option.title}
                                </h5>
                                <p className="text-sm text-muted-foreground">
                                  {option.subtitle}
                                </p>
                              </div>
                            </div>
                          </motion.button>
                        ))}
                      </div>
                    </div>

                    {/* Prescription Input Modal Overlay */}
                    {showPrescriptionModal && (
                      <div className="absolute inset-0 bg-card rounded-lg p-6 overflow-y-auto">
                        <div className="space-y-4">
                          <div className="flex items-center justify-between mb-4">
                            <h4 className="font-semibold text-foreground">
                              {prescriptionType === 'upload' ? 'Upload Prescription' : 'Enter Prescription'}
                            </h4>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => setShowPrescriptionModal(false)}
                              className="h-8 w-8"
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </div>

                          {prescriptionType === 'upload' && (
                            <div className="space-y-4">
                              <div className="border-2 border-dashed border-border rounded-xl p-8 text-center">
                                <Upload className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                                <input
                                  type="file"
                                  accept="image/*,.pdf"
                                  onChange={handlePrescriptionFileChange}
                                  className="hidden"
                                  id="prescription-upload"
                                />
                                <label
                                  htmlFor="prescription-upload"
                                  className="cursor-pointer text-sm text-muted-foreground"
                                >
                                  {prescriptionFile ? (
                                    <p className="text-foreground font-medium">{prescriptionFile.name}</p>
                                  ) : (
                                    <>
                                      <p className="font-medium text-foreground mb-1">Click to upload</p>
                                      <p>or drag and drop</p>
                                      <p className="text-xs mt-2">PNG, JPG or PDF (max. 5MB)</p>
                                    </>
                                  )}
                                </label>
                              </div>
                              <Button
                                onClick={() => setShowPrescriptionModal(false)}
                                className="w-full"
                                disabled={!prescriptionFile}
                              >
                                Save Prescription
                              </Button>
                            </div>
                          )}

                          {prescriptionType === 'manual' && (
                            <div className="space-y-4">
                              <div className="space-y-3">
                                <h5 className="font-medium text-foreground">Right Eye (OD)</h5>
                                <div className="grid grid-cols-3 gap-3">
                                  <div>
                                    <label className="text-xs text-muted-foreground">Sphere (SPH)</label>
                                    <input
                                      type="text"
                                      placeholder="±0.00"
                                      value={manualPrescription.rightEye.sphere}
                                      onChange={(e) => setManualPrescription(prev => ({
                                        ...prev,
                                        rightEye: { ...prev.rightEye, sphere: e.target.value }
                                      }))}
                                      className="w-full mt-1 px-3 py-2 border border-border rounded-lg bg-background text-foreground"
                                    />
                                  </div>
                                  <div>
                                    <label className="text-xs text-muted-foreground">Cylinder (CYL)</label>
                                    <input
                                      type="text"
                                      placeholder="±0.00"
                                      value={manualPrescription.rightEye.cylinder}
                                      onChange={(e) => setManualPrescription(prev => ({
                                        ...prev,
                                        rightEye: { ...prev.rightEye, cylinder: e.target.value }
                                      }))}
                                      className="w-full mt-1 px-3 py-2 border border-border rounded-lg bg-background text-foreground"
                                    />
                                  </div>
                                  <div>
                                    <label className="text-xs text-muted-foreground">Axis</label>
                                    <input
                                      type="text"
                                      placeholder="0-180"
                                      value={manualPrescription.rightEye.axis}
                                      onChange={(e) => setManualPrescription(prev => ({
                                        ...prev,
                                        rightEye: { ...prev.rightEye, axis: e.target.value }
                                      }))}
                                      className="w-full mt-1 px-3 py-2 border border-border rounded-lg bg-background text-foreground"
                                    />
                                  </div>
                                </div>
                              </div>

                              <div className="space-y-3">
                                <h5 className="font-medium text-foreground">Left Eye (OS)</h5>
                                <div className="grid grid-cols-3 gap-3">
                                  <div>
                                    <label className="text-xs text-muted-foreground">Sphere (SPH)</label>
                                    <input
                                      type="text"
                                      placeholder="±0.00"
                                      value={manualPrescription.leftEye.sphere}
                                      onChange={(e) => setManualPrescription(prev => ({
                                        ...prev,
                                        leftEye: { ...prev.leftEye, sphere: e.target.value }
                                      }))}
                                      className="w-full mt-1 px-3 py-2 border border-border rounded-lg bg-background text-foreground"
                                    />
                                  </div>
                                  <div>
                                    <label className="text-xs text-muted-foreground">Cylinder (CYL)</label>
                                    <input
                                      type="text"
                                      placeholder="±0.00"
                                      value={manualPrescription.leftEye.cylinder}
                                      onChange={(e) => setManualPrescription(prev => ({
                                        ...prev,
                                        leftEye: { ...prev.leftEye, cylinder: e.target.value }
                                      }))}
                                      className="w-full mt-1 px-3 py-2 border border-border rounded-lg bg-background text-foreground"
                                    />
                                  </div>
                                  <div>
                                    <label className="text-xs text-muted-foreground">Axis</label>
                                    <input
                                      type="text"
                                      placeholder="0-180"
                                      value={manualPrescription.leftEye.axis}
                                      onChange={(e) => setManualPrescription(prev => ({
                                        ...prev,
                                        leftEye: { ...prev.leftEye, axis: e.target.value }
                                      }))}
                                      className="w-full mt-1 px-3 py-2 border border-border rounded-lg bg-background text-foreground"
                                    />
                                  </div>
                                </div>
                              </div>

                              <Button
                                onClick={handleManualPrescriptionSave}
                                className="w-full"
                              >
                                Save Prescription
                              </Button>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Finish Button */}
                    <Button
                      onClick={handleFinish}
                      className="w-full btn-neon mt-6 h-11 rounded-sm text-xs uppercase tracking-[0.16em]"
                      disabled={!selections.powerStrength || !selections.prescription}
                    >
                      Add to Cart
                    </Button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default SelectLensesModal;