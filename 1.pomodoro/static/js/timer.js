document.addEventListener('DOMContentLoaded', function () {
    // タイマー初期値（25分）
    const WORK_MINUTES = 25;
    const BREAK_MINUTES = 5;
    let isWork = true; // 作業中か休憩中か
    let remainingSeconds = WORK_MINUTES * 60;
    let timerInterval = null;
    let isRunning = false;
    let isStarted = false;

    const timerTime = document.querySelector('.timer-time');
    const startBtn = document.querySelector('.start-btn');
    const resetBtn = document.querySelector('.reset-btn');
    const timerLabel = document.querySelector('.timer-label');

    function updateDisplay() {
        const min = String(Math.floor(remainingSeconds / 60)).padStart(2, '0');
        const sec = String(remainingSeconds % 60).padStart(2, '0');
        timerTime.textContent = `${min}:${sec}`;
        if (!isStarted) {
            timerLabel.textContent = '停止中';
        } else {
            timerLabel.textContent = isWork ? '作業中' : '休憩中';
        }
        startBtn.textContent = isRunning ? '一時停止' : '開始';
    }

    function startTimer() {
        if (!isStarted) {
            isStarted = true;
            isWork = true;
            remainingSeconds = WORK_MINUTES * 60;
        }
        if (isRunning) {
            // 一時停止
            clearInterval(timerInterval);
            isRunning = false;
            updateDisplay();
            return;
        }
        isRunning = true;
        updateDisplay();
        timerInterval = setInterval(() => {
            if (remainingSeconds > 0) {
                remainingSeconds--;
                updateDisplay();
                drawCircle();
            } else {
                clearInterval(timerInterval);
                isRunning = false;
                // 作業→休憩、休憩→作業の自動切り替え
                if (isWork) {
                    // 作業タイマー終了時のみ進捗送信
                    if (typeof postProgress === 'function') {
                        postProgress(WORK_MINUTES);
                    }
                    isWork = false;
                    remainingSeconds = BREAK_MINUTES * 60;
                    timerLabel.textContent = '休憩中';
                } else {
                    isWork = true;
                    remainingSeconds = WORK_MINUTES * 60;
                    timerLabel.textContent = '作業中';
                }
                isStarted = true;
                updateDisplay();
                drawCircle();
                // 自動再開
                startTimer();
            }
        }, 1000);
    }

    function resetTimer() {
        clearInterval(timerInterval);
        isRunning = false;
        isStarted = false;
        isWork = true;
        remainingSeconds = WORK_MINUTES * 60;
        updateDisplay();
        timerLabel.textContent = '停止中';
        drawCircle();
    }

    startBtn.addEventListener('click', startTimer);
    resetBtn.addEventListener('click', resetTimer);

    // 円グラフ描画
    const timerCircle = document.querySelector('.timer-circle');
    const SVG_NS = 'http://www.w3.org/2000/svg';
    let svg, circleBg, circleFg;

    function setupCircle() {
        svg = document.createElementNS(SVG_NS, 'svg');
        svg.setAttribute('width', '180');
        svg.setAttribute('height', '180');
        svg.style.position = 'absolute';
        svg.style.top = '10px';
        svg.style.left = '10px';

        circleBg = document.createElementNS(SVG_NS, 'circle');
        circleBg.setAttribute('cx', '90');
        circleBg.setAttribute('cy', '90');
        circleBg.setAttribute('r', '80');
        circleBg.setAttribute('stroke', '#e5e7ef');
        circleBg.setAttribute('stroke-width', '14');
        circleBg.setAttribute('fill', 'none');
        svg.appendChild(circleBg);

        circleFg = document.createElementNS(SVG_NS, 'circle');
        circleFg.setAttribute('cx', '90');
        circleFg.setAttribute('cy', '90');
        circleFg.setAttribute('r', '80');
        circleFg.setAttribute('stroke', '#7b7ce6');
        circleFg.setAttribute('stroke-width', '14');
        circleFg.setAttribute('fill', 'none');
        circleFg.setAttribute('stroke-linecap', 'butt'); // 端を直線に
        circleFg.setAttribute('transform', 'rotate(-90 90 90)');
        svg.appendChild(circleFg);

        timerCircle.appendChild(svg);
    }

    function drawCircle() {
        if (!circleFg) return;
        const total = WORK_MINUTES * 60;
        const percent = remainingSeconds / total; // 1.0→0.0 で減少
        const circumference = 2 * Math.PI * 80;
        circleFg.setAttribute('stroke-dasharray', circumference);
        circleFg.setAttribute('stroke-dashoffset', circumference * (1 - percent));
    }

    setupCircle();
    updateDisplay();
    drawCircle();
});
