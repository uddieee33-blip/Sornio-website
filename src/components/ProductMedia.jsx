import { productMedia } from '../data/productMedia';

/**
 * One stable presentation slot for either the current conceptual illustration
 * or a future, product-team-approved capture. The surrounding composition and
 * its explanatory caption remain owned by the calling chapter.
 */
export function ProductMedia({ slot, className, children, ...attributes }) {
  const media = productMedia[slot];
  if (!media) throw new Error(`Unknown product media slot: ${slot}`);
  const approved = media.mode === 'approved' && Boolean(media.src);

  return (
    <div
      className={className}
      data-product-media={slot}
      data-media-status={approved ? 'approved' : 'concept'}
      {...attributes}
    >
      {approved ? (
        <img className="product-media-image" src={media.src} alt={media.alt} loading="lazy" decoding="async" />
      ) : children}
    </div>
  );
}
