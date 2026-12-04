// Minimal data adapter for Google MediaPipe HandLandmarker results.
// F02 boundary is a proposed interface derived from issue #31, not its implementation.
export function frame(result, t_ms, width, height) {
  if (!Number.isFinite(t_ms) || t_ms < 0 || !(width>0 && height>0)) throw Error('invalid frame metadata');
  const hand=result.landmarks?.[0];
  const valid=hand?.length===21 && hand.every(p=>[p.x,p.y,p.z].every(Number.isFinite));
  return {t_ms, width, height, detected:!!valid, tip:valid?{...hand[8]}:null,
    landmarks:valid?hand.map(({x,y,z})=>({x,y,z})):null};
}
export function exportJSON(rows,source='LIVE_CAMERA') {
  return JSON.stringify({schema:'touch-music-v04/1',source,coordinate_space:'unmirrored normalized camera frame; z relative to wrist',timestamp_unit:'ms since session start',frames:rows},null,2);
}
export function exportCSV(rows,source='LIVE_CAMERA') {
  return 'source,t_ms,width,height,detected,x,y,z\n'+rows.map(r=>[source,r.t_ms,r.width,r.height,r.detected?1:0,r.tip?.x??'',r.tip?.y??'',r.tip?.z??''].join(',')).join('\n')+'\n';
}
// One horizontal test strip, calibrated in unmirrored normalized coordinates.
// Each region is explicitly linked to a measured F02 phrase start/end; never infer timing.
export function validateRegions(regions) {
  if(!Array.isArray(regions)||!regions.length) throw Error('no regions');
  const sorted=[...regions].sort((a,b)=>a.x0-b.x0);
  for(let i=0;i<sorted.length;i++) {
    const r=regions[i];
    if(!r.id||![r.x0,r.x1,r.y0,r.y1,r.start_s,r.end_s].every(Number.isFinite)||r.x0<0||r.x1>1||r.y0<0||r.y1>1||r.x0>=r.x1||r.y0>=r.y1||r.start_s<0||r.end_s<=r.start_s|| (i&&sorted[i-1].x1>r.x0)) throw Error('invalid or overlapping region');
  }
  return sorted;
}
export function target(row,regions) {
  if(!row.detected||!row.tip) return null;
  const {x,y}=row.tip;
  const r=regions.find(r=>x>=r.x0&&x<r.x1&&y>=r.y0&&y<=r.y1);
  return r?{id:r.id, start_s:r.start_s,end_s:r.end_s}:null;
}
