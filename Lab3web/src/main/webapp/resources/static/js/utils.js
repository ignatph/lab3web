(function () {
    window.appState = window.appState || {
        currentR: 2,
        points: []
    };

    window.appHelpers = window.appHelpers || {};

    window.loadPointsFromJson = function loadPointsFromJson() {
        const dataEl = document.getElementById('graph-data') ||
                      document.querySelector('.graph-data-json');
        if (!dataEl) {
            window.appState.points = [];
            return;
        }
        const raw = dataEl.textContent.trim();
        if (!raw || raw === '[]') {
            window.appState.points = [];
            return;
        }
        try {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) {
                window.appState.points = parsed.map((point) => ({
                    x: Number(point.x),
                    y: Number(point.y),
                    r: Number(point.r),
                    hit: Boolean(point.hit),
                    currentTime: point.currentTime || '',
                    workTime: point.workTime || 0
                }));
            }
        } catch (error) {
            window.appState.points = [];
        }
    };

    function refreshGraphArea() {
        loadPointsFromJson();
        if (typeof drawGraphWithPoints === 'function') {
            const rRadio = document.querySelector('#input-form\\:r input[type="radio"]:checked') ||
                          document.querySelector('input[name*="r"]:checked');
            const rValue = rRadio ? parseFloat(rRadio.value) : 2;
            if (!Number.isNaN(rValue)) {
                window.appState.currentR = rValue;
            }
            drawGraphWithPoints(window.appState.currentR);
        }
    }

    window.handleSubmitUpdate = function handleSubmitUpdate(data) {
        if (!data || data.status !== 'success') {
            return;
        }
        setTimeout(() => {
            const hiddenR = document.getElementById('input-form:r');
            if (hiddenR && hiddenR.value) {
                const newR = parseFloat(hiddenR.value);
                if (!Number.isNaN(newR)) {
                    window.appState.currentR = newR;
                }
            }
            
            loadPointsFromJson();
            
            if (typeof drawGraphWithPoints === 'function' && window.appState.currentR) {
                drawGraphWithPoints(window.appState.currentR);
            }
            
            if (typeof window.initCanvasClickHandler === 'function') {
                window.initCanvasClickHandler();
            }
            
            initXSelection();
            initRSelection();
        }, 200);
    };

    window.handleClearUpdate = function handleClearUpdate(data) {
        if (!data || data.status !== 'success') {
            return;
        }
        setTimeout(() => {
            loadPointsFromJson();
            
            const hiddenR = document.getElementById('input-form:r');
            if (hiddenR && hiddenR.value) {
                window.appState.currentR = parseFloat(hiddenR.value);
            }
            
            if (typeof drawGraphWithPoints === 'function') {
                drawGraphWithPoints(window.appState.currentR);
            }
            
            if (typeof window.initCanvasClickHandler === 'function') {
                window.initCanvasClickHandler();
            }
            
            initXSelection();
            initRSelection();
        }, 100);
    };

    window.handleCanvasSubmitUpdate = function handleCanvasSubmitUpdate(data) {
        if (!data || data.status !== 'success') {
            if (typeof window.resetCanvasClickFlag === 'function') {
                window.resetCanvasClickFlag();
            }
            return;
        }
        
        setTimeout(() => {
            const hiddenR = document.getElementById('input-form:r');
            if (hiddenR && hiddenR.value) {
                const newR = parseFloat(hiddenR.value);
                if (!Number.isNaN(newR)) {
                    window.appState.currentR = newR;
                }
            }
            
            loadPointsFromJson();
            
            if (typeof drawGraphWithPoints === 'function' && window.appState.currentR) {
                drawGraphWithPoints(window.appState.currentR);
            }
            
            if (typeof window.initCanvasClickHandler === 'function') {
                window.initCanvasClickHandler();
            }
            
            if (typeof window.resetCanvasClickFlag === 'function') {
                window.resetCanvasClickFlag();
            }
        }, 200);
    };

           function initXSelection() {
               const hiddenX = document.getElementById('input-form:x');
               if (!hiddenX) return;

               const xValue = hiddenX.value || '0';
               const radios = document.querySelectorAll('input[name="x-value"]');

               radios.forEach(radio => {
                   if (Math.abs(parseFloat(radio.value) - parseFloat(xValue)) < 0.001) {
                       radio.checked = true;
                       const label = radio.closest('.radio-label');
                       if (label) {
                           label.style.backgroundColor = '#666';
                           label.style.color = 'white';
                           label.style.borderColor = '#555';
                       }
                   }

                   radio.addEventListener('change', function() {
                       document.querySelectorAll('.radio-group .radio-label').forEach(lbl => {
                           lbl.style.backgroundColor = '#f8f8f8';
                           lbl.style.color = 'inherit';
                           lbl.style.borderColor = '#ccc';
                       });
                       const currentLabel = this.closest('.radio-label');
                       if (currentLabel) {
                           currentLabel.style.backgroundColor = '#666';
                           currentLabel.style.color = 'white';
                           currentLabel.style.borderColor = '#555';
                       }
                   });
               });

               const checked = document.querySelector('input[name="x-value"]:checked');
               if (!checked && radios.length > 0) {
                   const middle = Array.from(radios).find(r => Math.abs(parseFloat(r.value) - 0) < 0.001);
                   if (middle) {
                       middle.checked = true;
                       hiddenX.value = '0';
                       const label = middle.closest('.radio-label');
                       if (label) {
                           label.style.backgroundColor = '#666';
                           label.style.color = 'white';
                           label.style.borderColor = '#555';
                       }
                   }
               }
           }
            
           function initRSelection() {
               const hiddenR = document.getElementById('input-form:r');
               if (!hiddenR) return;

               const rValue = hiddenR.value || '2';
               const radios = document.querySelectorAll('input[name="r-value"]');

               radios.forEach(radio => {
                   if (Math.abs(parseFloat(radio.value) - parseFloat(rValue)) < 0.001) {
                       radio.checked = true;
                       const label = radio.closest('.radio-label');
                       if (label) {
                           label.style.backgroundColor = '#666';
                           label.style.color = 'white';
                           label.style.borderColor = '#555';
                       }
                   }

                   radio.addEventListener('change', function() {
                       document.querySelectorAll('.radio-container .radio-label').forEach(lbl => {
                           lbl.style.backgroundColor = '#f8f8f8';
                           lbl.style.color = 'inherit';
                           lbl.style.borderColor = '#ccc';
                       });
                       const currentLabel = this.closest('.radio-label');
                       if (currentLabel) {
                           currentLabel.style.backgroundColor = '#666';
                           currentLabel.style.color = 'white';
                           currentLabel.style.borderColor = '#555';
                       }
                   });
               });

               const checked = document.querySelector('input[name="r-value"]:checked');
               if (!checked && radios.length > 0) {
                   const defaultR = Array.from(radios).find(r => Math.abs(parseFloat(r.value) - 2) < 0.001);
                   if (defaultR) {
                       defaultR.checked = true;
                       hiddenR.value = '2';
                       window.appState.currentR = 2;
                       const label = defaultR.closest('.radio-label');
                       if (label) {
                           label.style.backgroundColor = '#666';
                           label.style.color = 'white';
                           label.style.borderColor = '#555';
                       }
                   }
               }
           }

    function initClearHistoryConfirmation() {
        const clearButton = document.getElementById('clear-history');
        if (!clearButton) {
            return;
        }
        clearButton.addEventListener('click', (event) => {
            const confirmed = confirm(
                'Вы уверены, что хотите очистить историю?'
            );
            if (!confirmed) {
                event.preventDefault();
            }
        });
    }

            document.addEventListener('DOMContentLoaded', () => {
                loadPointsFromJson();
                initXSelection();
                initRSelection();
                initClearHistoryConfirmation();
                refreshGraphArea();
                if (typeof window.initCanvasClickHandler === 'function') {
                    window.initCanvasClickHandler();
                }
            });
})();

