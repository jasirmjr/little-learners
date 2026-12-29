import { fileUrl } from '../../api/client';
import { BrandMark } from './Logo';

/** Image with an confetti-pattern fallback when no thumbnail was uploaded. */
export default function Thumbnail({ src, alt = '', className = '' }) {
  if (src) {
    return <img src={fileUrl(src)} alt={alt} loading="lazy" className={`h-full w-full object-cover ${className}`} />;
  }
  return (
    <div className={`pattern-fun flex h-full w-full items-center justify-center bg-primary-900 ${className}`}>
      <BrandMark className="h-10 w-10 opacity-80" />
    </div>
  );
}
