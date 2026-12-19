import { DiagramId } from '../types/game';

interface GeometryDiagramProps {
  diagramId: DiagramId;
  compact?: boolean;
  projector?: boolean;
}

export function GeometryDiagram({ diagramId, compact = false, projector = false }: GeometryDiagramProps) {
  const heightClass = projector
    ? 'h-28 sm:h-36 md:h-40'
    : compact
    ? 'h-16'
    : 'h-24 sm:h-28';

  if (diagramId === 'midpoint_def') {
    return (
      <svg viewBox="0 0 360 92" className={`${heightClass} w-auto mx-auto`} role="img" aria-label="Đoạn thẳng AB có trung điểm M">
        <line x1="44" y1="50" x2="316" y2="50" stroke="#0284C7" strokeWidth="5" strokeLinecap="round" />
        {/* Equal tick marks */}
        <line x1="106" y1="40" x2="106" y2="60" stroke="#F97316" strokeWidth="3.5" strokeLinecap="round" />
        <line x1="116" y1="40" x2="116" y2="60" stroke="#F97316" strokeWidth="3.5" strokeLinecap="round" />
        <line x1="244" y1="40" x2="244" y2="60" stroke="#F97316" strokeWidth="3.5" strokeLinecap="round" />
        <line x1="254" y1="40" x2="254" y2="60" stroke="#F97316" strokeWidth="3.5" strokeLinecap="round" />
        {/* Points */}
        <circle cx="44" cy="50" r="7" fill="#0369A1" />
        <circle cx="180" cy="50" r="8" fill="#16A34A" stroke="#FFFFFF" strokeWidth="2.5" />
        <circle cx="316" cy="50" r="7" fill="#0369A1" />
        {/* Labels */}
        <text x="44" y="28" textAnchor="middle" fontSize="18" fontWeight="800" fill="#0C4A6E">A</text>
        <text x="180" y="25" textAnchor="middle" fontSize="19" fontWeight="800" fill="#15803D">M</text>
        <text x="316" y="28" textAnchor="middle" fontSize="18" fontWeight="800" fill="#0C4A6E">B</text>
        <text x="112" y="80" textAnchor="middle" fontSize="14" fontWeight="700" fill="#C2410C">MA</text>
        <text x="180" y="80" textAnchor="middle" fontSize="14" fontWeight="800" fill="#475569">=</text>
        <text x="248" y="80" textAnchor="middle" fontSize="14" fontWeight="700" fill="#C2410C">MB</text>
      </svg>
    );
  }

  if (diagramId === 'midpoint_cond') {
    return (
      <svg viewBox="0 0 360 92" className={`${heightClass} w-auto mx-auto`} role="img" aria-label="Ba điểm A, M, B thẳng hàng với MA = MB = 4 cm">
        <line x1="44" y1="50" x2="316" y2="50" stroke="#0284C7" strokeWidth="5" strokeLinecap="round" />
        <path d="M 44 62 Q 112 78 180 62" fill="none" stroke="#F59E0B" strokeWidth="2.5" strokeDasharray="5 4" />
        <path d="M 180 62 Q 248 78 316 62" fill="none" stroke="#F59E0B" strokeWidth="2.5" strokeDasharray="5 4" />
        <circle cx="44" cy="50" r="7" fill="#0369A1" />
        <circle cx="180" cy="50" r="8" fill="#F97316" stroke="#FFFFFF" strokeWidth="2.5" />
        <circle cx="316" cy="50" r="7" fill="#0369A1" />
        <text x="44" y="28" textAnchor="middle" fontSize="18" fontWeight="800" fill="#0C4A6E">A</text>
        <text x="180" y="26" textAnchor="middle" fontSize="19" fontWeight="800" fill="#C2410C">M (?)</text>
        <text x="316" y="28" textAnchor="middle" fontSize="18" fontWeight="800" fill="#0C4A6E">B</text>
        <text x="112" y="86" textAnchor="middle" fontSize="14" fontWeight="700" fill="#B45309">4 cm</text>
        <text x="248" y="86" textAnchor="middle" fontSize="14" fontWeight="700" fill="#B45309">4 cm</text>
      </svg>
    );
  }

  if (diagramId === 'midpoint_find_ma') {
    return (
      <svg viewBox="0 0 360 98" className={`${heightClass} w-auto mx-auto`} role="img" aria-label="Đoạn thẳng AB dài 12 cm, tìm MA">
        <path d="M 44 38 L 44 26 L 316 26 L 316 38" fill="none" stroke="#0284C7" strokeWidth="2.5" />
        <rect x="148" y="8" width="64" height="22" rx="8" fill="#E0F2FE" stroke="#0284C7" strokeWidth="2" />
        <text x="180" y="24" textAnchor="middle" fontSize="14" fontWeight="800" fill="#0369A1">12 cm</text>
        <line x1="44" y1="58" x2="316" y2="58" stroke="#0F172A" strokeWidth="5" strokeLinecap="round" />
        <circle cx="44" cy="58" r="7" fill="#0284C7" />
        <circle cx="180" cy="58" r="8" fill="#16A34A" stroke="#FFFFFF" strokeWidth="2.5" />
        <circle cx="316" cy="58" r="7" fill="#0284C7" />
        <text x="44" y="84" textAnchor="middle" fontSize="17" fontWeight="800" fill="#0C4A6E">A</text>
        <text x="180" y="84" textAnchor="middle" fontSize="17" fontWeight="800" fill="#15803D">M</text>
        <text x="316" y="84" textAnchor="middle" fontSize="17" fontWeight="800" fill="#0C4A6E">B</text>
        <text x="112" y="50" textAnchor="middle" fontSize="15" fontWeight="800" fill="#EA580C">? cm</text>
      </svg>
    );
  }

  if (diagramId === 'midpoint_find_mb') {
    return (
      <svg viewBox="0 0 360 94" className={`${heightClass} w-auto mx-auto`} role="img" aria-label="M là trung điểm AB, MA = 5 cm">
        <line x1="44" y1="52" x2="316" y2="52" stroke="#0284C7" strokeWidth="5" strokeLinecap="round" />
        <line x1="112" y1="42" x2="112" y2="62" stroke="#16A34A" strokeWidth="3.5" strokeLinecap="round" />
        <line x1="248" y1="42" x2="248" y2="62" stroke="#16A34A" strokeWidth="3.5" strokeLinecap="round" />
        <circle cx="44" cy="52" r="7" fill="#0369A1" />
        <circle cx="180" cy="52" r="8" fill="#16A34A" stroke="#FFFFFF" strokeWidth="2.5" />
        <circle cx="316" cy="52" r="7" fill="#0369A1" />
        <text x="44" y="80" textAnchor="middle" fontSize="17" fontWeight="800" fill="#0C4A6E">A</text>
        <text x="180" y="80" textAnchor="middle" fontSize="17" fontWeight="800" fill="#15803D">M</text>
        <text x="316" y="80" textAnchor="middle" fontSize="17" fontWeight="800" fill="#0C4A6E">B</text>
        <text x="112" y="31" textAnchor="middle" fontSize="16" fontWeight="800" fill="#0284C7">5 cm</text>
        <text x="248" y="31" textAnchor="middle" fontSize="16" fontWeight="800" fill="#EA580C">MB = ?</text>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 360 94" className={`${heightClass} w-auto mx-auto`} role="img" aria-label="Sợi dây ruy băng dài 18 cm cắt đôi">
      <rect x="44" y="42" width="272" height="16" rx="8" fill="#F97316" stroke="#C2410C" strokeWidth="2" />
      <rect x="44" y="46" width="272" height="5" rx="2.5" fill="#FDBA74" opacity="0.7" />
      <line x1="180" y1="22" x2="180" y2="70" stroke="#0F172A" strokeWidth="2.5" strokeDasharray="5 4" />
      <text x="180" y="18" textAnchor="middle" fontSize="17" fontWeight="800" fill="#0F172A">✂</text>
      <text x="112" y="80" textAnchor="middle" fontSize="15" fontWeight="800" fill="#C2410C">? cm</text>
      <text x="248" y="80" textAnchor="middle" fontSize="15" fontWeight="800" fill="#C2410C">? cm</text>
      <rect x="256" y="6" width="60" height="22" rx="8" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="2" />
      <text x="286" y="22" textAnchor="middle" fontSize="13" fontWeight="800" fill="#92400E">18 cm</text>
    </svg>
  );
}
