import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Upload, FileText, Camera, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';

interface PrescriptionModalProps {
  isOpen: boolean;
  onClose: () => void;
  productId: string;
}

const PrescriptionModal: React.FC<PrescriptionModalProps> = ({ isOpen, onClose, productId }) => {
  const { toast } = useToast();
  const [method, setMethod] = useState<'manual' | 'upload'>('upload');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  
  const [prescription, setPrescription] = useState({
    rightEye: { sphere: '', cylinder: '', axis: '' },
    leftEye: { sphere: '', cylinder: '', axis: '' },
    pd: ''
  });

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast({
          title: "File too large",
          description: "Please upload files smaller than 5MB",
          variant: "destructive"
        });
        return;
      }
      setUploadedFile(file);
    }
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    
    try {
      // TODO: Integrate with Supabase
      // Save prescription and proceed to cart/checkout
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      toast({
        title: "Prescription saved! ✓",
        description: "Proceeding to checkout..."
      });
      
      onClose();
      // Navigate to checkout or cart
      
    } catch (error) {
      toast({
        title: "Error saving prescription",
        description: "Please try again",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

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
          className="bg-card rounded-lg p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto border border-border shadow-2xl"
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-serif text-2xl font-medium text-foreground">
              Add Prescription
            </h2>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="text-muted-foreground hover:text-foreground"
            >
              <X className="h-5 w-5" />
            </Button>
          </div>

          {/* Method Selection */}
          <div className="grid grid-cols-2 gap-3 mb-6">
            <Button
              variant={method === 'upload' ? 'default' : 'outline'}
              onClick={() => setMethod('upload')}
              className={method === 'upload' ? 'btn-neon' : 'btn-ghost-neon'}
            >
              <Upload className="h-4 w-4 mr-2" />
              Upload
            </Button>
            <Button
              variant={method === 'manual' ? 'default' : 'outline'}
              onClick={() => setMethod('manual')}
              className={method === 'manual' ? 'btn-neon' : 'btn-ghost-neon'}
            >
              <FileText className="h-4 w-4 mr-2" />
              Manual
            </Button>
          </div>

          {/* Upload Method */}
          {method === 'upload' && (
            <div className="space-y-4">
              {!uploadedFile ? (
                <div className="border-2 border-dashed border-border rounded-xl p-6 text-center">
                  <Camera className="h-8 w-8 text-muted-foreground mx-auto mb-3" />
                  <p className="text-foreground font-medium mb-2">
                    Upload your prescription
                  </p>
                  <p className="text-xs text-muted-foreground mb-4">
                    JPG, PNG, PDF (Max 5MB)
                  </p>
                  
                  <input
                    type="file"
                    accept=".jpg,.jpeg,.png,.pdf"
                    onChange={handleFileUpload}
                    className="hidden"
                    id="prescription-file"
                  />
                  
                  <Button asChild variant="outline" className="btn-ghost-neon">
                    <label htmlFor="prescription-file" className="cursor-pointer">
                      Choose File
                    </label>
                  </Button>
                </div>
              ) : (
                <div className="bg-muted/50 rounded-xl p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <FileText className="h-5 w-5 text-brand-primary" />
                    <div>
                      <p className="font-medium text-foreground text-sm">
                        {uploadedFile.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {(uploadedFile.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setUploadedFile(null)}
                    className="text-red-500 hover:text-red-600"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </div>
          )}

          {/* Manual Method */}
          {method === 'manual' && (
            <div className="space-y-4">
              {/* Right Eye */}
              <div>
                <h4 className="font-medium text-foreground mb-2">Right Eye</h4>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <Label htmlFor="r-sph" className="text-xs">SPH</Label>
                    <Input
                      id="r-sph"
                      value={prescription.rightEye.sphere}
                      onChange={(e) => setPrescription(prev => ({
                        ...prev,
                        rightEye: { ...prev.rightEye, sphere: e.target.value }
                      }))}
                      placeholder="-2.50"
                      className="bg-background text-sm"
                    />
                  </div>
                  <div>
                    <Label htmlFor="r-cyl" className="text-xs">CYL</Label>
                    <Input
                      id="r-cyl"
                      value={prescription.rightEye.cylinder}
                      onChange={(e) => setPrescription(prev => ({
                        ...prev,
                        rightEye: { ...prev.rightEye, cylinder: e.target.value }
                      }))}
                      placeholder="-0.75"
                      className="bg-background text-sm"
                    />
                  </div>
                  <div>
                    <Label htmlFor="r-axis" className="text-xs">AXIS</Label>
                    <Input
                      id="r-axis"
                      value={prescription.rightEye.axis}
                      onChange={(e) => setPrescription(prev => ({
                        ...prev,
                        rightEye: { ...prev.rightEye, axis: e.target.value }
                      }))}
                      placeholder="90"
                      className="bg-background text-sm"
                    />
                  </div>
                </div>
              </div>

              {/* Left Eye */}
              <div>
                <h4 className="font-medium text-foreground mb-2">Left Eye</h4>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <Label htmlFor="l-sph" className="text-xs">SPH</Label>
                    <Input
                      id="l-sph"
                      value={prescription.leftEye.sphere}
                      onChange={(e) => setPrescription(prev => ({
                        ...prev,
                        leftEye: { ...prev.leftEye, sphere: e.target.value }
                      }))}
                      placeholder="-2.25"
                      className="bg-background text-sm"
                    />
                  </div>
                  <div>
                    <Label htmlFor="l-cyl" className="text-xs">CYL</Label>
                    <Input
                      id="l-cyl"
                      value={prescription.leftEye.cylinder}
                      onChange={(e) => setPrescription(prev => ({
                        ...prev,
                        leftEye: { ...prev.leftEye, cylinder: e.target.value }
                      }))}
                      placeholder="-0.50"
                      className="bg-background text-sm"
                    />
                  </div>
                  <div>
                    <Label htmlFor="l-axis" className="text-xs">AXIS</Label>
                    <Input
                      id="l-axis"
                      value={prescription.leftEye.axis}
                      onChange={(e) => setPrescription(prev => ({
                        ...prev,
                        leftEye: { ...prev.leftEye, axis: e.target.value }
                      }))}
                      placeholder="85"
                      className="bg-background text-sm"
                    />
                  </div>
                </div>
              </div>

              {/* PD */}
              <div>
                <Label htmlFor="pd">Pupillary Distance (PD)</Label>
                <Input
                  id="pd"
                  value={prescription.pd}
                  onChange={(e) => setPrescription(prev => ({ ...prev, pd: e.target.value }))}
                  placeholder="64mm"
                  className="bg-background"
                />
              </div>
            </div>
          )}

          {/* Submit Button */}
          <Button
            onClick={handleSubmit}
            disabled={isSubmitting || (method === 'upload' && !uploadedFile)}
            className="w-full mt-6 btn-neon h-11 rounded-sm text-xs uppercase tracking-[0.16em]"
          >
            {isSubmitting ? (
              "Saving..."
            ) : (
              <>
                <Check className="h-4 w-4 mr-2" />
                Save & Continue
              </>
            )}
          </Button>

          {/* Skip Option */}
          <div className="text-center mt-4">
            <Button
              variant="link"
              onClick={onClose}
              className="text-muted-foreground hover:text-foreground text-sm"
            >
              Skip for now (add prescription later)
            </Button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default PrescriptionModal;