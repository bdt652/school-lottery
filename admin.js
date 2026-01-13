function clearHomeUiState() {
    try {
        localStorage.removeItem('prizeRevealed');
        localStorage.removeItem('revealedTier');
    } catch {
        // ignore
    }
}

function emptyWonNumbers() {
    return { special: [], '1st': [], '2nd': [], '3rd': [] };
}

function deleteNumberEverywhere(num) {
    const data = loadWonNumbers();
    let removed = 0;

    for (const tier of ['special', '1st', '2nd', '3rd']) {
        const before = data[tier].length;
        data[tier] = data[tier].filter(n => n !== num);
        removed += before - data[tier].length;
    }

    saveWonNumbers(data);
    return removed;
}

function loadWonNumbers() {
    try {
        const saved = localStorage.getItem('wonNumbers');
        if (!saved) return emptyWonNumbers();
        const parsed = JSON.parse(saved);
        return {
            special: Array.isArray(parsed.special) ? parsed.special : [],
            '1st': Array.isArray(parsed['1st']) ? parsed['1st'] : [],
            '2nd': Array.isArray(parsed['2nd']) ? parsed['2nd'] : [],
            '3rd': Array.isArray(parsed['3rd']) ? parsed['3rd'] : []
        };
    } catch {
        return emptyWonNumbers();
    }
}

function saveWonNumbers(data) {
    localStorage.setItem('wonNumbers', JSON.stringify(data));
}

function isValidNumber4(n) {
    return typeof n === 'string' && /^[0-9]{4}$/.test(n);
}

function loadRandomRange() {
    try {
        const saved = localStorage.getItem('randomRange');
        if (!saved) return { start: '0000', end: '9999' };
        const parsed = JSON.parse(saved);
        const start = typeof parsed.start === 'string' ? parsed.start : '0000';
        const end = typeof parsed.end === 'string' ? parsed.end : '9999';
        return { start, end };
    } catch {
        return { start: '0000', end: '9999' };
    }
}

function saveRandomRange(start, end) {
    localStorage.setItem('randomRange', JSON.stringify({ start, end }));
}

function renderTier(tier, list) {
    const container = document.getElementById(`admin-${tier}`);
    if (!container) return;

    if (!list.length) {
        container.innerHTML = '<span class="empty">—</span>';
        return;
    }

    container.innerHTML = list
        .map(num => `<span class="num clickable" data-tier="${tier}" data-number="${num}" title="Bấm để xóa">${num}</span>`)
        .join('');
}

function renderAll() {
    const data = loadWonNumbers();
    renderTier('special', data.special);
    renderTier('1st', data['1st']);
    renderTier('2nd', data['2nd']);
    renderTier('3rd', data['3rd']);
}

function removeNumber(tier, num) {
    const data = loadWonNumbers();
    data[tier] = data[tier].filter(n => n !== num);
    saveWonNumbers(data);
    renderAll();
}
document.getElementById('reset-home')?.addEventListener('click', () => {
        if (!confirm('Reset trang chủ về mặc định? (xóa toàn bộ số và trạng thái hiển thị)')) return;
        saveWonNumbers(emptyWonNumbers());
        clearHomeUiState();
        const jsonArea = document.getElementById('json-area');
        if (jsonArea) jsonArea.value = JSON.stringify(loadWonNumbers(), null, 2);
        renderAll();
        alert('Đã reset trang chủ về mặc định.');
    });



document.addEventListener('DOMContentLoaded', () => {
    renderAll();
    initRangeSettings();

    document.addEventListener('click', (e) => {
        const target = e.target;
        if (!(target instanceof HTMLElement)) return;
        if (!target.classList.contains('num')) return;
        const tier = target.getAttribute('data-tier');
        const num = target.getAttribute('data-number');
        if (!tier || !num) return;
        if (!confirm(`Xóa số ${num}?`)) return;
        removeNumber(tier, num);
    });
});
// Random range settings UI
function normalize4(value) {
    const s = String(value ?? '').trim();
    if (!/^[0-9]{1,4}$/.test(s)) return null;
    return s.padStart(4, '0');
}

function initRangeSettings() {
    const startInput = document.getElementById('range-start');
    const endInput = document.getElementById('range-end');
    const saveBtn = document.getElementById('save-range');

    if (!startInput || !endInput || !saveBtn) return;

    const { start, end } = loadRandomRange();
    startInput.value = normalize4(start) ?? '0000';
    endInput.value = normalize4(end) ?? '9999';

    saveBtn.addEventListener('click', () => {
        const startVal = normalize4(startInput.value);
        const endVal = normalize4(endInput.value);

        if (!startVal || !endVal) {
            alert('Khoảng số phải là 0000-9999 (tối đa 4 chữ số).');
            return;
        }

        const startNum = parseInt(startVal, 10);
        const endNum = parseInt(endVal, 10);

        if (startNum > endNum) {
            alert('Giá trị bắt đầu phải nhỏ hơn hoặc bằng giá trị kết thúc.');
            return;
        }

        saveRandomRange(startVal, endVal);
        alert(`Đã lưu khoảng random: ${startVal} → ${endVal}`);
    });
}

