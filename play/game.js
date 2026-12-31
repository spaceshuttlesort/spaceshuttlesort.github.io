(function(){
// 7. bölümün ilk 12 sırası, daha zor bir mekik dizilimiyle. Çözüm: sol=0, orta=1, sağ=2 → 0,2,2,0,0,2,2,1,1,1,1,0 (check.js doğrular).
var LEVEL={lanes:['120431040234','120401340234','201430140324','102430140234'].map(function(s){return s.split('').map(Number)}),queues:[[1,4,1,4],[4,2,3,0],[2,0,3,0]]};
// Sürümler yalnız renk ve arka plan değiştirir; çözüm sırası ve zorluk aynı kalır.
function paint(a){return a.map(function(c){return COLORS[c]})}LEVEL.lanes=LEVEL.lanes.map(paint);LEVEL.queues=LEVEL.queues.map(paint);
var SECONDS=59,TRIES=999,W=540,H=960;
var T={tr:{get:'İndir',install:'Ücretsiz indir',retry:'Tekrar dene',a:'Bunu',b:'çözebilir misin?',tip:'Öndekilerle aynı renk mekiğe dokun',full:'Park alanları doldu!',time:'Süre doldu!',left:' astronot geride kaldı. Oyunu indir, hepsini uzaya çıkar!',win:'Başardın!',winSub:'Seni 1.000 uzay bulmacası daha bekliyor.'},
en:{get:'Install',install:'Download free',retry:'Try again',a:'Can you',b:'solve this?',tip:'Tap the shuttle that matches the front crew',full:'Out of space!',time:'Time\'s up!',left:' astronauts left behind. Get the game and launch them all!',win:'You did it!',winSub:'1,000 more space puzzles are waiting.'}}[LANG]||window.GAME_TEXT;
var $=function(i){return document.getElementById(i)},cv=$('c'),x=cv.getContext('2d'),S=1,ox=0,oy=0,dpr=1;
var img={},names=['bg.jpg','pad_base.png','flame.png'];COLORS.forEach(function(c){names.push('ship_'+c+'.png','astro_'+c+'.png')});
var g,vis,queue,busy,time,started,over,tries=TRIES,last=0,fx,buffered,shake;
$('get').textContent=T.get;$('install').textContent=T.install;$('retry').textContent=T.retry;

function exit(){window.__exits=(window.__exits||0)+1;if(window.ExitApi&&ExitApi.exit)ExitApi.exit();else if(window.mraid&&mraid.open)mraid.open()}
$('get').onclick=exit;$('install').onclick=exit;
// Tekrar hakkı bitince kartın tamamı mağazaya götürür (yanlışlıkla dokunmaya karşı kısa gecikmeyle).
var cardAt=0;$('box').onclick=function(e){if(e.target.id!=='install'&&cardAt&&Date.now()>cardAt)exit()};
$('retry').onclick=function(e){e.stopPropagation();tries--;reset()};

function reset(){g=newGame(LEVEL);vis={lanes:LEVEL.lanes.map(function(a){return a.slice()}),slide:[0,0,0,0],qs:LEVEL.queues.map(function(a){return a.slice()}),pads:[null,null,null]};
 queue=[];fx=[];busy=0;time=SECONDS;started=false;over=false;buffered=-1;shake=[0,0,0];$('end').className=''}

// Ses: yalnızca ilk dokunuştan sonra açılır (Google kuralı).
var ac;function tone(f0,f1,d,v){if(!ac)return;var o=ac.createOscillator(),a=ac.createGain(),t=ac.currentTime;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+d);a.gain.setValueAtTime(v,t);a.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(a);a.connect(ac.destination);o.start(t);o.stop(t+d)}
function chord(n){n.forEach(function(f,i){setTimeout(function(){tone(f,f,.3,.12)},i*120)})}

var padX=[115,270,425],laneX=[90,210,330,450];
function Y(){return{front:H*.40,pad:H*.585,card:H*.665,head:H*.775}}
function tap(q){if(over)return;if(!started){started=true;try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();ac.resume()}catch(e){}}
 if(busy||queue.length){buffered=q;return}
 if(!canSend(g,q)){shake[q]=1;tone(200,140,.14,.12);return}
 queue=send(g,q);next()}
