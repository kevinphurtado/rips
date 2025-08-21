import { useRef, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

interface FileUploadProps {
  onFileSelect: (file: File, content: string) => void;
  onValidate: () => void;
  onExport: () => void;
  onRemoveFile: () => void;
  selectedFile: File | null;
  canValidate: boolean;
  canExport: boolean;
}

export default function FileUpload({
  onFileSelect,
  onValidate,
  onExport,
  onRemoveFile,
  selectedFile,
  canValidate,
  canExport,
}: FileUploadProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      processFile(files[0]);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      processFile(files[0]);
    }
  };

  const processFile = async (file: File) => {
    // Validate file type
    if (!file.type.includes('json') && !file.name.endsWith('.json')) {
      toast({
        title: "Error de archivo",
        description: "El archivo debe ser de tipo JSON",
        variant: "destructive",
      });
      return;
    }

    // Validate file size (30MB limit)
    if (file.size > 30 * 1024 * 1024) {
      toast({
        title: "Error de archivo",
        description: "El archivo no puede exceder 30MB",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);

    try {
      const reader = new FileReader();
      reader.onload = (e) => {
        const content = e.target?.result as string;
        onFileSelect(file, content);
        setIsLoading(false);
      };
      
      reader.onerror = () => {
        toast({
          title: "Error de lectura",
          description: "No se pudo leer el archivo",
          variant: "destructive",
        });
        setIsLoading(false);
      };
      
      reader.readAsText(file);
    } catch (error) {
      toast({
        title: "Error",
        description: "Ocurrió un error al procesar el archivo",
        variant: "destructive",
      });
      setIsLoading(false);
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <Card className="bg-white dark:bg-gray-800 shadow-lg border border-gray-200 dark:border-gray-700">
      <CardContent className="p-6">
        <div className="mb-6">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">
            <i className="fas fa-upload text-primary-500 mr-2" aria-hidden="true"></i>
            Cargar Archivo RIPS
          </h2>
          <p className="text-gray-600 dark:text-gray-400">
            Selecciona un archivo JSON para iniciar la validación según las resoluciones vigentes.
          </p>
        </div>

        {/* Drag and Drop Zone */}
        <div 
          className={`border-2 border-dashed rounded-lg p-8 text-center transition-all duration-300 cursor-pointer ${
            isDragOver 
              ? 'border-primary-400 bg-primary-50 dark:bg-primary-50/10' 
              : 'border-gray-300 dark:border-gray-600 hover:border-primary-400 hover:bg-primary-50 dark:hover:bg-primary-50/10'
          }`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              fileInputRef.current?.click();
            }
          }}
          role="button"
          tabIndex={0}
          aria-label="Zona de carga de archivos. Presiona Enter para seleccionar archivo o arrastra aquí"
        >
          {isLoading ? (
            <div>
              <i className="fas fa-spinner fa-spin text-4xl text-primary-500 mb-4"></i>
              <p className="text-lg font-medium text-gray-700 dark:text-gray-300">Procesando archivo...</p>
            </div>
          ) : (
            <div>
              <i className="fas fa-cloud-upload-alt text-4xl text-gray-400 mb-4"></i>
              <p className="text-lg font-medium text-gray-700 dark:text-gray-300 mb-2">
                Arrastra tu archivo aquí
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">o haz clic para seleccionar</p>
              <Button 
                type="button" 
                className="bg-primary-500 text-white hover:bg-primary-600"
                onClick={(e) => {
                  e.stopPropagation();
                  fileInputRef.current?.click();
                }}
              >
                Seleccionar Archivo
              </Button>
            </div>
          )}
        </div>

        <input 
          ref={fileInputRef}
          id="file-input"
          type="file" 
          accept=".json,application/json" 
          className="hidden"
          onChange={handleFileSelect}
          aria-label="Seleccionar archivo JSON"
        />

        {/* File Info */}
        {selectedFile && (
          <div className="mt-4 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <i className="fas fa-file-code text-primary-500"></i>
                <div>
                  <p className="font-medium text-gray-900 dark:text-gray-100">
                    {selectedFile.name}
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {formatFileSize(selectedFile.size)}
                  </p>
                </div>
              </div>
              <Button 
                variant="ghost"
                size="sm"
                onClick={onRemoveFile}
                className="text-gray-400 hover:text-red-500"
                aria-label="Eliminar archivo"
              >
                <i className="fas fa-times"></i>
              </Button>
            </div>
          </div>
        )}

        {/* Validation Controls */}
        <div className="mt-6 flex flex-col sm:flex-row gap-3">
          <Button 
            onClick={onValidate}
            disabled={!canValidate}
            className="flex-1 bg-success-500 text-white hover:bg-success-600 disabled:bg-gray-300 disabled:cursor-not-allowed"
            aria-label="Iniciar validación del archivo"
          >
            <i className="fas fa-check-circle mr-2" aria-hidden="true"></i>
            Validar Archivo
          </Button>
          
          <Button 
            onClick={onExport}
            disabled={!canExport}
            variant="outline"
            className="disabled:bg-gray-50 disabled:text-gray-400 disabled:cursor-not-allowed"
            aria-label="Exportar reporte de validación"
          >
            <i className="fas fa-download mr-2" aria-hidden="true"></i>
            Exportar Reporte
          </Button>
        </div>

        {/* Keyboard Shortcuts */}
        <div className="mt-4 text-xs text-gray-500 dark:text-gray-400">
          <p>
            <kbd>Ctrl+O</kbd> Abrir archivo | 
            <kbd>Ctrl+Enter</kbd> Validar | 
            <kbd>Ctrl+S</kbd> Exportar
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
