/* ADAM — تحميل صور المكتبة عند الحاجة فقط: البعيد يتشال منه src ويرجع لما يقرب */
(function(){
  if(window.__libImgLazy) return; window.__libImgLazy = true;
  var seen = new WeakSet();
  function imgOf(card){ return card.querySelector('.ex-shot img'); }
  function unload(card){ var i=imgOf(card); if(!i) return; var s=i.getAttribute('src'); if(s){ i.setAttribute('data-src', s); i.removeAttribute('src'); } }
  function load(card){ var i=imgOf(card); if(!i) return; var s=i.getAttribute('data-src'); if(s){ i.setAttribute('src', s); i.removeAttribute('data-src'); } }
  var io = new IntersectionObserver(function(entries){
    for(var k=0;k<entries.length;k++){ var e=entries[k]; if(e.isIntersecting) load(e.target); }
  }, {root:null, rootMargin:'50% 0px 50% 0px', threshold:0});
  function attach(root){
    var cards = (root||document).querySelectorAll('.ex-card');
    for(var k=0;k<cards.length;k++){ if(!seen.has(cards[k])){ seen.add(cards[k]); io.observe(cards[k]); } }
  }
  function sweep(){
    var vh = window.innerHeight || 800; var lim = vh * 0.5;
    var cards = document.querySelectorAll('.ex-card');
    for(var k=0;k<cards.length;k++){
      var i = cards[k].querySelector('.ex-shot img');
      if(!i || !i.getAttribute('src')) continue;
      var b = cards[k].getBoundingClientRect();
      if(b.bottom < -lim || b.top > vh + lim) unload(cards[k]);
    }
  }
  var timer = null;
  function onScroll(){ if(timer) return; timer = setTimeout(function(){ timer = null; sweep(); }, 120); }
  function boot(){
    var grid = document.getElementById('lib-grid');
    if(!grid) return setTimeout(boot, 400);
    attach(grid);
    new MutationObserver(function(){ attach(grid); }).observe(grid, {childList:true, subtree:true});
    window.addEventListener('scroll', onScroll, {passive:true});
    sweep();
  }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
