import { useState, useEffect, useRef } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ValidationResult } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

interface JsonViewerProps {
  content: string;
  validationResult?: ValidationResult;
}

export default function JsonViewer({ content, validationResult }: JsonViewerProps) {
  const [formattedContent, setFormattedContent] = useState<string>("");
  const [lineNumbers, setLineNumbers] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<number[]>([]);
  const [currentSearchIndex, setCurrentSearchIndex] = useState(0);
  const [showSearch, setShowSearch] = useState(false);
  const codeRef = useRef<HTMLElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    formatAndDisplayContent();
  }, [content]);

  useEffect(() => {
    if (validationResult) {
      highlightIssues();
    }
  }, [validationResult, formattedContent]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'f' && content) {
        e.preventDefault();
        setShowSearch(true);
      }
      if (e.key === 'Escape') {
        setShowSearch(false);
        clearSearchHighlights();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [content]);

  const formatAndDisplayContent = () => {
    try {
      const parsed = JSON.parse(content);
      const formatted = JSON.stringify(parsed, null, 2);
      setFormattedContent(formatted);
      
      const lines = formatted.split('\n');
      setLineNumbers(lines.map((_, index) => (index + 1).toString()));
      
      if (codeRef.current) {
        codeRef.current.innerHTML = applySyntaxHighlighting(formatted);
      }
    } catch (error) {
      setFormattedContent(content);
      const lines = content.split('\n');
      setLineNumbers(lines.map((_, index) => (index + 1).toString()));
      
      if (codeRef.current) {
        codeRef.current.textContent = content;
      }
    }
  };

  const applySyntaxHighlighting = (code: string): string => {
    return code
      .replace(/"([^"]+)":/g, '<span class="text-blue-600 dark:text-blue-400">"$1":</span>')
      .replace(/:\s*"([^"]+)"/g, ': <span class="text-green-600 dark:text-green-400">"$1"</span>')
      .replace(/:\s*(\d+\.?\d*)/g, ': <span class="text-purple-600 dark:text-purple-400">$1</span>')
      .replace(/:\s*(true|false|null)/g, ': <span class="text-red-600 dark:text-red-400">$1</span>');
  };

  const highlightIssues = () => {
    if (!validationResult || !codeRef.current) return;

    const lines = codeRef.current.innerHTML.split('\n');
    
    [...validationResult.errors, ...validationResult.warnings].forEach(issue => {
      if (typeof issue.line === 'number' && issue.line <= lines.length) {
        const lineIndex = issue.line - 1;
        const isError = issue.severity === 'error';
        const className = isError ? 'error-line' : 'warning-line';
        
        lines[lineIndex] = `<span class="${className}" data-line="${issue.line}">${lines[lineIndex]}</span>`;
      }
    });
    
    codeRef.current.innerHTML = lines.join('\n');
  };

  const formatJSON = () => {
    try {
      const parsed = JSON.parse(content);
      const formatted = JSON.stringify(parsed, null, 2);
      formatAndDisplayContent();
      toast({
        title: "JSON formateado",
        description: "El JSON se ha formateado correctamente.",
      });
    } catch (error) {
      toast({
        title: "Error de formato",
        description: "No se pudo formatear el JSON. Verifique la sintaxis.",
        variant: "destructive",
      });
    }
  };

  const copyJSON = async () => {
    try {
      await navigator.clipboard.writeText(formattedContent);
      toast({
        title: "Copiado",
        description: "El JSON se ha copiado al portapapeles.",
      });
    } catch (error) {
      toast({
        title: "Error al copiar",
        description: "No se pudo copiar el JSON al portapapeles.",
        variant: "destructive",
      });
    }
  };

  const performSearch = (query: string) => {
    if (!query || !codeRef.current) {
      setSearchResults([]);
      setCurrentSearchIndex(0);
      clearSearchHighlights();
      return;
    }

    const content = codeRef.current.textContent || "";
    const regex = new RegExp(query, 'gi');
    const matches = Array.from(content.matchAll(regex));
    
    setSearchResults(matches.map(match => match.index || 0));
    setCurrentSearchIndex(0);
    
    // Highlight matches
    if (codeRef.current) {
      const highlighted = content.replace(regex, `<mark class="search-highlight">$&</mark>`);
      codeRef.current.innerHTML = highlighted;
      applySyntaxHighlighting(highlighted);
    }
  };

  const clearSearchHighlights = () => {
    formatAndDisplayContent();
    if (validationResult) {
      highlightIssues();
    }
  };

  const navigateSearch = (direction: 'next' | 'prev') => {
    if (searchResults.length === 0) return;
    
    const newIndex = direction === 'next' 
      ? (currentSearchIndex + 1) % searchResults.length
      : (currentSearchIndex - 1 + searchResults.length) % searchResults.length;
    
    setCurrentSearchIndex(newIndex);
    
    // Scroll to result (simplified)
    if (codeRef.current) {
      const highlights = codeRef.current.querySelectorAll('.search-highlight');
      if (highlights[newIndex]) {
        highlights[newIndex].scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  };

  return (
    <Card className="bg-white dark:bg-gray-800 shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
      <div className="bg-gray-50 dark:bg-gray-700 border-b border-gray-200 dark:border-gray-600 p-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
            <i className="fas fa-code text-primary-500 mr-2" aria-hidden="true"></i>
            Visualizador JSON
          </h2>
          <div className="flex items-center space-x-2">
            <Button 
              variant="outline"
              size="sm"
              onClick={formatJSON}
              className="text-sm"
              aria-label="Formatear JSON"
            >
              <i className="fas fa-align-left mr-1"></i>
              Formatear
            </Button>
            <Button 
              variant="outline"
              size="sm"
              onClick={copyJSON}
              className="text-sm"
              aria-label="Copiar JSON"
            >
              <i className="fas fa-copy mr-1"></i>
              Copiar
            </Button>
          </div>
        </div>
      </div>
      
      <div className="relative">
        {/* Line Numbers */}
        <div className="absolute left-0 top-0 bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400 text-sm font-mono select-none border-r border-gray-200 dark:border-gray-600 z-10">
          <div className="p-3 text-right leading-6">
            {lineNumbers.map((num, index) => (
              <div key={index} className="text-right pr-2">
                {num}
              </div>
            ))}
          </div>
        </div>
        
        {/* Code Container */}
        <div className="ml-12 overflow-auto" style={{ maxHeight: '70vh' }}>
          <pre className="p-3 font-mono text-sm leading-6 bg-white dark:bg-gray-800">
            <code 
              ref={codeRef}
              className="language-json block"
              tabIndex={0}
              role="textbox"
              aria-label="Contenido del archivo JSON"
              aria-readonly="true"
            />
          </pre>
        </div>
        
        {/* Search Overlay */}
        {showSearch && (
          <div className="absolute top-4 right-4 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg shadow-lg p-3">
            <div className="flex items-center space-x-2">
              <Input 
                type="text" 
                placeholder="Buscar en JSON..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  performSearch(e.target.value);
                }}
                className="text-sm w-48"
              />
              <Button 
                variant="ghost"
                size="sm"
                onClick={() => navigateSearch('prev')}
                disabled={searchResults.length === 0}
                aria-label="Resultado anterior"
              >
                <i className="fas fa-chevron-up"></i>
              </Button>
              <Button 
                variant="ghost"
                size="sm"
                onClick={() => navigateSearch('next')}
                disabled={searchResults.length === 0}
                aria-label="Siguiente resultado"
              >
                <i className="fas fa-chevron-down"></i>
              </Button>
              <Button 
                variant="ghost"
                size="sm"
                onClick={() => {
                  setShowSearch(false);
                  clearSearchHighlights();
                }}
                aria-label="Cerrar búsqueda"
              >
                <i className="fas fa-times"></i>
              </Button>
            </div>
            {searchResults.length > 0 && (
              <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                {currentSearchIndex + 1} de {searchResults.length} resultados
              </div>
            )}
          </div>
        )}
      </div>
      
      {/* Search Shortcut Hint */}
      <div className="bg-gray-50 dark:bg-gray-700 border-t border-gray-200 dark:border-gray-600 p-2 text-xs text-gray-500 dark:text-gray-400 text-center">
        <kbd>Ctrl+F</kbd> para buscar en el archivo
      </div>
    </Card>
  );
}
