// Canonical keys keep the estimate independent of checkbox and template order.
export function downloadSize(sizes, streamIds) {
  return sizes[[...streamIds].sort().join(" ")];
}
