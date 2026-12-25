// v80 — Grand Campaign map: province names readable on every terrain (cream lettering with a dark outline, set clear of the city flag)
(function () {
    'use strict';
    try {
        const st = document.createElement('style');
        st.textContent = "#camp52 .nm52{font:700 12.5px 'IM Fell English SC',Georgia,serif;letter-spacing:1.8px;color:#f7ecd2;text-shadow:0 0 2px #000,0 0 4px rgba(0,0,0,.9),1px 1px 2px #000,-1px -1px 2px #000,1px -1px 2px #000,-1px 1px 2px #000;transform:translate(calc(var(--ms,1) * -50%),calc(var(--ms,1) * 25px)) scale(var(--ms,1))}#camp52 .nm52.sel{color:#ffd27a}";
        document.head.appendChild(st);
    } catch (e) { console.warn('camp74', e); }
})();
