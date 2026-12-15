export function init() {
    const min = document.getElementById('cron-min');
    const hour = document.getElementById('cron-hour');
    const dom = document.getElementById('cron-dom');
    const month = document.getElementById('cron-month');
    const dow = document.getElementById('cron-dow');
    const expr = document.getElementById('cron-expression');
    const desc = document.getElementById('cron-desc');
    const nextRunsEl = document.getElementById('cron-next-runs');
    const errBox = document.getElementById('cron-error');
    const resetBtn = document.getElementById('cron-reset');
    const copyBtn = document.getElementById('cron-copy');
    const presetBtns = document.querySelectorAll('.cron-preset');

    if (!min) return;

    const FIELDS = [
        { name: 'Minute', min: 0, max: 59 },
        { name: 'Hour', min: 0, max: 23 },
        { name: 'Day of Month', min: 1, max: 31 },
        { name: 'Month', min: 1, max: 12 },
        { name: 'Day of Week', min: 0, max: 6 }
    ];

    function parseField(raw, fieldMin, fieldMax, fieldName) {
        const val = raw.trim();
        if (!val) throw new Error(`${fieldName} cannot be empty.`);

        const allowed = new Set();
        const parts = val.split(',');
        for (const part of parts) {
            if (!part) throw new Error(`Invalid syntax in ${fieldName}: "${val}".`);
            const [rangePart, stepPart, ...extra] = part.split('/');
            if (extra.length > 0) throw new Error(`Invalid step syntax in ${fieldName}: "${part}".`);

            let step = 1;
            if (stepPart !== undefined) {
                if (!/^\d+$/.test(stepPart)) throw new Error(`Invalid step in ${fieldName}: "${stepPart}".`);
                step = parseInt(stepPart, 10);
                if (step < 1) throw new Error(`Step must be >= 1 in ${fieldName}.`);
            }

            let start, end;
            if (rangePart === '*') {
                start = fieldMin;
                end = fieldMax;
            } else if (rangePart.includes('-')) {
                const [sStr, eStr, ...rest] = rangePart.split('-');
                if (rest.length > 0 || !/^\d+$/.test(sStr) || !/^\d+$/.test(eStr)) {
                    throw new Error(`Invalid range in ${fieldName}: "${rangePart}".`);
                }
                start = parseInt(sStr, 10);
                end = parseInt(eStr, 10);
                if (start < fieldMin || end > fieldMax || start > end) {
                    throw new Error(`${fieldName} range must be within ${fieldMin}–${fieldMax} with start <= end.`);
                }
            } else {
                if (!/^\d+$/.test(rangePart)) throw new Error(`Invalid value in ${fieldName}: "${rangePart}".`);
                start = parseInt(rangePart, 10);
                if (start < fieldMin || start > fieldMax) {
                    throw new Error(`${fieldName} value ${start} is outside ${fieldMin}–${fieldMax}.`);
                }
                end = stepPart !== undefined ? fieldMax : start;
            }

            for (let v = start; v <= end; v += step) {
                allowed.add(v);
            }
        }
        return allowed;
    }

    function describeCron(m, h, d, mo, w) {
        if (m === '*' && h === '*' && d === '*' && mo === '*' && w === '*') return 'Runs every minute.';
        if (/^\*\/\d+$/.test(m) && h === '*' && d === '*' && mo === '*' && w === '*') {
            return `Runs every ${m.slice(2)} minutes.`;
        }
        if (/^\d+$/.test(m) && h === '*' && d === '*' && mo === '*' && w === '*') {
            return `Runs hourly at minute ${m}.`;
        }
        if (/^\d+$/.test(m) && /^\d+$/.test(h) && d === '*' && mo === '*' && w === '*') {
            return `Runs daily at ${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}.`;
        }
        return `Runs at minute (${m}), hour (${h}), day of month (${d}), month (${mo}), day of week (${w}).`;
    }

    function computeNextRuns(sets) {
        const [minSet, hourSet, domSet, monthSet, dowSet] = sets;
        const runs = [];
        const cur = new Date();
        cur.setSeconds(0, 0);
        cur.setMinutes(cur.getMinutes() + 1);

        const maxIterations = 60 * 24 * 366;
        for (let i = 0; i < maxIterations && runs.length < 5; i++) {
            const mo = cur.getMonth() + 1;
            const d = cur.getDate();
            const w = cur.getDay();
            const h = cur.getHours();
            const m = cur.getMinutes();

            if (monthSet.has(mo) && domSet.has(d) && dowSet.has(w) && hourSet.has(h) && minSet.has(m)) {
                runs.push(cur.toLocaleString());
            }
            cur.setMinutes(cur.getMinutes() + 1);
        }
        return runs;
    }

    function showError(msg) {
        if (errBox) {
            errBox.textContent = msg;
            errBox.style.display = 'block';
        }
        expr.textContent = '-';
        desc.textContent = '-';
        if (nextRunsEl) nextRunsEl.innerHTML = '';
    }

    function clearError() {
        if (errBox) {
            errBox.style.display = 'none';
            errBox.textContent = '';
        }
    }

    function render() {
        clearError();
        const vals = [min.value.trim(), hour.value.trim(), dom.value.trim(), month.value.trim(), dow.value.trim()];

        try {
            const sets = vals.map((v, idx) => parseField(v, FIELDS[idx].min, FIELDS[idx].max, FIELDS[idx].name));
            const cronStr = vals.join(' ');
            expr.textContent = cronStr;
            desc.textContent = describeCron(vals[0], vals[1], vals[2], vals[3], vals[4]);

            if (nextRunsEl) {
                const runs = computeNextRuns(sets);
                if (runs.length === 0) {
                    nextRunsEl.innerHTML = '<li>No matching run within the next 366 days.</li>';
                } else {
                    nextRunsEl.innerHTML = '';
                    runs.forEach(r => {
                        const li = document.createElement('li');
                        li.textContent = r;
                        nextRunsEl.appendChild(li);
                    });
                }
            }
        } catch (err) {
            showError('⚠️ ' + err.message);
        }
    }

    [min, hour, dom, month, dow].forEach(el => el.addEventListener('input', render));

    presetBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const parts = (btn.getAttribute('data-cron') || '* * * * *').split(' ');
            min.value = parts[0];
            hour.value = parts[1];
            dom.value = parts[2];
            month.value = parts[3];
            dow.value = parts[4];
            render();
        });
    });

    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            min.value = '*';
            hour.value = '*';
            dom.value = '*';
            month.value = '*';
            dow.value = '*';
            render();
        });
    }

    if (copyBtn) {
        copyBtn.addEventListener('click', () => {
            const val = expr.textContent || '';
            if (!val || val === '-') return;
            navigator.clipboard.writeText(val).then(() => {
                const orig = copyBtn.textContent;
                copyBtn.textContent = 'Copied!';
                setTimeout(() => { copyBtn.textContent = orig; }, 1500);
            }).catch(() => {
                alert('Failed to copy to clipboard.');
            });
        });
    }

    render();
}
