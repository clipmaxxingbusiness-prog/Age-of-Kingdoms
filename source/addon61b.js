// =====================================================================
// 0.4.12 — TWO GRAND CAMPAIGNS: "Europe & the Near East" (1190) and "Asia" (1200).
//   The campaign engine (addon53a/b/c) is shared; this file holds the Asia province table and swaps the data in place.
// =====================================================================
(function () {
    'use strict';
    const C = window.CAMP52; if (!C) return;
    const EU = { PR: C.PR.map(r => r.slice()), WARS0: C.WARS0.map(a => a.slice()), SEA: C.SEA_LINKS.map(a => a.slice()) };
    const COL0 = Object.assign({}, C.COLORS), NAME0 = Object.assign({}, C.NAME52);
    // ---------------------------------------------------------------- ASIA, 1200
    // id, name, city, lon, lat, owner, tier(1-3), look, battle map
    const AS = [
        // Japan (Kamakura shogunate)
        ['kyushu', 'Kyushu', 'Dazaifu', 130.6, 33.3, 'japanese', 2, 'grn', 'coast'],
        ['chugoku', 'Chugoku', 'Yamaguchi', 132.4, 34.7, 'japanese', 1, 'grn', 'mountain'],
        ['kinai', 'Kinai', 'Kyoto', 135.7, 34.9, 'japanese', 3, 'grn', 'river'],
        ['chubu', 'Chubu', 'Matsumoto', 137.6, 36.3, 'japanese', 1, 'nth', 'mountain'],
        ['kanto', 'Kanto', 'Kamakura', 139.6, 35.7, 'japanese', 3, 'grn', 'plains'],
        ['tohoku', 'Tohoku', 'Hiraizumi', 140.8, 39.3, 'japanese', 2, 'nth', 'woodland'],
        ['ezo', 'Ezo', 'Matsumae', 141.6, 43.0, null, 1, 'sno', 'snow'],
        // Korea (Goryeo)
        ['pyongan', 'Pyongan', 'Pyongyang', 125.8, 39.3, 'koreans', 2, 'grn', 'river'],
        ['gyeonggi', 'Gyeonggi', 'Kaesong', 127.0, 37.6, 'koreans', 3, 'grn', 'plains'],
        ['gyeongsang', 'Gyeongsang', 'Gyeongju', 128.8, 35.9, 'koreans', 2, 'grn', 'coast'],
        ['hamgyong', 'Hamgyong', 'Hamhung', 128.0, 40.6, 'koreans', 1, 'nth', 'mountain'],
        // Manchuria and the Jin empire
        ['shangjing', 'Shangjing', 'Huining', 126.9, 45.3, 'jurchens', 2, 'nth', 'woodland'],
        ['liaodong', 'Liaodong', 'Liaoyang', 123.2, 41.3, 'jurchens', 2, 'grn', 'plains'],
        ['zhongdu', 'Zhongdu', 'Beijing', 116.4, 39.9, 'jurchens', 3, 'grn', 'plains'],
        ['hebei', 'Hebei', 'Daming', 115.2, 36.9, 'jurchens', 2, 'grn', 'plains'],
        ['shandong', 'Shandong', 'Jinan', 117.1, 36.6, 'jurchens', 2, 'grn', 'plains'],
        ['henan', 'Henan', 'Kaifeng', 114.3, 34.8, 'jurchens', 3, 'grn', 'river'],
        ['shanxi', 'Shanxi', 'Taiyuan', 112.5, 37.9, 'jurchens', 2, 'med', 'mountain'],
        ['guanzhong', 'Guanzhong', "Chang'an", 108.9, 34.3, 'jurchens', 2, 'med', 'river'],
        // Xi Xia, Tibet, Dali
        ['xixia', 'Xi Xia', 'Xingqing', 106.2, 38.5, null, 2, 'des', 'steppe'],
        ['hexi', 'Hexi', 'Liangzhou', 102.6, 37.9, null, 1, 'des', 'oasis'],
        ['qinghai', 'Amdo', 'Qinghai Lake', 99.5, 35.8, null, 1, 'sno', 'mountain'],
        ['tibet', 'Tibet', 'Lhasa', 91.1, 29.7, null, 2, 'sno', 'mountain'],
        ['dali', 'Dali', 'Dali', 100.2, 25.7, null, 2, 'grn', 'mountain'],
        // Southern Song
        ['sichuan', 'Sichuan', 'Chengdu', 104.1, 30.7, 'chinese', 3, 'grn', 'river'],
        ['jinghu', 'Jinghu', 'Wuchang', 114.3, 30.6, 'chinese', 2, 'grn', 'river'],
        ['huainan', 'Huainan', 'Yangzhou', 119.4, 32.4, 'chinese', 2, 'grn', 'river'],
        ['linan', "Lin'an", "Lin'an", 120.2, 30.2, 'chinese', 3, 'grn', 'coast'],
        ['jiangxi', 'Jiangxi', 'Nanchang', 115.9, 28.7, 'chinese', 2, 'grn', 'woodland'],
        ['hunan', 'Hunan', 'Tanzhou', 112.9, 28.2, 'chinese', 2, 'grn', 'river'],
        ['fujian', 'Fujian', 'Fuzhou', 119.3, 26.1, 'chinese', 2, 'grn', 'coast'],
        ['guangdong', 'Guangdong', 'Guangzhou', 113.3, 23.1, 'chinese', 2, 'grn', 'coast'],
        ['guangxi', 'Guangxi', 'Guilin', 109.8, 25.3, 'chinese', 1, 'grn', 'mountain'],
        // the steppe
        ['khamag', 'Khamag Mongol', 'Burkhan Khaldun', 108.8, 48.6, 'mongols', 2, 'ste', 'steppe'],
        ['onon', 'Onon', 'Delüün Boldog', 112.6, 49.6, 'mongols', 1, 'ste', 'steppe'],
        ['tatar', 'Tatar Steppe', 'Buir Nur', 117.6, 47.6, 'tatars', 2, 'ste', 'steppe'],
        ['keraite', 'Keraite Lands', 'Orkhon', 103.6, 47.4, null, 2, 'ste', 'steppe'],
        ['naiman', 'Naiman Lands', 'Altai', 92.6, 47.4, null, 2, 'ste', 'steppe'],
        ['merkit', 'Merkit Taiga', 'Selenga', 106.8, 51.8, null, 1, 'nth', 'woodland'],
        ['gobi', 'Gobi', 'Ongud', 111.8, 42.6, null, 1, 'des', 'steppe'],
        // Kara-Khitai, Khwarezm, Ghur
        ['balasagun', 'Semirechye', 'Balasagun', 75.3, 42.7, 'khitans', 3, 'ste', 'steppe'],
        ['kashgar', 'Kashgaria', 'Kashgar', 76.0, 39.5, 'khitans', 2, 'des', 'oasis'],
        ['almaliq', 'Ili', 'Almaliq', 81.0, 44.0, 'khitans', 1, 'ste', 'steppe'],
        ['turfan', 'Uyghuria', 'Turfan', 89.2, 42.9, 'khitans', 1, 'des', 'oasis'],
        ['transoxiana', 'Transoxiana', 'Samarkand', 67.0, 39.7, 'turks', 3, 'des', 'oasis'],
        ['khwarezm', 'Khwarezm', 'Urgench', 62.8, 41.8, 'turks', 2, 'des', 'oasis'],
        ['herat', 'Herat', 'Herat', 62.2, 34.4, 'persians', 2, 'des', 'oasis'],
        ['ghazni', 'Ghazni', 'Ghazni', 68.4, 33.5, 'persians', 3, 'des', 'mountain'],
        ['punjab', 'Punjab', 'Lahore', 74.3, 31.5, 'persians', 2, 'med', 'river'],
        // India
        ['sindh', 'Sindh', 'Multan', 71.5, 29.6, 'indians', 1, 'des', 'oasis'],
        ['delhi', 'Delhi', 'Delhi', 77.2, 28.6, 'indians', 3, 'med', 'plains'],
        ['kannauj', 'Kannauj', 'Kannauj', 79.9, 27.0, 'indians', 2, 'grn', 'river'],
        ['rajputana', 'Rajputana', 'Ajmer', 74.6, 26.5, 'gurjaras', 2, 'des', 'plains'],
        ['gujarat', 'Gujarat', 'Anhilwara', 72.4, 23.8, 'gurjaras', 2, 'med', 'plains'],
        ['malwa', 'Malwa', 'Ujjain', 75.8, 23.2, 'gurjaras', 1, 'med', 'plains'],
        ['bihar', 'Bihar', 'Pataliputra', 85.1, 25.6, 'bengalis', 2, 'grn', 'river'],
        ['bengal', 'Bengal', 'Nadia', 88.6, 23.6, 'bengalis', 3, 'grn', 'river'],
        ['kamarupa', 'Kamarupa', 'Guwahati', 91.7, 26.2, null, 1, 'nth', 'woodland'],
        ['orissa', 'Orissa', 'Cuttack', 85.8, 20.5, 'dravidians', 2, 'grn', 'coast'],
        ['maharashtra', 'Maharashtra', 'Devagiri', 75.3, 19.9, 'dravidians', 2, 'med', 'plains'],
        ['telangana', 'Telangana', 'Warangal', 79.6, 18.0, 'dravidians', 2, 'med', 'plains'],
        ['karnataka', 'Karnataka', 'Dwarasamudra', 76.0, 13.0, 'dravidians', 2, 'med', 'mountain'],
        ['tamil', 'Tamilakam', 'Thanjavur', 79.1, 10.8, 'dravidians', 3, 'grn', 'coast'],
        // South-east Asia
        ['pagan', 'Pagan', 'Bagan', 94.9, 21.2, 'burmese', 3, 'med', 'river'],
        ['pegu', 'Pegu', 'Pegu', 96.4, 17.3, 'burmese', 1, 'grn', 'coast'],
        ['shan', 'Shan Hills', 'Kengtung', 99.6, 21.2, null, 1, 'nth', 'mountain'],
        ['sukhothai', 'Siam', 'Sukhothai', 100.0, 17.0, 'khmer', 2, 'grn', 'plains'],
        ['angkor', 'Angkor', 'Angkor', 103.9, 13.4, 'khmer', 3, 'grn', 'river'],
        ['isan', 'Isan', 'Vimayapura', 102.3, 15.6, 'khmer', 1, 'med', 'plains'],
        ['mekong', 'Mekong Delta', 'Prey Nokor', 106.5, 10.9, 'khmer', 1, 'grn', 'coast'],
        ['champa', 'Champa', 'Vijaya', 109.0, 13.8, null, 2, 'grn', 'coast'],
        ['daiviet', 'Dai Viet', 'Thang Long', 105.8, 21.0, 'vietnamese', 3, 'grn', 'river'],
        ['nghe', 'Nghe An', 'Vinh', 105.4, 18.8, 'vietnamese', 1, 'grn', 'woodland'],
        ['peninsula', 'Malay Peninsula', 'Ligor', 100.1, 8.4, 'malay', 2, 'grn', 'coast'],
        ['sumatra', 'Sumatra', 'Kota Cina', 98.7, 3.4, 'malay', 2, 'grn', 'woodland'],
        ['luzon', 'Luzon', 'Manila', 121.0, 14.6, null, 1, 'grn', 'coast']
    ];
    const AS_WARS = [['jurchens', 'chinese'], ['mongols', 'tatars'], ['jurchens', 'tatars'], ['persians', 'turks'], ['turks', 'khitans'], ['indians', 'bengalis'], ['indians', 'gurjaras'], ['khmer', 'vietnamese'], ['dravidians', 'gurjaras'], ['burmese', 'khmer']];
    const AS_SEA = [['kyushu', 'gyeongsang'], ['chugoku', 'gyeongsang'], ['kyushu', 'fujian'], ['kyushu', 'linan'], ['tohoku', 'ezo'], ['gyeonggi', 'shandong'], ['pyongan', 'shandong'], ['liaodong', 'shandong'], ['guangdong', 'champa'], ['guangdong', 'daiviet'],
        ['peninsula', 'sumatra'], ['mekong', 'peninsula'], ['pegu', 'peninsula'], ['bengal', 'orissa'], ['orissa', 'pegu'], ['tamil', 'sumatra'], ['gujarat', 'maharashtra'], ['luzon', 'fujian'], ['luzon', 'champa'], ['luzon', 'guangdong'], ['kinai', 'chugoku'], ['kanto', 'tohoku']];
    const AS_COL = { japanese: '#d9d9d9', koreans: '#2f6fb5', chinese: '#e0b030', jurchens: '#2d7a6a', khitans: '#7a5aa8', mongols: '#4aa3c8', tatars: '#9a6b3c', turks: '#c94a3a', persians: '#3f9a4a', indians: '#e2762b', gurjaras: '#b5c93a', bengalis: '#d4568a', dravidians: '#8a2f2f', burmese: '#c9a227', khmer: '#3a8f6a', vietnamese: '#b04ab0', malay: '#2aa8a0' };
    const AS_NAME = { japanese: 'Kamakura Japan', koreans: 'Goryeo', chinese: 'Southern Song', jurchens: 'Jin Dynasty', khitans: 'Kara-Khitai', mongols: 'The Mongols', tatars: 'Tatar Confederation', turks: 'Khwarezmian Empire', persians: 'Ghurid Sultanate', indians: 'Delhi Sultanate', gurjaras: 'Chaulukya & Chauhan Rajputs', bengalis: 'Sena Bengal', dravidians: 'Southern Kingdoms', burmese: 'Pagan Kingdom', khmer: 'Khmer Empire', vietnamese: 'Dai Viet', malay: 'Srivijaya' };
    const AS_RIV = ['103.5,36.1 105.5,37.8 108.0,40.7 110.5,40.5 111.0,38.0 110.6,35.0 114.0,34.8 116.5,35.7 118.8,37.5', '104.0,28.8 106.5,29.6 109.0,30.8 111.5,30.5 114.3,30.6 116.5,30.0 119.0,32.1 121.8,31.6', '110.5,23.2 113.0,23.1 113.6,22.4',
        '101.5,21.0 102.5,18.0 104.8,15.0 105.8,12.2 106.5,10.4', '96.0,25.5 95.5,22.0 95.0,19.5 95.2,16.5', '78.5,30.5 80.0,27.0 83.5,25.4 86.5,25.5 88.5,24.5 90.3,22.5', '73.5,35.0 72.0,33.0 71.0,30.0 69.5,26.0 67.5,24.3',
        '71.5,37.5 66.5,37.8 63.5,39.5 62.0,42.0', '119.0,53.0 125.0,52.5 131.0,48.8 135.0,48.0', '119.5,43.5 122.0,43.2 122.6,41.0', '74.0,19.8 77.0,18.8 80.5,17.9 82.2,16.7', '74.0,17.5 77.0,16.2 80.5,16.0', '76.0,12.4 78.0,11.2 79.8,11.0', '77.0,22.5 73.0,21.9',
        '107.0,33.0 111.0,32.3 114.2,30.6', '100.0,50.0 104.0,50.5 107.0,51.8', '76.5,39.5 83.0,41.0 87.0,41.0', '111.0,50.0 116.0,48.5 120.5,47.5'];
    const AS_SEAN = [['PACIFIC OCEAN', 143, 27, 1.0], ['SEA OF JAPAN', 134.5, 40.5, .35], ['YELLOW SEA', 123.5, 35.5, .25], ['EAST CHINA SEA', 126.5, 28.5, .35], ['SOUTH CHINA SEA', 114, 12, .55], ['BAY OF BENGAL', 87.5, 13, .55], ['ARABIAN SEA', 66.5, 17, .5], ['INDIAN OCEAN', 79, 1.5, .8], ['GULF OF SIAM', 101.5, 9.6, .14]];
    const AS_MNT = [{ n: 10, p: [104, 20.5, 105.5, 17.5, 107.5, 14.5] }, { n: 9, p: [73.6, 19.5, 75.2, 15, 76.6, 10.8] }, { n: 10, p: [120.5, 52, 121.2, 48, 121.5, 44.5] }, { n: 7, p: [128.4, 40, 128.8, 37.8, 129.2, 35.6] }, { n: 7, p: [137.3, 37, 137.8, 35.6] }, { n: 8, p: [98, 28.5, 99.5, 25.5, 101, 23] }];
    const CAMPS = {
        europe: { id: 'europe', title: 'Europe & the Near East', blurb: '1190 · the Third Crusade. The Mongols ride out of the steppe around 1219.', ls: 'eaw_grand52_v1', year: 1190, PR: EU.PR, WARS0: EU.WARS0, SEA: EU.SEA, COLORS: {}, NAME: {}, view: null, noMongolEvent: false, mongolsPlayable: false, defaultCiv: 'franks' },
        asia: { id: 'asia', title: 'Asia', blurb: '1200 · Shoguns in Japan, Jin against Song, and a young Temujin gathers the steppe tribes. Play as the Japanese, the Mongols and more.', ls: 'eaw_grand52_asia_v1', year: 1200, PR: AS, WARS0: AS_WARS, SEA: AS_SEA, COLORS: AS_COL, NAME: AS_NAME,
            view: { L0: 62, L1: 148, LAT0: -1, LAT1: 56, rm: 112, keep: /^$/, rivers: AS_RIV, seaNames: AS_SEAN, mounts: AS_MNT }, noMongolEvent: true, mongolsPlayable: true, defaultCiv: 'japanese',
            intro: 'The year is 1200. The Kamakura shoguns rule Japan, the Jin and the Song fight over China, and on the steppe a young chieftain called Temujin is gathering the tribes. Choose a realm and conquer Asia, province by province.' }
    };
    C.camps = CAMPS; C.camp = 'europe'; C.cfg = CAMPS.europe; C.view = null;
    function setCamp(id) {
        const cf = CAMPS[id] || CAMPS.europe; id = cf.id;
        C.PR.length = 0; cf.PR.forEach(r => C.PR.push(r.slice()));
        C.WARS0.length = 0; cf.WARS0.forEach(r => C.WARS0.push(r.slice())); C.SEA_LINKS.length = 0; cf.SEA.forEach(r => C.SEA_LINKS.push(r.slice()));
        Object.keys(C.BYID).forEach(k => delete C.BYID[k]); C.IDS.length = 0;
        C.PR.forEach((r, i) => { C.BYID[r[0]] = { id: r[0], name: r[1], city: r[2], lon: r[3], lat: r[4], start: r[5], tier: r[6], look: r[7], map: r[8], i }; C.IDS.push(r[0]); });
        Object.keys(C.COLORS).forEach(k => delete C.COLORS[k]); Object.assign(C.COLORS, COL0, cf.COLORS);
        Object.keys(C.NAME52).forEach(k => delete C.NAME52[k]); Object.assign(C.NAME52, NAME0, cf.NAME);
        C.camp = id; C.cfg = cf; C.view = cf.view; C.setLS(cf.ls);
        try { C.setAdj([]); } catch (e) { }
        try { localStorage.setItem('eaw_camp61', id); } catch (e) { }
        return cf;
    }
    C.setCamp = setCamp;
    try { const k = localStorage.getItem('eaw_camp61'); if (k && CAMPS[k] && k !== 'europe') setCamp(k); } catch (e) { }
})();
