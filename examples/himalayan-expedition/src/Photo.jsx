/** A picture in two sizes with its own space reserved. */
export default function Photo({ name, width, height, small, alt = '', sizes = '100vw', className, eager = false, ...rest }) {
  return (
    <img
      className={className}
      src={`./images/${name}-${width}.webp`}
      srcSet={`./images/${name}-${small}.webp ${small}w, ./images/${name}-${width}.webp ${width}w`}
      sizes={sizes}
      width={width}
      height={height}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      fetchPriority={eager ? 'high' : undefined}
      decoding={eager ? 'sync' : 'async'}
      {...rest}
    />
  );
}
