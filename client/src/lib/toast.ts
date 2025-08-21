import { useToast } from "@/hooks/use-toast";

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface ToastOptions {
  title: string;
  description?: string;
  type?: ToastType;
  duration?: number;
}

export function showToast({ title, description, type = 'info', duration = 5000 }: ToastOptions) {
  const { toast } = useToast();
  
  const variant = type === 'error' ? 'destructive' : 'default';
  
  toast({
    title,
    description,
    variant,
    duration,
  });
}
