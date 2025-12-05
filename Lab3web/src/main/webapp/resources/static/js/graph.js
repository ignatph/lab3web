(function () {
    function getCanvasContext() {
        const canvas = document.getElementById('coordinatePlane');
        if (!canvas) {
            return null;
        }
        return canvas.getContext('2d');
    }

    window.drawGraph = function drawGraph(r) {
        const canvas = document.getElementById('coordinatePlane');
        const ctx = getCanvasContext();
        if (!canvas || !ctx) {
            return;
        }

        ctx.clearRect(0, 0, canvas.width, canvas.height);
        const scale = 40;
        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;

        ctx.globalAlpha = 0.5;
        ctx.fillStyle = 'blue';

        ctx.beginPath();
        ctx.rect(centerX - scale * r, centerY - scale * r, scale * r, scale * r);
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.lineTo(centerX - scale * (r / 2), centerY);
        ctx.lineTo(centerX, centerY + scale * (r / 2));
        ctx.closePath();
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.arc(centerX, centerY, scale * r, -Math.PI / 2, 0, false);
        ctx.closePath();
        ctx.fill();

        ctx.globalAlpha = 1;
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 2;

        ctx.beginPath();
        ctx.moveTo(0, centerY);
        ctx.lineTo(canvas.width, centerY);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(centerX, 0);
        ctx.lineTo(centerX, canvas.height);
        ctx.stroke();

        ctx.lineWidth = 1;
        ctx.fillStyle = 'black';
        ctx.font = '12px Arial';

        function drawXLabel(x, text) {
            ctx.beginPath();
            ctx.moveTo(x, centerY - 5);
            ctx.lineTo(x, centerY + 5);
            ctx.stroke();
            ctx.fillText(text, x - 8, centerY - 10);
        }

        function drawYLabel(y, text) {
            ctx.beginPath();
            ctx.moveTo(centerX - 5, y);
            ctx.lineTo(centerX + 5, y);
            ctx.stroke();
            ctx.fillText(text, centerX + 8, y);
        }

        drawXLabel(centerX + scale * (r / 2), 'R/2');
        drawXLabel(centerX + scale * r, 'R');
        drawXLabel(centerX - scale * (r / 2), '-R/2');
        drawXLabel(centerX - scale * r, '-R');

        drawYLabel(centerY - scale * (r / 2), 'R/2');
        drawYLabel(centerY - scale * r, 'R');
        drawYLabel(centerY + scale * (r / 2), '-R/2');
        drawYLabel(centerY + scale * r, '-R');

        ctx.fillText('X', canvas.width - 10, centerY - 10);
        ctx.fillText('Y', centerX + 10, 10);
    };

    window.addPointToGraph = function addPointToGraph(x, y, r, isHit) {
        const ctx = getCanvasContext();
        const canvas = document.getElementById('coordinatePlane');
        if (!ctx || !canvas) {
            return;
        }
        
        const currentR = (window.appState && window.appState.currentR) ? window.appState.currentR : r;
        const scale = 40;
        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;
        
        if (r > 0 && currentR > 0) {
            const scaleFactor = currentR / r;
            const adjustedX = x * scaleFactor;
            const adjustedY = y * scaleFactor;
            
            const pixelX = centerX + adjustedX * scale;
            const pixelY = centerY - adjustedY * scale;

            if (pixelX < 0 || pixelX > canvas.width || pixelY < 0 || pixelY > canvas.height) {
                return;
            }

            ctx.beginPath();
            ctx.arc(pixelX, pixelY, 5, 0, Math.PI * 2);
            ctx.fillStyle = isHit ? 'green' : 'red';
            ctx.fill();
            ctx.strokeStyle = 'black';
            ctx.lineWidth = 1;
            ctx.stroke();
        }
    };

    window.drawGraphWithPoints = function drawGraphWithPoints(r) {
        if (!r || r <= 0) {
            return;
        }
        
        drawGraph(r);
        const points = (window.appState && window.appState.points) ? window.appState.points : [];
        points.forEach((point) => {
            if (point && typeof point.x === 'number' && typeof point.y === 'number' && point.r > 0) {
                addPointToGraph(point.x, point.y, point.r, point.hit);
            }
        });
    };
})();
