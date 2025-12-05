(function () {
    'use strict';
    
    function handleRChange(event) {
        const target = event.target;
        if (target.matches && target.matches('input[type="radio"][name*="r"]')) {
            const r = parseFloat(target.value);
            if (!Number.isNaN(r) && r >= 1 && r <= 4) {
                window.appState.currentR = r;
                if (typeof drawGraphWithPoints === 'function') {
                    drawGraphWithPoints(window.appState.currentR);
                }
            }
        }
    }

    function initGraphFromSelectedR() {
        const selected = document.querySelector('input[type="radio"][name*="r"]:checked');
        if (selected) {
            const r = parseFloat(selected.value);
            if (!Number.isNaN(r)) {
                window.appState.currentR = r;
                if (typeof drawGraphWithPoints === 'function') {
                    drawGraphWithPoints(window.appState.currentR);
                }
            }
        }
    }

    document.addEventListener('change', handleRChange, false);
    
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initGraphFromSelectedR);
    } else {
        initGraphFromSelectedR();
    }
})();

