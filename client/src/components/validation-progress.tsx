import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

interface ValidationProgressProps {
  progress: number;
  currentStep: string;
}

export default function ValidationProgress({ progress, currentStep }: ValidationProgressProps) {
  return (
    <Card className="bg-white dark:bg-gray-800 shadow-lg border border-gray-200 dark:border-gray-700">
      <CardContent className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
          Progreso de Validación
        </h3>
        <div className="space-y-3">
          <div className="flex justify-between text-sm">
            <span className="text-gray-600 dark:text-gray-400">Validando estructura...</span>
            <span className="text-gray-900 dark:text-gray-100">{Math.round(progress)}%</span>
          </div>
          <Progress value={progress} className="w-full" />
          <div className="text-sm text-gray-600 dark:text-gray-400">
            <div className="flex items-center space-x-2">
              <i className="fas fa-spinner fa-spin text-primary-500"></i>
              <span>{currentStep}</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
