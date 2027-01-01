import { useEffect, useState } from 'react';
import { Hammer } from 'lucide-react';
import { sanitizeMediaUrl } from '../utils/content';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function SafeImage({ src, alt, className = '', fallbackLabel }: SafeImageProps) {
  const safeSrc = sanitizeMediaUrl(src);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [safeSrc]);

  if (!safeSrc || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-[#EBE9E4] text-[#57534E] gap-2 ${className}`}
      >
        <Hammer className="w-7 h-7 stroke-[1.5] text-[#8A6232]" aria-hidden="true" />
        <span className="text-xs font-medium px-4 text-center line-clamp-2">
          {fallbackLabel || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={safeSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
