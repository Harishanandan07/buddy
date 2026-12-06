/** Pixel rows + palette -> merged horizontal runs [{x, y, w, fill}] */
export function toRuns(rows, palette, dx = 0, dy = 0) {
  const runs = []
  rows.forEach((row, y) => {
    let x = 0
    while (x < row.length) {
      const ch = row[x]
      let w = 1
      while (row[x + w] === ch) w++
      if (ch !== '.' && palette[ch]) runs.push({ x: x + dx, y: y + dy, w, fill: palette[ch] })
      x += w
    }
  })
  return runs
}

export const Runs = ({ runs }) => runs.map((r, i) => <rect key={i} x={r.x} y={r.y} width={r.w} height="1" fill={r.fill} />)

/** A crisp pixel-art SVG. Decorative unless given a title. */
export function PixelSvg({ viewBox, className, title, children }) {
  return (
    <svg
      viewBox={viewBox}
      className={className}
      shapeRendering="crispEdges"
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      {children}
    </svg>
  )
}
