const files = import.meta.glob('./images/*.webp', { eager: true, import: 'default', query: '?url' });
const url = (name, w) => files[`./images/${name}-${w}.webp`];

/** A picture in two sizes, with its space reserved. */
export default function Shot({ name, size: [width, height], small, alt = '', sizes = '100vw', eager = false, ...rest }) {
  return <img src={url(name, width)} srcSet={`${url(name, small)} ${small}w, ${url(name, width)} ${width}w`} sizes={sizes} width={width} height={height} alt={alt} loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : undefined} decoding={eager ? 'sync' : 'async'} {...rest} />;
}
