// V07 controller extension: tolerate transient loss and require stable transitions.
export function controller(send, {gap=550,loss=350,dwell=120,margin=.035}={}) {
 let active=null,last=null,missing=null,pending=null,since=0,count=0,ended=false;
 function resetPending(){pending=null;count=0;}
 function clear(){if(active&&!ended)send('STOP',active);active=null;ended=false;resetPending();missing=null;}
 return {
  sample(t,r,tip){
   if(last!==null&&t-last>gap)clear();last=t;
   if(!r){resetPending();if(missing===null)missing=t;if(t-missing>=loss)clear();return;}
   missing=null;
   if(active&&(r.id===active.id||(tip&&tip.x>=active.x0-margin&&tip.x<active.x1+margin&&tip.y>=active.y0&&tip.y<=active.y1))){resetPending();return;}
   if(pending?.id!==r.id){pending=r;since=t;count=1;return;}
   count++;
   if(count>=2&&t-since>=dwell){clear();active=r;send('PLAY',r);}
  },
  watchdog(t){if(last!==null&&(t-last>gap||(missing!==null&&t-missing>=loss)))clear();},
  finish(){if(active&&!ended){ended=true;send('STOP',active);}},
  reset(){clear();last=null;},
  current(){return active;}
 };
}
