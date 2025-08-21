import { useState, useEffect } from "react";
import Header from "@/components/header";
import FileUpload from "@/components/file-upload";
import ValidationProgress from "@/components/validation-progress";
import ValidationResults from "@/components/validation-results";
import JsonViewer from "@/components/json-viewer";
import { useRipsValidator } from "@/hooks/use-rips-validator";
import { useValidationHistory } from "@/hooks/use-validation-history";
import { useToast } from "@/hooks/use-toast";

export default function Home() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileContent, setFileContent] = useState<string>("");
  const { toast } = useToast();
  
  const {
    validateFile,
    validationResult,
    isValidating,
    progress,
    currentStep,
  } = useRipsValidator();

  const { addToHistory, stats } = useValidationHistory();

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey) {
        switch (e.key) {
          case 'o':
            e.preventDefault();
            document.getElementById('file-input')?.click();
            break;
          case 'Enter':
            e.preventDefault();
            if (selectedFile && !isValidating) {
              handleValidate();
            }
            break;
          case 's':
            e.preventDefault();
            if (validationResult) {
              handleExport();
            }
            break;
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [selectedFile, isValidating, validationResult]);

  const handleFileSelect = (file: File, content: string) => {
    setSelectedFile(file);
    setFileContent(content);
    toast({
      title: "Archivo cargado",
      description: "El archivo se ha cargado correctamente.",
    });
  };

  const handleValidate = async () => {
    if (!selectedFile || !fileContent) return;

    try {
      const result = await validateFile(fileContent);
      if (result) {
        addToHistory({
          fileName: selectedFile.name,
          errorCount: result.errors.length,
          warningCount: result.warnings.length,
          validCount: result.validCount,
          results: result,
        });

        toast({
          title: result.isValid ? "Validación exitosa" : "Validación completada",
          description: result.isValid 
            ? "El archivo RIPS cumple con todos los requisitos."
            : `Se encontraron ${result.errors.length} errores y ${result.warnings.length} advertencias.`,
          variant: result.isValid ? "default" : result.errors.length > 0 ? "destructive" : "default",
        });
      }
    } catch (error) {
      toast({
        title: "Error de validación",
        description: "Ocurrió un error durante la validación del archivo.",
        variant: "destructive",
      });
    }
  };

  const handleExport = () => {
    if (!validationResult || !selectedFile) return;

    const report = generateReport(validationResult, selectedFile.name);
    const blob = new Blob([report], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = `reporte_validacion_${selectedFile.name}_${new Date().toISOString().slice(0, 10)}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    toast({
      title: "Reporte exportado",
      description: "El reporte de validación se ha descargado correctamente.",
    });
  };

  const generateReport = (result: any, fileName: string): string => {
    let text = `REPORTE DE VALIDACIÓN RIPS\n`;
    text += `=====================================\n\n`;
    text += `Archivo: ${fileName}\n`;
    text += `Fecha: ${new Date().toLocaleString('es-CO')}\n\n`;
    text += `RESUMEN\n`;
    text += `-------\n`;
    text += `Validaciones exitosas: ${result.validCount}\n`;
    text += `Errores encontrados: ${result.errors.length}\n`;
    text += `Advertencias: ${result.warnings.length}\n\n`;

    if (result.errors.length > 0) {
      text += `ERRORES\n`;
      text += `-------\n`;
      result.errors.forEach((error: any, index: number) => {
        text += `${index + 1}. Línea ${error.line}: ${error.message}\n`;
        if (error.field) text += `   Campo: ${error.field}\n`;
      });
      text += `\n`;
    }

    if (result.warnings.length > 0) {
      text += `ADVERTENCIAS\n`;
      text += `------------\n`;
      result.warnings.forEach((warning: any, index: number) => {
        text += `${index + 1}. Línea ${warning.line}: ${warning.message}\n`;
        if (warning.field) text += `   Campo: ${warning.field}\n`;
      });
      text += `\n`;
    }

    text += `Generado por Validador RIPS - Ministerio de Salud y Protección Social\n`;
    return text;
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);
    setFileContent("");
    toast({
      title: "Archivo eliminado",
      description: "El archivo se ha eliminado correctamente.",
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Header stats={stats} />
      
      <main className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
          {/* Left Panel */}
          <div className="space-y-6">
            <FileUpload 
              onFileSelect={handleFileSelect}
              onValidate={handleValidate}
              onExport={handleExport}
              onRemoveFile={handleRemoveFile}
              selectedFile={selectedFile}
              canValidate={!!selectedFile && !isValidating}
              canExport={!!validationResult}
            />

            {isValidating && (
              <ValidationProgress 
                progress={progress}
                currentStep={currentStep}
              />
            )}

            {validationResult && !isValidating && (
              <ValidationResults 
                result={validationResult}
                onIssueClick={(line: number) => {
                  // Scroll to line in JSON viewer
                  const lineElement = document.querySelector(`[data-line="${line}"]`);
                  if (lineElement) {
                    lineElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
                  }
                }}
              />
            )}
          </div>

          {/* Right Panel */}
          {fileContent && (
            <div className="xl:sticky xl:top-8">
              <JsonViewer 
                content={fileContent}
                validationResult={validationResult}
              />
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 mt-12">
        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <div className="text-sm text-gray-600 dark:text-gray-400">
              <p><strong>Portal de Demostración</strong> - Ministerio de Salud y Protección Social</p>
              <p>Las validaciones se basan en el anexo técnico de las Resoluciones 2275 y 2804 de 2023</p>
            </div>
            <div className="flex items-center space-x-4 text-sm text-gray-500 dark:text-gray-400">
              <a href="#" className="hover:text-primary-500 transition-colors">Documentación</a>
              <a href="#" className="hover:text-primary-500 transition-colors">Soporte</a>
              <a href="#" className="hover:text-primary-500 transition-colors">Términos de Uso</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
