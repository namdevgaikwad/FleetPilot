import markSrc from '../../assets/fleetpilot-mark.png';
import wordmarkSrc from '../../assets/fleetpilot-wordmark.png';
import { cn } from '../../lib/utils';

interface BrandLogoProps {
  compact?: boolean;
  className?: string;
}

/*
 * The logo is drawn inside an SVG viewBox so every piece scales together at its native
 * proportions — nothing is cropped or stretched, whatever width/height the caller gives it.
 *
 * Source art:
 *   mark     → fleetpilot-mark.png     (813 × 734)  pin + steering wheel + speed lines
 *   wordmark → fleetpilot-wordmark.png (915 × 88)   "FLEETPILOT" lettering
 */
const MARK_H = 100;
const MARK_W = (MARK_H * 813) / 734;
const WORD_H = 34;
const WORD_W = (WORD_H * 915) / 88;

const FULL = {
  padX: 14,
  padY: 12,
  gap: 18,
};
const FULL_W = FULL.padX * 2 + MARK_W + FULL.gap + WORD_W;
const FULL_H = FULL.padY * 2 + MARK_H;

// Compact (icon-only) tile is square with the mark centred inside it.
const COMPACT_SIZE = 100;
const COMPACT_MARK_W = 80;
const COMPACT_MARK_H = (COMPACT_MARK_W * 734) / 813;

export default function BrandLogo({ compact = false, className }: BrandLogoProps) {
  const w = compact ? COMPACT_SIZE : FULL_W;
  const h = compact ? COMPACT_SIZE : FULL_H;

  return (
    <div
      role="img"
      aria-label="FleetPilot"
      className={cn('brand-logo bg-white flex-shrink-0 overflow-hidden', className)}
      style={{ aspectRatio: `${w} / ${h}` }}
    >
      <svg
        viewBox={`0 0 ${w} ${h}`}
        className="block w-full h-full select-none"
        aria-hidden="true"
        focusable="false"
      >
        {compact ? (
          <image
            href={markSrc}
            x={(COMPACT_SIZE - COMPACT_MARK_W) / 2}
            y={(COMPACT_SIZE - COMPACT_MARK_H) / 2}
            width={COMPACT_MARK_W}
            height={COMPACT_MARK_H}
          />
        ) : (
          <>
            <image
              href={markSrc}
              x={FULL.padX}
              y={FULL.padY}
              width={MARK_W}
              height={MARK_H}
            />
            <image
              href={wordmarkSrc}
              x={FULL.padX + MARK_W + FULL.gap}
              y={(FULL_H - WORD_H) / 2}
              width={WORD_W}
              height={WORD_H}
            />
          </>
        )}
      </svg>
    </div>
  );
}