function tween(d,step,done){busy++;fx.push({t:0,d:d,step:step,done:function(){busy--;if(done)done()}})}
function next(){var e=queue.shift(),y=Y();
 if(!e){if(won(g)&&!over)finish('win');else if(lost(g)&&!over)finish('full');else if(buffered>=0&&!over){var b=buffered;buffered=-1;tap(b)}return}
 if(e.t==='park'){vis.qs[e.q].shift();var s={c:e.c,s:0,x:90+e.q*180,y:y.head,k:1.15};vis.pads[e.p]=s;var sx=s.x,sy=s.y;tone(300,700,.16,.1);
  tween(.24,function(t){t=t*(2-t);s.x=sx+(padX[e.p]-sx)*t;s.y=sy+(y.pad-sy)*t;s.k=1.15-.15*t},next)}
 else if(e.t==='board'){var p=vis.pads[e.p];vis.lanes[e.l].shift();vis.slide[e.l]=1;var a={c:e.c,x:laneX[e.l],y:y.front};
  var ax=a.x;tone(720,980,.09,.07);fx.push({t:0,d:.2,step:function(t){a.x=ax+(p.x-ax)*t;a.y=y.front+(y.pad-40-y.front)*t-30*Math.sin(t*Math.PI);crew(a.c,a.x,a.y,1-.45*t)},done:function(){p.s++}});
  tween(.085,function(){},next)}
 else{var r=vis.pads[e.p];tween(.2,function(){},function(){tone(180,1000,.5,.14);vis.pads[e.p]=null;r.fire=1;var ry=r.y;fx.push({t:0,d:.55,step:function(t){r.y=ry-t*t*H*.9;ship(r)},done:function(){}});next()})}}
function finish(k){over=true;window.__result=k;if(k==='win')chord([523,659,784,1047]);else chord([392,330,262]);
 var left=0;g.lanes.forEach(function(l){left+=l.length});
 setTimeout(function(){$('face').src=k==='win'?'astro_happy.png':'astro_sad.png';$('title').textContent=k==='win'?T.win:k==='time'?T.time:T.full;$('sub').textContent=k==='win'?T.winSub:left+T.left;
  cardAt=tries>1&&k!=='win'?0:Date.now()+800;$('retry').style.display=k!=='win'&&tries>1?'inline-block':'none';$('end').className='on '+(k==='win'?'win':'')},650)}

