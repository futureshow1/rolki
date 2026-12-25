/* Rolki Wiadomości FutureShow: pasek „W rolkach” + odtwarzacz pełnoekranowy z udostępnianiem.
   Strona wydania: <div class="rolki-slot" data-id="RRRR-MM-DD-rano|wieczor"></div>  → rolki tego wydania.
   Strona główna:  <div class="rolki-slot" data-id="najnowsze"></div>             → wszystkie rolki z index.json, od najnowszych.
   Link do konkretnej rolki: <adres strony>#rolka=<zestaw>/<rolka> (otwiera ją od razu). Brak rolek = nic się nie pokazuje. */
(function(){
var slot=document.querySelector('.rolki-slot');if(!slot)return;
var ROOT=(document.currentScript&&document.currentScript.src||'/rolki/rolki.js').replace(/rolki\.js.*$/,'');
var id=slot.getAttribute('data-id'),home=id==='najnowsze';
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function mmss(s){s=Math.round(s);return Math.floor(s/60)+':'+('0'+s%60).slice(-2)}
function pl(n){return n+' '+(n===1?'rolka':(n%10>=2&&n%10<=4&&(n%100<10||n%100>=20))?'rolki':'rolek')}
function krotko(c){var m=c.cid.match(/^\d{4}-(\d\d)-(\d\d)-(.+)$/);if(!m)return c.label;var r=m[3]==='rano'?'rano':m[3]==='wieczor'?'wieczór':(c.label.split('· ')[1]||m[3]);return (+m[2])+'.'+m[1]+' '+r}
function json(u){return fetch(u,{cache:'no-cache'}).then(function(r){return r.ok?r.json():null})}
function flat(sets){var R=[];sets.forEach(function(c){c.items.forEach(function(it){R.push({cid:c.id,label:krotko({cid:c.id,label:c.label||c.id}),id:it.id,title:it.title,dur:it.dur,base:ROOT+c.id+'/'})})});return R}
(home?json(ROOT+'index.json'):json(ROOT+id+'/rolki.json').then(function(c){return c?[{id:id,label:c.label,items:c.items}]:null})).then(function(sets){
 if(!sets||!sets.length)return;var R=flat(sets);if(!R.length)return;
 var l=document.createElement('link');l.rel='stylesheet';l.href=ROOT+'rolki.css';document.head.appendChild(l);
 var t='';R.forEach(function(it,i){t+='<button type="button" class="reel" data-i="'+i+'" aria-label="Rolka: '+esc(it.title)+', '+mmss(it.dur)+'"><img src="'+it.base+it.id+'.jpg" alt="" loading="lazy" width="360" height="640">'+(home?'<span class="reel__k">'+esc(it.label)+'</span>':'')+'<span class="reel__d">'+mmss(it.dur)+'</span><span class="reel__p"></span><span class="reel__t">'+esc(it.title)+'</span></button>'});
 slot.innerHTML='<section class="reels'+(home?' reels--home':'')+'" aria-label="Wiadomości w rolkach"><div class="reels__head"><h3>'+(home?'Wiadomości w rolkach':'W rolkach')+'</h3><small>'+(home?pl(R.length)+' z ostatnich dni · <a href="/wiadomosci/">wszystkie wydania →</a><span class="reels__arr"><button type="button" data-d="-1" aria-label="Przewiń w lewo">‹</button><button type="button" data-d="1" aria-label="Przewiń w prawo">›</button></span>':R.length+' × do minuty · lektor AI')+'</small></div><div class="reels__row">'+t+'</div></section>';
 var rv=document.createElement('div');rv.className='rv';rv.hidden=true;rv.setAttribute('role','dialog');rv.setAttribute('aria-modal','true');rv.setAttribute('aria-label','Odtwarzacz rolek');
 rv.innerHTML='<div class="rv__box"><span class="rv__n"></span><span class="rv__line"><b></b></span><button type="button" class="rv__x" aria-label="Zamknij">×</button>'+
  '<video playsinline preload="none"></video><span class="rv__ico"></span><span class="rv__tap rv__tap--l"></span><span class="rv__tap rv__tap--r"></span>'+
  '<button type="button" class="rv__sh" aria-label="Udostępnij rolkę"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M14 4l7 7-7 7v-4.1c-5 0-8.5 1.6-11 5.1 1-5 4-10 11-11V4z"/></svg><span>Udostępnij</span></button>'+
  '<div class="rv__menu" hidden><b>Udostępnij rolkę</b><button type="button" data-s="copy">Kopiuj link</button><a data-s="fb" target="_blank" rel="noopener">Facebook</a><a data-s="wa" target="_blank" rel="noopener">WhatsApp</a><a data-s="x" target="_blank" rel="noopener">X</a><span class="rv__ok" hidden>Skopiowano link</span></div>'+
  '<button type="button" class="rv__nav rv__prev" aria-label="Poprzednia">‹</button><button type="button" class="rv__nav rv__next" aria-label="Następna">›</button></div>';
 document.body.appendChild(rv);
 var v=rv.querySelector('video'),line=rv.querySelector('.rv__line b'),num=rv.querySelector('.rv__n'),ico=rv.querySelector('.rv__ico'),menu=rv.querySelector('.rv__menu'),cur=0,last=null;
 function link(it){return location.origin+location.pathname+'#rolka='+it.cid+'/'+it.id}
 function go(i){if(i<0)i=0;if(i>=R.length){close();return}cur=i;menu.hidden=true;line.style.width='0';num.textContent=(i+1)+' / '+R.length+(home?' · '+R[i].label:'');
  v.poster=R[i].base+R[i].id+'.jpg';v.src=R[i].base+R[i].id+'.mp4';v.play().catch(function(){ico.classList.add('on')})}
 function open(i){last=document.activeElement;rv.hidden=false;document.documentElement.style.overflow='hidden';var a=document.querySelector('.player audio,#bbAudio');if(a&&!a.paused)a.pause();go(i);rv.querySelector('.rv__x').focus()}
 function close(){v.pause();v.removeAttribute('src');v.load();rv.hidden=true;menu.hidden=true;document.documentElement.style.overflow='';
  if(/^#rolka=/.test(location.hash))history.replaceState(null,'',location.pathname+location.search);if(last)last.focus()}
 function share(){var it=R[cur],u=link(it),tx=it.title+' · Wiadomości FutureShow';
  if(navigator.share&&matchMedia('(pointer:coarse)').matches){navigator.share({title:tx,text:tx,url:u}).catch(function(){});return}
  var e=encodeURIComponent;menu.querySelector('[data-s=fb]').href='https://www.facebook.com/sharer/sharer.php?u='+e(u);
  menu.querySelector('[data-s=wa]').href='https://wa.me/?text='+e(tx+' '+u);menu.querySelector('[data-s=x]').href='https://x.com/intent/post?text='+e(tx)+'&url='+e(u);
  menu.querySelector('.rv__ok').hidden=true;menu.hidden=!menu.hidden}
 menu.querySelector('[data-s=copy]').onclick=function(){var u=link(R[cur]),ok=menu.querySelector('.rv__ok');
  (navigator.clipboard?navigator.clipboard.writeText(u):Promise.reject()).then(function(){ok.hidden=false},function(){window.prompt('Skopiuj link:',u)})};
 rv.querySelector('.rv__sh').onclick=function(e){e.stopPropagation();share()};
 slot.querySelectorAll('.reels__arr button').forEach(function(b){b.onclick=function(){var row=slot.querySelector('.reels__row');row.scrollBy({left:+b.getAttribute('data-d')*row.clientWidth*.8,behavior:'smooth'})}});
 slot.querySelectorAll('.reel').forEach(function(b){b.onclick=function(){open(+b.getAttribute('data-i'))}});
 v.ontimeupdate=function(){if(v.duration)line.style.width=(v.currentTime/v.duration*100)+'%'};
 v.onended=function(){go(cur+1)};v.onplay=function(){ico.classList.remove('on')};v.onpause=function(){if(!rv.hidden&&!v.ended)ico.classList.add('on')};
 rv.querySelector('.rv__x').onclick=close;
 rv.querySelector('.rv__prev').onclick=function(){go(cur-1)};rv.querySelector('.rv__next').onclick=function(){go(cur+1)};
 rv.querySelector('.rv__tap--l').onclick=function(){go(cur-1)};rv.querySelector('.rv__tap--r').onclick=function(){go(cur+1)};
 v.onclick=function(){if(!menu.hidden){menu.hidden=true;return}v.paused?v.play():v.pause()};rv.onclick=function(e){if(e.target===rv)close()};
 document.addEventListener('keydown',function(e){if(rv.hidden)return;if(e.key==='Escape'){if(!menu.hidden)menu.hidden=true;else close()}else if(e.key==='ArrowRight'||e.key==='ArrowDown')go(cur+1);else if(e.key==='ArrowLeft'||e.key==='ArrowUp')go(cur-1);else if(e.key===' '&&e.target.tagName!=='BUTTON'){e.preventDefault();v.paused?v.play():v.pause()}});
 var y0=null;rv.addEventListener('touchstart',function(e){y0=e.touches[0].clientY},{passive:true});
 rv.addEventListener('touchend',function(e){if(y0===null||!menu.hidden)return;var d=e.changedTouches[0].clientY-y0;y0=null;if(d<-60)go(cur+1);else if(d>60)go(cur-1)},{passive:true});
 function fromHash(){var m=location.hash.match(/^#rolka=([^/]+)\/(.+)$/);if(!m)return;for(var i=0;i<R.length;i++)if(R[i].cid===m[1]&&R[i].id===m[2]){slot.scrollIntoView({block:'center'});open(i);return}}
 fromHash();addEventListener('hashchange',fromHash);
}).catch(function(){});
})();
