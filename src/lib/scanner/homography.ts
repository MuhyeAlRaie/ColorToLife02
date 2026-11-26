/**
 * Homography estimation and helpers for worksheet perspective correction.
 * Pure functions - no DOM dependencies.
 */

export interface Point {
  x: number
  y: number
}

/**
 * Solve the 3x3 homography H mapping 4 source points to 4 destination
 * points (DLT with 4 correspondences). Returns null if the system is
 * singular. H is returned row-major with h33 = 1.
 */
export function computeHomography(src: Point[], dst: Point[]): number[] | null {
  const A: number[][] = []
  const b: number[] = []
  for (let i = 0; i < 4; i++) {
    const { x, y } = src[i]
    const { x: X, y: Y } = dst[i]
    A.push([x, y, 1, 0, 0, 0, -x * X, -y * X])
    b.push(X)
    A.push([0, 0, 0, x, y, 1, -x * Y, -y * Y])
    b.push(Y)
  }

  // Gauss-Jordan elimination with partial pivoting
  const n = 8
  const M = A.map((row, i) => [...row, b[i]])
  for (let col = 0; col < n; col++) {
    let pivot = col
    for (let row = col + 1; row < n; row++) {
      if (Math.abs(M[row][col]) > Math.abs(M[pivot][col])) pivot = row
    }
    if (Math.abs(M[pivot][col]) < 1e-10) return null
    ;[M[col], M[pivot]] = [M[pivot], M[col]]
    for (let row = 0; row < n; row++) {
      if (row !== col && M[row][col] !== 0) {
        const factor = M[row][col] / M[col][col]
        for (let c = col; c <= n; c++) M[row][c] -= factor * M[col][c]
      }
    }
  }
  const hvec: number[] = []
  for (let i = 0; i < n; i++) hvec.push(M[i][n] / M[i][i])
  return [hvec[0], hvec[1], hvec[2], hvec[3], hvec[4], hvec[5], hvec[6], hvec[7], 1]
}

export function applyH(m: number[], x: number, y: number): Point {
  const w = m[6] * x + m[7] * y + m[8]
  return {
    x: (m[0] * x + m[1] * y + m[2]) / w,
    y: (m[3] * x + m[4] * y + m[5]) / w,
  }
}

/**
 * Ray-casting point-in-polygon test on a polygon given as flat [x,y,x,y...].
 */
export function pointInPoly(x: number, y: number, poly: number[]): boolean {
  let inside = false
  const n = poly.length
  for (let i = 0, j = n - 2; i < n; j = i, i += 2) {
    const xi = poly[i]
    const yi = poly[i + 1]
    const xj = poly[j]
    const yj = poly[j + 1]
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) {
      inside = !inside
    }
  }
  return inside
}
