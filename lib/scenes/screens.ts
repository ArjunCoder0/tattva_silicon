import { rng } from "./parts";

/** Painted screens of the software products, for the Products film. The names and numbers on them are samples. */
export const screenW = 720, screenH = 440;
type G = CanvasRenderingContext2D;
const F = '"Red Hat Display Variable", "Segoe UI", sans-serif';
const INK = "#10224d", SOFT = "#7a89ab", BLUE = "#1f6bff", SKY = "#4ab8ff", GOLD = "#ffc83d", PALE = "#e8f0ff";
const text = (g: G, s: string, x: number, y: number, size = 20, color = INK, weight = 600) => { g.fillStyle = color; g.font = `${weight} ${size}px ${F}`; g.fillText(s, x, y); };
const card = (g: G, x: number, y: number, w: number, h: number, color = "#fff", r = 12) => { g.fillStyle = color; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
const page = (g: G, name: string) => { g.fillStyle = "#f2f6fd"; g.fillRect(0, 0, screenW, screenH); g.fillStyle = "#0c2050"; g.fillRect(0, 0, screenW, 58); g.fillStyle = GOLD; g.fillRect(24, 19, 20, 20); text(g, name, 58, 38, 25, "#fff", 700); };
const line = (g: G, pts: [number, number][], color: string, w = 5) => { g.strokeStyle = color; g.lineWidth = w; g.lineJoin = g.lineCap = "round"; g.beginPath(); pts.forEach(([x, y], i) => g[i ? "lineTo" : "moveTo"](x, y)); g.stroke(); };
const dot = (g: G, x: number, y: number, r: number, color: string) => { g.fillStyle = color; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };

export const screens: ((g: G) => void)[] = [
  (g) => {
    page(g, "Autowin ERP");
    [["Vehicles", "128"], ["On rent", "94"], ["Due today", "11"]].forEach(([a, b], i) => { card(g, 24 + i * 150, 80, 136, 92); text(g, a, 42 + i * 150, 110, 17, SOFT); text(g, b, 42 + i * 150, 150, 36, INK, 700); });
    card(g, 24, 190, 436, 226); text(g, "Bookings this week", 44, 224, 19);
    [70, 104, 88, 126, 112, 150, 136].forEach((h, i) => card(g, 52 + i * 57, 396 - h, 34, h, i === 5 ? GOLD : BLUE, 6));
    card(g, 480, 80, 216, 336, "#dcebff"); const r = rng(4);
    for (let i = 0; i < 9; i++) line(g, [[480 + r() * 216, 80], [480 + r() * 216, 416]], "#fff", 6); for (let i = 0; i < 7; i++) line(g, [[480, 80 + r() * 336], [696, 80 + r() * 336]], "#fff", 6);
    line(g, [[520, 380], [560, 310], [610, 290], [625, 200], [668, 130]], BLUE, 6); for (const [x, y] of [[520, 380], [610, 290], [668, 130]]) { dot(g, x, y, 13, "#fff"); dot(g, x, y, 8, GOLD); }
  },
  (g) => {
    page(g, "Menuza"); const r = rng(9);
    card(g, 24, 80, 230, 336); for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) if (r() > 0.45 || (i < 3 && j < 3) || (i > 5 && j < 3) || (i < 3 && j > 5)) { g.fillStyle = INK; g.fillRect(49 + i * 20, 106 + j * 20, 20, 20); }
    text(g, "Scan to order", 72, 350, 24); text(g, "Table 7", 104, 384, 20, SOFT);
    ["Masala dosa", "Paneer tikka", "Filter coffee"].forEach((n, i) => { card(g, 276, 80 + i * 114, 420, 100); card(g, 290, 94 + i * 114, 72, 72, [GOLD, "#ff9466", "#a5744f"][i]); text(g, n, 384, 126 + i * 114, 24); card(g, 384, 142 + i * 114, 120, 12, PALE, 6); card(g, 592, 108 + i * 114, 86, 42, BLUE); text(g, "Add", 615, 137 + i * 114, 21, "#fff"); });
  },
  (g) => {
    page(g, "GDMS");
    ["Attendance", "Timetable", "Exams", "Library"].forEach((n, i) => { card(g, 24, 80 + i * 86, 200, 72, i ? "#fff" : BLUE); text(g, n, 48, 124 + i * 86, 22, i ? INK : "#fff"); });
    card(g, 246, 80, 450, 336); const names = ["Semester 1", "Semester 3", "Semester 5", "Semester 7"];
    names.forEach((n, i) => { text(g, n, 272, 134 + i * 74, 21); card(g, 412, 116 + i * 74, 250, 22, PALE, 11); card(g, 412, 116 + i * 74, [226, 208, 190, 214][i], 22, i === 2 ? GOLD : SKY, 11); });
  },
  (g) => {
    g.fillStyle = "#081734"; g.fillRect(0, 0, screenW, screenH); g.fillStyle = "#0f2757"; g.fillRect(0, 0, screenW, 58); g.fillStyle = GOLD; g.fillRect(24, 19, 20, 20); text(g, "FlowPro", 58, 38, 25, "#fff", 700);
    const b: [string, number, number][] = [["orders", 60, 110], ["customers", 60, 290], ["API", 310, 200], ["admin panel", 510, 110], ["database", 510, 290]];
    for (const [x0, y0, x1, y1] of [[210, 145, 310, 235], [210, 325, 310, 235], [430, 235, 510, 145], [430, 235, 510, 325]]) line(g, [[x0, y0], [(x0 + x1) / 2, y0], [(x0 + x1) / 2, y1], [x1, y1]], SKY, 4);
    for (const [n, x, y] of b) { card(g, x, y, n === "API" ? 120 : 160, 70, n === "API" ? GOLD : "#16397d"); text(g, n, x + 20, y + 43, 21, n === "API" ? INK : "#fff"); }
  },
  (g) => {
    page(g, "AutoDrop");
    ["To do", "In progress", "Done"].forEach((n, i) => { card(g, 24 + i * 228, 80, 216, 336, PALE); text(g, n, 44 + i * 228, 114, 21); for (let k = 0; k < [3, 2, 3][i]; k++) { card(g, 38 + i * 228, 132 + k * 90, 188, 76); card(g, 54 + i * 228, 150 + k * 90, 130 - k * 20, 12, "#b8c7e6", 6); card(g, 54 + i * 228, 174 + k * 90, 80, 12, "#dbe5f7", 6); dot(g, 204 + i * 228, 188 + k * 90, 11, [BLUE, GOLD, "#2bb673"][i]); } });
  },
  (g) => {
    page(g, "VoyageVerse"); card(g, 24, 80, 672, 336, "#d5ecff");
    g.fillStyle = "#b9e2c3"; g.beginPath(); g.moveTo(24, 330); g.bezierCurveTo(180, 220, 300, 400, 440, 280); g.bezierCurveTo(540, 200, 640, 260, 696, 200); g.lineTo(696, 416); g.lineTo(24, 416); g.fill();
    g.setLineDash([4, 14]); line(g, [[90, 330], [230, 210], [390, 290], [520, 160], [630, 210]], BLUE, 6); g.setLineDash([]);
    [[90, 330], [230, 210], [390, 290], [520, 160], [630, 210]].forEach(([x, y], i) => { dot(g, x, y, 19, "#fff"); dot(g, x, y, 14, i === 4 ? GOLD : BLUE); text(g, String(i + 1), x - 5, y + 7, 18, i === 4 ? INK : "#fff", 700); });
  },
  (g) => {
    page(g, "UAE Integration Hub"); const n = ["SALIK", "TARS", "Traffic fines", "Parking", "Airports", "Municipality"];
    n.forEach((s, i) => { const left = i % 2 === 0, x = left ? 30 : 510, y = 86 + Math.floor(i / 2) * 114; line(g, [[left ? 210 : 510, y + 44], [360, 246]], SKY, 4); card(g, x, y, 180, 88); text(g, s, x + 20, y + 52, 22); });
    dot(g, 360, 246, 66, BLUE); dot(g, 360, 246, 52, "#0c2050"); text(g, "Hub", 336, 255, 26, "#fff", 700);
  },
];
