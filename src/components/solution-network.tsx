import type { Locale } from "@/lib/i18n";

const BLUE = "#3b82f6";
const YELLOW = "#fdda0d";

// x, y là góc trên bên trái trong khung 600x530; mỗi khối giải pháp rộng 140, cao 56.
const solutions = [
  { label: "WEB", x: 230, y: 16, icon: ["M3 5h18v14H3z", "M3 9h18", "M6 7h.01M9 7h.01"] },
  { label: "CRM", x: 10, y: 104, icon: ["M5 8a4 4 0 1 0 8 0a4 4 0 1 0-8 0", "M2 21v-1a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v1", "M16 4.2a4 4 0 0 1 0 7.6", "M22 21v-1a5 5 0 0 0-3.5-4.8"] },
  { label: "AI", x: 450, y: 104, icon: ["M12 3l2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2z"] },
  { label: "ERP", x: 10, y: 330, icon: ["M12 2l9 5-9 5-9-5z", "M3 12l9 5 9-5", "M3 17l9 5 9-5"] },
  { label: "VISION", x: 450, y: 330, icon: ["M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z", "M9 12a3 3 0 1 0 6 0a3 3 0 1 0-6 0"] },
];

const foundations: Record<Locale, string[]> = {
  vi: ["Dữ liệu", "Tích hợp", "Tự động hóa"],
  en: ["Data", "Integration", "Automation"],
};

const links = [
  // Mỗi khối nối về KAT ở giữa
  { d: "M300 72V189", color: BLUE },
  { d: "M150 132H170L244 206V217", color: YELLOW },
  { d: "M450 132H430L356 206V217", color: BLUE },
  { d: "M150 358H175L225 308", color: BLUE },
  { d: "M450 358H425L375 308", color: YELLOW },
  // Các khối nối với nhau
  { d: "M230 44H140L80 104", color: BLUE },
  { d: "M370 44H460L520 104", color: YELLOW },
  { d: "M60 160V215L84 239V330", color: BLUE },
  { d: "M540 160V215L516 239V330", color: BLUE },
  // Tất cả đứng trên lớp nền chung
  { d: "M80 386V450", color: YELLOW },
  { d: "M300 341V450", color: BLUE },
  { d: "M520 386V450", color: BLUE },
];

// Nút tròn đặt giữa các đoạn dây chéo.
const junctions = [[207, 169, YELLOW], [393, 169, BLUE], [200, 333, BLUE], [400, 333, YELLOW], [110, 74, BLUE], [490, 74, YELLOW], [72, 227, BLUE], [528, 227, BLUE]] as const;

// Mạch chìm phía sau, chỉ để trang trí.
const traces = ["M0 250H110L170 310", "M600 270H490L440 220", "M20 60H90L120 30H190", "M580 60H510L480 30H410", "M120 420H200L240 380", "M480 420H400L360 380", "M180 100H250L270 120", "M420 100H350L330 120"];

// Ba tầng bệ, vẽ từ dưới lên; mỗi tầng dày 12.
const slabs = [{ y: 285, color: BLUE }, { y: 265, color: YELLOW }, { y: 245, color: BLUE }];

const alt = {
  vi: "Sơ đồ KAT kết nối Web, CRM, AI, ERP và Vision với nhau trên nền dữ liệu, tích hợp và tự động hóa",
  en: "Diagram of KAT connecting Web, CRM, AI, ERP, and Vision on a shared base of data, integration, and automation",
};

const SolutionNetwork = ({ locale }: { locale: Locale }) => (
  <svg viewBox="0 0 600 530" role="img" aria-label={alt[locale]} className="h-auto w-full" fill="none">
    <defs>
      <radialGradient id="network-glow">
        <stop offset="0" stopColor="#1d4ed8" stopOpacity=".6" />
        <stop offset="1" stopColor="#1d4ed8" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="network-beam" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={BLUE} stopOpacity="0" />
        <stop offset="1" stopColor={BLUE} stopOpacity=".5" />
      </linearGradient>
      <linearGradient id="network-slab" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#1e3a8a" />
        <stop offset="1" stopColor="#0a1433" />
      </linearGradient>
    </defs>
    <ellipse cx="300" cy="265" rx="290" ry="230" fill="url(#network-glow)" />
    <g stroke={BLUE} strokeOpacity=".22">{traces.map((d) => <path key={d} d={d} />)}</g>

    {/* Nét rộng mờ bên dưới tạo quầng sáng mà không cần filter. */}
    {links.map(({ d, color }) => <g key={d} stroke={color}><path d={d} strokeWidth="7" strokeOpacity=".16" /><path d={d} strokeWidth="1.5" strokeOpacity=".85" /></g>)}
    {/* Gói dữ liệu chạy dọc các đường nối; tắt khi người xem chọn giảm chuyển động (globals.css). */}
    {links.map(({ d, color }, index) => <path key={d} d={d} stroke={color} strokeWidth="6" className="network-packet" style={{ animationDelay: `${-((index * 1.7) % 6)}s` }} />)}
    {junctions.map(([x, y, color]) => <g key={`${x}-${y}`}><circle cx={x} cy={y} r="8" fill="#050a1c" stroke={color} strokeWidth="1.5" /><circle cx={x} cy={y} r="3" fill={color} /></g>)}

    {slabs.map(({ y, color }) => <g key={y} stroke={color} strokeWidth="1.5" strokeLinejoin="round">
      <path d={`M188 ${y}L300 ${y + 56}L412 ${y}V${y + 12}L300 ${y + 68}L188 ${y + 12}Z`} fill="#071029" strokeOpacity=".6" />
      <path d={`M188 ${y}L300 ${y - 56}L412 ${y}L300 ${y + 56}Z`} fill="url(#network-slab)" />
    </g>)}
    <path d="M216 245L300 203L384 245L300 287Z" stroke={BLUE} strokeOpacity=".5" />
    <path d="M262 72H338L352 236H248Z" fill="url(#network-beam)" />
    {/* Cắt bỏ chữ "SOLUTIONS" ở bên phải logo. */}
    <svg x="248" y="229" width="104" height="32" viewBox="0 0 114 35"><image href="/images/kat-logo-dark.svg" width="154" height="35" /></svg>

    {solutions.map(({ label, x, y, icon }) => <g key={label}>
      <rect x={x} y={y} width="140" height="56" rx="14" fill="#0a1128" stroke="#2c4480" strokeWidth="1.5" />
      <g transform={`translate(${x + 18} ${y + 15}) scale(1.083)`} stroke={YELLOW} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        {icon.map((d) => <path key={d} d={d} />)}
      </g>
      <text x={x + 56} y={y + 34} fill="#d0d9fb" fontSize="17" fontWeight="600" letterSpacing=".5">{label}</text>
    </g>)}

    <rect x="10" y="450" width="580" height="64" rx="14" fill="#0a1128" stroke="#2c4480" strokeWidth="1.5" />
    <path d="M203 468v28M397 468v28" stroke="#2c4480" strokeWidth="1.5" />
    {foundations[locale].map((label, index) => <text key={label} x={106 + index * 194} y="488" textAnchor="middle" fill="#aab4d6" fontSize="17">{label}</text>)}
  </svg>
);

export default SolutionNetwork;
