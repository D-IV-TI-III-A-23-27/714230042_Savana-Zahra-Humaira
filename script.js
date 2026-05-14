document.addEventListener('DOMContentLoaded', () => {
    const DATA_COUNT = 40;
    const CLASSES = ['🍎', '🍊'];
    const originalDataset = [];
    
    // Elements
    const originalGrid = document.getElementById('original-dataset');
    const startBtn = document.getElementById('start-btn');
    const resetBtn = document.getElementById('reset-btn');
    const statusText = document.getElementById('status-text');
    const statusIndicator = document.querySelector('.status-indicator');
    const svgPaths1 = document.getElementById('svg-paths-1');
    const svgPaths4 = document.getElementById('svg-paths-4');
    const particlesLayer = document.getElementById('particles-layer');
    
    const subsets = [
        document.getElementById('subset-1').querySelector('.data-grid'),
        document.getElementById('subset-2').querySelector('.data-grid'),
        document.getElementById('subset-3').querySelector('.data-grid')
    ];
    
    const trees = [
        document.getElementById('tree-1'),
        document.getElementById('tree-2'),
        document.getElementById('tree-3')
    ];
    
    const predictions = [
        document.getElementById('pred-1').querySelector('.pred-val'),
        document.getElementById('pred-2').querySelector('.pred-val'),
        document.getElementById('pred-3').querySelector('.pred-val')
    ];

    let isAnimating = false;

    // Initialization
    function init() {
        originalDataset.length = 0;
        originalGrid.innerHTML = '';
        subsets.forEach(s => s.innerHTML = '');
        predictions.forEach(p => p.textContent = '?');
        document.getElementById('final-winner').textContent = '?';
        document.getElementById('count-a').textContent = '0';
        document.getElementById('count-b').textContent = '0';
        svgPaths1.innerHTML = '';
        svgPaths4.innerHTML = '';
        particlesLayer.innerHTML = '';
        
        // Generate original data
        let classA = 0;
        let classB = 0;
        for (let i = 0; i < DATA_COUNT; i++) {
            // Bias it slightly so one class usually wins
            const val = Math.random() > 0.4 ? CLASSES[0] : CLASSES[1];
            originalDataset.push(val);
            if (val === CLASSES[0]) classA++; else classB++;
            
            const dp = document.createElement('div');
            dp.className = 'data-point';
            dp.textContent = val;
            originalGrid.appendChild(dp);
        }
        
        setStatus('Siap untuk memulai animasi', false);
        drawPaths();
    }

    function setStatus(text, active) {
        statusText.textContent = text;
        if (active) {
            statusIndicator.classList.add('active');
        } else {
            statusIndicator.classList.remove('active');
        }
    }

    // Draw SVG Paths to connect stages
    function drawPaths() {
        const datasetBox = document.getElementById('dataset-box');
        const subsetsBoxes = [
            document.getElementById('subset-1'),
            document.getElementById('subset-2'),
            document.getElementById('subset-3')
        ];
        
        const pathArea1 = document.querySelector('.path-area-1');
        const pathArea4 = document.querySelector('.path-area-4');
        const predsBoxes = [
            document.getElementById('pred-1'),
            document.getElementById('pred-2'),
            document.getElementById('pred-3')
        ];
        const finalBox = document.getElementById('final-result-box');

        // Note: Using relative coordinates for SVG
        const w1 = pathArea1.clientWidth;
        const h1 = pathArea1.clientHeight;
        svgPaths1.setAttribute('viewBox', `0 0 ${w1} ${h1}`);
        
        const w4 = pathArea4.clientWidth;
        const h4 = pathArea4.clientHeight;
        svgPaths4.setAttribute('viewBox', `0 0 ${w4} ${h4}`);

        // Simple straight lines from center-bottom to center-top
        subsetsBoxes.forEach((box, i) => {
            const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
            const startX = w1 / 2;
            const startY = 0;
            const endX = (w1 / 6) * (2 * i + 1); // rough estimate
            const endY = h1;
            
            path.setAttribute('d', `M ${startX} ${startY} C ${startX} ${h1/2}, ${endX} ${h1/2}, ${endX} ${endY}`);
            path.setAttribute('stroke', 'rgba(255,255,255,0.2)');
            path.setAttribute('stroke-width', '2');
            path.setAttribute('fill', 'none');
            svgPaths1.appendChild(path);
        });

        predsBoxes.forEach((box, i) => {
            const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
            const startX = (w4 / 6) * (2 * i + 1);
            const startY = 0;
            const endX = w4 / 2;
            const endY = h4;
            
            path.setAttribute('d', `M ${startX} ${startY} C ${startX} ${h4/2}, ${endX} ${h4/2}, ${endX} ${endY}`);
            path.setAttribute('stroke', 'rgba(255,255,255,0.2)');
            path.setAttribute('stroke-width', '2');
            path.setAttribute('fill', 'none');
            svgPaths4.appendChild(path);
        });
    }

    window.addEventListener('resize', () => {
        if (!isAnimating) {
            drawPaths();
        }
    });

    // Utilities for animation
    function wait(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    function createParticle(text, startEl, endEl, duration) {
        return new Promise(resolve => {
            const startRect = startEl.getBoundingClientRect();
            const endRect = endEl.getBoundingClientRect();
            
            const particle = document.createElement('div');
            particle.className = 'moving-particle';
            particle.textContent = text;
            
            // Start position
            particle.style.left = `${startRect.left + startRect.width / 2}px`;
            particle.style.top = `${startRect.top + startRect.height / 2}px`;
            
            // Set transition
            particle.style.transitionDuration = `${duration}ms`;
            
            particlesLayer.appendChild(particle);
            
            // Force reflow
            particle.getBoundingClientRect();
            
            // Move to end position
            particle.style.left = `${endRect.left + endRect.width / 2}px`;
            particle.style.top = `${endRect.top + endRect.height / 2}px`;
            
            setTimeout(() => {
                particle.remove();
                resolve();
            }, duration);
        });
    }

    async function animateBootstrapping() {
        setStatus('Melakukan Bootstrapping (Pembuatan sampel acak dengan pengembalian)', true);
        const datasetBox = document.getElementById('dataset-box');
        datasetBox.classList.add('active');
        
        for (let j = 0; j < 15; j++) {
            const promises = [];
            for (let i = 0; i < subsets.length; i++) {
                const randomIdx = Math.floor(Math.random() * DATA_COUNT);
                const val = originalDataset[randomIdx];
                const originalNode = originalGrid.children[randomIdx];
                
                originalNode.style.transform = 'scale(1.2)';
                originalNode.style.background = 'rgba(59, 130, 246, 0.5)';
                
                const p = createParticle(val, originalNode, document.getElementById(`subset-${i+1}`), 800).then(() => {
                    const dp = document.createElement('div');
                    dp.className = 'data-point';
                    dp.textContent = val;
                    subsets[i].appendChild(dp);
                    originalNode.style.transform = '';
                    originalNode.style.background = '';
                });
                promises.push(p);
            }
            await Promise.all(promises);
            await wait(100);
        }
        datasetBox.classList.remove('active');
    }

    async function animateTrees() {
        setStatus('Decision Trees sedang memproses data subset...', true);
        
        const promises = trees.map(async (tree, i) => {
            tree.classList.add('active');
            tree.classList.add('processing');
            
            // Move particles from subset to tree
            for(let j=0; j<5; j++) {
                const subsetGrid = subsets[i];
                if(subsetGrid.children.length > 0) {
                    const idx = Math.floor(Math.random() * subsetGrid.children.length);
                    const el = subsetGrid.children[idx];
                    createParticle(el.textContent, el, tree, 500);
                }
                await wait(200);
            }
            
            await wait(1000);
            tree.classList.remove('processing');
            tree.classList.remove('active');
            
            // Generate prediction
            const predBox = document.getElementById(`pred-${i+1}`);
            predBox.classList.add('active');
            
            // Count majority in subset to make a realistic prediction
            const items = Array.from(subsets[i].children).map(el => el.textContent);
            const countA = items.filter(x => x === CLASSES[0]).length;
            const predVal = countA > items.length / 2 ? CLASSES[0] : CLASSES[1];
            
            predictions[i].textContent = predVal;
            
            // Small pop animation
            predictions[i].style.transform = 'scale(1.5)';
            await wait(300);
            predictions[i].style.transform = 'scale(1)';
            
            await wait(500);
            predBox.classList.remove('active');
        });
        
        await Promise.all(promises);
    }

    async function animateVoting() {
        setStatus('Melakukan Majority Voting untuk menentukan hasil akhir', true);
        const finalBox = document.getElementById('final-result-box');
        finalBox.classList.add('active');
        
        let countA = 0;
        let countB = 0;
        const countAEl = document.getElementById('count-a');
        const countBEl = document.getElementById('count-b');
        const winnerEl = document.getElementById('final-winner');
        
        for (let i = 0; i < predictions.length; i++) {
            const predVal = predictions[i].textContent;
            const predBox = document.getElementById(`pred-${i+1}`);
            
            await createParticle(predVal, predBox, winnerEl, 800);
            
            if (predVal === CLASSES[0]) {
                countA++;
                countAEl.textContent = countA;
                countAEl.parentElement.style.transform = 'scale(1.5)';
                setTimeout(() => countAEl.parentElement.style.transform = '', 300);
            } else {
                countB++;
                countBEl.textContent = countB;
                countBEl.parentElement.style.transform = 'scale(1.5)';
                setTimeout(() => countBEl.parentElement.style.transform = '', 300);
            }
            await wait(500);
        }
        
        winnerEl.style.transform = 'scale(1.5)';
        winnerEl.style.opacity = '0';
        await wait(300);
        
        const winner = countA > countB ? CLASSES[0] : CLASSES[1];
        winnerEl.textContent = winner;
        winnerEl.style.opacity = '1';
        winnerEl.style.transform = 'scale(1)';
        
        // Final celebration
        setStatus(`Selesai! Hasil klasifikasi adalah: ${winner}`, false);
        finalBox.style.boxShadow = `0 0 50px ${winner === CLASSES[0] ? 'rgba(239, 68, 68, 0.5)' : 'rgba(249, 115, 22, 0.5)'}`;
    }

    async function runAnimation() {
        if (isAnimating) return;
        isAnimating = true;
        startBtn.disabled = true;
        resetBtn.disabled = true;
        
        // Ensure DOM is clean if they click without reset
        predictions.forEach(p => p.textContent = '?');
        document.getElementById('final-winner').textContent = '?';
        document.getElementById('count-a').textContent = '0';
        document.getElementById('count-b').textContent = '0';
        subsets.forEach(s => s.innerHTML = '');
        document.getElementById('final-result-box').style.boxShadow = '';

        try {
            await wait(500);
            await animateBootstrapping();
            await wait(1000);
            await animateTrees();
            await wait(1000);
            await animateVoting();
        } catch (e) {
            console.error("Animation error", e);
        } finally {
            isAnimating = false;
            resetBtn.disabled = false;
            startBtn.disabled = false;
            startBtn.querySelector('.btn-text').textContent = 'Ulangi Animasi';
        }
    }

    startBtn.addEventListener('click', runAnimation);
    resetBtn.addEventListener('click', () => {
        if (isAnimating) return;
        startBtn.querySelector('.btn-text').textContent = 'Mulai Proses';
        init();
    });

    init();
});
