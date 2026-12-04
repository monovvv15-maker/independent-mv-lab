export function controller(send, gap=100) {
 let active=null,last=null,ended=false;
 function clear(){if(active)send('STOP',active);active=null;ended=false;}
 return {
  sample(t,r){if(last!==null&&t-last>gap)clear();last=t;if(r?.id===active?.id)return;clear();if(r){active=r;send('PLAY',r);}},
  watchdog(t){if(last!==null&&t-last>gap)clear();},
  finish(){if(active&&!ended){ended=true;send('STOP',active);}},
  reset(){clear();last=null;},
  current(){return active;}
 };
}
