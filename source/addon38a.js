// addon38a — Multiplayer (1v1 over the internet, no server).
//
// HOW IT WORKS (plain words):
//   * The HOST's browser runs the real game. The GUEST's browser is a live "screen": it receives snapshots ~10x a second and draws them.
//   * When the guest clicks (move, attack, build, train, research ...), the click is sent to the host, who carries it out.
//   * The two browsers find each other with two copy-and-paste codes (WebRTC), so no game server is needed.
//   * Because only one browser simulates the game, the two players can never drift out of sync.
(function () {
    'use strict';
    const MP = window.MP38 = { role: null, live: false, link: null, ver: 53, stats: { rtt: 0, snaps: 0, bytes: 0 }, debug: false };
    const SNAP_MS = 100, KEYFRAME_EVERY = 40;

    // ------------------------------------------------------------------ small helpers
    const sw = o => (o === 'player' ? 'bot_1' : o === 'bot_1' ? 'player' : o);
    const now = () => performance.now();
    const $ = id => document.getElementById(id);
    const toast = (m, k) => { try { showToast(m, k || 'amber'); } catch (e) { } };
    const PREC = { x: 0, y: 0, facing: 1, attackCooldown: 1, hp: 1, buildProgress: 1, queueProgress: 1, amount: 0, foodRemaining: 0 }, NOSEND = new Set(['animPhase', 'actionTimer', 'wanderTimer', 'prev22']);
    const rndK = (k, x) => { if (typeof x !== 'number') return x; const p = PREC[k]; if (p === undefined) return (Number.isInteger(x) ? x : Math.round(x * 100) / 100); const m = p === 0 ? 1 : p === 1 ? 10 : 100; return Math.round(x * m) / m; };
    const rnd2 = x => (typeof x === 'number' && !Number.isInteger(x)) ? Math.round(x * 100) / 100 : x;
    const jstr = v => JSON.stringify(v, (k, x) => rnd2(x));
    const b64u = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
    const unb64u = s => { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; const bin = atob(s), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i); return u8; };
    async function pack(obj) {
        const bytes = new TextEncoder().encode(JSON.stringify(obj));
        if (typeof CompressionStream === 'undefined') return 'AOK0' + b64u(bytes);
        const cs = new CompressionStream('deflate-raw'), w = cs.writable.getWriter(); w.write(bytes); w.close();
        return 'AOK1' + b64u(new Uint8Array(await new Response(cs.readable).arrayBuffer()));
    }
    async function unpack(code) {
        code = String(code || '').replace(/\s+/g, '');
        const tag = code.slice(0, 4), body = code.slice(4);
        if (tag !== 'AOK0' && tag !== 'AOK1') throw new Error('That does not look like a game code. Copy the whole thing.');
        let bytes = unb64u(body);
        if (tag === 'AOK1') { const ds = new DecompressionStream('deflate-raw'), w = ds.writable.getWriter(); w.write(bytes); w.close(); bytes = new Uint8Array(await new Response(ds.readable).arrayBuffer()); }
        return JSON.parse(new TextDecoder().decode(bytes));
    }
    MP._pack = pack; MP._unpack = unpack;

    // ------------------------------------------------------------------ transport (an object with send / onmessage / onclose / close)
    // The WebRTC version cuts big messages into pieces and puts them back together.
    function wrapChannel(dc) {
        const link = { send: null, onmessage: null, onclose: null, close: () => { try { dc.close(); } catch (e) { } }, open: dc.readyState === 'open' };
        let cid = 0; const parts = {};
        link.send = str => {
            if (dc.readyState !== 'open') return false;
            if (str.length < 60000) { dc.send('M' + str); return true; }
            const id = ++cid, n = Math.ceil(str.length / 60000);
            for (let i = 0; i < n; i++) dc.send('C' + id + '|' + i + '|' + n + '|' + str.slice(i * 60000, (i + 1) * 60000));
            return true;
        };
        dc.onmessage = ev => {
            const d = ev.data; if (typeof d !== 'string') return;
            if (d[0] === 'M') { link.onmessage && link.onmessage(d.slice(1)); return; }
            if (d[0] === 'C') {
                const a = d.indexOf('|'), b = d.indexOf('|', a + 1), c = d.indexOf('|', b + 1);
                const id = d.slice(1, a), i = +d.slice(a + 1, b), n = +d.slice(b + 1, c), body = d.slice(c + 1);
                const p = parts[id] || (parts[id] = { n, got: 0, s: [] }); if (!p.s[i]) { p.s[i] = body; p.got++; }
                if (p.got === p.n) { delete parts[id]; link.onmessage && link.onmessage(p.s.join('')); }
            }
        };
        dc.onclose = () => { link.open = false; link.onclose && link.onclose(); };
        link.buffered = () => dc.bufferedAmount;
        return link;
    }
    const GAME_VER = '0.4.7'; const BUILD77 = '0.7.7';
    // v49: several STUN servers (they also reveal strict routers), a public relay (TURN) as a last resort, and the player's own relay if they saved one
    const STUN49 = ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478', 'stun:global.stun.twilio.com:3478'];
    const TURN49 = [];
    function customTurn() {   // one relay per line:  turn:host:3478  username  password
        const out = []; try { String(localStorage.getItem('aok49_turn') || '').split('\n').forEach(l => { const p = l.trim().split(/\s+/); if (p.length >= 3 && /^turns?:/i.test(p[0])) out.push({ urls: [p[0]], username: p[1], credential: p.slice(2).join(' ') }); }); } catch (e) { }
        return out;
    }
    const iceCfg = () => { const mine = customTurn(); return { iceServers: [{ urls: STUN49 }].concat(mine.length ? mine : TURN49), iceCandidatePoolSize: 2 }; };
    const candTypes = sdp => { const t = { host: 0, srflx: 0, relay: 0 }; (String(sdp || '').match(/ typ (host|srflx|relay)/g) || []).forEach(s => { t[s.slice(5)]++; }); return t; };
    function failMsg(pc) {
        const t = candTypes(pc && pc.localDescription && pc.localDescription.sdp);
        const why = !t.srflx && !t.relay ? 'This computer could not reach the internet servers that help two players find each other (a VPN, school/work network or strict firewall can do that).' : 'Your two networks would not let a direct connection through (common on mobile data, school/work or some home routers).';
        return 'The connection failed. ' + why + ' Press "Test my connection" on the multiplayer menu, or try another network (for example a phone hotspot).';
    }
    const rid = n => { const A = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', r = crypto.getRandomValues(new Uint8Array(n)); let s = ''; for (let i = 0; i < n; i++) s += A[r[i] % A.length]; return s; };
    const wrapLink = (dc, pc) => Object.assign(wrapChannel(dc), { _pc: pc });
    function gathered(pc, ms) {
        return new Promise(res => {
            if (pc.iceGatheringState === 'complete') return res();
            const done = () => { pc.removeEventListener('icegatheringstatechange', chk); res(); };
            const chk = () => { if (pc.iceGatheringState === 'complete') done(); };
            pc.addEventListener('icegatheringstatechange', chk); setTimeout(done, ms || 8000);
        });
    }
    // host: make the first code
    async function hostOffer() {
        const pc = new RTCPeerConnection(iceCfg()); MP._pc = pc; MP._pcs.push(pc);
        const dc = pc.createDataChannel('aok', { ordered: true });
        const opened = new Promise((res, rej) => { dc.onopen = () => res(wrapLink(dc, pc)); pc.onconnectionstatechange = () => { if (pc.connectionState === 'failed') rej(new Error(failMsg(pc))); }; });
        await pc.setLocalDescription(await pc.createOffer()); await gathered(pc);
        return { code: await pack({ v: MP.ver, t: 'offer', sdp: pc.localDescription.sdp }), accept: async ans => { const a = await unpack(ans); if (a.t !== 'answer') throw new Error('That is the wrong kind of code. Paste the REPLY code your friend made.'); await pc.setRemoteDescription({ type: 'answer', sdp: a.sdp }); }, opened };
    }
    // guest: read the host's code and make the reply code
    async function guestAnswer(code) {
        const o = await unpack(code); if (o.t !== 'offer') throw new Error('That is the wrong kind of code. Paste the code the HOST made.');
        if (o.v !== MP.ver) throw new Error('You and your friend have different game versions. Both of you need the same version.');
        const pc = new RTCPeerConnection(iceCfg()); MP._pc = pc; MP._pcs.push(pc);
        const opened = new Promise((res, rej) => { pc.ondatachannel = ev => { const dc = ev.channel; if (dc.readyState === 'open') res(wrapLink(dc, pc)); else dc.onopen = () => res(wrapLink(dc, pc)); }; pc.onconnectionstatechange = () => { if (pc.connectionState === 'failed') rej(new Error(failMsg(pc))); }; });
        await pc.setRemoteDescription({ type: 'offer', sdp: o.sdp });
        await pc.setLocalDescription(await pc.createAnswer()); await gathered(pc);
        return { code: await pack({ v: MP.ver, t: 'answer', sdp: pc.localDescription.sdp }), opened };
    }
    MP._hostOffer = hostOffer; MP._guestAnswer = guestAnswer;


    // ------------------------------------------------------------------ v49: ROOM CODES (a short code instead of two long ones) + connection test
    // The free public PeerJS matchmaking server only passes the little "hello, here is how to reach me" notes between the two browsers;
    // the game itself still flows straight between the players. If that server is unreachable, the long codes below still work.
    // v77: the old free PeerJS room server stopped passing messages between players (tested live), so rooms now run over a free public MQTT message server (EMQX).
    // Same job as before: it only carries the little "hello, here is how to reach me" notes (and the slow relay if the direct link is blocked).
    const MQ_URL = 'wss://broker.emqx.io:8084/mqtt';
    const mqStr = s => { const b = new TextEncoder().encode(s); return [b.length >> 8, b.length & 255, ...b]; };
    const mqLen = n => { const o = []; do { let d = n % 128; n = Math.floor(n / 128); if (n > 0) d |= 128; o.push(d); } while (n > 0); return o; };
    const mqPkt = (first, body) => { const o = new Uint8Array(1 + mqLen(body.length).length + body.length); o[0] = first; const l = mqLen(body.length); o.set(l, 1); o.set(body, 1 + l.length); return o; };
    class Sig {
        constructor(id) { this.id = id; this.closed = false; this.onmsg = null; this.tries = 0; this.hb = null; this.ws = null; this.buf = new Uint8Array(0); this.acked = false; }
        open() {
            return new Promise((res, rej) => {
                let first = true; const fail = e => { if (first) { first = false; rej(e); } };
                const go = () => {
                    let ws; try { ws = new WebSocket(window.MQURL77 || MQ_URL, 'mqtt'); } catch (e) { fail(e); return; }
                    ws.binaryType = 'arraybuffer'; this.ws = ws; this.buf = new Uint8Array(0);
                    ws.onopen = () => {
                        const cid = mqStr('aok' + rid(10)), body = new Uint8Array([0, 4, 77, 81, 84, 84, 4, 2, 0, 30, ...cid]);
                        ws.send(mqPkt(0x10, body));
                    };
                    ws.onmessage = ev => {
                        const add = new Uint8Array(ev.data), nb = new Uint8Array(this.buf.length + add.length); nb.set(this.buf); nb.set(add, this.buf.length); this.buf = nb;
                        for (;;) {
                            const b = this.buf; if (b.length < 2) break;
                            let mul = 1, len = 0, i = 1, d; do { if (i >= b.length) return; d = b[i++]; len += (d & 127) * mul; mul *= 128; } while (d & 128);
                            if (b.length < i + len) break;
                            const type = b[0] >> 4, body = b.slice(i, i + len); this.buf = b.slice(i + len);
                            if (type === 2) { if (body[1] !== 0) { fail(new Error('refused')); return; } const t = mqStr('aokrm77/' + this.id); ws.send(mqPkt(0x82, new Uint8Array([0, 1, ...t, 0]))); }
                            else if (type === 9) { this.acked = true; clearInterval(this.hb); this.hb = setInterval(() => { try { if (ws.readyState === 1) ws.send(new Uint8Array([0xC0, 0])); } catch (e) { } }, 20000); if (first) { first = false; res(); } }
                            else if (type === 3) {
                                const tl = (body[0] << 8) | body[1]; let p = 2 + tl; if ((b[0] >> 1) & 3) p += 2;
                                let m; try { m = JSON.parse(new TextDecoder().decode(body.slice(p))); } catch (e) { continue; }
                                if (this.onmsg) this.onmsg(m);
                            }
                        }
                    };
                    ws.onerror = () => { };
                    ws.onclose = () => { clearInterval(this.hb); if (this.closed) return; if (first) { fail(new Error('closed')); return; } if (++this.tries < 40) setTimeout(go, 1500); };
                };
                go(); setTimeout(() => fail(new Error('timeout')), 9000);
            });
        }
        // the free server drops anything faster than ~10 messages a second, so notes wait in line and go out one per 110 ms
        send(o) { if (!o.dst) return; (this.q || (this.q = [])).push(o); if (!this.pump) this.pump = setInterval(() => { const x = this.q.shift(); if (!x) return; this.raw(x); }, 110); }
        qlen() { return (this.q || []).reduce((a, x) => a + JSON.stringify(x).length, 0); }
        raw(o) {
            try {
                if (!this.ws || this.ws.readyState !== 1 || !this.acked) return;
                const m = Object.assign({}, o, { src: this.id }), t = mqStr('aokrm77/' + o.dst), pl = new TextEncoder().encode(JSON.stringify(m));
                const body = new Uint8Array(t.length + pl.length); body.set(t); body.set(pl, t.length); this.ws.send(mqPkt(0x30, body));
            } catch (e) { }
        }
        close() { this.closed = true; clearInterval(this.hb); clearInterval(this.pump); try { this.ws.close(); } catch (e) { } }
    }
    MP._pcs = [];
    function closeAllPcs(keep) { MP._pcs.forEach(p => { if (p !== keep) { try { p.close(); } catch (e) { } } }); MP._pcs = keep ? [keep] : []; }
    // v76: LAST-RESORT RELAY. If the direct link is blocked (strict router, Wi-Fi that isolates devices), the game notes ride through the same free matchmaking
    // server instead. It is slower, but it always works when the room code worked.
    function relayLink(sig, peer) {
        const link = { send: null, onmessage: null, onclose: null, open: true, relay: true, close: () => { link.open = false; clearInterval(tick); try { sig.close(); } catch (e) { } link.onclose && link.onclose(); } };
        let cid = 0, queued = 0; const parts = {}, q = [], CH = 30000;
        link.send = str => {
            if (!link.open || !sig.ws || sig.ws.readyState !== 1) return false;
            const id = ++cid, n = Math.max(1, Math.ceil(str.length / CH));
            for (let i = 0; i < n; i++) { const d = str.slice(i * CH, (i + 1) * CH); q.push({ id, i, n, d }); queued += d.length; }
            return true;
        };
        link.buffered = () => queued;
        const tick = setInterval(() => {   // one batch about every 130 ms
            if (!q.length) return; const batch = []; let sz = 0;
            while (q.length && sz < 60000) { const p = q.shift(); batch.push(p); sz += p.d.length; queued -= p.d.length; }
            sig.send({ type: 'CANDIDATE', dst: peer, payload: { rly: batch } });
        }, 130);
        link.feed = m => {
            const rr = m && m.payload && m.payload.rly; if (!rr || typeof rr !== 'object') return false;
            (Array.isArray(rr) ? rr : [rr]).forEach(r => {
                const p = parts[r.id] || (parts[r.id] = { n: r.n, got: 0, s: [] }); if (p.s[r.i] === undefined) { p.s[r.i] = r.d; p.got++; }
                if (p.got === p.n) { delete parts[r.id]; link.onmessage && link.onmessage(p.s.join('')); }
            });
            return true;
        };
        sig.onmsg = m => { link.feed(m); };
        return link;
    }
    // HOST side of a room: waits for a friend to knock, answers, trades connection details
    function roomHost(code, say) {
        const sig = new Sig('aok49-' + code), pcs = {}; let done = false, ok, no, relayOn = false;
        const opened = new Promise((r, j) => { ok = r; no = j; });
        sig.onmsg = async m => {
            try {
                if (m.type === 'OFFER') {
                    const src = m.src, pl = m.payload || {};
                    if (pl.gv !== GAME_VER) { sig.send({ type: 'ANSWER', dst: src, payload: { err: 'ver', gv: GAME_VER } }); say('Your friend has game version ' + pl.gv + ' but you have ' + GAME_VER + '. You both need the same version.', 'err'); return; }
                    if (done) return;
                    if (pcs[src] && pcs[src].offer === pl.sdp.sdp && pcs[src].ans) { sig.send({ type: 'ANSWER', dst: src, payload: { sdp: pcs[src].ans } }); return; }
                    if (pcs[src]) { try { pcs[src].pc.close(); } catch (e) { } }
                    const pc = new RTCPeerConnection(iceCfg()), q = []; pcs[src] = { pc, q, offer: pl.sdp.sdp, ans: null }; MP._pcs.push(pc); MP._pc = pc;
                    pc.onicecandidate = e => { if (e.candidate) sig.send({ type: 'CANDIDATE', dst: src, payload: { candidate: e.candidate.toJSON() } }); };
                    pc.ondatachannel = ev => { const dc = ev.channel, go = () => { if (done) return; done = true; sig.close(); closeAllPcs(pc); ok(wrapLink(dc, pc)); }; if (dc.readyState === 'open') go(); else dc.onopen = go; };
                    pc.onconnectionstatechange = () => { if (pc.connectionState === 'failed' && !done) say(failMsg(pc), 'err'); };
                    await pc.setRemoteDescription(pl.sdp);
                    for (const c of q.splice(0)) await pc.addIceCandidate(c).catch(() => { });
                    await pc.setLocalDescription(await pc.createAnswer());
                    pcs[src].ans = pc.localDescription.toJSON ? pc.localDescription.toJSON() : { type: pc.localDescription.type, sdp: pc.localDescription.sdp };
                    sig.send({ type: 'ANSWER', dst: src, payload: { sdp: pcs[src].ans } });
                    say('Your friend knocked — connecting…');
                } else if (m.type === 'CANDIDATE' && m.payload && m.payload.rly === 'hi') {
                    if (relayOn) { sig.send({ type: 'CANDIDATE', dst: m.src, payload: { rly: 'ok' } }); return; }
                    if (done) return; done = true; relayOn = true;
                    const L = relayLink(sig, m.src); sig.send({ type: 'CANDIDATE', dst: m.src, payload: { rly: 'ok' } });
                    say('Direct link blocked — using the relay (a bit slower)…'); ok(L);
                } else if (m.type === 'CANDIDATE') {
                    const o = pcs[m.src]; if (!o || !m.payload || !m.payload.candidate) return;
                    if (o.pc.remoteDescription) await o.pc.addIceCandidate(m.payload.candidate).catch(() => { }); else o.q.push(m.payload.candidate);
                }
            } catch (e) { say('Room problem: ' + (e.message || e), 'err'); }
        };
        const ready = sig.open();
        return { ready, opened, close: () => { if (relayOn) return; done = true; sig.close(); } };
    }
    // GUEST side: knock on the room, send our details, get theirs
    function roomJoin(code, say) {
        const hostId = 'aok49-' + String(code).toUpperCase().replace(/[^A-Z0-9]/g, ''), sig = new Sig('aok49g-' + rid(8));
        const pc = new RTCPeerConnection(iceCfg()), q = [], pend = []; MP._pcs.push(pc); MP._pc = pc;
        const dc = pc.createDataChannel('aok', { ordered: true }); let sent = false, finished = false, ok, no, relayOn = false, relayTried = false;
        const opened = new Promise((r, j) => { ok = r; no = j; });
        const end = (fn, v) => { if (finished) return; finished = true; try { sig.close(); } catch (e) { } fn(v); };
        const tryRelay = () => {
            if (finished || relayTried) return; relayTried = true; lastSay('Direct link blocked — switching to the relay (a bit slower)…'); let n = 0;
            const iv = setInterval(() => { if (finished) { clearInterval(iv); return; } if (++n > 12) { clearInterval(iv); end(no, new Error('The relay got no reply from your host (you have version ' + BUILD77 + '). Your friend must ALSO hard-reload the page (Ctrl+Shift+R) so they have ' + BUILD77 + ', then make a NEW room code.')); return; } sig.send({ type: 'CANDIDATE', dst: hostId, payload: { rly: 'hi' } }); }, 1500);
        };
        const lastSay = t => { try { say(t); } catch (e) { } };
        dc.onopen = () => { if (relayOn) return; closeAllPcs(pc); end(ok, wrapLink(dc, pc)); };
        pc.onicecandidate = e => { if (!e.candidate) return; const c = { type: 'CANDIDATE', dst: hostId, payload: { candidate: e.candidate.toJSON() } }; if (sent) sig.send(c); else pend.push(c); };
        pc.onconnectionstatechange = () => { if (pc.connectionState === 'failed') tryRelay(); };
        sig.onmsg = async m => {
            try {
                if (m.type === 'CANDIDATE' && m.payload && m.payload.rly === 'ok') {
                    if (finished) return; relayOn = true; finished = true; closeAllPcs(null); const L = relayLink(sig, hostId); ok(L); return;
                }
                if (m.type === 'ANSWER') {
                    const pl = m.payload || {};
                    if (pl.err === 'ver') { end(no, new Error('Your host has game version ' + pl.gv + ' but you have ' + GAME_VER + '. You both need the same version.')); return; }
                    if (pc.remoteDescription) return;
                    await pc.setRemoteDescription(pl.sdp);
                    for (const c of q.splice(0)) await pc.addIceCandidate(c).catch(() => { });
                    say('Found the host — connecting…');
                } else if (m.type === 'CANDIDATE') {
                    if (!m.payload || !m.payload.candidate) return;
                    if (pc.remoteDescription) await pc.addIceCandidate(m.payload.candidate).catch(() => { }); else q.push(m.payload.candidate);
                } else if (m.type === 'EXPIRE' || m.type === 'LEAVE') {
                    if (!pc.remoteDescription) end(no, new Error('No room with that code was found. Check the code, and make sure your friend is on the HOST screen.'));
                }
            } catch (e) { end(no, new Error('Room problem: ' + (e.message || e))); }
        };
        (async () => {
            try { await sig.open(); } catch (e) { end(no, new Error('Could not reach the room service (' + (e.message || e) + '). Your network may block it. Use the long codes instead.')); return; }
            try {
                say('Knocking on the room…');
                await pc.setLocalDescription(await pc.createOffer());
                sig.send({ type: 'OFFER', dst: hostId, payload: { sdp: { type: pc.localDescription.type, sdp: pc.localDescription.sdp }, gv: GAME_VER } });
                sent = true; pend.splice(0).forEach(c => sig.send(c));
                const offerMsg = { type: 'OFFER', dst: hostId, payload: { sdp: { type: pc.localDescription.type, sdp: pc.localDescription.sdp }, gv: GAME_VER } };
                let rs = 0; const riv = setInterval(() => { if (finished || pc.remoteDescription || ++rs > 4) { clearInterval(riv); return; } sig.send(offerMsg); }, 3500);
                setTimeout(() => { if (!finished) tryRelay(); }, 6000);
            } catch (e) { end(no, e); }
        })();
        return { opened, close: () => { if (relayOn) return; finished = true; sig.close(); } };
    }
    MP._roomHost = roomHost; MP._roomJoin = roomJoin;

    // connection test: what kind of router is this?
    async function testNet() {
        const pc = new RTCPeerConnection({ iceServers: [{ urls: STUN49[0] }, { urls: STUN49[1] }, { urls: STUN49[2] }].concat((customTurn().length ? customTurn() : TURN49)) });
        pc.createDataChannel('t'); const found = { host: 0, srflx: [], relay: 0 }, t0 = performance.now();
        pc.onicecandidate = e => { const c = e.candidate; if (!c) return; const m = / typ (host|srflx|relay)/.exec(c.candidate); if (!m) return; if (m[1] === 'host') found.host++; else if (m[1] === 'relay') found.relay++; else found.srflx.push(c.address + ':' + c.port + (c.relatedPort ? '' : '')); };
        await pc.setLocalDescription(await pc.createOffer()); await gathered(pc, 9000); pc.close();
        const uniq = [...new Set(found.srflx)], ips = new Set(found.srflx.map(s => s.split(':')[0]));
        let verdict, level;
        if (!uniq.length && !found.relay) { level = 'bad'; verdict = 'This network is not letting the game reach the helper servers on the internet (VPN, school/work network or strict firewall). Online play will probably fail here. Try another Wi-Fi, a phone hotspot, or turn off the VPN.'; }
        else if (uniq.length > 1 && ips.size === 1) { level = found.relay ? 'warn' : 'bad'; verdict = found.relay ? 'Your router is strict (it gives a different address to each server), so a direct link may not work — but a relay server answered, so the game can go through it.' : 'Your router is strict (it gives a different address to each server), so a direct link will probably fail, and no relay server answered. Try a phone hotspot, or ask your friend to host.'; }
        else if (uniq.length) { level = 'good'; verdict = 'Looks good — your router should allow a direct connection.' + (found.relay ? '' : ' (If a friend still cannot connect, THEIR network may be the strict one.)'); }
        else { level = 'warn'; verdict = 'Only a relay server answered. Online play should work, but it may be slower.'; }
        return { level, verdict, found, ms: Math.round(performance.now() - t0) };
    }
    MP._testNet = testNet;

    // ------------------------------------------------------------------ messages
    MP.send = obj => send(obj);
    function send(obj) { if (!MP.link) return false; const s = JSON.stringify(obj); MP.stats.bytes += s.length; return MP.link.send(s); }
    function attach(link, role) {
        MP.link = link; MP.role = role;
        link.onmessage = str => { MP.lastRecv = now(); let m; try { m = JSON.parse(str); } catch (e) { return; } try { onMsg(m); } catch (e) { console.error('mp msg', m && m.t, e); } };
        link.onclose = () => onClosed();
        MP.lastRecv = now();
        // v47.1: the keep-alive runs on a Worker clock, because browsers slow normal timers in background tabs (and a slept tab looked like a disconnect)
        const beat = () => { if (MP.link && MP.link.open !== false) send({ t: 'ping', at: now() }); if (!MP.closed && now() - MP.lastRecv > 60000) onClosed(); };
        try { const w = new Worker(URL.createObjectURL(new Blob(['setInterval(function(){postMessage(1)},2500)'], { type: 'text/javascript' }))); w.onmessage = beat; MP._beatWorker = w; } catch (e) { setInterval(beat, 2500); }
    }
    MP._attach = attach;
    function onClosed() {
        if (MP.closed) return; MP.closed = true; MP.live = false;
        if (MP.role === 'host' && gameStarted && !gameOver) { toast('Your friend lost connection — the AI is now playing for him.', 'red'); try { const f = factions.bot_1; if (f) { f.isHuman = false; f.name = 'Your friend (AI)'; } } catch (e) { } }
        else if (MP.role === 'guest') showEnd('Connection lost', 'The host closed the game or the connection dropped.', '📡');
        lobbyStatus('Disconnected.');
    }

    // ------------------------------------------------------------------ HOST: snapshots
    const EXCL_UNIT = new Set(['id', 'entityType', 'owner', 'type', 'x', 'y', 'hp', 'maxHp', 'atk', 'armor', 'range', 'speed', 'sight', 'radius', 'facing', 'animPhase', 'carryType', 'carryAmount', 'maxCarry', 'attackCooldown', 'actionTimer', 'rof', 'regen', 'bonusVs', 'gm', 'prev22']);
    const EXCL_BLD = new Set(['id', 'entityType', 'type', 'owner', 'x', 'y', 'size', 'hp', 'maxHp', 'sight', 'built', 'buildTime', 'buildProgress', 'queue', 'queueProgress', 'attackCooldown', 'relicsStored', 'trainSpeed', 'rof', 'arrows', 'foodRemaining', 'garrison', 'prev22']);

    function cleanVal(k, v, e) {
        if (k === 'garrison' && Array.isArray(v)) return v.map(u => ({ id: u.id, type: u.type, owner: sw(u.owner), hp: u.hp, maxHp: u.maxHp }));
        return v;
    }
    class Tracker {
        constructor() { this.m = new Map(); }
        diff(arr, seq, isOwned) {
            const ch = [], seen = new Set();
            for (const e of arr) {
                const id = e.id; seen.add(id);
                let last = this.m.get(id); const full = !last || ((id + seq) % KEYFRAME_EVERY === 0);
                if (!last) { last = {}; this.m.set(id, last); } else if (full) { last = {}; this.m.set(id, last); }
                let patch = null;
                for (const k in e) {
                    if (k.charCodeAt(0) === 95 || NOSEND.has(k)) continue;
                    let v = e[k]; if (typeof v === 'function') continue;
                    if (k === 'owner') v = sw(v); else v = cleanVal(k, v, e);
                    let cmp;
                    if (v !== null && typeof v === 'object') cmp = jstr(v); else cmp = rndK(k, v);
                    if (last[k] !== cmp) { last[k] = cmp; (patch || (patch = { id }))[k] = (v !== null && typeof v === 'object') ? JSON.parse(cmp) : cmp; }
                }
                // a key that disappeared (delete u.x) is sent as null so the guest forgets it
                for (const k in last) if (!(k in e) && last[k] !== undefined) { delete last[k]; (patch || (patch = { id }))['~' + k] = 1; }
                if (patch) ch.push(patch);
            }
            const del = [];
            for (const id of this.m.keys()) if (!seen.has(id)) { del.push(id); this.m.delete(id); }
            return { ch, del };
        }
    }
    const trk = { units: new Tracker(), buildings: new Tracker(), res: new Tracker(), animals: new Tracker(), relics: new Tracker() };
    let seq = 0, lastSnap = 0, lastFac = '', sfx = [], outToasts = [];

    // v47: the hill field is closure-local in the map module; ship it quantised (1 byte per tile, base64) so both players see the same land
    function packHill47() {
        try {
            const A = window.MAP29 && window.MAP29.acc, H = A && A.hill(); if (!H) return null;
            let mx = 0; for (let i = 0; i < H.length; i++) if (H[i] > mx) mx = H[i]; if (mx <= 0) return null;
            const sc = 255 / mx, bytes = new Uint8Array(H.length); for (let i = 0; i < H.length; i++) bytes[i] = Math.max(0, Math.min(255, Math.round(H[i] * sc)));
            let bin = ''; for (let i = 0; i < bytes.length; i += 8192) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 8192));
            return { sc, d: btoa(bin) };
        } catch (e) { return null; }
    }
    function unpackHill47(w) {
        try {
            const A = window.MAP29 && window.MAP29.acc; if (!A) return;
            if (w.mapType && window.MAP29.TYPES[w.mapType]) { skirmishConfig.mapType = w.mapType; A.setCur(window.MAP29.TYPES[w.mapType]); A.applyPal(window.MAP29.TYPES[w.mapType].pal); }
            if (w.hill && w.hill.d) { const bin = atob(w.hill.d), H = new Float32Array(bin.length); for (let i = 0; i < bin.length; i++) H[i] = bin.charCodeAt(i) / w.hill.sc; A.setHill(H); } else A.setHill(new Float32Array(MAP_COLS * MAP_ROWS));
            A.rockHeights();
        } catch (e) { console.warn('hill sync', e); }
    }
    function worldInit() {
        const strip = o => { const c = {}; for (const k in o) { if (k.charCodeAt(0) === 95 || k === 'prev22' || typeof o[k] === 'function') continue; c[k] = o[k]; } return c; };
        const swp = a => a.map(e => { const c = strip(e); if ('owner' in c) c.owner = sw(c.owner); if (c.garrison) c.garrison = cleanVal('garrison', c.garrison); return c; });
        const facs = {}; Object.keys(factions).forEach(k => { facs[sw(k)] = Object.assign({}, factions[k], { id: sw(k), aiTimers: undefined }); });
        let oasis = null; try { oasis = oasis20 || null; } catch (e) { }
        return {
            cols: MAP_COLS, rows: MAP_ROWS, grid: mapGrid, ford: [...(window.FORD34 || [])], oasis, hill: packHill47(), mapType: skirmishConfig.mapType,
            res: resourcesList.map(strip), animals: animals.map(strip), relics: relics.map(strip), units: swp(units), buildings: swp(buildings),
            factions: facs, gameTime, nextId: nextEntityId, sites50: window.SITES50 || [], seed50: window.SEED50 || 1, trade50: window.TRADE50 || null, cap51: window.POPCAP51 || 200, camp51: !!window.__camp50
        };
    }
    function hostTick() {
        const t = now(); if (t - lastSnap < SNAP_MS || !MP.live || !MP.link || MP.link.open === false) return;
        if (MP.link.buffered && MP.link.buffered() > 400000) return;   // the connection is behind: skip this one
        lastSnap = t; seq++;
        const s = { t: 's', n: seq, gt: gameTime, pz: (typeof paused22 !== 'undefined' && paused22) ? 1 : 0 };
        const U = trk.units.diff(units, seq), B = trk.buildings.diff(buildings, seq), R = trk.res.diff(resourcesList, seq), A = trk.animals.diff(animals, seq), L = trk.relics.diff(relics, seq);
        if (U.ch.length) s.u = U.ch; if (U.del.length) s.ud = U.del;
        if (B.ch.length) s.b = B.ch; if (B.del.length) s.bd = B.del;
        if (R.ch.length) s.r = R.ch; if (R.del.length) s.rd = R.del;
        if (A.ch.length) s.a = A.ch; if (A.del.length) s.ad = A.del;
        if (L.ch.length) s.l = L.ch; if (L.del.length) s.ld = L.del;
        const f = {}; Object.keys(factions).forEach(k => { const o = Object.assign({}, factions[k], { id: sw(k) }); delete o.aiTimers; f[sw(k)] = o; });
        const fs = jstr(f); if (fs !== lastFac || seq % KEYFRAME_EVERY === 0) { lastFac = fs; s.f = JSON.parse(fs); }
        if (projectiles.length) s.p = projectiles.slice(0, 160).map(p => [rnd2(p.x), rnd2(p.y), rnd2(p.tx), rnd2(p.ty), p.speed, p.kind || null, p.color || null, sw(p.owner), p.splash || 0]); else s.p = [];
        if (sfx.length) { s.fx = sfx; sfx = []; }
        if (outToasts.length) { s.toast = outToasts; outToasts = []; }
        send(s); MP.stats.snaps++;
    }
    // sound effects that happen out on the map are sent along so the guest hears the battle too
    (function () {
        const prev = SoundEngine.playSFX;
        SoundEngine.playSFX = function (name, x, y) {
            if (MP.inReplay) return;
            if (MP.role === 'host' && MP.live && x !== undefined && sfx.length < 14) sfx.push([name, Math.round(x), Math.round(y)]);
            return prev.apply(this, arguments);
        };
        const pt = showToast;
        window.showToast = showToast = function (m, k) { if (MP.inReplay) { outToasts.push([m, k]); return; } return pt.apply(this, arguments); };
    })();

    // ------------------------------------------------------------------ HOST: running the guest's commands
    function swapLabels() {
        for (const arr of [units, buildings, projectiles]) for (const e of arr) if (e.owner === 'player' || e.owner === 'bot_1') e.owner = sw(e.owner);
        for (const b of buildings) if (b.garrison) for (const u of b.garrison) if (u.owner === 'player' || u.owner === 'bot_1') u.owner = sw(u.owner);
        const p = factions.player, g = factions.bot_1; factions = { player: g, bot_1: p }; g.id = 'player'; p.id = 'bot_1';
    }
    function asGuest(fn) {
        if (MP.inReplay) return fn();
        const sel = selectedEntities; MP.inReplay = true; selectedEntities = [];
        swapLabels();
        try { return fn(); } finally { try { swapLabels(); } finally { selectedEntities = sel; MP.inReplay = false; } }
    }
    const findEnt = id => units.find(u => u.id === id) || buildings.find(b => b.id === id) || resourcesList.find(r => r.id === id) || animals.find(a => a.id === id) || relics.find(r => r.id === id) || null;
    const decodeArg = a => (a && typeof a === 'object' && a.$e !== undefined) ? findEnt(a.$e) : a;
    const REMOTE_OK = new Set(['queueUnitTraining', 'queueResearch', 'queueAgeAdvance', 'cancelQueueItem18', 'mktTrade18', 'makeGate25', 'commitWall', 'ringBell', 'releaseAll', 'deleteSelected18', 'build38'].concat(window.REMOTE48 || []));

    // building placement (the guest sends where it wants to build)
    function build38(c) {
        const def = BUILDING_DEFS[c.type]; if (!def) return;
        const f = factions.player; if (!f || f.age < def.ageReq) { showToast('You have not reached the age for that building.', 'red'); return; }
        const isWall = def.isWall || def.isGate;
        if (isWall ? false : !isValidBuildLocation(c.x, c.y, def.size)) { showToast('You cannot build there.', 'red'); return; }
        const cost = bldCost(c.type, 'player'); if (!canAfford('player', cost)) { showToast('Not enough resources to build that.', 'red'); return; }
        spendResources('player', cost);
        const bld = createBuilding(c.type, 'player', c.x, c.y, false); if (c.ang !== undefined && c.ang !== null) bld.ang = c.ang; buildings.push(bld);
        (c.builders || []).map(findEnt).filter(v => v && v.owner === 'player' && v.entityType === 'unit' && UNIT_DEFS[v.type].canBuild).forEach(v => {
            if (!v.buildQueue) v.buildQueue = [];
            if (v.state === 'building' && v.targetEntityId) v.buildQueue.push(bld.id); else { v.state = 'building'; v.targetEntityId = bld.id; }
        });
        SoundEngine.playSFX('build', bld.x, bld.y);
    }
    window.build38 = build38;

    function hostOnCmd(m) {
        if (m.t === 'i') {   // simple orders: the guest's units/buildings fields that the player's clicks changed
            for (const it of (m.u || [])) { const u = units.find(x => x.id === it.id); if (!u || u.owner !== 'bot_1') continue; for (const k in it.f) { if (k[0] === '~') { const kk = k.slice(1); if (!EXCL_UNIT.has(kk)) delete u[kk]; continue; } if (EXCL_UNIT.has(k) || k.charCodeAt(0) === 95) continue; u[k] = it.f[k]; } if (it.f.state === 'idle' || it.f.state === 'moving') u._stuck = 0; }
            for (const it of (m.b || [])) { const b = buildings.find(x => x.id === it.id); if (!b || b.owner !== 'bot_1') continue; for (const k in it.f) { if (k[0] === '~') { const kk = k.slice(1); if (!EXCL_BLD.has(kk)) delete b[kk]; continue; } if (EXCL_BLD.has(k) || k.charCodeAt(0) === 95) continue; b[k] = it.f[k]; } }
            return;
        }
        if (m.t === 'call') {
            if (!REMOTE_OK.has(m.fn) && !(window.REMOTE50 || []).includes(m.fn)) return;
            const sel = (m.sel || []).map(findEnt).filter(e => e && e.owner === 'bot_1');
            asGuest(() => {
                selectedEntities = sel;
                const args = (m.args || []).map(decodeArg);
                if (m.fn === 'build38') return build38(m.args[0]);
                if (m.fn === 'deleteSelected18') delArm18 = performance.now();
                if (args.some(a => a === null || a === undefined) && (m.args || []).some(a => a && a.$e !== undefined)) return;
                const bArg = args[0]; if (bArg && bArg.entityType && bArg.owner !== 'player') return;   // only the guest's own things
                window[m.fn].apply(null, args);
            });
        }
    }

    // ------------------------------------------------------------------ GUEST: receiving
    let G = null;   // guest state
    function guestStart(init, cfg) {
        MP.role = 'guest'; MP.live = true; MP.guest = true; MP.closed = false;
        const A = n => (typeof window[n] === 'function');
        // 1) let the normal start-up build all the screens, then pour the host's world over it
        skirmishConfig.playerCiv = cfg.guestCiv; skirmishConfig.playerColor = cfg.guestColor; skirmishConfig.playerTeam = 2;
        skirmishConfig.bots = [{ civ: cfg.hostCiv, color: cfg.hostColor, team: 1 }]; skirmishConfig.mapSize = cfg.mapSize; skirmishConfig.mapChoice29 = cfg.mapType; skirmishConfig.mapType = cfg.mapType;
        $('main-menu-overlay') && $('main-menu-overlay').classList.add('hidden'); hideLobby();
        startSkirmishBattle();
        MP.guestSetup = true;
        installGuestWrappers();   // 0.1.0: the late-loading add-ons (tavern, trade posts, caravans) are asked of the host too
        // 2) from now on this browser only displays
        const nop = () => { };
        ['updateUnits', 'updateBuildings', 'updateAnimals', 'updateProjectiles', 'updateEnemyAI', 'updatePopCaps', 'checkVictoryConditions'].forEach(n => { if (A(n)) window[n] = nop; });
        updateSimulation = function (dt) { guestFrame(dt); };
        togglePause22 = function () { if (!gameStarted || gameOver) return; const v = !paused22; paused22 = v; MP.pzHold = now() + 700; send({ t: 'pz', v: v }); };
        G = { units: new Map(), buildings: new Map(), res: new Map(), animals: new Map(), relics: new Map(), shadowU: new Map(), shadowB: new Map(), ghosts: [], ghostSeq: 0, lastApply: now(), interval: SNAP_MS };
        applyInit(init);
        MP.live = true; send({ t: 'ready' });
        setInterval(sendIntents, 120);
        ['mouseup', 'mousedown', 'keydown', 'click', 'pointerup'].forEach(ev => window.addEventListener(ev, () => setTimeout(sendIntents, 0), true));
    }
    function mergeInto(dst, src) {
        for (const k of Object.keys(dst)) if (!(k in src)) delete dst[k];
        for (const k of Object.keys(src)) { const v = src[k]; if (v && typeof v === 'object' && !Array.isArray(v) && dst[k] && typeof dst[k] === 'object' && !Array.isArray(dst[k])) mergeInto(dst[k], v); else dst[k] = v; }
    }
    function applyFactions(fs) {
        for (const k of Object.keys(fs)) { if (!factions[k]) factions[k] = fs[k]; else mergeInto(factions[k], fs[k]); factions[k].isHuman = true; }
        for (const k of Object.keys(factions)) { factions[k].isHuman = true; factions[k].aiTimers = factions[k].aiTimers || { build: 0, train: 0, attack: 0, age: 0 }; }
    }
    function mk(o) { const c = Object.assign({}, o); return c; }
    function applyInit(w) {
        MAP_COLS = w.cols; MAP_ROWS = w.rows; MAP_WIDTH = MAP_COLS * TILE_SIZE; MAP_HEIGHT = MAP_ROWS * TILE_SIZE;
        mapGrid = w.grid; fogGrid = Array.from({ length: MAP_ROWS }, () => Array(MAP_COLS).fill(0));
        window.FORD34 = new Set(w.ford || []); try { oasis20 = w.oasis; } catch (e) { }
        resourcesList = w.res.map(mk); animals = w.animals.map(mk); relics = w.relics.map(mk); units = w.units.map(mk); buildings = w.buildings.map(mk);
        projectiles = []; particles = []; floatingTexts = []; selectedEntities = []; nextEntityId = w.nextId; gameTime = w.gameTime; gameOver = false; gameStarted = true;
        applyFactions(w.factions);
        reindex(); G.shadowU.clear(); G.shadowB.clear();
        for (const u of units) shadowOf(u, G.shadowU); for (const b of buildings) shadowOf(b, G.shadowB);
        unpackHill47(w); window.SITES50 = w.sites50 || []; window.SEED50 = w.seed50 || 1; window.TRADE50 = w.trade50 || null; try { G51.setCap(w.cap51 || 200, 1); } catch (e) { }
        // forget everything that was drawn for the throw-away world
        try { if (typeof tcache21 !== 'undefined') tcache21.clear(); tgrid21 = null; } catch (e) { }
        try { if (typeof buildWater24 === 'function') buildWater24(); } catch (e) { }
        try { if (typeof navRebuild === 'function') { nav = null; } } catch (e) { }
        try { if (window.SOLID28) { window.SOLID28.on = false; } } catch (e) { }
        try { resizeCanvas(); } catch (e) { }
        const tc = buildings.find(b => b.owner === 'player' && b.type === 'town_center'); if (tc) centerCameraOn(tc.x, tc.y);
        try { updateFogOfWar(); updateSelectionUI(); } catch (e) { }
    }
    function reindex() { for (const [a, m] of [[units, G.units], [buildings, G.buildings], [resourcesList, G.res], [animals, G.animals], [relics, G.relics]]) { m.clear(); for (const e of a) m.set(e.id, e); } }
    function intentKeys(e, EX) { const o = {}; for (const k in e) { if (k.charCodeAt(0) === 95 || EX.has(k) || typeof e[k] === 'function') continue; o[k] = e[k]; } return o; }
    function shadowOf(e, map) { const o = intentKeys(e, e.entityType === 'unit' ? EXCL_UNIT : EXCL_BLD), s = {}; for (const k in o) s[k] = jstr(o[k]); map.set(e.id, s); }

    function applyPatches(list, map, arr, name, isMobile) {
        let added = false; const t = now();
        for (const p of list) {
            let e = map.get(p.id);
            if (!e) { e = { id: p.id }; map.set(p.id, e); arr.push(e); added = true; }
            for (const k in p) {
                if (k === 'id') continue;
                if (k[0] === '~') { delete e[k.slice(1)]; continue; }
                if (isMobile && (k === 'x' || k === 'y')) continue;
                e[k] = p[k];
            }
            if (isMobile && ('x' in p || 'y' in p)) {
                const nx = 'x' in p ? p.x : (e._tx !== undefined ? e._tx : e.x), ny = 'y' in p ? p.y : (e._ty !== undefined ? e._ty : e.y);
                if (e._tx === undefined || Math.hypot(nx - e.x, ny - e.y) > 300) { e.x = nx; e.y = ny; }
                e._sx = e.x; e._sy = e.y; e._tx = nx; e._ty = ny; e._t0 = t;
            }
            if (name === 'units' || name === 'buildings') { const sh = name === 'units' ? G.shadowU : G.shadowB; let s = sh.get(p.id); if (!s) { s = {}; sh.set(p.id, s); } for (const k in p) { if (k === 'id' || k[0] === '~') continue; if (!(name === 'units' ? EXCL_UNIT : EXCL_BLD).has(k)) s[k] = jstr(p[k]); } for (const k in p) if (k[0] === '~') delete s[k.slice(1)]; }
        }
        return added;
    }
    function removeIds(ids, map, name) {
        if (!ids || !ids.length) return; const dead = new Set(ids);
        for (const id of ids) map.delete(id);
        if (name === 'units') { units = units.filter(u => !dead.has(u.id)); ids.forEach(i => G.shadowU.delete(i)); }
        else if (name === 'buildings') { buildings = buildings.filter(b => !dead.has(b.id)); ids.forEach(i => G.shadowB.delete(i)); }
        else if (name === 'res') resourcesList = resourcesList.filter(r => !dead.has(r.id));
        else if (name === 'animals') animals = animals.filter(a => !dead.has(a.id));
        else if (name === 'relics') relics = relics.filter(r => !dead.has(r.id));
        if (name === 'units' || name === 'buildings') selectedEntities = selectedEntities.filter(e => !dead.has(e.id) || e.id < 0);
    }
    function onSnap(s) {
        if (!G) return;
        const t = now(); G.interval = Math.max(60, Math.min(250, t - G.lastApply)); G.lastApply = t;
        gameTime = s.gt;
        if (s.pz !== undefined && now() > (MP.pzHold || 0)) { const v = !!s.pz; if (v !== !!paused22) { paused22 = v; toast(v ? 'The game is paused.' : 'The game goes on.', 'amber'); } }
        if (s.f) applyFactions(s.f);
        let addedB = false;
        if (s.u) applyPatches(s.u, G.units, units, 'units', true);
        if (s.b) addedB = applyPatches(s.b, G.buildings, buildings, 'buildings', false);
        if (s.r) applyPatches(s.r, G.res, resourcesList, 'res', false);
        if (s.a) applyPatches(s.a, G.animals, animals, 'animals', true);
        if (s.l) applyPatches(s.l, G.relics, relics, 'relics', false);
        removeIds(s.ud, G.units, 'units'); removeIds(s.bd, G.buildings, 'buildings'); removeIds(s.rd, G.res, 'res'); removeIds(s.ad, G.animals, 'animals'); removeIds(s.ld, G.relics, 'relics');
        // the see-through "ghost" foundations we drew while the host was thinking
        if (G.ghosts.length) G.ghosts = G.ghosts.filter(g => { const real = buildings.some(b => b.id > 0 && b.type === g.type && b.owner === 'player' && Math.hypot(b.x - g.x, b.y - g.y) < 10); if (real || t > g.until) { buildings = buildings.filter(b => b !== g); return false; } return true; });
        projectiles = (s.p || []).map(a => ({ x: a[0], y: a[1], tx: a[2], ty: a[3], speed: a[4] || 350, kind: a[5], color: a[6], owner: a[7], splash: a[8], dmg: 0, targetId: null }));
        if (s.fx) for (const [n, x, y] of s.fx) { try { SoundEngine.playSFX(n, x, y); } catch (e) { } }
        if (s.toast) for (const [m, k] of s.toast) toast(m, k);
        try { updatePopCaps0(); } catch (e) { }
        MP.stats.snaps++;
        if (!G.uiT || t - G.uiT > 300) { G.uiT = t; try { if (selectedEntities.length) updateSelectionUI(); } catch (e) { } }
    }
    function updatePopCaps0() { }
    function guestFrame(dt) {
        if (gameOver && !MP.over) return;
        const t = now();
        try { panCamera22(dt); } catch (e) { }
        // glide units between snapshots
        const iv = G.interval * 1.15;
        for (const arr of [units, animals]) for (const e of arr) {
            if (e._t0 === undefined) continue;
            const a = Math.min(1, (t - e._t0) / iv), ox = e.x, oy = e.y; e.x = e._sx + (e._tx - e._sx) * a; e.y = e._sy + (e._ty - e._sy) * a;
            if (Math.abs(e.x - ox) + Math.abs(e.y - oy) > 0.05) e.animPhase = (e.animPhase || 0) + dt * 11;
            if (e.attackCooldown > 0) e.attackCooldown = Math.max(0, e.attackCooldown - dt);
        }
        if (!paused22) for (const p of projectiles) { const dx = p.tx - p.x, dy = p.ty - p.y, d = Math.hypot(dx, dy), st = p.speed * dt; if (d > st) { p.x += dx / d * st; p.y += dy / d * st; } else { p.x = p.tx; p.y = p.ty; } }
        if (!paused22) { try { updateParticles(dt); } catch (e) { } try { tick22(dt); } catch (e) { } }   // v49: auto-scout / auto-gather also work for the joining player
        try { updateFogOfWar(); } catch (e) { }
    }

    // ------------------------------------------------------------------ GUEST: sending what the player clicked
    function sendIntents() {
        if (!G || !MP.live) return;
        const U = [], B = [];
        for (const u of units) {
            if (u.owner !== 'player' || u.id < 0) continue;
            const o = intentKeys(u, EXCL_UNIT), sh = G.shadowU.get(u.id) || {}, f = {}; let n = 0, bad = false;
            for (const k in o) { const s = jstr(o[k]); if (sh[k] !== s) { f[k] = o[k]; n++; if ((k === 'targetEntityId' && o[k] < 0) || (k === 'buildQueue' && Array.isArray(o[k]) && o[k].some(x => x < 0))) bad = true; } }
            for (const k in sh) if (!(k in o)) { f['~' + k] = 1; n++; }
            if (n && !bad) { U.push({ id: u.id, f }); const ns = {}; for (const k in o) ns[k] = jstr(o[k]); G.shadowU.set(u.id, ns); }
        }
        for (const b of buildings) {
            if (b.owner !== 'player' || b.id < 0) continue;
            const o = intentKeys(b, EXCL_BLD), sh = G.shadowB.get(b.id) || {}, f = {}; let n = 0;
            for (const k in o) { const s = jstr(o[k]); if (sh[k] !== s) { f[k] = o[k]; n++; } }
            if (n) { B.push({ id: b.id, f }); const ns = {}; for (const k in o) ns[k] = jstr(o[k]); G.shadowB.set(b.id, ns); }
        }
        if (U.length || B.length) send({ t: 'i', u: U, b: B });
    }
    function selIds() { return selectedEntities.filter(e => e.owner === 'player' && e.id > 0).map(e => e.id); }
    function encArg(a) { return (a && typeof a === 'object' && a.entityType) ? { $e: a.id } : a; }
    function remote(name, passthroughIfNotGuest) {
        const prev = window[name]; if (typeof prev !== 'function') return;
        window[name] = function () {
            if (!MP.guest) return prev.apply(this, arguments);
            send({ t: 'call', fn: name, args: [].map.call(arguments, encArg), sel: selIds() });
        };
    }
    function installGuestWrappers() {
        ['queueUnitTraining', 'queueResearch', 'queueAgeAdvance', 'cancelQueueItem18', 'mktTrade18', 'makeGate25', 'ringBell', 'releaseAll'].concat(window.REMOTE48 || [], window.REMOTE50 || []).forEach(remote);
        // delete: keep the "press again to confirm" step, then ask the host
        const pd = window.deleteSelected18;
        window.deleteSelected18 = function () {
            if (!MP.guest) return pd.apply(this, arguments);
            const mine = selectedEntities.filter(e => e.owner === 'player' && e.id > 0 && (e.entityType === 'unit' || e.entityType === 'building'));
            if (!mine.length) return;
            if (mine.some(e => e.entityType === 'building') && now() - delArm18 > 3000) { delArm18 = now(); toast('Press Delete again to confirm.', 'amber'); try { updateDelBtn18(true); } catch (e) { } return; }
            delArm18 = 0; send({ t: 'call', fn: 'deleteSelected18', args: [], sel: mine.map(e => e.id) });
            selectedEntities = selectedEntities.filter(e => !mine.includes(e)); try { updateSelectionUI(); updateDelBtn18(false); } catch (e) { }
        };
        // walls drawn with the mouse
        const pc = window.commitWall;
        if (typeof pc === 'function') window.commitWall = function (a, b) {
            if (!MP.guest) return pc.apply(this, arguments);
            const pts = validWallPts(a, b); if (!pts.length) { toast('Cannot build a wall there (blocked or not enough wood).', 'red'); return null; }
            send({ t: 'call', fn: 'commitWall', args: [{ x: a.x, y: a.y }, { x: b.x, y: b.y }], sel: selIds() });
            return pts[pts.length - 1];
        };
        // single buildings: the placement code builds a foundation; we turn that into a request and show a see-through ghost
        const cb = window.createBuilding;
        window.createBuilding = function (type, owner, x, y, built) {
            const b = cb.apply(this, arguments);
            if (MP.guest && MP.guestSetup && G && owner === 'player' && built === false) {
                b.id = --G.ghostSeq; b.ghost38 = true;
                send({ t: 'call', fn: 'build38', args: [{ type, x, y, ang: b.ang === undefined ? null : b.ang, builders: selectedEntities.filter(s => s.entityType === 'unit' && s.owner === 'player' && s.id > 0 && UNIT_DEFS[s.type].canBuild).map(s => s.id) }], sel: [] });
                G.ghosts.push(b); b.until = now() + 1500; b.x = x; b.y = y;
            }
            return b;
        };
    }
    (function () { const tp = window.togglePause22; if (typeof tp === 'function') window.togglePause22 = function () { if (MP.guest) { toast('Only the host can pause an online game.', 'amber'); return; } return tp.apply(this, arguments); }; const ss = window.setSpeed22; if (typeof ss === 'function') window.setSpeed22 = function () { if (MP.guest) { toast('The host controls the game speed.', 'amber'); return; } return ss.apply(this, arguments); }; })();
    installGuestWrappers();

    // ------------------------------------------------------------------ messages in
    function onMsg(m) {
        switch (m.t) {
            case 'ping': send({ t: 'pong', at: m.at }); break;
            case 'chat': if (window.CHAT68) window.CHAT68.recv(m); break;
            case 'pong': MP.stats.rtt = Math.round(now() - m.at); updateHud(); break;
            case 'hello': MP.peer = m; lobbyPeer(m); break;
            case 'cfg': MP.cfg = m; lobbyCfg(m); break;
            case 'start': guestStart(m.init, m.cfg); break;
            case 'ready': MP.live = true; MP.guestReady = true; lastSnap = 0; break;
            case 's': onSnap(m); break;
            case 'pz': if (MP.role === 'host' && MP.live && typeof togglePause22 === 'function') { if (!!paused22 !== !!m.v) { togglePause22(); toast(m.v ? 'Your friend paused the game.' : 'Your friend resumed the game.', 'amber'); } } break;
            case 'i': case 'call': if (MP.role === 'host' && MP.live) hostOnCmd(m); break;
            case 'over': MP.over = true; showEnd(m.victory ? 'GLORIOUS VICTORY!' : 'DEFEAT', m.victory ? 'The enemy Town Center lies in ruins. Your dynasty rules the valley!' : 'Your Town Center has fallen. Better luck next time!', m.victory ? '🏆' : '💀'); break;
            case 'bye': onClosed(); break;
        }
    }
    function showEnd(title, desc, icon) {
        gameOver = true;
        const modal = $('gameover-modal'); if (!modal) return; modal.classList.remove('hidden');
        $('gameover-icon').textContent = icon; $('gameover-title').textContent = title; $('gameover-desc').textContent = desc;
        const btns = modal.querySelectorAll('button'); btns.forEach(b => { if (!b._mp38) { b._mp38 = 1; b.addEventListener('click', ev => { ev.stopImmediatePropagation(); location.reload(); }, true); } });
    }
    // host: tell the guest how it ended
    (function () {
        const prev = window.triggerGameOver;
        window.triggerGameOver = function (victory) { const was = gameOver; const r = prev.apply(this, arguments); if (!was && MP.role === 'host' && MP.live) send({ t: 'over', victory: !victory }); return r; };
    })();
    // host: wrap the sim so snapshots go out after each step
    (function () {
        const prev = window.updateSimulation;
        window.updateSimulation = updateSimulation = function (dt) { const r = prev.apply(this, arguments); if (MP.role === 'host') { try { hostTick(); } catch (e) { console.error('hostTick', e); } } return r; };
    })();

    // ------------------------------------------------------------------ small status line in the game (ping)
    function updateHud() {
        if (!MP.live) return; let d = $('mp38-hud');
        if (!d) { d = document.createElement('div'); d.id = 'mp38-hud'; d.style.cssText = 'position:fixed;right:8px;bottom:6px;z-index:60;font:11px sans-serif;color:#e6d3a3;background:rgba(0,0,0,.55);padding:2px 8px;border-radius:6px;pointer-events:none'; document.body.appendChild(d); }
        d.textContent = (MP.role === 'host' ? '🌐 Hosting' : '🌐 Online') + ' · ping ' + MP.stats.rtt + ' ms';
    }

    // ------------------------------------------------------------------ LOBBY SCREEN
    const css = document.createElement('style');
    css.textContent = `#mp38{position:fixed;inset:0;z-index:9000;display:none;align-items:center;justify-content:center;background:rgba(8,5,3,.88);font-family:'Cinzel',Georgia,serif;color:#f1e3bd}
#mp38.on{display:flex}#mp38 .box{width:min(640px,94vw);max-height:92vh;overflow:auto;background:linear-gradient(180deg,#2a1d12,#16100a);border:2px solid #c99a3b;border-radius:10px;box-shadow:0 0 0 3px #1c0f05,0 0 40px rgba(0,0,0,.8);padding:18px 22px}
#mp38 h2{margin:0 0 4px;font-size:24px;color:#f0cf74;letter-spacing:2px;text-align:center}#mp38 .sub{text-align:center;font:13px Georgia,serif;color:#cdbb8f;margin-bottom:12px}
#mp38 .row{display:flex;gap:10px;align-items:center;margin:8px 0;flex-wrap:wrap}#mp38 label{font:13px Georgia,serif;min-width:96px;color:#d9c89c}
#mp38 select,#mp38 input,#mp38 textarea{background:#14100b;color:#f1e3bd;border:1px solid #b98a3e;border-radius:5px;padding:6px 8px;font:13px Georgia,serif}
#mp38 textarea{width:100%;height:78px;font:11px monospace;word-break:break-all}
#mp38 button{cursor:pointer;background:linear-gradient(180deg,#a1281f,#6d130d);color:#ffe9b0;border:1px solid #e0b24d;border-radius:6px;padding:8px 16px;font:700 13px 'Cinzel',Georgia,serif;letter-spacing:1px}
#mp38 button:hover{filter:brightness(1.2)}#mp38 button.ghost{background:#2c2116;color:#d9c89c}#mp38 button:disabled{opacity:.45;cursor:default;filter:none}
#mp38 .roomcode{text-align:center;font:700 44px 'Cinzel',Georgia,serif;letter-spacing:10px;color:#ffe9a8;background:rgba(0,0,0,.4);border:1px dashed #c99a3b;border-radius:8px;padding:10px 0;margin:6px 0;user-select:all}#mp38 .roominput{width:190px;text-align:center;font:700 28px 'Cinzel',Georgia,serif;letter-spacing:8px;text-transform:uppercase}#mp38 summary{cursor:pointer;color:#cdbb8f;font:13px Georgia,serif;margin:6px 0}#mp38 details textarea{margin-top:4px}
#mp38 .step{margin:12px 0 4px;font:700 13px Georgia,serif;color:#f0cf74}#mp38 .note{font:12px Georgia,serif;color:#b9a77c;margin:4px 0}
#mp38 .status{margin-top:10px;padding:7px 10px;background:rgba(0,0,0,.35);border-radius:6px;font:13px Georgia,serif;color:#f6e7bd;min-height:18px}
#mp38 .err{color:#ff9a8a}#mp38 .ok{color:#9fe3a0}`;
    document.head.appendChild(css);
    const lob = document.createElement('div'); lob.id = 'mp38'; document.body.appendChild(lob);
    const civList = () => Object.keys(CIV_DEFS).filter(k => CIV_DEFS[k].name).sort((a, b) => CIV_DEFS[a].name.localeCompare(CIV_DEFS[b].name));
    const civOpts = (sel) => civList().map(k => `<option value="${k}"${k === sel ? ' selected' : ''}>${CIV_DEFS[k].name}</option>`).join('');
    const mapOpts = () => { const M = window.MAP29; return (M ? M.ORDER.map(k => `<option value="${k}">${M.TYPES[k].label}</option>`).join('') : '<option value="river">River Valley</option>') + '<option value="random">Random map</option>'; };
    let LS = { civ: 'franks', color: '#3b82f6', name: '' };
    function lobbyStatus(msg, cls) { const s = $('mp38-status'); if (s) { s.className = 'status ' + (cls || ''); s.textContent = msg; } }
    function hideLobby() { lob.classList.remove('on'); }
    function showLobby(html) { lob.innerHTML = `<div class="box">${html}</div>`; lob.classList.add('on'); }
    // 0.7.5: two computers in the same house often cannot find each other because Chrome hides local addresses behind ".local" names.
    // Allowing the microphone once makes Chrome show the real local address. Nothing is recorded: the mic is switched off straight away.
    async function unmaskLan() {
        const m = $('mp38-lanmsg'), say = (t, bad) => { if (m) { m.textContent = t; m.style.color = bad ? '#ff9a8a' : '#9fe3a0'; } };
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { say('This browser cannot do that. Try Chrome, or use the Chrome setting described below.', true); return; }
        say('Your browser will ask to use the microphone. Press ALLOW. Nothing is recorded; the game just needs the permission to see your home network.');
        let ok = false, last = null;
        for (const c of [{ audio: true }, { video: true }]) { try { const st = await navigator.mediaDevices.getUserMedia(c); st.getTracks().forEach(t => t.stop()); ok = true; break; } catch (e) { last = e; } }
        if (ok) { try { localStorage.setItem('aok75_lan', '1'); } catch (e) { } say('Done! Now BOTH of you press HOST / JOIN as usual. (Both of you need to press this button once.)'); }
        else say('That did not work (' + ((last && last.name) || 'blocked') + '). Backup plan: in Chrome open  chrome://flags  search "Anonymize local IPs", set it to DISABLED, restart Chrome. Do it on BOTH computers.', true);
    }
    function lobbyHome() {
        MP.closed = false;
        showLobby(`<h2>⚔ MULTIPLAYER</h2><div class="sub">Play a 1v1 battle against a friend over the internet. No account needed.</div>
<div class="row" style="justify-content:center;gap:16px"><button id="mp38-host">🏰 HOST A GAME</button><button id="mp38-join">🔗 JOIN A GAME</button></div>
<div class="note" style="text-align:center;margin-top:12px">The host's computer runs the battle, so the host should use a computer. The host gets a short ROOM CODE and tells it to the friend. Both players need the same game version (<b>v${GAME_VER}</b>).</div>
<div class="row" style="justify-content:center;margin-top:12px"><button id="mp38-lan">🏠 PLAYING IN THE SAME HOUSE / SAME WI-FI? PRESS THIS FIRST</button></div>
<div class="status" id="mp38-lanmsg" style="font-size:13px"></div>
<div class="row" style="justify-content:center;margin-top:10px"><button class="ghost" id="mp38-test">📡 TEST MY CONNECTION</button><button class="ghost" id="mp38-back">BACK</button></div>`);
        $('mp38-lan').onclick = unmaskLan;
        $('mp38-host').onclick = lobbyHost; $('mp38-join').onclick = lobbyJoin; $('mp38-back').onclick = hideLobby; $('mp38-test').onclick = lobbyTest;
    }
    async function lobbyTest() {
        showLobby(`<h2>📡 CONNECTION TEST</h2><div class="sub">Checking what your internet connection allows…</div><div class="status" id="mp38-status">Please wait about 10 seconds…</div>`);
        let r; try { r = await testNet(); } catch (e) { r = { level: 'bad', verdict: 'The test could not run: ' + (e.message || e), found: { host: 0, srflx: [], relay: 0 }, ms: 0 }; }
        const col = r.level === 'good' ? '#9fe3a0' : r.level === 'warn' ? '#f3d27a' : '#ff9a8a', ico = r.level === 'good' ? '✅' : r.level === 'warn' ? '⚠️' : '❌';
        let mine = ''; try { mine = localStorage.getItem('aok49_turn') || ''; } catch (e) { }
        showLobby(`<h2>📡 CONNECTION TEST</h2><div class="status" style="color:${col};font-size:15px">${ico} ${r.verdict}</div>
<div class="note">Helper servers reached: ${r.found.srflx.length ? 'yes' : 'no'} · relay server reached: ${r.found.relay ? 'yes' : 'no'} · took ${r.ms} ms</div>
<details style="margin-top:10px"><summary>Advanced: use my own relay server (optional)</summary>
<div class="note">If you and your friend still cannot connect, a free relay account (for example at metered.ca, 20 GB a month free) gives a line like <i>turn:global.relay.metered.ca:443 USERNAME PASSWORD</i>. <b>Both players</b> paste the same line here. One relay per line.</div>
<textarea id="mp38-turn" placeholder="turn:server:443 username password">${mine.replace(/</g, '&lt;')}</textarea><div class="row"><button id="mp38-saveturn">SAVE</button></div></details>
<div class="row" style="justify-content:center;margin-top:12px"><button class="ghost" id="mp38-again">TEST AGAIN</button><button class="ghost" id="mp38-back2">BACK</button></div>`);
        $('mp38-saveturn').onclick = () => { try { localStorage.setItem('aok49_turn', $('mp38-turn').value); $('mp38-saveturn').textContent = '✔ SAVED'; } catch (e) { } };
        $('mp38-again').onclick = lobbyTest; $('mp38-back2').onclick = lobbyHome;
    }
    function copyBtn(id, getText) {
        const b = $(id); if (!b) return;
        b.onclick = async () => { const t = getText(); try { await navigator.clipboard.writeText(t); b.textContent = '✔ COPIED'; } catch (e) { const ta = b.parentElement.parentElement.querySelector('textarea'); if (ta) { ta.select(); try { document.execCommand('copy'); b.textContent = '✔ COPIED'; } catch (x) { b.textContent = 'Select and copy it yourself'; } } } setTimeout(() => { b.textContent = '📋 COPY CODE'; }, 2500); };
    }
    // the long-code (manual) panel, shared by host and guest screens
    const MANUAL_NOTE = 'Only needed if the room code does not work.';
    async function lobbyHost() {
        let code = rid(5), room = null, H = null, finished = false;
        const say = (m, k) => lobbyStatus(m, k);
        const linkUp = link => { if (finished) return; finished = true; try { room && room.close(); } catch (e) { } closeAllPcs(link._pc || null); attach(link, 'host'); hostSetup(); };
        const stop = () => { finished = true; try { room && room.close(); } catch (e) { } closeAllPcs(); };
        showLobby(`<h2>🏰 HOST A GAME</h2><div class="sub">Tell your friend this ROOM CODE (text, Discord …) and wait:</div>
<div class="roomcode" id="mp38-roomcode">${code}</div><div class="row" style="justify-content:center"><button id="mp38-copy">📋 COPY CODE</button></div>
<div class="status" id="mp38-status">Opening the room…</div>
<details id="mp38-man" style="margin-top:10px"><summary>Room code not working? Use the long codes instead</summary>
<div class="step">Step 1 — send this code to your friend</div><textarea readonly id="mp38-code" placeholder="Making the code…"></textarea>
<div class="row"><button id="mp38-copy2">📋 COPY LONG CODE</button></div>
<div class="step">Step 2 — paste the REPLY code your friend sends back</div>
<textarea id="mp38-reply" placeholder="Paste the reply code here"></textarea><div class="row"><button id="mp38-connect">🔗 CONNECT</button></div></details>
<div class="row" style="justify-content:center;margin-top:10px"><button class="ghost" id="mp38-cancel">CANCEL</button><button class="ghost" id="mp38-test">📡 TEST MY CONNECTION</button></div>`);
        copyBtn('mp38-copy', () => $('mp38-roomcode').textContent);
        $('mp38-cancel').onclick = () => { stop(); lobbyHome(); }; $('mp38-test').onclick = () => { stop(); lobbyTest(); };
        // the room
        const open = async tries => {
            room = roomHost(code, say);
            try { await room.ready; } catch (e) {
                try { room.close(); } catch (x) { }
                if (e && e.message === 'idtaken' && tries < 4) { code = rid(5); const rc = $('mp38-roomcode'); if (rc) rc.textContent = code; return open(tries + 1); }
                throw e;
            }
        };
        open(0).then(() => { if (!finished) say('Room open. Waiting for your friend… (code ' + code + ')'); room.opened.then(linkUp).catch(e => say(e.message, 'err')); })
            .catch(e => { say('The room service could not be reached (' + (e.message || e) + '). Your network may block it — use the long codes below.', 'err'); const d = $('mp38-man'); if (d) d.open = true; });
        // the long codes, made only when asked for
        let madeManual = false;
        $('mp38-man').addEventListener('toggle', async () => {
            if (!$('mp38-man').open || madeManual) return; madeManual = true;
            try {
                H = await hostOffer(); const c = $('mp38-code'); if (c) c.value = H.code;
                copyBtn('mp38-copy2', () => $('mp38-code').value);
                $('mp38-connect').onclick = async () => { try { lobbyStatus('Connecting…'); await H.accept($('mp38-reply').value); } catch (e) { lobbyStatus(e.message || String(e), 'err'); } };
                H.opened.then(linkUp).catch(e => say(e.message, 'err'));
            } catch (e) { say('Could not make the long code: ' + e.message, 'err'); }
        });
        if (/true/.test(String(window.__mp49openManual))) $('mp38-man').open = true;
    }
    function hostSetup() {
        showLobby(`<h2>🏰 HOST A GAME</h2><div class="sub">Your friend is connected!</div>
<div class="row"><label>Your people</label><select id="mp38-civ">${civOpts(LS.civ)}</select></div>
<div class="row"><label>Map</label><select id="mp38-map">${mapOpts()}</select></div>
<div class="row"><label>Map size</label><select id="mp38-size"><option value="small">Small (fast)</option><option value="medium" selected>Medium</option><option value="large">Large</option><option value="extreme">Extreme (slow — strong computers only)</option><option value="huge">Huge (very big — strong computers only)</option></select></div>
<div class="row"><label>Your friend</label><span id="mp38-peer">choosing a civilization…</span></div>
<div class="row" style="margin-top:12px"><button id="mp38-go" disabled>⚔ START THE BATTLE</button></div><div class="status" id="mp38-status">Waiting for your friend to pick a civilization.</div>`);
        const upd = () => { LS.civ = $('mp38-civ').value; send({ t: 'cfg', hostCiv: LS.civ, mapType: $('mp38-map').value, mapSize: $('mp38-size').value }); };
        ['mp38-civ', 'mp38-map', 'mp38-size'].forEach(i => $(i).onchange = upd); upd();
        if (MP.peer) lobbyPeer(MP.peer);
        $('mp38-go').onclick = hostGo;
    }
    function lobbyPeer(m) { const p = $('mp38-peer'); if (p) { p.textContent = (CIV_DEFS[m.civ] ? CIV_DEFS[m.civ].name : m.civ); const g = $('mp38-go'); if (g) { g.disabled = false; lobbyStatus('Ready when you are.', 'ok'); } } }
    function hostGo() { hostGo2($('mp38-civ').value, $('mp38-map').value, $('mp38-size').value); }
    function hostGo2(civ, mapType, mapSize) {
        const gCiv = MP.peer.civ, hostColor = '#3b82f6', guestColor = '#ef4444';
        skirmishConfig.playerCiv = civ; skirmishConfig.playerColor = hostColor; skirmishConfig.playerTeam = 1;
        skirmishConfig.bots = [{ civ: gCiv, color: guestColor, team: 2 }]; skirmishConfig.mapSize = mapSize; skirmishConfig.mapChoice29 = mapType;
        hideLobby(); $('main-menu-overlay') && $('main-menu-overlay').classList.add('hidden');
        startSkirmishBattle();
        const bf = factions.bot_1; bf.isHuman = true; bf.name = 'Your friend'; factions.player.name = 'You';
        MP.live = false; MP.guestReady = false;
        const cfg = { hostCiv: civ, guestCiv: gCiv, hostColor, guestColor, mapSize, mapType: skirmishConfig.mapType };
        send({ t: 'start', cfg, init: worldInit() });
        // the snapshots start when the guest says it is ready (see onMsg), but we wait a moment in case that message is slow
        MP.live = true; lastSnap = 0; const w = setInterval(() => { if (MP.guestReady) { clearInterval(w); toast('Your friend has joined the battle!', 'emerald'); } }, 300);
        setInterval(updateHud, 2000);
    }
    function lobbyJoin() {
        let R = null, finished = false;
        const linkUp = link => { if (finished) return; finished = true; try { R && R.close(); } catch (e) { } closeAllPcs(link._pc || null); attach(link, 'guest'); guestSetup(); };
        const stop = () => { finished = true; try { R && R.close(); } catch (e) { } closeAllPcs(); };
        showLobby(`<h2>🔗 JOIN A GAME</h2><div class="sub">Type the ROOM CODE your host gave you:</div>
<div class="row" style="justify-content:center"><input id="mp38-rc" class="roominput" maxlength="8" placeholder="ABCDE" autocomplete="off" autocapitalize="characters" spellcheck="false"><button id="mp38-go2">JOIN</button></div>
<div class="status" id="mp38-status">The host must already be on the HOST screen.</div>
<details id="mp38-man" style="margin-top:10px"><summary>Room code not working? Use the long codes instead</summary>
<div class="step">Step 1 — paste the long code your host sent you</div>
<textarea id="mp38-in" placeholder="Paste the host's long code here"></textarea><div class="row"><button id="mp38-make">✔ MAKE MY REPLY CODE</button></div>
<div id="mp38-step2" style="display:none"><div class="step">Step 2 — send this reply code back to your host</div>
<textarea readonly id="mp38-code"></textarea><div class="row"><button id="mp38-copy">📋 COPY CODE</button></div></div></details>
<div class="row" style="justify-content:center;margin-top:10px"><button class="ghost" id="mp38-cancel">CANCEL</button><button class="ghost" id="mp38-test">📡 TEST MY CONNECTION</button></div>`);
        $('mp38-cancel').onclick = () => { stop(); lobbyHome(); }; $('mp38-test').onclick = () => { stop(); lobbyTest(); };
        const go = () => {
            const code = $('mp38-rc').value.toUpperCase().replace(/[^A-Z0-9]/g, ''); if (code.length < 4) { lobbyStatus('Type the room code first.', 'err'); return; }
            $('mp38-go2').disabled = true; try { R && R.close(); } catch (e) { }
            R = roomJoin(code, (m, k) => lobbyStatus(m, k));
            R.opened.then(linkUp).catch(e => { if (finished) return; lobbyStatus(e.message || String(e), 'err'); $('mp38-go2').disabled = false; });
        };
        $('mp38-go2').onclick = go; $('mp38-rc').addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
        $('mp38-make').onclick = async () => {
            $('mp38-make').disabled = true; lobbyStatus('Working…');
            try {
                const G2 = await guestAnswer($('mp38-in').value);
                $('mp38-code').value = G2.code; $('mp38-step2').style.display = ''; copyBtn('mp38-copy', () => $('mp38-code').value);
                lobbyStatus('Send the reply code to your host. This screen connects by itself once they paste it.');
                G2.opened.then(linkUp).catch(e => lobbyStatus(e.message, 'err'));
            } catch (e) { lobbyStatus(e.message || String(e), 'err'); $('mp38-make').disabled = false; }
        };
    }
    function guestSetup() {
        showLobby(`<h2>🔗 JOINED!</h2><div class="sub">You are connected to your host.</div>
<div class="row"><label>Your people</label><select id="mp38-civ">${civOpts(LS.civ)}</select></div>
<div class="row"><label>Host's people</label><span id="mp38-hc">…</span></div><div class="row"><label>Map</label><span id="mp38-hm">…</span></div>
<div class="status" id="mp38-status">Pick your civilization. The host starts the battle.</div>`);
        const hello = () => { LS.civ = $('mp38-civ').value; send({ t: 'hello', civ: LS.civ }); }; $('mp38-civ').onchange = hello; hello();
        if (MP.cfg) lobbyCfg(MP.cfg);
    }
    function lobbyCfg(m) { const a = $('mp38-hc'), b = $('mp38-hm'); if (a) a.textContent = (CIV_DEFS[m.hostCiv] ? CIV_DEFS[m.hostCiv].name : m.hostCiv); if (b) { const T = window.MAP29 && window.MAP29.TYPES[m.mapType]; b.textContent = (T ? T.label : (m.mapType === 'random' ? 'Random map' : m.mapType)) + ' · ' + m.mapSize; } }
    try { if (localStorage.getItem('aok75_lan') && navigator.mediaDevices) navigator.mediaDevices.getUserMedia({ audio: true }).then(st => st.getTracks().forEach(t => t.stop())).catch(() => { }); } catch (e) { }
    MP.open = lobbyHome; MP._send = send; MP._hostGo = hostGo2; MP._G = () => G;

    // ------------------------------------------------------------------ the title-screen button
    function wireMenu() {
        const m = $('m29'); if (!m) return false; const b = m.querySelector('[data-go="mp"]'); if (!b) return false;
        if (b.dataset.w38) return true; b.dataset.w38 = 1;
        b.classList.remove('off'); const sm = b.querySelector('small'); if (sm) sm.textContent = '1v1 with a friend, over the internet';
        b.addEventListener('click', e => { e.stopPropagation(); try { SoundEngine.unlock(); SoundEngine.playSFX('ui'); } catch (x) { } if (typeof RTCPeerConnection === 'undefined') { toast('This browser cannot do online play.', 'red'); return; } lobbyHome(); });
        return true;
    }
    if (!wireMenu()) { let n = 0; const iv = setInterval(() => { if (wireMenu() || ++n > 60) clearInterval(iv); }, 250); }
    window.addEventListener('beforeunload', () => { try { send({ t: 'bye' }); } catch (e) { } });
})();
