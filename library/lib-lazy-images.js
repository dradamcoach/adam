/* ADAM — تحميل صور المكتبة عند الحاجة فقط: البعيد يتشال منه src ويرجع لما يقرب */
(function(){
  if(window.__libImgLazy) return; window.__libImgLazy = true;
  var seen = new WeakSet();
  function imgOf(card){ return card.querySelector('.ex-shot img'); }
  function unload(card){ var i=imgOf(card); if(!i) return; var s=i.getAttribute('src'); if(s){ i.setAttribute('data-src', s); i.removeAttribute('src'); } }
  function load(card){ var i=imgOf(card); if(!i) return; var s=i.getAttribute('data-src'); if(s){ i.setAttribute('src', s); i.removeAttribute('data-src'); } }
  var io = new IntersectionObserver(function(entries){
    for(var k=0;k<entries.length;k++){ var e=entries[k]; if(e.isIntersecting) load(e.target); else unload(e.target); }
  }, {root:null, rootMargin:'250% 0px 250% 0px', threshold:0});
  function attach(root){
    var cards = (root||document).querySelectorAll('.ex-card');
    for(var k=0;k<cards.length;k++){ if(!seen.has(cards[k])){ seen.add(cards[k]); io.observe(cards[k]); } }
  }
  function boot(){
    var grid=document.getElementById('lib-grid');
    if(!grid) return setTimeout(boot, 400);
    attach(grid);
    new MutationObserver(function(){ attach(grid); }).observe(grid,{childList:true,subtree:true});
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
