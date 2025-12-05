(function () {
    function normalizeNumberInput(value, allowNegative) {
        let normalized = value.replace(/[^\d.,-]/g, '');
        normalized = normalized.replace(',', '.');

        if (!allowNegative) {
            normalized = normalized.replace(/-/g, '');
        } else {
            if (normalized.indexOf('-') > 0) {
                normalized = normalized.replace('-', '');
            }
            const minusCount = (normalized.match(/-/g) || []).length;
            if (minusCount > 1) {
                normalized = normalized.replace(/-/g, '');
                if (normalized.length) {
                    normalized = '-' + normalized;
                }
            }
        }

        const dotCount = (normalized.match(/\./g) || []).length;
        if (dotCount > 1) {
            const parts = normalized.split('.');
            normalized = parts[0] + '.' + parts.slice(1).join('');
        }

        if (normalized.includes('.')) {
            const parts = normalized.split('.');
            if (parts[1] && parts[1].length > 3) {
                normalized = parts[0] + '.' + parts[1].substring(0, 3);
            }
        }

        return normalized;
    }

    function showError(element, message) {
        if (!element) {
            return;
        }
        let errorElement = document.getElementById(`${element.id}-error`);
        if (!errorElement) {
            errorElement = document.createElement('div');
            errorElement.id = `${element.id}-error`;
            errorElement.className = 'error';
            element.parentNode.appendChild(errorElement);
        }
        errorElement.textContent = message;
        element.classList.add('error-border');
    }

    function hideError(element) {
        if (!element) {
            return;
        }
        const errorElement = document.getElementById(`${element.id}-error`);
        if (errorElement) {
            errorElement.remove();
        }
        element.classList.remove('error-border');
        element.setCustomValidity('');
    }

    function validateYInput(input) {
        const value = input.value;
        const number = parseFloat(value.replace(',', '.'));
        if (!value || Number.isNaN(number)) {
            input.setCustomValidity('Пожалуйста, введите число');
            showError(input, 'Пожалуйста, введите число');
            return false;
        }
        if (number < -3 || number > 3) {
            input.setCustomValidity('Число должно быть от -3 до 3');
            showError(input, 'Число должно быть от -3 до 3');
            return false;
        }
        if (value.includes('.') && value.split('.')[1].length > 3) {
            input.setCustomValidity('Максимальная точность - 3 знака после запятой');
            showError(input, 'Максимальная точность - 3 знака после запятой');
            return false;
        }
        hideError(input);
        return true;
    }

    window.validateAndClampY = function(input) {
        if (!input || !input.value) return;
        
        let value = input.value.replace(',', '.');
        let number = parseFloat(value);
        
        if (Number.isNaN(number)) {
            input.value = '0';
            return;
        }
        
        if (number < -3) {
            number = -3;
        } else if (number > 3) {
            number = 3;
        }
        
        number = Math.round(number * 1000) / 1000;
        
        input.value = number.toString();
        
        hideError(input);
    };

    function validateRInput(input) {
        const value = input.value;
        const number = parseFloat(value.replace(',', '.'));
        if (!value || Number.isNaN(number)) {
            input.setCustomValidity('Пожалуйста, введите число');
            showError(input, 'Пожалуйста, введите число');
            return false;
        }
        if (number < 1 || number > 3) {
            input.setCustomValidity('Число должно быть от 1 до 3');
            showError(input, 'Число должно быть от 1 до 3');
            return false;
        }
        if (value.includes('.') && value.split('.')[1].length > 3) {
            input.setCustomValidity('Максимальная точность - 3 знака после запятой');
            showError(input, 'Максимальная точность - 3 знака после запятой');
            return false;
        }
        hideError(input);
        window.appState.currentR = number;
        if (typeof drawGraphWithPoints === 'function') {
            drawGraphWithPoints(window.appState.currentR);
        }
        return true;
    }

    document.addEventListener('DOMContentLoaded', () => {
        const yInput =
            document.getElementById('input-form:y') ||
            document.getElementById('y');
        const rInput =
            document.getElementById('input-form:r') ||
            document.getElementById('r');

        if (yInput) {
            yInput.addEventListener('input', (event) => {
                event.target.value = normalizeNumberInput(
                    event.target.value,
                    true
                );
            });
            yInput.addEventListener('blur', () => validateYInput(yInput));
        }

        if (rInput) {
            rInput.addEventListener('input', (event) => {
                event.target.value = normalizeNumberInput(
                    event.target.value,
                    false
                );
            });
            rInput.addEventListener('blur', () => validateRInput(rInput));
        }
    });
})();

