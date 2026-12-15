export function init() {
    const swBtn = document.getElementById('tab-stopwatch-btn');
    const tmBtn = document.getElementById('tab-timer-btn');
    const swView = document.getElementById('stopwatch-view');
    const tmView = document.getElementById('timer-view');

    if (swBtn) {
        swBtn.addEventListener('click', () => {
            swView.style.display = 'block';
            tmView.style.display = 'none';
        });
        tmBtn.addEventListener('click', () => {
            swView.style.display = 'none';
            tmView.style.display = 'block';
        });
    }

    // Stopwatch engine
    let swInterval = null;
    let swStart = 0;
    let swElapsed = 0;
    let laps = [];

    const swDisplay = document.getElementById('stopwatch-display');
    const swStartBtn = document.getElementById('stopwatch-start');
    const swLapBtn = document.getElementById('stopwatch-lap');
    const swResetBtn = document.getElementById('stopwatch-reset');
    const swLapsList = document.getElementById('stopwatch-laps');

    swStartBtn.addEventListener('click', () => {
        if (swInterval) {
            clearInterval(swInterval);
            swInterval = null;
            swStartBtn.textContent = 'Resume';
        } else {
            swStart = Date.now() - swElapsed;
            swInterval = setInterval(updateStopwatch, 10);
            swStartBtn.textContent = 'Pause';
        }
    });

    swLapBtn.addEventListener('click', () => {
        if (!swInterval) return;
        laps.push(swDisplay.textContent);
        swLapsList.innerHTML = laps.map((lap, i) => '<div>Lap ' + (i+1) + ': ' + lap + '</div>').join('');
    });

    swResetBtn.addEventListener('click', () => {
        clearInterval(swInterval);
        swInterval = null;
        swElapsed = 0;
        laps = [];
        swStartBtn.textContent = 'Start';
        swDisplay.textContent = '00:00:00.000';
        swLapsList.innerHTML = '';
    });

    function updateStopwatch() {
        swElapsed = Date.now() - swStart;
        let ms = swElapsed % 1000;
        let s = Math.floor(swElapsed / 1000) % 60;
        let m = Math.floor(swElapsed / 60000) % 60;
        let h = Math.floor(swElapsed / 3600000);

        swDisplay.textContent = 
            String(h).padStart(2, '0') + ':' +
            String(m).padStart(2, '0') + ':' +
            String(s).padStart(2, '0') + '.' +
            String(ms).padStart(3, '0');
    }

    // Timer engine
    let tmInterval = null;
    let tmTotal = 0;
    let tmRemaining = 0;

    const tmH = document.getElementById('timer-h');
    const tmM = document.getElementById('timer-m');
    const tmS = document.getElementById('timer-s');
    const tmDisplay = document.getElementById('timer-display');
    const tmStartBtn = document.getElementById('timer-start');
    const tmResetBtn = document.getElementById('timer-reset');
    const tmBar = document.getElementById('timer-bar');
    const tmErr = document.getElementById('timer-error');

    function showTimerError(msg) {
        if (tmErr) {
            tmErr.textContent = msg;
            tmErr.style.display = 'block';
        }
    }

    function clearTimerError() {
        if (tmErr) {
            tmErr.textContent = '';
            tmErr.style.display = 'none';
        }
    }

    tmStartBtn.addEventListener('click', () => {
        clearTimerError();
        if (tmInterval) {
            clearInterval(tmInterval);
            tmInterval = null;
            tmStartBtn.textContent = 'Resume';
        } else {
            if (tmRemaining === 0) {
                const rawH = tmH.value.trim() || '0';
                const rawM = tmM.value.trim() || '0';
                const rawS = tmS.value.trim() || '0';
                if (!/^-?\d+$/.test(rawH) || !/^-?\d+$/.test(rawM) || !/^-?\d+$/.test(rawS)) {
                    showTimerError('Enter valid non-negative integer values for Hours, Minutes, and Seconds.');
                    return;
                }
                const hrs = parseInt(rawH, 10);
                const mins = parseInt(rawM, 10);
                const secs = parseInt(rawS, 10);
                if (hrs < 0 || mins < 0 || secs < 0) {
                    showTimerError('Timer duration cannot contain negative values.');
                    return;
                }
                tmTotal = (hrs * 3600 + mins * 60 + secs) * 1000;
                if (tmTotal <= 0) {
                    showTimerError('Please enter a timer duration greater than 0 seconds.');
                    return;
                }
                tmRemaining = tmTotal;
            }
            tmInterval = setInterval(updateTimer, 100);
            tmStartBtn.textContent = 'Pause';
        }
    });

    tmResetBtn.addEventListener('click', () => {
        clearTimerError();
        clearInterval(tmInterval);
        tmInterval = null;
        tmRemaining = 0;
        tmStartBtn.textContent = 'Start';
        tmDisplay.textContent = '00:05:00';
        tmBar.style.width = '100%';
    });

    function updateTimer() {
        tmRemaining -= 100;
        if (tmRemaining <= 0) {
            clearInterval(tmInterval);
            tmInterval = null;
            tmRemaining = 0;
            tmDisplay.textContent = '00:00:00';
            tmBar.style.width = '0%';
            tmStartBtn.textContent = 'Start';
            alert('Timer Completed!');
            return;
        }

        let s = Math.floor(tmRemaining / 1000) % 60;
        let m = Math.floor(tmRemaining / 60000) % 60;
        let h = Math.floor(tmRemaining / 3600000);

        tmDisplay.textContent = 
            String(h).padStart(2, '0') + ':' +
            String(m).padStart(2, '0') + ':' +
            String(s).padStart(2, '0');

        tmBar.style.width = (tmRemaining / tmTotal * 100) + '%';
    }
}