function rr(a,b,w,h,r){x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath()}
function txt(s,a,b,z,c,al){x.font='800 '+z+'px Nova,sans-serif';x.textAlign=al||'center';x.textBaseline='middle';x.fillStyle=c;x.fillText(s,a,b)}
function crew(c,a,b,k){var h=72*k,w=h*204/264;x.drawImage(img['astro_'+c+'.png'],a-w/2,b-h/2,w,h)}
function ship(s){var h=118*s.k,w=h*330/510;if(s.fire)x.drawImage(img['flame.png'],s.x-22,s.y+h*.02,44,56);x.drawImage(img['ship_'+s.c+'.png'],s.x-w/2,s.y-h*.78,w,h)}
function draw(dt){var y=Y(),i,j;x.setTransform(dpr,0,0,dpr,0,0);var cw=innerWidth,ch=innerHeight,b=img['bg.jpg'],bs=Math.max(cw/b.width,ch/b.height);
 x.drawImage(b,(cw-b.width*bs)/2,(ch-b.height*bs)/2,b.width*bs,b.height*bs);x.fillStyle='rgba(20,12,60,.45)';x.fillRect(0,0,cw,ch);
 x.setTransform(dpr*S,0,0,dpr*S,ox*dpr,oy*dpr);
 txt(T.a,24,36,30,'#fff','left');txt(T.b,24,70,30,'#ffd34f','left');
 var sec=Math.ceil(time);rr(228+W*.1,22,88,40,20);x.fillStyle='#15133a';x.fill();txt('0:'+(sec<10?'0':'')+sec,272+W*.1,43,24,sec<=10?'#ff6b7f':'#fff');
 // kuyruklar
 for(i=0;i<4;i++){rr(laneX[i]-50,104,100,y.front-104+46,40);x.fillStyle='rgba(60,46,150,.55)';x.fill();x.lineWidth=2;x.strokeStyle='rgba(127,227,255,.35)';x.stroke();
  vis.slide[i]=Math.max(0,vis.slide[i]-dt*9);var l=vis.lanes[i],gap=(y.front-166)/5;for(j=Math.min(l.length,6)-1;j>=0;j--){x.globalAlpha=1;var d=j+vis.slide[i];crew(l[j],laneX[i],y.front-d*gap,1-.06*d)}
  if(l.length>6)txt('+'+(l.length-6),laneX[i],118,16,'#cbc6f2')}
 // parklar
 for(i=0;i<3;i++){x.drawImage(img['pad_base.png'],padX[i]-66,y.pad-38,132,92);var s=vis.pads[i];if(s)ship(s);
  if(s&&Math.abs(s.x-padX[i])<1){rr(padX[i]-28,y.pad+26,56,24,12);x.fillStyle='#15133a';x.fill();txt(s.s+'/4',padX[i],y.pad+39,17,'#fff')}}
 // hangar
 for(i=0;i<3;i++){shake[i]=Math.max(0,shake[i]-dt*3);var cx=90+i*180+Math.sin(shake[i]*30)*6*shake[i],q=vis.qs[i];rr(cx-84,y.card,168,H-y.card-12,24);x.fillStyle='rgba(21,19,58,.88)';x.fill();x.strokeStyle='rgba(122,77,255,.7)';x.stroke();
  if(q.length)ship({c:q[0],x:cx,y:y.head+22,k:1.15});else txt('✓',cx,y.head,40,'#6fe08a');
  for(j=1;j<q.length;j++){ship({c:q[j],x:cx+(j-(q.length)/2)*48,y:H*.94,k:.5})}}
 // ipucu: yalnız ilk dokunuşa kadar
 if(!started&&!over){var p=Math.sin(Date.now()/180);var ty=Math.max(y.pad-138,y.front+52);rr(30,ty,480,56,28);x.fillStyle='#ffd34f';x.fill();txt(T.tip,270,ty+29,LANG==='tr'?23:20,'#2a1c54');
  x.lineWidth=5;x.strokeStyle='#ffd34f';x.beginPath();x.arc(90,y.head-18,66+p*5,0,7);x.stroke()}
 var now=fx;fx=[];now.forEach(function(f){f.t+=dt;var t=Math.min(1,f.t/f.d);f.step(t);if(t>=1)f.done();else fx.push(f)})}
function frame(now){var dt=Math.min(.05,(now-last)/1000||0);last=now;
 if(started&&!over&&!won(g)){time=Math.max(0,time-dt);if(time<=0){queue=[];buffered=-1;finish('time')}}
 draw(dt);requestAnimationFrame(frame)}
function size(){dpr=Math.min(2,window.devicePixelRatio||1);var w=innerWidth,h=innerHeight;cv.width=w*dpr;cv.height=h*dpr;
 H=Math.max(800,Math.min(1170,W*h/w));S=Math.min(w/W,h/H);ox=(w-W*S)/2;oy=(h-H*S)/2;
 var r=document.documentElement.style;r.setProperty('--u',S+'px');r.setProperty('--w',460*S+'px');
 var b=$('get').style;b.left=ox+392*S+'px';b.top=oy+20*S+'px';b.width=132*S+'px';b.height=44*S+'px';b.fontSize=22*S+'px'}
cv.addEventListener('pointerdown',function(e){var a=(e.clientX-ox)/S,b=(e.clientY-oy)/S;if(b>=Y().card-10&&a>=0&&a<W)tap(Math.min(2,Math.floor(a/180)))});
addEventListener('resize',size);
var wait=names.length;names.forEach(function(n){var m=new Image();m.onload=m.onerror=function(){if(!--wait){size();reset();requestAnimationFrame(frame)}};m.src=n;img[n]=m});
window.__state=function(){return{time:time,over:over,busy:busy+queue.length,left:g.lanes.map(function(l){return l.length})}};
})();
