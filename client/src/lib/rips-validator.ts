import { ValidationResult, ValidationIssue, ripsValidationSchema } from "@shared/schema";

export async function validateRipsData(content: string): Promise<ValidationResult> {
  const errors: ValidationIssue[] = [];
  const warnings: ValidationIssue[] = [];
  let validCount = 0;

  try {
    const data = JSON.parse(content);
    
    // Basic JSON structure validation using Zod
    const validationRules = [
      // Mandatory fields validation
      { 
        field: 'numeroFactura', 
        test: (d: any) => d.numeroFactura && d.numeroFactura.toString().length > 0,
        error: 'El campo "numeroFactura" es obligatorio y no puede estar vacío.',
      },
      {
        field: 'fechaEmision',
        test: (d: any) => d.fechaEmision && !isNaN(Date.parse(d.fechaEmision)),
        error: 'El campo "fechaEmision" debe tener un formato de fecha válido.',
      },
      {
        field: 'valorNeto',
        test: (d: any) => d.valorNeto && typeof d.valorNeto === 'number' && d.valorNeto > 0,
        error: 'El campo "valorNeto" debe ser un número positivo.',
      },
      {
        field: 'servicios',
        test: (d: any) => d.servicios && Array.isArray(d.servicios) && d.servicios.length > 0,
        error: 'La factura debe contener al menos un servicio en el array "servicios".',
      },
      {
        field: 'prestador',
        test: (d: any) => d.prestador && d.prestador.codigo && d.prestador.nombre,
        error: 'El campo "prestador" debe incluir código y nombre.',
      },
      {
        field: 'usuario',
        test: (d: any) => d.usuario && d.usuario.identificacion,
        error: 'El campo "usuario" debe incluir identificación del paciente.',
      },
      // Additional RIPS-specific validations
      {
        field: 'numeroFactura',
        test: (d: any) => {
          if (!d.numeroFactura) return false;
          const facturaStr = d.numeroFactura.toString();
          return /^[A-Z]{2,3}\d{8,12}$/.test(facturaStr);
        },
        error: 'El número de factura debe seguir el formato: 2-3 letras seguidas de 8-12 dígitos.',
      },
      {
        field: 'prestador.codigo',
        test: (d: any) => {
          if (!d.prestador?.codigo) return false;
          return /^\d{12}$/.test(d.prestador.codigo.toString());
        },
        error: 'El código del prestador debe ser de 12 dígitos.',
      },
      {
        field: 'usuario.identificacion',
        test: (d: any) => {
          if (!d.usuario?.identificacion) return false;
          const id = d.usuario.identificacion.toString();
          return id.length >= 6 && id.length <= 20;
        },
        error: 'La identificación del usuario debe tener entre 6 y 20 caracteres.',
      },
    ];

    // Warning rules
    const warningRules = [
      {
        field: 'fechaEmision',
        test: (d: any) => new Date(d.fechaEmision) <= new Date(),
        warning: 'La "fechaEmision" está en el futuro. Por favor, verifique.',
      },
      {
        field: 'diagnosticos',
        test: (d: any) => d.diagnosticos && Array.isArray(d.diagnosticos) && d.diagnosticos.length > 0,
        warning: 'La factura no tiene diagnósticos asociados.',
      },
      {
        field: 'valorNeto',
        test: (d: any) => d.valorNeto < 1000000,
        warning: 'El valor neto es muy alto. Verifique si es correcto.',
      },
      {
        field: 'servicios',
        test: (d: any) => {
          if (!d.servicios) return true;
          return d.servicios.every((servicio: any) => 
            servicio.codigo && servicio.descripcion && 
            servicio.cantidad > 0 && servicio.valorUnitario > 0
          );
        },
        warning: 'Algunos servicios no tienen todos los campos obligatorios completos.',
      },
    ];

    // Apply validation rules
    validationRules.forEach(rule => {
      if (!rule.test(data)) {
        errors.push({ 
          line: findLineNumber(content, rule.field), 
          message: rule.error, 
          field: rule.field,
          severity: 'error'
        });
      } else {
        validCount++;
      }
    });

    warningRules.forEach(rule => {
      if (!rule.test(data)) {
        warnings.push({ 
          line: findLineNumber(content, rule.field), 
          message: rule.warning, 
          field: rule.field,
          severity: 'warning'
        });
      }
    });

    // Additional service-level validations
    if (data.servicios && Array.isArray(data.servicios)) {
      data.servicios.forEach((servicio: any, index: number) => {
        if (!servicio.codigo) {
          errors.push({
            line: findLineNumber(content, `servicios[${index}].codigo`),
            message: `El servicio ${index + 1} no tiene código definido.`,
            field: `servicios[${index}].codigo`,
            severity: 'error'
          });
        }
        
        if (!servicio.cantidad || servicio.cantidad <= 0) {
          errors.push({
            line: findLineNumber(content, `servicios[${index}].cantidad`),
            message: `El servicio ${index + 1} debe tener una cantidad mayor a 0.`,
            field: `servicios[${index}].cantidad`,
            severity: 'error'
          });
        }
      });
    }

  } catch (error: any) {
    errors.push({ 
      line: 'N/A', 
      message: `Error de sintaxis JSON: ${error.message}`, 
      field: 'syntax',
      severity: 'error'
    });
  }

  return {
    errors,
    warnings,
    validCount,
    isValid: errors.length === 0
  };
}

function findLineNumber(content: string, fieldPath: string): number {
  const lines = content.split('\n');
  const fieldName = fieldPath.split('.').pop() || fieldPath;
  
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].includes(`"${fieldName}"`)) {
      return i + 1;
    }
  }
  return 1; // Default to line 1 if not found
}
