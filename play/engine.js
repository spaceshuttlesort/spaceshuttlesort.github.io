// Oyunun Game.cs kuralları: park sırasına göre ilk uygun kuyruktan biniş, dolunca kalkış.
function newGame(L){return{lanes:L.lanes.map(a=>a.slice()),qs:L.queues.map(a=>a.slice()),pads:[null,null,null],n:0}}
function won(g){return g.lanes.every(l=>!l.length)}
function free(g){return g.pads.indexOf(null)}
function canSend(g,q){return !won(g)&&free(g)>=0&&g.qs[q].length>0}
function send(g,q){var p=free(g),ev=[],c=g.qs[q].shift();g.pads[p]={c:c,s:0,o:++g.n};ev.push({t:'park',q:q,p:p,c:c});
 for(;;){var ok=false,ord=[0,1,2].filter(function(i){return g.pads[i]}).sort(function(a,b){return g.pads[a].o-g.pads[b].o});
  for(var k=0;k<ord.length&&!ok;k++){var s=g.pads[ord[k]];for(var i=0;i<g.lanes.length;i++)if(g.lanes[i].length&&g.lanes[i][0]===s.c){g.lanes[i].shift();s.s++;ev.push({t:'board',l:i,p:ord[k],c:s.c,s:s.s});if(s.s===4){g.pads[ord[k]]=null;ev.push({t:'launch',p:ord[k],c:s.c})}ok=true;break}}
  if(!ok)break}
 return ev}
function lost(g){return !won(g)&&![0,1,2].some(function(q){return canSend(g,q)})}
if(typeof module!=='undefined')module.exports={newGame:newGame,send:send,won:won,lost:lost,canSend:canSend,free:free};
