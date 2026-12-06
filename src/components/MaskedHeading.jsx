/**
 * A heading whose lines are individually masked and revealed by the GSAP
 * choreography layer (`src/motion/choreography.js`).
 *
 * The markup is plain heading text wrapped in two spans per line, so the
 * accessible name is unchanged and screen readers see one continuous
 * heading. If GSAP/ScrollTrigger never runs, the lines render in their
 * natural position and the heading is fully readable.
 */
export function MaskedHeading({ as: Tag = 'h2', lines, className = '', ...attributes }) {
  return (
    <Tag className={`masked-heading ${className}`} data-reveal-heading {...attributes}>
      {lines.map((line, index) => (
        <span className="reveal-line" key={index}>
          <span className="reveal-line-inner">{line}</span>
        </span>
      ))}
    </Tag>
  );
}
