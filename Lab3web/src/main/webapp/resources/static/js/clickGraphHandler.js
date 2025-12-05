(function () {
    const ALLOWED_X_VALUES = [-3, -2, -1, 0, 1, 2, 3, 4, 5];
    
    let isProcessingClick = false;

    function snapToAllowedX(value) {
        return ALLOWED_X_VALUES.reduce((closest, current) =>
            Math.abs(current - value) < Math.abs(closest - value) ? current : closest
        );
    }

    function submitCanvasPoint(snappedX, yValue, rValue) {
        const xHidden = document.getElementById('canvas-form:canvas-x');
        const yHidden = document.getElementById('canvas-form:canvas-y');
        const rHidden = document.getElementById('canvas-form:canvas-r');
        const submitButton = document.getElementById('canvas-form:canvas-submit');

        if (!xHidden || !yHidden || !rHidden || !submitButton) {
            return;
        }

        xHidden.value = snappedX;
        yHidden.value = yValue;
        rHidden.value = rValue;

        if (typeof jsf !== 'undefined' && jsf.ajax) {
            jsf.ajax.request(
                submitButton,
                null,
                {
                    execute: 'canvas-form:canvas-x canvas-form:canvas-y canvas-form:canvas-r canvas-form:canvas-submit',
                    render: 'resultsWrapper graph-data',
                    onevent: function(data) {
                        if (data.status === 'success' && typeof handleCanvasSubmitUpdate === 'function') {
                            handleCanvasSubmitUpdate(data);
                        } else if (data.status === 'error') {
                            isProcessingClick = false;
                        }
                    }
                }
            );
        } else {
            submitButton.click();
        }
    }

    function handleCanvasClick(event) {
        if (isProcessingClick) {
            return;
        }

        const rRadio = document.querySelector('#input-form\\:r input[type="radio"]:checked') ||
                      document.querySelector('input[name*="r"]:checked');
        if (!rRadio || !rRadio.value) {
            alert('Выберите корректный радиус R (от 1 до 3)');
            return;
        }
        const rValue = parseFloat(rRadio.value);
        if (Number.isNaN(rValue) || rValue < 1 || rValue > 3) {
            alert('Выберите корректный радиус R (от 1 до 3)');
            return;
        }

        if (typeof window.appState !== 'undefined') {
            window.appState.currentR = rValue;
        }

        const canvas = event.currentTarget;
        const rect = canvas.getBoundingClientRect();
        const scale = 40;
        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;

        const clickX = event.clientX - rect.left;
        const clickY = event.clientY - rect.top;

        const graphX = (clickX - centerX) / scale;
        const graphY = (centerY - clickY) / scale;

        const clampedY = Math.max(-3, Math.min(3, graphY));
        const snappedX = snapToAllowedX(graphX);

        isProcessingClick = true;
        submitCanvasPoint(snappedX, parseFloat(clampedY.toFixed(3)), rValue);

        setTimeout(() => {
            isProcessingClick = false;
        }, 500);
    }

    function initCanvasClickHandler() {
        const canvas = document.getElementById('coordinatePlane');
        if (canvas) {
            canvas.removeEventListener('click', handleCanvasClick);
            canvas.addEventListener('click', handleCanvasClick);
        }
    }

    document.addEventListener('DOMContentLoaded', () => {
        initCanvasClickHandler();
    });

    if (typeof window !== 'undefined') {
        window.initCanvasClickHandler = initCanvasClickHandler;
        window.resetCanvasClickFlag = function() {
            isProcessingClick = false;
        };
    }
})();
