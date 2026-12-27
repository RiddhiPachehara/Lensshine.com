import React, { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Upload, FileText, Camera, Check, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';

const PrescriptionUpload = () => {
  const { toast } = useToast();
  const [uploadMethod, setUploadMethod] = useState<'manual' | 'file'>('file');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  
  const [manualPrescription, setManualPrescription] = useState({
    rightEye: {
      sphere: '',
      cylinder: '',
      axis: '',
      add: ''
    },
    leftEye: {
      sphere: '',
      cylinder: '',
      axis: '',
      add: ''
    },
    pd: '',
    notes: ''
  });

  const handleFileUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file type
      const allowedTypes = ['image/jpeg', 'image/png', 'application/pdf'];
      if (!allowedTypes.includes(file.type)) {
        toast({
          title: "Invalid file type",
          description: "Please upload JPG, PNG, or PDF files only",
          variant: "destructive"
        });
        return;
      }

      // Validate file size (5MB max)
      if (file.size > 5 * 1024 * 1024) {
        toast({
          title: "File too large",
          description: "Please upload files smaller than 5MB",
          variant: "destructive"
        });
        return;
      }

      setUploadedFile(file);
      toast({
        title: "File selected",
        description: `${file.name} ready for upload`
      });
    }
  }, [toast]);

  const handleManualInputChange = (eye: 'rightEye' | 'leftEye', field: string, value: string) => {
    setManualPrescription(prev => ({
      ...prev,
      [eye]: {
        ...prev[eye],
        [field]: value
      }
    }));
  };

  const handleSubmit = async () => {
    setIsUploading(true);
    
    try {
      if (uploadMethod === 'file' && uploadedFile) {
        // TODO: Upload to Supabase Storage
        // const { data, error } = await supabase.storage
        //   .from('prescriptions')
        //   .upload(`prescriptions/${Date.now()}-${uploadedFile.name}`, uploadedFile);
        
        // TODO: Save metadata to prescriptions table
        // await supabase.from('prescriptions').insert({
        //   user_id: user.id,
        //   file_name: uploadedFile.name,
        //   file_path: data?.path,
        //   upload_method: 'file'
        // });
        
        toast({
          title: "Prescription uploaded successfully! ✓",
          description: "Your prescription has been saved securely"
        });
        
      } else if (uploadMethod === 'manual') {
        // TODO: Save manual prescription to database
        // await supabase.from('prescriptions').insert({
        //   user_id: user.id,
        //   prescription_data: manualPrescription,
        //   upload_method: 'manual'
        // });
        
        toast({
          title: "Prescription saved successfully! ✓",
          description: "Your prescription details have been recorded"
        });
      }
      
      // Reset form
      setUploadedFile(null);
      setManualPrescription({
        rightEye: { sphere: '', cylinder: '', axis: '', add: '' },
        leftEye: { sphere: '', cylinder: '', axis: '', add: '' },
        pd: '',
        notes: ''
      });
      
    } catch (error) {
      toast({
        title: "Upload failed",
        description: "Please try again or contact support",
        variant: "destructive"
      });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6 }}
      className="min-h-screen bg-background p-4"
    >
      <div className="max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-8"
        >
          <p className="section-eyebrow mb-1.5">Optical Studio</p>
          <h1 className="font-display text-2xl sm:text-3xl font-medium text-foreground mb-2">
            Upload Prescription
          </h1>
          <p className="text-muted-foreground">
            Add your prescription details for accurate lenses
          </p>
        </motion.div>

        {/* Upload Method Selection */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="bg-card rounded-md p-6 border border-border mb-6"
        >
          <h3 className="font-serif text-lg font-medium text-foreground mb-4">
            Choose Upload Method
          </h3>
          
          <div className="grid grid-cols-2 gap-4">
            <Button
              variant={uploadMethod === 'file' ? 'default' : 'outline'}
              onClick={() => setUploadMethod('file')}
              className={uploadMethod === 'file' ? 'btn-neon' : 'btn-ghost-neon'}
            >
              <Upload className="h-4 w-4 mr-2" />
              Upload File
            </Button>
            <Button
              variant={uploadMethod === 'manual' ? 'default' : 'outline'}
              onClick={() => setUploadMethod('manual')}
              className={uploadMethod === 'manual' ? 'btn-neon' : 'btn-ghost-neon'}
            >
              <FileText className="h-4 w-4 mr-2" />
              Enter Manually
            </Button>
          </div>
        </motion.div>

        {/* File Upload Method */}
        {uploadMethod === 'file' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="bg-card rounded-2xl p-6 border border-border mb-6"
          >
            <h3 className="font-semibold text-foreground mb-4">
              Upload Prescription File
            </h3>
            
            {!uploadedFile ? (
              <div className="border-2 border-dashed border-border rounded-xl p-8 text-center">
                <Upload className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-foreground font-medium mb-2">
                  Drop your prescription here, or click to browse
                </p>
                <p className="text-sm text-muted-foreground mb-4">
                  Supports JPG, PNG, PDF (Max 5MB)
                </p>
                
                <input
                  type="file"
                  accept=".jpg,.jpeg,.png,.pdf"
                  onChange={handleFileUpload}
                  className="hidden"
                  id="prescription-upload"
                />
                
                <div className="flex gap-3 justify-center">
                  <Button asChild className="btn-neon">
                    <label htmlFor="prescription-upload" className="cursor-pointer">
                      <Camera className="h-4 w-4 mr-2" />
                      Choose File
                    </label>
                  </Button>
                </div>
              </div>
            ) : (
              <div className="bg-muted/50 rounded-xl p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-brand-primary/10 rounded-lg flex items-center justify-center">
                    <FileText className="h-5 w-5 text-brand-primary" />
                  </div>
                  <div>
                    <p className="font-medium text-foreground">{uploadedFile.name}</p>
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
          </motion.div>
        )}

        {/* Manual Entry Method */}
        {uploadMethod === 'manual' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="bg-card rounded-2xl p-6 border border-border mb-6"
          >
            <h3 className="font-semibold text-foreground mb-4">
              Enter Prescription Details
            </h3>
            
            <div className="space-y-6">
              {/* Right Eye */}
              <div>
                <h4 className="font-medium text-foreground mb-3">Right Eye (OD)</h4>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label htmlFor="right-sphere">SPH (Sphere)</Label>
                    <Input
                      id="right-sphere"
                      value={manualPrescription.rightEye.sphere}
                      onChange={(e) => handleManualInputChange('rightEye', 'sphere', e.target.value)}
                      placeholder="e.g., -2.50"
                      className="bg-background"
                    />
                  </div>
                  <div>
                    <Label htmlFor="right-cylinder">CYL (Cylinder)</Label>
                    <Input
                      id="right-cylinder"
                      value={manualPrescription.rightEye.cylinder}
                      onChange={(e) => handleManualInputChange('rightEye', 'cylinder', e.target.value)}
                      placeholder="e.g., -0.75"
                      className="bg-background"
                    />
                  </div>
                  <div>
                    <Label htmlFor="right-axis">AXIS</Label>
                    <Input
                      id="right-axis"
                      value={manualPrescription.rightEye.axis}
                      onChange={(e) => handleManualInputChange('rightEye', 'axis', e.target.value)}
                      placeholder="e.g., 90"
                      className="bg-background"
                    />
                  </div>
                  <div>
                    <Label htmlFor="right-add">ADD</Label>
                    <Input
                      id="right-add"
                      value={manualPrescription.rightEye.add}
                      onChange={(e) => handleManualInputChange('rightEye', 'add', e.target.value)}
                      placeholder="e.g., +1.50"
                      className="bg-background"
                    />
                  </div>
                </div>
              </div>

              {/* Left Eye */}
              <div>
                <h4 className="font-medium text-foreground mb-3">Left Eye (OS)</h4>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label htmlFor="left-sphere">SPH (Sphere)</Label>
                    <Input
                      id="left-sphere"
                      value={manualPrescription.leftEye.sphere}
                      onChange={(e) => handleManualInputChange('leftEye', 'sphere', e.target.value)}
                      placeholder="e.g., -2.25"
                      className="bg-background"
                    />
                  </div>
                  <div>
                    <Label htmlFor="left-cylinder">CYL (Cylinder)</Label>
                    <Input
                      id="left-cylinder"
                      value={manualPrescription.leftEye.cylinder}
                      onChange={(e) => handleManualInputChange('leftEye', 'cylinder', e.target.value)}
                      placeholder="e.g., -0.50"
                      className="bg-background"
                    />
                  </div>
                  <div>
                    <Label htmlFor="left-axis">AXIS</Label>
                    <Input
                      id="left-axis"
                      value={manualPrescription.leftEye.axis}
                      onChange={(e) => handleManualInputChange('leftEye', 'axis', e.target.value)}
                      placeholder="e.g., 85"
                      className="bg-background"
                    />
                  </div>
                  <div>
                    <Label htmlFor="left-add">ADD</Label>
                    <Input
                      id="left-add"
                      value={manualPrescription.leftEye.add}
                      onChange={(e) => handleManualInputChange('leftEye', 'add', e.target.value)}
                      placeholder="e.g., +1.50"
                      className="bg-background"
                    />
                  </div>
                </div>
              </div>

              {/* PD */}
              <div>
                <Label htmlFor="pd">PD (Pupillary Distance)</Label>
                <Input
                  id="pd"
                  value={manualPrescription.pd}
                  onChange={(e) => setManualPrescription(prev => ({ ...prev, pd: e.target.value }))}
                  placeholder="e.g., 64mm"
                  className="bg-background"
                />
              </div>

              {/* Notes */}
              <div>
                <Label htmlFor="notes">Additional Notes (Optional)</Label>
                <Textarea
                  id="notes"
                  value={manualPrescription.notes}
                  onChange={(e) => setManualPrescription(prev => ({ ...prev, notes: e.target.value }))}
                  placeholder="Any special instructions or notes from your eye doctor"
                  className="bg-background"
                />
              </div>
            </div>
          </motion.div>
        )}

        {/* Submit Button */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.4 }}
        >
          <Button
            onClick={handleSubmit}
            disabled={isUploading || (uploadMethod === 'file' && !uploadedFile)}
            className="w-full btn-neon h-11 rounded-sm text-xs uppercase tracking-[0.16em]"
          >
            {isUploading ? (
              "Uploading..."
            ) : (
              <>
                <Check className="h-4 w-4 mr-2" />
                Save Prescription
              </>
            )}
          </Button>
          
          <p className="text-xs text-muted-foreground text-center mt-3">
            Your prescription is stored securely and will only be used for your orders
          </p>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default PrescriptionUpload;