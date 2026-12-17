// GREEN ZIP inventory gate V02. Runs locally in Safari; no network or upload.
// Uses the official full-pack SHA and an explicitly approved manifest.
// V14D masks are CANDIDATE, never automatically enabled for motion.
import { inspectGreenZip } from "./green-local-zip-preflight-v01.js";
export const GREEN_SOURCE = Object.freeze({
  bytes: 118816409,
  sha256: "c837c66161bfe15110fad8393ecb70c951e49421838059ffcf587efda9c31895",
  electronParts: 6,
  electronStates: 5,
  motionMasks: "V14D_REVIEW_REQUIRED",
  prohibitedMotion: ["V37_C09_WATERFALL","V37_C09_CLOUD","V37_C10_WATERFALL","V37_C10_CLOUD"],
  protected: ["originals","V26","V27","O04_HOLD","V51_BLOCK"]
});
export async function verifyOfficialGreenPack(file, approvedManifest) {
  if (file.size !== GREEN_SOURCE.bytes) throw Error("Official pack size mismatch");
  if (!Array.isArray(approvedManifest) || approvedManifest.length !== 322)
    throw Error("322-entry official manifest required; extraction blocked");
  const paths = approvedManifest.map(e => e.path);
  if (paths.some(p => typeof p !== "string" || !p || p.startsWith("/") || p.includes("\\") || p.split("/").includes("..")))
    throw Error("Unsafe manifest path");
  if (new Set(paths).size !== paths.length) throw Error("Duplicate manifest paths");
  const checked = await inspectGreenZip(file, {expectedSha256:GREEN_SOURCE.sha256,approvedPaths:paths});
  return {...checked, status:"PACK_HASH_VERIFIED_INVENTORY_NOT_YET_EXTRACTED", motionEnabled:false, electronEnabled:false};
}
