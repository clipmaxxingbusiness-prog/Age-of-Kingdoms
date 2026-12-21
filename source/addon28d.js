// v28.0 — hand-painted civ crests: enamel + gold bevel lighting, paint grain, soft shadow
(function () {
    const FILTER = `<filter id="cr28" x="-12%" y="-12%" width="130%" height="135%" color-interpolation-filters="sRGB">
<feGaussianBlur in="SourceAlpha" stdDeviation="1.15" result="b"/>
<feSpecularLighting in="b" surfaceScale="3.2" specularConstant="1" specularExponent="26" lighting-color="#fff4cf" result="sp"><feDistantLight azimuth="235" elevation="46"/></feSpecularLighting>
<feComposite in="sp" in2="SourceAlpha" operator="in" result="sp2"/>
<feDiffuseLighting in="b" surfaceScale="2.6" diffuseConstant="1.18" lighting-color="#ffffff" result="df"><feDistantLight azimuth="235" elevation="58"/></feDiffuseLighting>
<feComposite in="SourceGraphic" in2="df" operator="arithmetic" k1="1.12" k2="0" k3="0" k4="0" result="lit"/>
<feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="2" seed="7" result="n"/>
<feColorMatrix in="n" type="matrix" values="0 0 0 0 .2  0 0 0 0 .12  0 0 0 0 .05  0 0 0 -.45 .3" result="grain"/>
<feComposite in="grain" in2="SourceAlpha" operator="in" result="grain2"/>
<feBlend in="grain2" in2="lit" mode="multiply" result="painted"/>
<feComposite in="painted" in2="sp2" operator="arithmetic" k1="0" k2="1" k3="0.55" k4="0" result="shiny"/>
<feComposite in="shiny" in2="SourceAlpha" operator="in" result="clip"/>
<feDropShadow in="clip" dx="0.5" dy="1.1" stdDeviation="0.9" flood-color="#000" flood-opacity="0.6"/>
</filter>`;
    window.CREST28 = function (svg, civ, color) {
        try { if (window.NEWCREST28 && civ && window.NEWCREST28.has(civ)) svg = window.NEWCREST28.build(civ, color || '#2563eb'); } catch (e) { console.warn('crest28', civ, e); }
        const m = /<svg([^>]*)viewBox="([^"]+)"([^>]*)>([\s\S]*)<\/svg>\s*$/.exec(svg);
        if (!m) return svg;
        const attrs = (m[1] + ' ' + m[3]).replace(/viewBox="[^"]*"/, '');
        return `<svg${attrs} viewBox="${m[2]}" overflow="visible"><defs>${FILTER}</defs><g filter="url(#cr28)">${m[4]}</g></svg>`;
    };
})();
