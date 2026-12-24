// ======================================================================
// Beta 0.3.0 — THE GRAND CAMPAIGN (Total War style).  Part A: the map's data and the whole strategic game (no drawing here).
//   a turn = two years.  You rule provinces: collect gold, build, raise squads, march armies, fight battles (in real time or auto-resolved).
// ======================================================================
(function () {
    'use strict';
    const P = a => a;
    window.__GEO52 = (function () {
const OUTER = P([-5.4, 36, -6.2, 36.4, -7.4, 37.1, -8.9, 37, -8.9, 38.4, -9.4, 38.7, -9, 40.2, -8.8, 41.7, -9.2, 43.1, -8, 43.7, -5.8, 43.6, -3.5, 43.45, -1.8, 43.4, -1.2, 44.7, -1.2, 46.1, -2.3, 47, -2.8, 47.5, -4.4, 47.9, -4.7, 48.4, -3, 48.8, -1.6, 48.6, -1.2, 49.5, .2, 49.4, 1.6, 50.4, 2.5, 51.1, 3.6, 51.4, 4.5, 52.9, 6, 53.5, 7.2, 53.6, 8.6, 53.9, 8.2, 55, 8.2, 56.6, 9.5, 57.2, 10.6, 57.7,
        10.6, 59.4, 8, 58.1, 5.5, 58.9, 5, 61, 6.5, 62.5, 9, 63.3, 11, 64.8, 13, 66, 14.5, 67.8, 17, 69, 20, 70, 24, 71, 28, 71, 31, 70.3, 33, 69.4, 37, 68.5, 41, 67, 35, 66.2, 34.7, 64.8, 37, 64, 38.5, 64.5, 40.5, 64.5, 43, 66.2, 44, 68.5, 46, 68, 49, 68, 53, 68.5, 57, 68.5, 61, 69.5, 66, 69.5, 67, 71, 69, 73, 73, 72.8, 76, 72, 80, 73.3, 87, 74.5, 94, 76, 100, 77.2, 105, 77.7, 112, 76, 113.5, 73.7, 118, 73.5, 126, 73.5, 130, 71, 140, 72.5, 146, 71.5,
        146, 60, 143, 59, 140.7, 58.5, 137, 54, 140.5, 52.5, 141.3, 48, 138.5, 46.2, 135.5, 43.5, 132, 42.8, 130, 42.2, 129.5, 40.8, 128, 39, 129.4, 36.5, 129, 35.2, 126.5, 34.5, 126.4, 37, 125, 38.5, 124.7, 39.8, 121.2, 39, 122.3, 40.3, 121, 40.9, 119.5, 39.5, 117.7, 38.9, 118.8, 37.4, 120.8, 37.8, 122.5, 37.2, 120.3, 36, 119.3, 35, 120.8, 32.5, 121.9, 31.2, 121.9, 29.8, 121.3, 28, 120, 26.2, 119, 25, 117.5, 23.6, 116, 22.8, 114.2, 22.3, 113, 22.1, 111, 21.4, 110.2, 20.3, 109.7, 21.5, 108, 21.5, 106.8, 20.5, 106, 19, 107.5, 16.5, 108.8, 14, 109.4, 12, 108, 10.8, 106.5, 9.7, 105.2, 8.7, 104.8, 10.5, 103.5, 10.7, 102.5, 12, 101, 12.7, 100.3, 13.5, 100, 12.5, 99.2, 10.5, 100.1, 8.2, 100.9, 6.8, 102, 6, 103.4, 4.2, 103.5, 1.5, 102.5, 1.9, 101.4, 2.8, 100.3, 5.3, 98.4, 8, 98.5, 10, 98.8, 12, 97.7, 16.5, 95.5, 15.8, 94.3, 16.5, 94.3, 18.5, 93, 20, 92, 21.5, 91.6, 22.7, 90.5, 22.4, 89, 21.7, 87, 21.4, 86.7, 20.2, 85, 19.3, 83, 17.4, 81.5, 16.3, 80.3, 15.3, 80.2, 13.2, 79.9, 11.8, 79.8, 10.3, 78.9, 9.2, 77.6, 8.1, 76.5, 9.4, 75.7, 11.3, 74.8, 13, 74, 15, 73.2, 17.5, 72.8, 19.2, 72.8, 21.3, 72.5, 21.8, 70.5, 20.8, 69, 22.3, 70.3, 23.2, 68.5, 23.7, 67.4, 24.2, 66.7, 25.4, 64.5, 25.2, 61.6, 25.2, 59, 25.4, 57.3, 25.8, 56.8, 27, 55.5, 26.9, 54, 26.6, 52.5, 27.4, 51, 28.7, 50.2, 30, 49, 30.3, 48.3, 30,
        48, 29.4, 48.6, 28, 49.5, 27, 50.2, 26.2, 50.6, 25.2, 51.5, 24.5, 52.5, 24.2, 54.2, 24.3, 55.4, 25.3, 56.1, 26.2, 56.3, 26.5, 56.4, 25.3, 57.4, 23.9, 59, 22.5, 59.8, 22.4, 58.8, 20.5, 57.7, 19, 56, 17.5, 54, 17, 52, 16, 49, 14.5, 46, 13, 43.5, 12.7,
        43.2, 11.6, 44, 10.5, 46, 10.6, 48, 11.2, 51.2, 11.8, 51, 10.4, 49.6, 7, 48, 5, 45.6, 2, 43, 0, 41.5, -1.5, 40.2, -3, 39.2, -5, 39.3, -7, 39.5, -9, 40.5, -11, 40.6, -14.5, 38.5, -17, 36, -18.8, 35, -20, 35.3, -22.5, 35.5, -24, 33, -25.3, 32.8, -27, 32.4, -28.9, 30.5, -31.2, 28, -33, 25.5, -34, 22, -34.1, 20, -34.8, 18.5, -34.1, 18, -32, 16.7, -29, 15.3, -27, 14.5, -22.8, 13.3, -20, 11.8, -17.2, 12.8, -14, 13.5, -11.6, 13.2, -9, 12.3, -6, 11.8, -4.5, 9.2, -1.2, 9.5, 1.5, 9.8, 3.2, 8.6, 4.5, 6, 4.3, 4.5, 6, 2, 6.1, -1, 5, -3, 5.2, -5.5, 5, -7.7, 4.4, -9.5, 5.6, -11.5, 7, -13.3, 9, -14.5, 10.5, -16.8, 12.5, -17.5, 14.7, -16.5, 16.2, -16.3, 19, -17, 21, -16, 23.5, -14.5, 26, -12.5, 28, -10, 29.5, -9.6, 31, -8.8, 33, -7, 34, -6, 35.4, -5.6, 35.9]);
    const SEAS = {
        med: P([-5.5, 36, -4.4, 36.7, -2, 36.7, -.7, 37.6, .2, 38.8, -.3, 39.5, .8, 40.8, 3, 41.9, 3.1, 43.2, 4.5, 43.4, 6.5, 43.1, 7.6, 43.8, 8.8, 44.4, 10, 44, 10.3, 43, 11.2, 42.3, 12.3, 41.5, 14, 40.8, 15.5, 40, 16, 38.7, 15.6, 38, 16.5, 38.4, 17, 39, 16.7, 39.7, 17.2, 40.5, 18.5, 40.1, 17, 41, 16, 41.9, 14, 42.5, 13, 43.6, 12.3, 44.5, 12.3, 45.3, 13.8, 45.7, 13.6, 45.1, 14.5, 44.5, 15.5, 43.6, 17, 43, 18.5, 42.2, 19.5, 41.8, 19.4, 40.4, 20, 39.6, 21, 38.9, 21.1, 37.9, 22.5, 36.5, 23, 36.4, 22.9, 37, 23.3, 37.9, 24, 38, 23, 39.3, 22.8, 40.5, 24, 40.8, 26, 40.8, 26.4, 40.2, 26.2, 39.6, 26.8, 38.3, 27.3, 37.3, 28.2, 36.6, 29.5, 36.2, 31, 36.8, 32.5, 36.1, 34.5, 36.7, 36, 36.6, 35.8, 35.5, 35.2, 33, 34.5, 31.5, 32.5, 31.1, 30.5, 31.3, 29, 30.9, 27, 31.1, 25, 31.6, 23, 32.5, 20, 32.2, 19.3, 30.3, 17, 31, 15.3, 32.3, 13, 32.8, 11, 33.2, 10.3, 34.2, 11, 35.5, 10.5, 36.9, 9.8, 37.3, 8, 36.9, 5, 36.8, 2.5, 36.6, 0, 35.9, -2.2, 35.2, -5, 35.8, -5.5, 35.95]),
        black: P([28, 41.2, 29, 41.2, 31, 41.1, 33, 42, 35.2, 42, 37, 41.2, 39.5, 41, 41.5, 41.5, 41.7, 42.7, 40, 43.4, 37.5, 44.8, 38, 46, 36, 45.4, 35, 45, 33.5, 44.5, 32.5, 45.5, 33.5, 46, 31.5, 46.5, 30.5, 46.4, 29.7, 45.2, 28.7, 44, 28, 42.5]),
        casp: P([47, 45, 49, 46.8, 51, 47, 53, 46.6, 53.2, 45, 51, 44.5, 50.3, 44, 51, 42, 52.7, 41.5, 53, 40, 53.9, 38.8, 53.8, 37.2, 51, 36.6, 49, 37.5, 49, 38.5, 48.5, 39.8, 49.5, 40.3, 50.5, 40.2, 48.8, 41.5, 47.4, 43, 47.2, 45]),
        aral: P([58.5, 45.5, 60.5, 46.5, 61.5, 45.3, 60, 44, 58.8, 44.2]),
        baltic: P([10.6, 57.7, 10.5, 56.8, 10.2, 56.2, 10.5, 55.5, 9.9, 54.8, 10, 54.4, 11, 54.1, 12.5, 54.4, 13.5, 54.2, 14.2, 53.9, 16, 54.3, 18.4, 54.8, 19.5, 54.4, 20.5, 54.5, 21.2, 55.3, 21, 56.5, 21.5, 57.5, 22.5, 57.7, 23.5, 57, 24.4, 57.2, 24.4, 58.4, 23.6, 59.2, 26, 59.6, 28, 59.5, 29.8, 59.9, 30.2, 60, 28, 60.6, 26, 60.4, 23, 59.9, 21.5, 60.5, 21.3, 61.6, 21.5, 63, 23.5, 64.5, 25.3, 65.2, 24.6, 65.9, 22, 65.5, 21, 64.6, 18.5, 63, 17.3, 62, 17.5, 60.6, 18.7, 60, 18.8, 59.4, 17.8, 58.7, 16.7, 57.5, 16.4, 56.2, 14.4, 55.4, 13, 55.4, 12.7, 56.3, 12.5, 57.1, 11.8, 58, 11.2, 58.8, 10.6, 59.4]),
        red: P([32.55, 29.95, 33.5, 27.5, 35.5, 24, 37, 20, 38.5, 18, 39.7, 15.5, 41.5, 13.5, 43.2, 12.5, 43.1, 13.1, 42.7, 15, 42.8, 17, 41, 19.5, 39.2, 21.5, 38.5, 24.2, 37, 26.5, 35, 28.2, 34.95, 29.5, 34.4, 28, 33.5, 28.3])
    };
    const ISL = [
        P([-5.7, 50.1, -3.5, 50.3, -1, 50.7, 1.3, 51.2, 1.7, 52.7, .3, 53.3, -.2, 54, -1.4, 55, -2, 56, -3, 56.3, -1.8, 57.5, -4, 57.7, -3.1, 58.6, -5, 58.6, -6, 57.3, -5.5, 56, -4.8, 55, -3, 54.8, -3.2, 53.4, -4.7, 52.8, -4.2, 52, -5.2, 51.7, -3, 51.4, -4.2, 51.1]),
        P([-10, 51.8, -8, 51.6, -6.2, 52.2, -6, 53.5, -5.6, 54.5, -7, 55.2, -8.6, 54.5, -10, 53.8, -9.8, 52.3]),
        P([-24, 65.5, -22, 66.4, -17, 66.2, -14.5, 65, -18, 63.5, -22, 63.8]),
        P([12.4, 38, 15.6, 38.3, 15.1, 36.7, 12.6, 37.6]), P([8.2, 41, 9.7, 41, 9.6, 39, 8.5, 38.9, 8.4, 40]), P([8.6, 42.6, 9.5, 43, 9.4, 41.4, 8.8, 41.6]),
        P([23.5, 35.5, 26.3, 35.3, 24, 35.1]), P([32.3, 35, 34.6, 35.6, 33, 34.6]),
        P([130.9, 34, 133, 35.5, 136, 36, 137, 37, 139.5, 38.5, 140.2, 40.5, 141.5, 41.2, 141.8, 39, 141, 37, 140.9, 35.7, 139, 35, 137, 34.5, 135.2, 33.5, 132.5, 34.2]),
        P([129.7, 33.3, 131, 33.8, 131.8, 32.8, 131, 31.2, 130.2, 31.3]), P([140, 42, 141, 45.4, 145.5, 43.3, 143, 42, 141, 41.7]),
        P([80, 9.8, 81.8, 7.5, 80.8, 6, 79.9, 7.5]),
        P([95.3, 5.6, 98, 4, 104, -1.5, 106, -5.8, 102, -4, 98.5, .5]), P([105.2, -6.8, 108, -6.5, 114.5, -7.8, 106, -7.4]),
        P([109, 1.5, 111, 1.8, 116, 6.9, 119, 5, 117.5, 0, 116, -3.7, 114.5, -4, 110.5, -3]), P([120.2, 1, 125, 1.5, 122, -1, 123.5, -5, 120, -5]),
        P([120.2, 22, 121.9, 25, 122, 23.5, 121, 22]), P([120, 18.5, 122.2, 18.5, 122, 14.5, 120.5, 14.4]), P([121, 12.5, 124, 13, 125.5, 9.5, 126, 7, 122.2, 7, 123.5, 10.5]),
        P([49.3, -12, 50.5, -15.5, 49.3, -18, 47, -25, 44.5, -25, 43.5, -22, 44.5, -16, 47.5, -14.5]),
        // the Americas (only their eastern halves are inside the picture)
        P([-90, 72, -80, 72, -82, 69, -86, 66, -90, 64, -93, 61, -94.5, 59, -92, 57, -85, 55.2, -82, 52.5, -79, 54.5, -77, 58, -78, 62, -72, 61, -69, 58.5, -65, 60, -61.5, 57.5, -60, 55, -55.7, 53.5, -56, 52, -60, 50.3, -64.5, 49.5, -66, 48, -61, 45.5, -65, 43.5, -67, 44.8, -70.5, 43.5, -70, 41.7, -74, 40.5, -75.5, 38.5, -76, 35, -81, 31, -80, 25, -82, 26, -83, 29.5, -86, 30.3, -89, 30.2, -91, 29.2, -94, 29.5, -97, 27.5, -97.5, 22, -96, 19, -94.5, 18.2, -91.5, 18.5, -90.5, 21, -87, 21.5, -87.5, 18, -88.5, 15.8, -83.5, 15, -83.5, 11, -81.7, 9, -90, 9]),
        P([-77, 8.5, -75.5, 10.8, -72, 12, -71.5, 10.8, -69, 11.5, -64, 10.6, -61, 10.5, -60, 8.5, -57, 6, -52, 5, -50, 1.5, -48, -1, -44.5, -2.5, -40, -3, -35, -5.5, -35, -9, -38.5, -13, -39, -17.8, -41, -22, -44, -23, -48.5, -26, -48.8, -28.5, -52, -32, -54, -34.5, -58, -34.8, -57, -36.5, -57.5, -38.5, -62, -39, -65, -41, -63.5, -42.8, -65.5, -45, -67.5, -46.5, -66, -48, -69, -51, -68.5, -52.5, -65, -54.7, -73, -54, -75, -48, -73.5, -40, -71.6, -30, -70.3, -18.5, -76, -14, -81, -5, -80, 0, -78.5, 2, -77, 7]),
        P([-85, 22, -82, 23.2, -79, 22.5, -77, 21, -74.2, 20.2, -77.5, 19.9, -80, 21.8]), P([-74.4, 18.4, -72, 19.9, -69, 19.2, -68.4, 18.5, -71, 17.8]),
        P([-43.5, 60, -40, 65, -32, 68, -22, 70.5, -20, 73, -22, 80, -70, 80, -60, 76, -55, 70, -50, 67, -53, 64, -48, 61]),
        P([-124, 49, -128, 51, -123, 48])  // (off the picture)
    ];
    const RIVERS = [P([31.1, 30.2, 31, 27, 32.6, 25.7, 32.9, 24, 32, 21, 31.5, 16, 33.5, 14, 32.5, 12, 31, 10]), P([29, 45.2, 24, 44, 20, 45, 17, 47.5, 12, 48.5, 8.5, 48]), P([6, 51.8, 8, 50, 7.6, 47.6]), P([48, 30, 45.5, 32, 44, 35, 40, 36.5, 38, 37.8]), P([48, 30.5, 45, 34, 43, 36, 41, 38]),
        P([67, 24.3, 69, 28, 71.5, 30.5, 74, 33]), P([88.2, 22, 84, 25.6, 80, 26.6, 77.5, 29]), P([118.8, 37.5, 114, 35, 108, 34.8, 104, 36]), P([121.8, 31.5, 117, 30.5, 112, 30.5, 108, 30, 103, 28.5]), P([2, 47.2, 0, 47.2, -1.5, 47.2]), P([37.5, 47, 35, 49, 33, 52.5]), P([49, 55.5, 47, 51, 48, 46]), P([-5.5, 36.5, -6, 40, -8, 41]), P([14, 54, 20, 52, 24, 49.5]),
        P([1.5, 11, 6, 11, 8, 8, 6.5, 4.8]), P([-12, 12, -6, 15, -3, 17, 0, 16.5]), P([13, 5, 19, 0, 23.5, -3, 24.5, -5]), P([35, -18, 29, -17.5, 24.5, -18, 22, -16])];
    const MOUNTS = [
        { n: 7, p: P([-1.8, 42.7, 3, 42.5]) }, { n: 14, p: P([5.8, 46.2, 8.5, 46.5, 12, 46.8, 14, 46.4]) }, { n: 10, p: P([17.5, 49.2, 20, 49.2, 24, 48.2, 25.5, 46, 23, 45.4]) }, { n: 8, p: P([-9, 31, -5, 32, -1, 34, 4, 35.5, 9, 36]) },
        { n: 22, p: P([40, 43.4, 43, 42.6, 46, 42.2, 48, 41.8]) }, { n: 16, p: P([45, 38.5, 48, 35, 51, 33, 54, 30, 57, 27.5]) }, { n: 12, p: P([57, 38.5, 60, 36, 63, 34.8, 67, 35.2, 71, 36]) }, { n: 26, p: P([70, 33, 76, 36, 82, 34, 88, 28.5, 94, 28.2, 98, 28]) },
        { n: 14, p: P([58, 66, 59.5, 61, 60, 57, 59, 52]) }, { n: 18, p: P([73, 44, 80, 43, 85, 43.5, 90, 46]) }, { n: 14, p: P([100, 50, 106, 49.5, 112, 50]) }, { n: 10, p: P([104, 35, 107, 33, 110, 33.5]) }, { n: 9, p: P([36, 37, 38, 39.5, 41, 39]) }, { n: 8, p: P([32, 37, 29, 37.5]) },
        { n: 10, p: P([36, 14, 38, 10, 40, 7.5]) }, { n: 9, p: P([30, -29, 28, -25, 31, -22]) }, { n: 9, p: P([-72, -10, -70, -20, -69, -30]) }, { n: 8, p: P([-82, 36, -78, 39, -73, 43]) }, { n: 7, p: P([-71, 4, -74, 8]) }, { n: 6, p: P([8, 21, 6, 18]) }, { n: 8, p: P([44, 15, 43, 18, 41.5, 20]) }
    ];
    
    return { OUTER, SEAS, ISL, RIVERS, MOUNTS }; })();


    // ------------------------------------------------------------------ provinces: id, name, city, lon, lat, owner, tier(1-3), look, battle map
    //   look: bio colour of the land ('grn' temperate, 'nth' northern forest, 'med' dry golden, 'ste' steppe, 'des' desert, 'sno' cold)
    const PR = [
        ['hibernia', 'Hibernia', 'Dublin', -8.0, 53.2, 'celts', 1, 'grn', 'woodland'],
        ['scotia', 'Scotia', 'Edinburgh', -4.2, 56.7, 'celts', 1, 'nth', 'mountain'],
        ['anglia', 'Anglia', 'York', -0.8, 53.0, 'saxons', 2, 'grn', 'river'],
        ['wessex', 'Wessex', 'London', -2.3, 51.0, 'saxons', 3, 'grn', 'plains'],
        ['cambria', 'Cambria', 'Gwynedd', -3.8, 52.3, 'britons', 1, 'nth', 'mountain'],
        ['armorica', 'Armorica', 'Rennes', -2.0, 48.1, 'saxons', 1, 'grn', 'woodland'],
        ['francia', 'Francia', 'Paris', 2.4, 48.6, 'franks', 3, 'grn', 'plains'],
        ['aquitania', 'Aquitaine', 'Bordeaux', 0.2, 44.8, 'saxons', 2, 'grn', 'plains'],
        ['flandria', 'Flanders', 'Bruges', 4.0, 51.0, 'franks', 2, 'grn', 'plains'],
        ['burgundia', 'Burgundy', 'Dijon', 5.0, 46.9, 'franks', 2, 'grn', 'river'],
        ['provincia', 'Provence', 'Arles', 5.2, 43.9, 'catalans', 2, 'med', 'coast'],
        ['saxonia', 'Saxony', 'Magdeburg', 10.5, 52.3, 'teutons', 2, 'grn', 'plains'],
        ['franconia', 'Franconia', 'Würzburg', 9.2, 49.6, 'teutons', 2, 'grn', 'woodland'],
        ['bavaria', 'Bavaria', 'Regensburg', 12.4, 48.4, 'teutons', 3, 'grn', 'river'],
        ['austria', 'Austria', 'Vienna', 15.6, 47.9, 'teutons', 2, 'grn', 'mountain'],
        ['helvetia', 'Helvetia', 'Zürich', 8.3, 46.8, 'teutons', 1, 'nth', 'mountain'],
        ['bohemia', 'Bohemia', 'Prague', 15.0, 49.9, 'bohemians', 2, 'grn', 'woodland'],
        ['polonia', 'Poland', 'Gniezno', 19.2, 52.1, 'poles', 2, 'grn', 'plains'],
        ['pomerania', 'Pomerania', 'Szczecin', 15.8, 53.9, null, 1, 'grn', 'coast'],
        ['prussia', 'Prussia', 'Königsberg', 21.0, 54.4, null, 1, 'nth', 'woodland'],
        ['lithuania', 'Lithuania', 'Vilnius', 24.6, 55.0, 'lithuanians', 2, 'nth', 'woodland'],
        ['livonia', 'Livonia', 'Riga', 25.5, 57.6, null, 1, 'nth', 'woodland'],
        ['hungaria', 'Hungary', 'Esztergom', 19.5, 47.0, 'magyars', 3, 'ste', 'plains'],
        ['transsylvania', 'Transylvania', 'Alba Iulia', 24.3, 46.0, 'magyars', 1, 'nth', 'mountain'],
        ['croatia', 'Croatia', 'Zagreb', 16.0, 45.3, 'magyars', 1, 'grn', 'mountain'],
        ['serbia', 'Serbia', 'Ras', 20.4, 43.8, null, 1, 'med', 'mountain'],
        ['bulgaria', 'Bulgaria', 'Preslav', 25.6, 42.9, 'bulgarians', 2, 'med', 'plains'],
        ['wallachia', 'Wallachia', 'Argeş', 26.6, 45.0, 'bulgarians', 1, 'ste', 'plains'],
        ['dania', 'Denmark', 'Roskilde', 9.9, 56.0, 'danes', 2, 'grn', 'coast'],
        ['norvegia', 'Norway', 'Nidaros', 8.6, 61.6, 'vikings', 2, 'sno', 'snow'],
        ['suecia', 'Sweden', 'Uppsala', 15.6, 59.9, null, 2, 'nth', 'snow'],
        ['finlandia', 'Finland', 'Turku', 25.5, 62.6, null, 1, 'sno', 'snow'],
        ['novgorod', 'Novgorod', 'Novgorod', 31.0, 58.6, 'varangians', 2, 'nth', 'woodland'],
        ['kiev', 'Kiev', 'Kiev', 30.5, 50.4, 'slavs', 3, 'ste', 'plains'],
        ['smolensk', 'Smolensk', 'Smolensk', 32.8, 54.6, 'slavs', 1, 'nth', 'woodland'],
        ['suzdal', 'Suzdal', 'Vladimir', 40.2, 56.4, 'slavs', 2, 'nth', 'woodland'],
        ['pontus', 'Pontic Steppe', 'Sarkel', 35.0, 47.4, 'cumans', 2, 'ste', 'steppe'],
        ['volga', 'Volga', 'Itil', 47.0, 50.2, 'cumans', 1, 'ste', 'steppe'],
        ['bolghar', 'Bolghar', 'Bolghar', 50.5, 55.6, null, 1, 'nth', 'woodland'],
        ['turan', 'Turan', 'Sarai', 56.6, 46.4, 'mongols', 2, 'ste', 'steppe'],
        ['khwarezm', 'Khwarezm', 'Urgench', 58.8, 41.6, 'persians', 1, 'des', 'oasis'],
        ['persia', 'Persia', 'Isfahan', 52.0, 33.2, 'persians', 3, 'des', 'oasis'],
        ['khorasan', 'Khorasan', 'Nishapur', 59.4, 36.4, 'persians', 2, 'des', 'oasis'],
        ['georgia', 'Georgia', 'Tbilisi', 43.6, 42.0, 'georgians', 2, 'grn', 'mountain'],
        ['armenia', 'Armenia', 'Ani', 44.0, 39.8, 'georgians', 2, 'med', 'mountain'],
        ['cilicia', 'Cilicia', 'Sis', 35.4, 37.2, 'armenians', 1, 'med', 'coast'],
        ['anatolia', 'Anatolia', 'Konya', 32.8, 38.8, 'turks', 2, 'ste', 'steppe'],
        ['rum', 'Rum', 'Sivas', 38.6, 39.4, 'turks', 2, 'med', 'mountain'],
        ['bithynia', 'Bithynia', 'Nicaea', 30.0, 40.2, 'byzantines', 2, 'med', 'woodland'],
        ['thracia', 'Thrace', 'Constantinople', 27.0, 41.4, 'byzantines', 3, 'med', 'coast'],
        ['hellas', 'Hellas', 'Thessalonica', 22.4, 38.9, 'byzantines', 2, 'med', 'coast'],
        ['macedonia', 'Macedonia', 'Ohrid', 21.8, 41.4, 'byzantines', 1, 'med', 'mountain'],
        ['syria', 'Syria', 'Aleppo', 37.8, 34.8, 'saracens', 2, 'des', 'savanna'],
        ['palestina', 'Palestine', 'Jerusalem', 35.2, 31.9, 'saracens', 2, 'des', 'oasis'],
        ['aegyptus', 'Egypt', 'Cairo', 31.3, 29.6, 'saracens', 3, 'des', 'nile'],
        ['mesopotamia', 'Mesopotamia', 'Baghdad', 44.2, 33.4, 'saracens', 3, 'des', 'oasis'],
        ['arabia', 'Arabia', 'Mecca', 45.8, 27.6, null, 1, 'des', 'oasis'],
        ['portugalia', 'Portugal', 'Coimbra', -8.1, 40.7, 'portuguese', 2, 'grn', 'coast'],
        ['leon', 'León', 'León', -5.6, 42.5, 'spanish', 2, 'grn', 'mountain'],
        ['castella', 'Castile', 'Toledo', -3.7, 39.9, 'spanish', 3, 'med', 'plains'],
        ['navarra', 'Navarre', 'Pamplona', -1.6, 42.9, null, 1, 'grn', 'mountain'],
        ['aragon', 'Aragon', 'Zaragoza', -0.9, 41.4, 'catalans', 2, 'med', 'plains'],
        ['catalonia', 'Catalonia', 'Barcelona', 2.0, 41.9, 'catalans', 2, 'med', 'coast'],
        ['andalus', 'Andalusia', 'Córdoba', -4.8, 37.5, 'berbers', 3, 'med', 'plains'],
        ['valencia', 'Valencia', 'Valencia', -0.4, 39.4, 'berbers', 2, 'med', 'coast'],
        ['mauretania', 'Mauretania', 'Fez', -5.0, 33.6, 'berbers', 2, 'des', 'mountain'],
        ['algeria', 'Algeria', 'Tlemcen', 2.4, 35.5, 'berbers', 1, 'des', 'mountain'],
        ['ifriqiya', 'Ifriqiya', 'Kairouan', 9.8, 35.4, 'berbers', 2, 'des', 'coast'],
        ['cyrenaica', 'Cyrenaica', 'Barca', 20.4, 31.6, null, 1, 'des', 'savanna'],
        ['lombardia', 'Lombardy', 'Milan', 9.6, 45.3, 'italians', 3, 'grn', 'river'],
        ['venetia', 'Venetia', 'Venice', 12.4, 45.8, 'italians', 2, 'grn', 'coast'],
        ['tuscia', 'Tuscany', 'Florence', 11.0, 43.4, 'italians', 2, 'med', 'woodland'],
        ['latium', 'Papal States', 'Rome', 12.9, 42.0, 'papal', 3, 'med', 'plains'],
        ['apulia', 'Apulia', 'Bari', 16.4, 40.9, 'sicilians', 2, 'med', 'plains'],
        ['sicilia', 'Sicily', 'Palermo', 14.0, 37.6, 'sicilians', 2, 'med', 'coast'],
        ['sardinia', 'Sardinia', 'Cagliari', 9.0, 40.0, null, 1, 'med', 'coast']
    ];
    // wars at the start (the rest start at peace)
    const WARS0 = [['byzantines', 'sicilians'], ['byzantines', 'bulgarians'], ['berbers', 'spanish'], ['berbers', 'portuguese'], ['berbers', 'catalans'], ['franks', 'saxons'], ['saxons', 'britons'], ['celts', 'saxons'], ['teutons', 'italians'], ['poles', 'lithuanians'], ['magyars', 'byzantines'], ['cumans', 'slavs'], ['georgians', 'turks'], ['persians', 'saracens']];
    // links across water (armies sail) — land neighbours are worked out from the picture of the map
    const SEA_LINKS = [['hibernia', 'cambria'], ['hibernia', 'scotia'], ['wessex', 'armorica'], ['wessex', 'flandria'], ['anglia', 'flandria'], ['anglia', 'dania'], ['dania', 'norvegia'], ['dania', 'suecia'], ['dania', 'saxonia'], ['suecia', 'finlandia'], ['suecia', 'livonia'], ['norvegia', 'scotia'], ['pomerania', 'dania'], ['sicilia', 'apulia'], ['sicilia', 'ifriqiya'], ['sardinia', 'latium'], ['sardinia', 'tuscia'], ['sardinia', 'catalonia'], ['sardinia', 'ifriqiya'], ['catalonia', 'provincia'], ['valencia', 'algeria'], ['andalus', 'mauretania'], ['thracia', 'bithynia'], ['hellas', 'thracia'], ['hellas', 'apulia'], ['thracia', 'bulgaria'], ['cilicia', 'syria'], ['palestina', 'aegyptus'], ['cyrenaica', 'aegyptus'], ['cyrenaica', 'ifriqiya'], ['cyrenaica', 'hellas'], ['pontus', 'thracia'], ['pontus', 'bithynia'], ['georgia', 'pontus'], ['venetia', 'croatia'], ['apulia', 'macedonia'], ['livonia', 'prussia'], ['novgorod', 'finlandia'], ['arabia', 'palestina'], ['arabia', 'mesopotamia'], ['khwarezm', 'persia'], ['turan', 'volga']];
    const COLORS = { celts: '#2f9e5a', saxons: '#c0392b', britons: '#e0e0e0', franks: '#2c5fd4', burgundians: '#8a3fc0', teutons: '#4a4a52', bohemians: '#e8a0b8', poles: '#e8e8d0', lithuanians: '#2b6a4a', magyars: '#b0302e', bulgarians: '#4e9a2a', danes: '#d6402e', vikings: '#2a8ad0', varangians: '#69b6c9', slavs: '#c8a028', cumans: '#d4a45a', mongols: '#2a3a8a', persians: '#26a7a0', georgians: '#f0e0e0', armenians: '#9c4a1a', turks: '#d4572a', byzantines: '#7a2a8a', saracens: '#2f8a3a', portuguese: '#1a7a8a', spanish: '#d8b020', catalans: '#e8c000', berbers: '#a36a2a', italians: '#3aa6d8', papal: '#f5d040', sicilians: '#d8886a' };

    // ------------------------------------------------------------------ small helpers
    let LS = 'eaw_grand52_v1';
    const clone = o => JSON.parse(JSON.stringify(o));
    const rnd = () => Math.random();
    // the campaign is set in the year 1190 (the Third Crusade): peoples are shown by the realm they ruled then
    const NAME52 = { saxons: 'England', britons: 'Wales', celts: 'Scotland & Ireland', franks: 'France', teutons: 'Holy Roman Empire', bohemians: 'Bohemia', poles: 'Poland', lithuanians: 'Lithuanian tribes', magyars: 'Hungary', bulgarians: 'Bulgaria', danes: 'Denmark', vikings: 'Norway', varangians: 'Novgorod', slavs: "Rus' Principalities", cumans: 'Cumans', mongols: 'The Mongols', persians: 'Persia', georgians: 'Georgia', armenians: 'Cilician Armenia', turks: 'Sultanate of Rum', byzantines: 'Byzantine Empire', saracens: 'Ayyubid Sultanate', berbers: 'Almohad Caliphate', portuguese: 'Portugal', spanish: 'Castile & León', catalans: 'Aragon', italians: 'Italian Republics', papal: 'Papal States', sicilians: 'Kingdom of Sicily' };
    const civName = c => { if (NAME52[c]) return NAME52[c]; try { return CIV_DEFS[c].name; } catch (e) { return c; } };
    const BYID = {}; PR.forEach((r, i) => { BYID[r[0]] = { id: r[0], name: r[1], city: r[2], lon: r[3], lat: r[4], start: r[5], tier: r[6], look: r[7], map: r[8], i }; });
    const IDS = PR.map(r => r[0]);

    // ------------------------------------------------------------------ units: what a faction can raise
    const CAV = /^(scout|knight|paladin|cataphract|camel_rider|cavalry_archer|sipahi|mangudai|tarkan|boyar|mameluke|konnik|keshik|coustillier|leitis|winged_hussar|huszar|imperial_camel|camel_archer|ratha|tiger_cavalry|numidian_rider|massylian_rider|druzhinnik|monaspa|shrivamsha_rider|rajput_horseman|papal_crusader|war_wagon|hussite_wagon|centurion|kipchak|arambai)$/;
    const ELE = /elephant/;
    const SIEGE = /^(trebuchet|battering_ram|mangonel|scorpion|bombard_cannon|polybolos|hwacha|organ_gun)$/;
    const RANGED = /^(archer|skirmisher|crossbowman|arquebusier|hand_cannoneer|longbowman|composite_bowman|plumed_archer|chukonu|genoese_crossbowman|rattan_archer|kipchak|scythian_archer|gaetulian_javelineer|kalinago_archer|chakram_thrower|grenadier|cavalry_archer|camel_archer|mangudai|kakatiya_archer)$/;
    function sizeOf(t) { if (SIEGE.test(t)) return 2; if (ELE.test(t)) return 2; if (CAV.test(t)) return 5; return 9; }
    // a squad is a division of about 120 men (60 horsemen, a few siege engines): 'n' is its strength in ninths
    const menPer = t => SIEGE.test(t) || ELE.test(t) ? 1 : CAV.test(t) ? 12 : 120 / 9;
    const men = q => Math.round(q.n * menPer(q.t)), fullMen = t => Math.round(sizeOf(t) * menPer(t)), menOf = sq => sq.reduce((s, q) => s + men(q), 0);
    function perMan(t) { const d = UNIT_DEFS[t]; if (!d) return 40; const c = d.cost || {}; return Math.max(20, (c.food || 0) + (c.wood || 0) + (c.stone || 0) + (c.gold || 0) * 1.2) * 0.5; }
    function price(t) { return Math.round(sizeOf(t) * perMan(t) / 5) * 5; }
    function power(t) { const d = UNIT_DEFS[t]; if (!d) return 40; const c = d.cost || {}; let v = (c.food || 0) + (c.wood || 0) + (c.stone || 0) + (c.gold || 0) * 1.25; if (d.hp) v = v * 0.55 + d.hp * 0.45 + 15; return Math.max(30, v); }
    function ageOf(year) { return year < 1150 ? 2 : year < 1290 ? 3 : 4; }
    function roster(civ, year, bLvl) {
        const c = CIV_DEFS[civ] || {}, no = new Set(c.noUnits || []), age = ageOf(year), ok = t => UNIT_DEFS[t] && !no.has(t) && (!(UNIT_DEFS[t].ageReq) || UNIT_DEFS[t].ageReq <= age), out = [];
        const add = t => { if (ok(t) && !out.includes(t)) out.push(t); };
        ['militia', 'spearman', 'archer', 'skirmisher'].forEach(add);
        if (bLvl >= 1) { ['scout', 'crossbowman'].forEach(add); }
        if (bLvl >= 2) { ['knight', 'camel_rider', 'cavalry_archer'].forEach(add); (c.units || []).forEach(t => { if (!SIEGE.test(t) && ok(t) && (UNIT_DEFS[t].ageReq || 3) <= age) add(t); }); }
        if (bLvl >= 3) { ['trebuchet', 'battering_ram', 'mangonel'].forEach(add); if (age >= 4) ['arquebusier', 'hand_cannoneer', 'bombard_cannon'].forEach(add); }
        return out;
    }

    // ------------------------------------------------------------------ the state
    let S = null; const listeners = [];
    function emit(ev, a) { listeners.forEach(f => { try { f(ev, a); } catch (e) { console.warn('camp52', e); } }); }
    const save = () => { try { if (S) localStorage.setItem(LS, JSON.stringify(S)); } catch (e) { } };
    const load = () => { try { const t = localStorage.getItem(LS); return t ? JSON.parse(t) : null; } catch (e) { return null; } };
    const A = window.CAMP52 = { menPer, men, fullMen, menOf, NAME52, PR, BYID, IDS, COLORS, SEA_LINKS, WARS0, civName, roster, price, power, sizeOf, ageOf, sub: f => listeners.push(f), get S() { return S; }, save, load, clear: () => { try { localStorage.removeItem(LS); } catch (e) { } } };
    let ADJ = null;                         // province id -> [ids]   (set by the painter from the picture, plus the sea links)
    A.setAdj = (land) => { ADJ = {}; IDS.forEach(i => ADJ[i] = new Set()); (land || []).forEach(([a, b]) => { if (ADJ[a] && ADJ[b]) { ADJ[a].add(b); ADJ[b].add(a); } }); SEA_LINKS.forEach(([a, b]) => { if (ADJ[a] && ADJ[b]) { ADJ[a].add(b); ADJ[b].add(a); } }); IDS.forEach(i => ADJ[i] = [...ADJ[i]]); };
    A.adj = id => (ADJ && ADJ[id]) || [];
    A.hasAdj = () => !!ADJ;
    const newSq = (t, civ) => ({ id: S.nsq++, t, n: sizeOf(t), mx: sizeOf(t), xp: 0, mv: 0 });
    const sqPower = q => q.n * power(q.t) * (1 + 0.1 * (q.xp || 0));
    const armyPower = sq => sq.reduce((s, q) => s + sqPower(q), 0);
    A.armyPower = armyPower; A.sqPower = sqPower;

    // ------------------------------------------------------------------ new game
    A.newGame = function (civ, opts) {
        opts = opts || {};
        const CF = A.cfg || {}; S = { v: 1, camp: A.camp || 'europe', civ, diff: opts.diff || 'normal', goal: opts.goal || 24, turn: 1, year: CF.year || 1190, nsq: 1, prov: {}, fac: {}, log: [], pending: null, queue: null, over: null, hist: [], mongol: CF.noMongolEvent ? 1 : 0, news: [] };
        PR.forEach(r => { const id = r[0]; S.prov[id] = { owner: r[5], lvl: r[6] >= 3 ? 2 : 1, b: { farm: 0, market: 0, barracks: r[6] >= 3 ? 1 : 0, walls: r[6] >= 2 ? 1 : 0 }, army: null }; });
        const civs = [...new Set(PR.map(r => r[5]).filter(Boolean))];
        civs.forEach(c => { S.fac[c] = { gold: c === civ ? 1500 : 1100 + Math.floor(rnd() * 500), alive: true, rel: {}, ai: c !== civ, grace: 0 }; });
        civs.forEach(a => civs.forEach(b => { if (a !== b) S.fac[a].rel[b] = 'peace'; }));
        WARS0.forEach(([a, b]) => { if (S.fac[a] && S.fac[b]) { S.fac[a].rel[b] = 'war'; S.fac[b].rel[a] = 'war'; } });
        !CF.noMongolEvent && S.fac.mongols && civs.forEach(c => { if (c !== 'mongols') { S.fac.mongols.rel[c] = 'peace'; S.fac[c].rel.mongols = 'peace'; } });
        // garrisons
        IDS.forEach(id => { const p = S.prov[id], r = BYID[id], n = r.tier === 3 ? 5 : r.tier === 2 ? 3 : 2; const c = p.owner; const sq = [];
            const types = c ? roster(c, S.year, p.b.barracks) : ['militia', 'spearman', 'archer'];
            for (let i = 0; i < n + (c ? 0 : 1); i++) { const t = types[Math.floor(rnd() * Math.min(types.length, i < 2 ? 2 : types.length))]; sq.push(newSq(t, c)); }
            if (c === 'mongols') for (let i = 0; i < 3; i++) sq.push(newSq('mangudai' in UNIT_DEFS ? 'mangudai' : 'cavalry_archer', c));
            p.army = { civ: c || 'rebels', sq }; });
        S.log.push('The year is ' + S.year + '. Your realm awaits, ' + civName(civ) + '.');
        save(); emit('new'); return S;
    };
    A.loadGame = () => { const t = load(); if (t && t.v === 1 && !t.over) { S = t; emit('load'); return S; } return null; };
    A.setLS = v => { LS = v; };
    A.hasSaveKey = k => { try { const t = JSON.parse(localStorage.getItem(k)); return !!(t && t.v === 1 && !t.over); } catch (e) { return false; } };
    A.hasSave = () => { const t = load(); return !!(t && t.v === 1 && !t.over); };

    // ------------------------------------------------------------------ rules
    const baseIncome = id => { const r = BYID[id], p = S.prov[id]; return Math.round((r.tier === 3 ? 170 : r.tier === 2 ? 115 : 70) * (1 + 0.32 * (p.lvl - 1)) * (1 + 0.22 * p.b.farm + 0.28 * p.b.market)); };
    A.income = id => baseIncome(id);
    A.facIncome = civ => IDS.reduce((s, id) => s + (S.prov[id].owner === civ ? baseIncome(id) : 0), 0);
    A.upkeep = civ => { let s = 0; IDS.forEach(id => { const a = S.prov[id].army; if (a && a.civ === civ) a.sq.forEach(q => { s += Math.round(price(q.t) * 0.03); }); }); return s; };
    A.owned = civ => IDS.filter(id => S.prov[id].owner === civ);
    A.relation = (a, b) => { if (a === b) return 'own'; if (!a || !b) return 'war'; const f = S.fac[a]; return (f && f.rel[b]) || 'war'; };
    A.canAttack = (a, id) => { const o = S.prov[id].owner; if (!o) return 'war'; return A.relation(a, o); };
    const BCOST = { farm: [260, 420, 640], market: [320, 520, 780], barracks: [300, 480, 720], walls: [240, 420, 640] };
    A.BCOST = BCOST;
    A.buildCost = (id, k) => { const p = S.prov[id], lv = p.b[k]; return lv >= 3 || lv >= p.lvl + (k === 'barracks' ? 1 : 0) + (k === 'walls' ? 1 : 0) ? null : BCOST[k][lv]; };
    A.upgradeCost = id => { const p = S.prov[id]; return p.lvl >= 3 ? null : p.lvl === 1 ? 650 : 1150; };
    A.build = (civ, id, k) => { const p = S.prov[id], f = S.fac[civ]; if (p.owner !== civ) return 'not yours'; const c = A.buildCost(id, k); if (c == null) return 'Upgrade the settlement first'; if (f.gold < c) return 'not enough gold'; f.gold -= c; p.b[k]++; save(); emit('change'); return 'ok'; };
    A.upgrade = (civ, id) => { const p = S.prov[id], f = S.fac[civ]; if (p.owner !== civ) return 'not yours'; const c = A.upgradeCost(id); if (c == null) return 'already the greatest'; if (f.gold < c) return 'not enough gold'; f.gold -= c; p.lvl++; save(); emit('change'); return 'ok'; };
    A.recruit = (civ, id, t) => { const p = S.prov[id], f = S.fac[civ]; if (p.owner !== civ) return 'not yours'; const c = price(t); if (f.gold < c) return 'not enough gold'; if (p.army && p.army.civ !== civ) return 'an enemy army holds this province'; if (!p.army) p.army = { civ, sq: [] }; if (p.army.sq.length >= 18) return 'the province cannot hold more squads'; f.gold -= c; const q = newSq(t, civ); q.mv = 1; p.army.sq.push(q); save(); emit('change'); return 'ok'; };
    A.disband = (id, qid) => { const p = S.prov[id]; if (!p.army) return; p.army.sq = p.army.sq.filter(q => q.id !== qid); if (!p.army.sq.length && p.owner) p.army = null; save(); emit('change'); };
    A.defendersOf = id => { const p = S.prov[id]; return p.army && p.army.civ !== undefined ? p.army : null; };

    // ------------------------------------------------------------------ war and peace
    A.declareWar = (a, b) => { if (!S.fac[a] || !S.fac[b]) return; S.fac[a].rel[b] = 'war'; S.fac[b].rel[a] = 'war'; S.news.push(civName(a) + ' declares war on ' + civName(b) + '!'); emit('change'); };
    A.makePeace = (a, b) => { S.fac[a].rel[b] = 'peace'; S.fac[b].rel[a] = 'peace'; S.news.push(civName(a) + ' and ' + civName(b) + ' make peace.'); emit('change'); };
    A.power = civ => IDS.reduce((s, id) => { const p = S.prov[id]; return s + (p.army && p.army.civ === civ ? armyPower(p.army.sq) : 0); }, 0);
    A.offerPeace = (civ, other) => { const f = S.fac[other]; if (!f || !f.alive) return 'gone'; if ((f.nopeace || 0) > S.turn) return other + ' will not listen yet'; const mine = A.power(civ), theirs = A.power(other); const front = IDS.filter(id => S.prov[id].owner === other).length; const want = theirs < mine * 0.9 ? 0.85 : theirs < mine * 1.3 ? 0.4 : 0.12; if (rnd() < want) { A.makePeace(civ, other); return 'ok'; } f.nopeace = S.turn + 3; return 'refused'; };

    // ------------------------------------------------------------------ battles (engagements)
    //   eng: { att:{civ,from,sq:[squad...]}, def:{civ,id,army(sq[])}, id, siege, walls }
    A.engagement = (civ, from, to, sqIds) => {
        const pf = S.prov[from], pt = S.prov[to];
        const attSq = pf.army.sq.filter(q => sqIds.includes(q.id));
        const defArmy = pt.army ? pt.army.sq : [];
        return { att: { civ, from, sq: attSq }, def: { civ: pt.owner || 'rebels', id: to, sq: defArmy }, id: to, siege: S.prov[to].lvl >= 2 || BYID[to].tier >= 2, walls: pt.b.walls || 0, lvl: pt.lvl };
    };
    const wallBonus = e => 1 + 0.14 * (e.walls || 0) + (e.siege ? 0.1 : 0);
    A.estimate = e => { const a = armyPower(e.att.sq), d = armyPower(e.def.sq) * wallBonus(e); return { att: a, def: d, odds: a / Math.max(1, a + d) }; };
    function xpUp(sq) { sq.forEach(q => { if ((q.xp || 0) < 3) q.xp = (q.xp || 0) + 1; }); }
    // result: { winner:'att'|'def', att:{[sqid]:alive}, def:{[sqid]:alive} }
    A.autoResolve = e => {
        const est = A.estimate(e), r = est.att / Math.max(1, est.def); const pw = Math.pow(r, 1.6), p = pw / (pw + 1);
        const attWins = rnd() < p * 0.88 + 0.06;
        const loserF = 0.82 + rnd() * 0.18, winRatio = attWins ? est.def / Math.max(1, est.att) : est.att / Math.max(1, est.def); const winnerLoss = Math.min(0.85, Math.max(0.06, winRatio * 0.62 + rnd() * 0.06));
        const out = { winner: attWins ? 'att' : 'def', att: {}, def: {} };
        e.att.sq.forEach(q => { const k = attWins ? 1 - winnerLoss : 1 - loserF * 0.8; out.att[q.id] = Math.max(0, Math.round(q.n * k)); });
        e.def.sq.forEach(q => { const k = attWins ? 1 - loserF * 0.8 : 1 - winnerLoss; out.def[q.id] = Math.max(0, Math.round(q.n * k)); });
        return out;
    };
    // apply a result to the map.  returns a text report
    A.finishBattle = (e, res) => {
        const pt = S.prov[e.id], pf = S.prov[e.att.from], aC = e.att.civ, dC = e.def.civ;
        const lines = []; const casA = menOf(e.att.sq), casD = menOf(e.def.sq);
        let sa = 0, sd = 0;
        e.att.sq.forEach(q => { const k = res.att[q.id] || 0; q.n = k; });
        e.def.sq.forEach(q => { const k = res.def[q.id] || 0; q.n = k; });
        sa = menOf(e.att.sq); sd = menOf(e.def.sq);
        const attLeft = e.att.sq.filter(q => q.n > 0), defLeft = e.def.sq.filter(q => q.n > 0);
        // take the attackers out of the province they left
        pf.army.sq = pf.army.sq.filter(q => !e.att.sq.some(x => x.id === q.id)); if (!pf.army.sq.length) pf.army = null;
        let report;
        if (res.winner === 'att') {
            xpUp(attLeft);
            const prevOwner = pt.owner;
            pt.owner = aC; pt.army = attLeft.length ? { civ: aC, sq: attLeft.map(q => (q.mv = 1, q)) } : null;
            if (prevOwner && pt.lvl > 1 && rnd() < 0.35) { pt.lvl--; lines.push('The settlement was damaged in the fighting.'); }
            const loot = 70 * BYID[e.id].tier + 40 * pt.lvl; S.fac[aC].gold += loot; lines.push(civName(aC) + ' takes ' + BYID[e.id].name + ' and plunders ' + loot + ' gold.');
            if (prevOwner) afterLoss(prevOwner);
            report = { win: 'att' };
        } else {
            xpUp(defLeft);
            pt.army = defLeft.length ? { civ: pt.owner || 'rebels', sq: defLeft } : null;
            // attackers fall back
            const back = attLeft.map(q => { q.n = Math.max(1, Math.round(q.n * 0.6)); q.mv = 1; return q; });
            if (back.length && pf.owner === aC) { if (!pf.army) pf.army = { civ: aC, sq: [] }; if (pf.army.civ === aC) pf.army.sq.push(...back); }
            lines.push(civName(dC) + ' holds ' + BYID[e.id].name + '.');
            report = { win: 'def' };
        }
        report.lines = lines; report.att = { civ: aC, before: casA, after: sa }; report.def = { civ: dC, before: casD, after: sd }; report.prov = e.id;
        S.news.push('Battle of ' + BYID[e.id].name + ': ' + civName(aC) + ' ' + (res.winner === 'att' ? 'defeats' : 'is repulsed by') + ' ' + civName(dC) + '.');
        checkEnd(); save(); emit('change'); return report;
    };
    function afterLoss(civ) { const f = S.fac[civ]; if (!f) return; if (!A.owned(civ).length) { f.alive = false; IDS.forEach(id => { const p = S.prov[id]; if (p.army && p.army.civ === civ) p.army = null; }); S.news.push(civName(civ) + ' has been wiped from the map.'); } }
    function checkEnd() {
        if (S.over) return; const mine = A.owned(S.civ).length;
        if (mine >= S.goal) S.over = 'win'; else if (mine === 0) S.over = 'lose';
        if (S.over) emit('over');
    }

    // ------------------------------------------------------------------ moving
    A.canMove = (civ, from, sqIds) => { const p = S.prov[from]; return !!(p.army && p.army.civ === civ && p.army.sq.some(q => sqIds.includes(q.id) && !q.mv)); };
    // move (no battle needed).  returns 'moved' | 'battle' (engagement in S.pending) | error text
    A.order = (civ, from, to, sqIds) => {
        if (!A.adj(from).includes(to)) return 'not adjacent';
        const pf = S.prov[from], pt = S.prov[to]; if (!pf.army || pf.army.civ !== civ) return 'no army';
        const ids = sqIds.filter(i => pf.army.sq.some(q => q.id === i && !q.mv)); if (!ids.length) return 'those squads have already marched';
        const rel = A.canAttack(civ, to);
        if (pt.owner === civ || (!pt.owner && false)) {
            // friendly: merge in
            const mv = pf.army.sq.filter(q => ids.includes(q.id)); pf.army.sq = pf.army.sq.filter(q => !ids.includes(q.id)); if (!pf.army.sq.length) pf.army = null;
            if (!pt.army) pt.army = { civ, sq: [] }; if (pt.army.civ !== civ) return 'blocked'; mv.forEach(q => q.mv = 1); pt.army.sq.push(...mv); save(); emit('change'); return 'moved';
        }
        if (rel === 'peace') return 'peace';
        // hostile: empty? walk in
        if (!pt.army || !pt.army.sq.length) {
            const mv = pf.army.sq.filter(q => ids.includes(q.id)); pf.army.sq = pf.army.sq.filter(q => !ids.includes(q.id)); if (!pf.army.sq.length) pf.army = null;
            const prev = pt.owner; mv.forEach(q => q.mv = 1); pt.owner = civ; pt.army = { civ, sq: mv }; S.news.push(civName(civ) + ' marches into ' + BYID[to].name + '.'); if (prev) afterLoss(prev); checkEnd(); save(); emit('change'); return 'moved';
        }
        return 'battle';
    };

    // ------------------------------------------------------------------ the AI
    function path1(from, goalFn) { // BFS over provinces; returns first step toward the nearest province with goalFn true
        const seen = new Set([from]), q = [[from, null]];
        while (q.length) { const [id, first] = q.shift(); for (const n of A.adj(id)) { if (seen.has(n)) continue; seen.add(n); const f = first || n; if (goalFn(n)) return { first: f, goal: n }; q.push([n, f]); } }
        return null;
    }
    function aiTurn(civ) {
        const f = S.fac[civ]; if (!f || !f.alive) return null;
        const owned = A.owned(civ); if (!owned.length) { f.alive = false; return null; }
        const diffK = S.diff === 'hard' ? 1.25 : S.diff === 'easy' ? 0.85 : 1;
        // --- economy
        f.gold += 0;     // income is added for everybody at the end of the turn
        const border = id => A.adj(id).some(n => { const o = S.prov[n].owner; return o !== civ && A.relation(civ, o) === 'war'; });
        const spend = () => {
            let guard = 0;
            while (f.gold > 380 && guard++ < 6) {
                const opts = owned.slice().sort(() => rnd() - 0.5);
                const id = opts[0], p = S.prov[id], r = rnd();
                if (r < 0.28) { const k = ['farm', 'market', 'barracks', 'walls'][Math.floor(rnd() * 4)]; const c = A.buildCost(id, k); if (c != null && f.gold - c > 160) { f.gold -= c; p.b[k]++; continue; } }
                if (r < 0.40) { const c = A.upgradeCost(id); if (c != null && f.gold - c > 200) { f.gold -= c; p.lvl++; continue; } }
                // recruit where it is needed (border first)
                const cand = owned.filter(border); const pool = (cand.length && rnd() < 0.75) ? cand : owned; const pid = pool[Math.floor(rnd() * pool.length)] || id; const pp = S.prov[pid];
                if (pp.army && pp.army.civ !== civ) continue; if (pp.army && pp.army.sq.length >= 16) continue;
                const types = roster(civ, S.year, pp.b.barracks); const t = types[Math.floor(rnd() * types.length)]; const c = price(t); if (f.gold - c < 60) break; f.gold -= c;
                if (!pp.army) pp.army = { civ, sq: [] }; const q = newSq(t, civ); q.mv = 1; pp.army.sq.push(q);
            }
        };
        spend();
        // --- diplomacy
        if (S.turn > (S.diff === 'hard' ? 4 : 9) || civ === 'mongols') { for (const o of Object.keys(S.fac)) { if (o === civ || !S.fac[o].alive || f.rel[o] !== 'peace' || o === 'mongols' && !S.mongol) continue; if (civ === 'mongols' && !S.mongol) break;
            const neigh = owned.some(id => A.adj(id).some(n => S.prov[n].owner === o)); if (!neigh) continue; const my = A.power(civ), his = A.power(o); const chance = (my > his * 1.5 ? 0.10 : my > his * 1.1 ? 0.03 : 0.004) * (o === S.civ ? (S.diff === 'hard' ? 1.2 : 0.8) : 1) * (S.turn < 14 && o === S.civ ? 0.3 : 1); if (rnd() < chance) A.declareWar(civ, o); } }
        // --- armies
        const moves = [];
        for (const id of owned.slice()) {
            const p = S.prov[id]; if (!p.army || p.army.civ !== civ) continue;
            const ready = p.army.sq.filter(q => !q.mv); if (!ready.length) continue;
            const total = armyPower(p.army.sq), bord = border(id);
            const keep = bord ? Math.max(2, Math.floor(p.army.sq.length * 0.35)) : 0;
            const go = ready.slice(0, Math.max(0, p.army.sq.length - keep)); if (go.length < 3) continue;
            const goP = armyPower(go) * diffK;
            // best victim among adjacent hostile provinces
            let best = null;
            for (const n of A.adj(id)) { const o = S.prov[n].owner; if (o === civ) continue; const rel = A.canAttack(civ, n); if (rel !== 'war') continue; if (n && o === S.civ && S.turn < (S.diff === 'hard' ? 6 : 10)) continue;
                const d = S.prov[n].army ? armyPower(S.prov[n].army.sq) * (1 + 0.14 * S.prov[n].b.walls) : 0; const ratio = d > 0 ? goP / d : 99; if (ratio >= 1.3 + 0.06 * Math.max(0, owned.length - 9) && (!best || ratio / 4 + BYID[n].tier * 0.3 > best.s)) best = { n, s: ratio / 4 + BYID[n].tier * 0.3 }; }
            if (best) { moves.push({ from: id, to: best.n, ids: go.map(q => q.id), civ }); continue; }
            // no victim: march toward the nearest hostile province, or reinforce the border
            if (go.length >= 4) { const st = path1(id, n => { const o = S.prov[n].owner; return o !== civ && A.canAttack(civ, n) === 'war'; });
                if (st && S.prov[st.first].owner === civ) moves.push({ from: id, to: st.first, ids: go.map(q => q.id), civ, quiet: true });
                else if (!st) { /* peace: spread out a little toward the weakest border */ } }
        }
        return moves;
    }

    // run the AI turn.  stops (returns the pending battle) when the human is involved
    A.endTurn = function () {
        if (S.over) return { over: S.over };
        const order = Object.keys(S.fac).filter(c => c !== S.civ && S.fac[c].alive).sort(() => rnd() - 0.5);
        S.queue = { civs: order, moves: [], i: 0, news: [] };
        S.news = [];
        return A.continueTurn();
    };
    A.continueTurn = function () {
        const Q = S.queue; if (!Q) return { done: true };
        for (;;) {
            if (Q.moves.length) {
                const m = Q.moves.shift(); const pf = S.prov[m.from]; if (!pf || !pf.army || pf.army.civ !== m.civ) continue;
                const r = A.order(m.civ, m.from, m.to, m.ids);
                if (r === 'battle') {
                    const e = A.engagement(m.civ, m.from, m.to, m.ids);
                    if (e.def.civ === S.civ) { S.pending = e; save(); return { battle: e, defend: true }; }
                    const res = A.autoResolve(e); A.finishBattle(e, res); continue;
                }
                continue;
            }
            if (Q.i >= Q.civs.length) break;
            const civ = Q.civs[Q.i++]; const mv = aiTurn(civ); if (mv) Q.moves.push(...mv);
        }
        // end of the turn: income, upkeep, reset
        S.queue = null; S.pending = null;
        Object.keys(S.fac).forEach(c => { const f = S.fac[c]; if (!f.alive) return; const k = (c === S.civ ? 1 : (S.diff === 'hard' ? 1.3 : S.diff === 'easy' ? 0.85 : 1.0)) * (c !== S.civ && A.owned(c).length > 12 ? 0.8 : 1); f.gold += Math.round(A.facIncome(c) * k) - A.upkeep(c); if (f.gold < 0) { // disband the weakest squads
            let g = 0; while (f.gold < 0 && g++ < 40) { let worst = null; IDS.forEach(id => { const a = S.prov[id].army; if (a && a.civ === c) a.sq.forEach(q => { if (!worst || sqPower(q) < worst.p) worst = { id, q, p: sqPower(q) }; }); }); if (!worst) { f.gold = 0; break; } A.disband(worst.id, worst.q.id); f.gold += Math.round(price(worst.q.t) * 0.3); }
            if (c === S.civ) S.news.push('Your treasury ran dry: some squads deserted.'); } });
        IDS.forEach(id => { const a = S.prov[id].army; if (a) { a.sq.forEach(q => { q.mv = 0; if (q.n < q.mx && S.prov[id].owner === a.civ) q.n = Math.min(q.mx, q.n + Math.ceil(q.mx * 0.3)); }); } });
        S.turn++; S.year += 2;
        if (S.year >= 1219 && !S.mongol && S.fac.mongols && S.fac.mongols.alive) mongols();
        S.hist.push(A.owned(S.civ).length); if (S.hist.length > 200) S.hist.shift();
        checkEnd(); save(); emit('turn'); return { done: true, news: S.news.slice() };
    };
    function mongols() {
        S.mongol = 1; const f = S.fac.mongols; Object.keys(S.fac).forEach(c => { if (c !== 'mongols') { f.rel[c] = 'war'; S.fac[c].rel.mongols = 'war'; } });
        A.owned('mongols').forEach(id => { const p = S.prov[id]; if (!p.army) p.army = { civ: 'mongols', sq: [] }; for (let i = 0; i < 15; i++) { const t = i % 3 ? ('mangudai' in UNIT_DEFS ? 'mangudai' : 'cavalry_archer') : 'knight'; p.army.sq.push(newSq(i % 4 === 3 ? 'knight' : t, 'mongols')); } });
        f.gold += 4000; S.news.push('THE HORDE: Genghis Khan\'s Mongols pour out of the steppe and declare war on the world!');
    }
    A.state = () => S;
    A.setSides = null;
})();
