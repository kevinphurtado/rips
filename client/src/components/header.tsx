interface HeaderProps {
  stats: {
    filesValidated: number;
    errorsFound: number;
    warningsFound: number;
  };
}

export default function Header({ stats }: HeaderProps) {
  return (
    <header className="bg-gradient-to-r from-primary-600 to-primary-700 text-white shadow-lg">
      <div className="container mx-auto px-4 py-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="bg-white bg-opacity-20 p-3 rounded-lg">
              <i className="fas fa-file-medical text-2xl" aria-hidden="true"></i>
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold">Validador RIPS</h1>
              <p className="text-primary-100 text-sm md:text-base">
                Resoluciones 2275 y 2804 de 2023
              </p>
            </div>
          </div>
          
          <div className="hidden md:flex items-center space-x-6" id="validation-stats">
            <div className="text-center">
              <div className="text-2xl font-bold">{stats.filesValidated}</div>
              <div className="text-xs text-primary-100">Archivos Validados</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold">{stats.errorsFound}</div>
              <div className="text-xs text-primary-100">Errores Encontrados</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold">{stats.warningsFound}</div>
              <div className="text-xs text-primary-100">Advertencias</div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
