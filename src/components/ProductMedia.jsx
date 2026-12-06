import { productMedia } from '../data/productMedia';

/**
 * One stable presentation slot for either the current conceptual illustration
 * or a future, product-team-approved capture. The surrounding composition and
 * its explanatory caption remain owned by the calling chapter.
 *
 * When a slot is approved, the capture renders inside the frame named by its
 * registry entry (`window`, `device`, or `plain`) so future interface changes
 * only require a new asset and registry entry — never a chapter rebuild.
 */
export function ProductMedia({ slot, className, children, ...attributes }) {
  const media = productMedia[slot];
  if (!media) throw new Error(`Unknown product media slot: ${slot}`);
  const approved = media.mode === 'approved' && Boolean(media.src);
  const frame = media.frame ?? 'plain';

  return (
    <div
      className={className}
      data-product-media={slot}
      data-media-status={approved ? 'approved' : 'concept'}
      data-media-frame={frame}
      {...attributes}
    >
      {approved ? (
        frame === 'window' ? (
          <div className="product-frame-window">
            <div className="product-frame-titlebar" aria-hidden="true">
              <span className="titlebar-mark"><i /><i /><i /></span>
              <span>SORNIO / WORKSPACE</span>
            </div>
            <img className="product-media-image" src={media.src} alt={media.alt} loading="lazy" decoding="async" />
          </div>
        ) : frame === 'device' ? (
          <div className="product-frame-device">
            <img className="product-media-image" src={media.src} alt={media.alt} loading="lazy" decoding="async" />
          </div>
        ) : (
          <img className="product-media-image" src={media.src} alt={media.alt} loading="lazy" decoding="async" />
        )
      ) : children}
    </div>
  );
}
