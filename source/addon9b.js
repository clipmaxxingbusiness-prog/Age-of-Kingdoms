<script>
// ---- v9.1 music hardening: your AoE tracks only, never the built-in lute ----
(function () {
    const SE = SoundEngine;
    SE.scheduleNextNote = function () { };                      // the procedural "Gemini" tune can no longer start
    const blobOf = uri => fetch(uri).then(r => r.blob()).then(b => URL.createObjectURL(b));
    const form = { menu: [AOK_MENU_MUSIC], game: [AOK_GAME_MUSIC] };   // original data: sources, kept as a backup
    blobOf(AOK_MENU_MUSIC).then(u => { SE.playlists.menu = [u]; }).catch(() => { });
    blobOf(AOK_GAME_MUSIC).then(u => { SE.playlists.game = [u]; }).catch(() => { });
    const tried = {};
    const _play = SE.playCustomTrackOrFallback;
    SE.playCustomTrackOrFallback = function () {
        _play.call(this);
        const a = this.audioEl;
        if (a && !a.__aok) {
            a.__aok = true;
            a.addEventListener('error', () => {
                const mode = SE.musicMode;
                if (!tried[mode]) {                              // first failure: retry with the other source form
                    tried[mode] = true;
                    SE.playlists[mode] = form[mode];
                    setTimeout(() => { SE.playCustomTrackOrFallback(); }, 200);
                } else {
                    const code = a.error ? a.error.code : '?';
                    console.warn('Music failed to load, media error code', code);
                    showToast('Music failed to load (error ' + code + ')', 'red');
                }
            });
        }
    };
})();
</script>
