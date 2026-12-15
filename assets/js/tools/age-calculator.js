export function init() {
    const dob = document.getElementById('age-dob');
    const targetDate = document.getElementById('age-today');
    const resetBtn = document.getElementById('age-reset');
    const errBox = document.getElementById('age-error');
    const panel = document.getElementById('age-results-panel');
    const exactAge = document.getElementById('age-exact');
    const totMonths = document.getElementById('age-tot-months');
    const totWeeks = document.getElementById('age-tot-weeks');
    const totDays = document.getElementById('age-tot-days');
    const totHours = document.getElementById('age-tot-hours');
    const totMinutes = document.getElementById('age-tot-minutes');
    const totSeconds = document.getElementById('age-tot-seconds');
    const countdown = document.getElementById('age-birthday-countdown');

    if (!dob) return;

    function formatLocalIso(d) {
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${y}-${m}-${day}`;
    }

    function parseLocalDate(str) {
        if (!str || !/^\d{4}-\d{2}-\d{2}$/.test(str)) return null;
        const [y, m, d] = str.split('-').map(Number);
        const dt = new Date(y, m - 1, d);
        if (dt.getFullYear() !== y || dt.getMonth() !== m - 1 || dt.getDate() !== d) return null;
        return dt;
    }

    const today = formatLocalIso(new Date());
    targetDate.value = today;

    function clearError() {
        if (errBox) {
            errBox.style.display = 'none';
            errBox.textContent = '';
        }
    }

    function showError(msg) {
        if (errBox) {
            errBox.textContent = msg;
            errBox.style.display = 'block';
        }
        panel.style.display = 'none';
    }

    function calculate() {
        clearError();

        if (!dob.value) {
            panel.style.display = 'none';
            return;
        }

        const d1 = parseLocalDate(dob.value);
        const d2 = parseLocalDate(targetDate.value);

        if (!d1 || !d2) {
            showError('Please enter valid dates for Date of Birth and Calculate Age As Of.');
            return;
        }

        if (d1 > d2) {
            showError('Date of birth cannot be after calculation date.');
            return;
        }

        let yDiff = d2.getFullYear() - d1.getFullYear();
        let mDiff = d2.getMonth() - d1.getMonth();
        let dDiff = d2.getDate() - d1.getDate();

        if (dDiff < 0) {
            mDiff--;
            const prevMonth = new Date(d2.getFullYear(), d2.getMonth(), 0);
            dDiff += prevMonth.getDate();
        }
        if (mDiff < 0) {
            yDiff--;
            mDiff += 12;
        }

        exactAge.textContent = `${yDiff} Years, ${mDiff} Months, ${dDiff} Days`;

        const timeDiff = Math.abs(d2.getTime() - d1.getTime());
        const totalDays = Math.ceil(timeDiff / (1000 * 3600 * 24));
        const totalWeeks = (totalDays / 7).toFixed(1);
        const totalMonths = (yDiff * 12 + mDiff).toFixed(0);

        totDays.textContent = totalDays.toLocaleString();
        totWeeks.textContent = totalWeeks.toLocaleString();
        totMonths.textContent = totalMonths.toLocaleString();
        totHours.textContent = (totalDays * 24).toLocaleString();
        totMinutes.textContent = (totalDays * 24 * 60).toLocaleString();
        totSeconds.textContent = (totalDays * 24 * 60 * 60).toLocaleString();

        let nextBday = new Date(d2.getFullYear(), d1.getMonth(), d1.getDate());
        if (d2 > nextBday) {
            nextBday.setFullYear(d2.getFullYear() + 1);
        }
        const diffToBday = Math.ceil((nextBday.getTime() - d2.getTime()) / (1000 * 3600 * 24));
        countdown.innerHTML = 'Days until next birthday: <strong>' + diffToBday + ' days</strong>';

        panel.style.display = 'block';
    }

    dob.addEventListener('change', calculate);
    targetDate.addEventListener('change', calculate);

    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            dob.value = '';
            targetDate.value = formatLocalIso(new Date());
            clearError();
            panel.style.display = 'none';
        });
    }
}
