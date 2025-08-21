import { useState } from "react";
import { ValidationResult } from "@shared/schema";
import { validateRipsData } from "@/lib/rips-validator";

export function useRipsValidator() {
  const [validationResult, setValidationResult] = useState<ValidationResult | null>(null);
  const [isValidating, setIsValidating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentStep, setCurrentStep] = useState("");

  const validateFile = async (content: string): Promise<ValidationResult | null> => {
    setIsValidating(true);
    setValidationResult(null);
    setProgress(0);

    const steps = [
      'Analizando estructura JSON...',
      'Validando campos obligatorios...',
      'Verificando formato de datos...',
      'Aplicando reglas RIPS...',
      'Generando reporte...'
    ];

    try {
      // Simulate validation progress
      for (let i = 0; i < steps.length; i++) {
        setCurrentStep(steps[i]);
        setProgress((i + 1) * 20);
        
        // Add some delay to show progress
        await new Promise(resolve => setTimeout(resolve, 300));
      }

      // Perform actual validation
      const result = await validateRipsData(content);
      setValidationResult(result);
      setProgress(100);
      
      return result;
    } catch (error) {
      console.error('Validation error:', error);
      return null;
    } finally {
      setIsValidating(false);
    }
  };

  return {
    validateFile,
    validationResult,
    isValidating,
    progress,
    currentStep,
  };
}
