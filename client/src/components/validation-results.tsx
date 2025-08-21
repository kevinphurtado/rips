import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { ValidationResult, ValidationIssue } from "@shared/schema";

interface ValidationResultsProps {
  result: ValidationResult;
  onIssueClick: (line: number) => void;
}

export default function ValidationResults({ result, onIssueClick }: ValidationResultsProps) {
  const [historyOpen, setHistoryOpen] = useState(false);

  const handleIssueClick = (issue: ValidationIssue) => {
    if (typeof issue.line === 'number') {
      onIssueClick(issue.line);
    }
  };

  const renderIssue = (issue: ValidationIssue, index: number) => {
    const isError = issue.severity === 'error';
    
    return (
      <div
        key={index}
        className={`p-4 rounded-lg border-l-4 cursor-pointer transition-all duration-200 hover:shadow-md ${
          isError 
            ? 'bg-error-50 dark:bg-error-50/10 border-error-500 hover:bg-error-100 dark:hover:bg-error-50/20' 
            : 'bg-warning-50 dark:bg-warning-50/10 border-warning-500 hover:bg-warning-100 dark:hover:bg-warning-50/20'
        }`}
        onClick={() => handleIssueClick(issue)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleIssueClick(issue);
          }
        }}
        tabIndex={0}
        role="button"
        aria-label={`${isError ? 'Error' : 'Advertencia'} en línea ${issue.line}: ${issue.message}`}
      >
        <div className="flex items-start space-x-3">
          <i className={`fas ${isError ? 'fa-times-circle text-error-600' : 'fa-exclamation-triangle text-warning-600'} mt-1`}></i>
          <div className="flex-1">
            <div className={`font-medium ${isError ? 'text-error-800 dark:text-error-400' : 'text-warning-800 dark:text-warning-400'}`}>
              {isError ? 'Error' : 'Advertencia'} en Línea {issue.line}
            </div>
            <div className={`text-sm mt-1 ${isError ? 'text-error-600 dark:text-error-500' : 'text-warning-600 dark:text-warning-500'}`}>
              {issue.message}
            </div>
            {issue.field && (
              <div className={`text-xs mt-1 ${isError ? 'text-error-500 dark:text-error-400' : 'text-warning-500 dark:text-warning-400'}`}>
                Campo: {issue.field}
              </div>
            )}
          </div>
          <i className={`fas fa-arrow-right ${isError ? 'text-error-400' : 'text-warning-400'}`}></i>
        </div>
      </div>
    );
  };

  return (
    <Card className="bg-white dark:bg-gray-800 shadow-lg border border-gray-200 dark:border-gray-700 animate-slide-up">
      <CardContent className="p-6">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-4">
          <i className="fas fa-clipboard-check text-primary-500 mr-2" aria-hidden="true"></i>
          Resultados de Validación
        </h2>
        
        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-success-50 dark:bg-success-50/10 border border-success-200 dark:border-success-500/30 rounded-lg p-4 text-center">
            <i className="fas fa-check-circle text-2xl text-success-600 mb-2"></i>
            <div className="text-2xl font-bold text-success-800 dark:text-success-400">{result.validCount}</div>
            <div className="text-sm text-success-600 dark:text-success-500">Validaciones Exitosas</div>
          </div>
          <div className="bg-warning-50 dark:bg-warning-50/10 border border-warning-200 dark:border-warning-500/30 rounded-lg p-4 text-center">
            <i className="fas fa-exclamation-triangle text-2xl text-warning-600 mb-2"></i>
            <div className="text-2xl font-bold text-warning-800 dark:text-warning-400">{result.warnings.length}</div>
            <div className="text-sm text-warning-600 dark:text-warning-500">Advertencias</div>
          </div>
          <div className="bg-error-50 dark:bg-error-50/10 border border-error-200 dark:border-error-500/30 rounded-lg p-4 text-center">
            <i className="fas fa-times-circle text-2xl text-error-600 mb-2"></i>
            <div className="text-2xl font-bold text-error-800 dark:text-error-400">{result.errors.length}</div>
            <div className="text-sm text-error-600 dark:text-error-500">Errores Críticos</div>
          </div>
        </div>

        {/* Overall Status */}
        <div className="mb-6" role="alert" aria-live="polite">
          {result.isValid ? (
            <div className="p-4 bg-success-50 dark:bg-success-50/10 border border-success-200 dark:border-success-500/30 rounded-lg text-center">
              <i className="fas fa-check-circle text-3xl text-success-600 mb-2"></i>
              <div className="text-lg font-semibold text-success-800 dark:text-success-400">¡Validación Exitosa!</div>
              <div className="text-sm text-success-600 dark:text-success-500">El archivo RIPS cumple con todos los requisitos</div>
            </div>
          ) : result.errors.length > 0 ? (
            <div className="p-4 bg-error-50 dark:bg-error-50/10 border border-error-200 dark:border-error-500/30 rounded-lg text-center">
              <i className="fas fa-times-circle text-3xl text-error-600 mb-2"></i>
              <div className="text-lg font-semibold text-error-800 dark:text-error-400">Validación Fallida</div>
              <div className="text-sm text-error-600 dark:text-error-500">
                Se encontraron {result.errors.length} errores y {result.warnings.length} advertencias
              </div>
            </div>
          ) : (
            <div className="p-4 bg-warning-50 dark:bg-warning-50/10 border border-warning-200 dark:border-warning-500/30 rounded-lg text-center">
              <i className="fas fa-exclamation-triangle text-3xl text-warning-600 mb-2"></i>
              <div className="text-lg font-semibold text-warning-800 dark:text-warning-400">Validación con Advertencias</div>
              <div className="text-sm text-warning-600 dark:text-warning-500">
                Se encontraron {result.warnings.length} advertencias
              </div>
            </div>
          )}
        </div>

        {/* Detailed Results */}
        {(result.errors.length > 0 || result.warnings.length > 0) && (
          <div className="space-y-3">
            {result.errors.map((error, index) => renderIssue(error, index))}
            {result.warnings.map((warning, index) => renderIssue(warning, index + result.errors.length))}
          </div>
        )}

        {/* Validation History */}
        <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
          <Collapsible open={historyOpen} onOpenChange={setHistoryOpen}>
            <CollapsibleTrigger asChild>
              <Button 
                variant="ghost"
                className="flex items-center text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 transition-colors"
              >
                <i className="fas fa-history mr-2"></i>
                <span>Ver Historial de Validaciones</span>
                <i className={`fas fa-chevron-down ml-2 transition-transform ${historyOpen ? 'rotate-180' : ''}`}></i>
              </Button>
            </CollapsibleTrigger>
            <CollapsibleContent className="mt-3 space-y-2">
              <div className="text-sm text-gray-500 dark:text-gray-400 italic">
                El historial se mantiene en el almacenamiento local del navegador
              </div>
            </CollapsibleContent>
          </Collapsible>
        </div>
      </CardContent>
    </Card>
  );
}
