// Carte schématique des implantations PSN Sécurité (coordonnées réelles, projection équirectangulaire).
const W = 600, H = 455;
const LON0 = 1.15, LON1 = 2.55, LAT0 = 48.35, LAT1 = 49.05;
const x = (lon: number) => ((lon - LON0) / (LON1 - LON0)) * W;
const y = (lat: number) => ((LAT1 - lat) / (LAT1 - LAT0)) * H;

const AGENCIES = [
  { name: "Le Vésinet", sub: "Siège", lon: 2.1306, lat: 48.8936, dx: 14, dy: -12 },
  { name: "Dreux", sub: "Établissement", lon: 1.365, lat: 48.7372, dx: 14, dy: -12 },
  { name: "Champhol", sub: "Établissement · près de Chartres", lon: 1.505, lat: 48.466, dx: 14, dy: -2 },
];
const TOWNS = [
  { name: "Versailles", lon: 2.1301, lat: 48.8049 },
  { name: "Poissy", lon: 2.0469, lat: 48.929 },
  { name: "Trappes", lon: 1.9925, lat: 48.7756 },
];
const PARIS = { lon: 2.3522, lat: 48.8566 };

export default function ZoneMap() {
  const hq = AGENCIES[0];
  return (
    <figure className="relative">
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-labelledby="map-title map-desc">
        <title id="map-title">Implantations de PSN Sécurité</title>
        <desc id="map-desc">Siège au Vésinet (Yvelines), établissements à Dreux et Champhol (Eure-et-Loir), à l'ouest de Paris.</desc>
        <defs>
          <radialGradient id="zone-glow">
            <stop offset="0%" stopColor="#E3A33B" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#E3A33B" stopOpacity="0" />
          </radialGradient>
          <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M40 0H0V40" fill="none" stroke="#FFFFFF" strokeOpacity="0.06" />
          </pattern>
        </defs>
        <rect width={W} height={H} rx="20" fill="#011B36" />
        <rect width={W} height={H} rx="20" fill="url(#grid)" />

        {/* zones de couverture */}
        {AGENCIES.map((a) => <circle key={a.name} cx={x(a.lon)} cy={y(a.lat)} r={a.sub === "Siège" ? 110 : 80} fill="url(#zone-glow)" />)}

        {/* liaisons siège → établissements */}
        {AGENCIES.slice(1).map((a) => (
          <line key={a.name} x1={x(hq.lon)} y1={y(hq.lat)} x2={x(a.lon)} y2={y(a.lat)} stroke="#E3A33B" strokeOpacity="0.55" strokeWidth="1.5" strokeDasharray="5 6" />
        ))}

        {/* Paris (repère) */}
        <g>
          <circle cx={x(PARIS.lon)} cy={y(PARIS.lat)} r="7" fill="none" stroke="#FFFFFF" strokeOpacity="0.7" strokeWidth="1.5" />
          <circle cx={x(PARIS.lon)} cy={y(PARIS.lat)} r="2" fill="#FFFFFF" fillOpacity="0.7" />
          <text x={x(PARIS.lon) - 12} y={y(PARIS.lat) + 24} fill="#FFFFFF" fillOpacity="0.7" fontSize="13" fontFamily="Archivo, sans-serif">Paris</text>
        </g>

        {/* communes */}
        {TOWNS.map((t) => (
          <g key={t.name}>
            <circle cx={x(t.lon)} cy={y(t.lat)} r="3" fill="#C9D3E3" />
            <text x={x(t.lon) + 7} y={y(t.lat) + 4} fill="#C9D3E3" fontSize="12" fontFamily="'Source Sans 3', sans-serif">{t.name}</text>
          </g>
        ))}

        {/* implantations */}
        {AGENCIES.map((a) => (
          <g key={a.name}>
            <circle cx={x(a.lon)} cy={y(a.lat)} r="11" fill="#E3A33B" fillOpacity="0.25" />
            <circle cx={x(a.lon)} cy={y(a.lat)} r="6" fill="#E3A33B" stroke="#011B36" strokeWidth="2" />
            <text x={x(a.lon) + a.dx} y={y(a.lat) + a.dy} fill="#FFFFFF" fontSize="16" fontWeight="800" fontFamily="Archivo, sans-serif">{a.name}</text>
            <text x={x(a.lon) + a.dx} y={y(a.lat) + a.dy + 16} fill="#E3A33B" fontSize="11" fontWeight="700" letterSpacing="1" fontFamily="Archivo, sans-serif">{a.sub.toUpperCase()}</text>
          </g>
        ))}

        {/* départements */}
        <text x="28" y="40" fill="#FFFFFF" fillOpacity="0.35" fontSize="12" fontWeight="700" letterSpacing="3" fontFamily="Archivo, sans-serif">EURE-ET-LOIR</text>
        <text x={W - 150} y="40" fill="#FFFFFF" fillOpacity="0.35" fontSize="12" fontWeight="700" letterSpacing="3" fontFamily="Archivo, sans-serif">YVELINES</text>
        <g transform={`translate(${W - 46} ${H - 54})`} fill="#FFFFFF" fillOpacity="0.5" fontFamily="Archivo, sans-serif" fontSize="11">
          <path d="M8 0 L14 16 L8 12 L2 16 Z" />
          <text x="4" y="30">N</text>
        </g>
      </svg>
      <figcaption className="mt-3 text-xs text-mist/70">Positions réelles des implantations, rayons de couverture indicatifs.</figcaption>
    </figure>
  );
}
