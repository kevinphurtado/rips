document.addEventListener('DOMContentLoaded', () => {
    const jsonFileInput = document.getElementById('jsonFile');
    const fileNameSpan = document.getElementById('fileName');
    const validateBtn = document.getElementById('validateBtn');
    const resultsSection = document.getElementById('results-section');
    const summaryDiv = document.getElementById('summary');
    const detailsDiv = document.getElementById('details');
    const viewerPanel = document.getElementById('viewer-panel');
    const jsonViewer = document.getElementById('json-viewer');

    let fileContent = '';

    jsonFileInput.addEventListener('change', (event) => {
        const file = event.target.files[0];
        if (!file) return;

        fileNameSpan.textContent = file.name;
        validateBtn.disabled = false;
        resultsSection.hidden = true;
        clearHighlights();

        const reader = new FileReader();
        reader.onload = (e) => {
            fileContent = e.target.result;
            displayJsonInViewer(fileContent);
            viewerPanel.hidden = false;
        };
        reader.readAsText(file);
    });

    function displayJsonInViewer(content) {
        jsonViewer.innerHTML = '';
        const lines = content.split('\n');
        lines.forEach((line, index) => {
            const lineSpan = document.createElement('span');
            lineSpan.textContent = line;
            lineSpan.dataset.lineNumber = index + 1;
            jsonViewer.appendChild(lineSpan);
            jsonViewer.appendChild(document.createTextNode('\n'));
        });
    }

    validateBtn.addEventListener('click', () => {
        if (!fileContent) return;
        resultsSection.hidden = true;
        clearHighlights();

        setTimeout(() => {
            try {
                const data = JSON.parse(fileContent);
                const results = simulateRIPSValidation(data);
                displayResults(results);
                highlightIssues(results);
            } catch (e) {
                const syntaxError = { errors: [{ line: 'N/A', message: `Error de sintaxis JSON: ${e.message}` }], warnings: [] };
                displayResults(syntaxError);
            } finally {
                resultsSection.hidden = false;
            }
        }, 1500);
    });

    function simulateRIPSValidation(data) {
        const errors = [];
        const warnings = [];
        if (!data.numeroFactura) errors.push({ line: 2, message: 'El campo "numeroFactura" es obligatorio.' });
        if (!data.servicios || data.servicios.length === 0) errors.push({ line: 8, message: 'La factura debe contener al menos un servicio.' });
        if (!data.valorNeto || data.valorNeto <= 0) errors.push({ line: 7, message: 'El campo "valorNeto" debe ser un número positivo.' });
        if (new Date(data.fechaEmision) > new Date()) warnings.push({ line: 3, message: 'La "fechaEmision" está en el futuro. Por favor, verifique.' });
        if (!data.diagnosticos || data.diagnosticos.length === 0) warnings.push({ line: 9, message: 'La factura no tiene diagnósticos asociados.' });
        return { errors, warnings };
    }

    function displayResults({ errors, warnings }) {
        summaryDiv.innerHTML = '';
        detailsDiv.innerHTML = '';
        if (errors.length === 0 && warnings.length === 0) {
            summaryDiv.className = 'summary success';
            summaryDiv.innerHTML = '<i class="fas fa-check-circle"></i> ¡Validación exitosa!';
            return;
        }
        if (errors.length > 0) {
            summaryDiv.className = 'summary error';
            summaryDiv.innerHTML = `<i class="fas fa-times-circle"></i> Se encontraron ${errors.length} errores y ${warnings.length} advertencias.`;
        } else {
            summaryDiv.className = 'summary warning';
            summaryDiv.innerHTML = `<i class="fas fa-exclamation-triangle"></i> Validación con ${warnings.length} advertencias.`;
        }
        errors.forEach(err => {
            const el = document.createElement('div');
            el.className = 'issue-item error-item';
            el.innerHTML = `<strong>Error en Línea ${err.line}:</strong> ${err.message}`;
            el.dataset.gotoLine = err.line;
            detailsDiv.appendChild(el);
        });
        warnings.forEach(warn => {
            const el = document.createElement('div');
            el.className = 'issue-item warning-item';
            el.innerHTML = `<strong>Advertencia en Línea ${warn.line}:</strong> ${warn.message}`;
            el.dataset.gotoLine = warn.line;
            detailsDiv.appendChild(el);
        });
    }

    function highlightIssues({ errors, warnings }) {
        errors.forEach(err => {
            if (err.line !== 'N/A') {
                const lineEl = jsonViewer.querySelector(`[data-line-number="${err.line}"]`);
                if (lineEl) lineEl.classList.add('error-line');
            }
        });
        warnings.forEach(warn => {
            if (warn.line !== 'N/A') {
                const lineEl = jsonViewer.querySelector(`[data-line-number="${warn.line}"]`);
                if (lineEl) lineEl.classList.add('warning-line');
            }
        });
    }

    function clearHighlights() {
        const highlighted = jsonViewer.querySelectorAll('.error-line, .warning-line');
        highlighted.forEach(line => line.classList.remove('error-line', 'warning-line'));
    }

    detailsDiv.addEventListener('click', (event) => {
        const item = event.target.closest('.issue-item');
        if (item && item.dataset.gotoLine) {
            const lineEl = jsonViewer.querySelector(`[data-line-number="${item.dataset.gotoLine}"]`);
            if (lineEl) lineEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    });
});