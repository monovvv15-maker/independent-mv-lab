// GREEN local-only ZIP preflight V01. No rendering, uploads or automatic execution.
// Integrate only after the exact full SHA-256 and approved asset manifest are confirmed.
export async function inspectGreenZip(file, {expectedSha256, approvedPaths = [], maxBytes = 140_000_000} = {}) {
  if (!(file instanceof File)) throw new Error("Local File required");
  if (!/\.zip$/i.test(file.name)) throw new Error("ZIP file required");
  if (file.size < 4 || file.size > maxBytes) throw new Error("Unexpected ZIP size");
  if (!/^[a-f0-9]{64}$/i.test(expectedSha256 || "")) throw new Error("Full official SHA-256 required; fail closed");
  const magic = new Uint8Array(await file.slice(0, 4).arrayBuffer());
  if (!(magic[0] === 0x50 && magic[1] === 0x4b && magic[2] === 0x03 && magic[3] === 0x04)) throw new Error("Invalid ZIP signature");
  const digest = Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", await file.arrayBuffer())), b => b.toString(16).padStart(2, "0")).join("");
  if (digest.toLowerCase() !== expectedSha256.toLowerCase()) throw new Error("Official ZIP SHA-256 mismatch");
  // A matching ZIP hash verifies identity, not archive integrity, file inventory, or suitability.
  // approvedPaths must be derived from the official 322-asset manifest, not guessed.
  if (!Array.isArray(approvedPaths) || approvedPaths.length === 0) throw new Error("Approved manifest required before extraction");
  return {status:"HASH_VERIFIED_EXTRACTION_PENDING", name:file.name, bytes:file.size, sha256:digest, approvedPathCount:approvedPaths.length};
}
