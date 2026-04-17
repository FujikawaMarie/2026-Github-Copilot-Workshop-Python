// 進捗データの取得・表示・送信
function fetchProgress() {
    fetch('/api/progress')
        .then(res => res.json())
        .then(data => {
            document.querySelector('.progress-count').textContent = data.sessions;
            const h = Math.floor(data.focus_minutes / 60);
            const m = data.focus_minutes % 60;
            let timeStr = '';
            if (h > 0) timeStr += h + '時間';
            if (m > 0 || h === 0) timeStr += m + '分';
            document.querySelector('.progress-time').textContent = timeStr;
        });
}

function postProgress(focusMinutes) {
    fetch('/api/progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ focus_minutes: focusMinutes })
    })
    .then(res => res.json())
    .then(data => {
        fetchProgress();
    });
}

document.addEventListener('DOMContentLoaded', function () {
    fetchProgress();
});
