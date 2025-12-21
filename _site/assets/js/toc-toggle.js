document.addEventListener('DOMContentLoaded', function(){
  // Initialize all Materialize sidenavs
  if(typeof M !== 'undefined' && M.Sidenav){
    var elems = document.querySelectorAll('.sidenav');
    M.Sidenav.init(elems, {edge: 'left'});
    // Materialize may inject inline height styles (e.g. "calc(100% + 60px)" or "100%")
    // which conflict with our responsive CSS. Remove those inline heights so CSS wins.
    Array.prototype.forEach.call(elems, function(el){
      if(el.style){
        el.style.height = '';
        el.style.maxHeight = '';
      }
      // Also clear heights on inner containers that Materialize might set
      var inner = el.querySelector('.toc-container');
      if(inner && inner.style){ inner.style.height = ''; inner.style.maxHeight = ''; }
    });
    // Observe changes to sidenav subtree and clear any inline height styles that
    // Materialize or other scripts might add later (prevents race conditions).
    try{
      Array.prototype.forEach.call(elems, function(el){
        var mo = new MutationObserver(function(muts){
          muts.forEach(function(m){
            if(m.type === 'attributes' && m.attributeName === 'style'){
              if(el.style){ el.style.height = ''; el.style.maxHeight = ''; }
            }
            if(m.type === 'childList' || m.type === 'subtree'){
              // clear on known inner targets
              var inner = el.querySelector('.toc-container');
              if(inner && inner.style){ inner.style.height = ''; inner.style.maxHeight = ''; }
              // clear any wrappers Materialize inserts
              var wrappers = el.querySelectorAll('[style]');
              wrappers.forEach(function(w){ if(w.style){ w.style.height = ''; w.style.maxHeight = ''; } });
            }
          });
        });
        mo.observe(el, { attributes: true, attributeFilter: ['style'], childList: true, subtree: true });
      });
    }catch(e){ /* ignore if MutationObserver unsupported */ }
  }
});

// Desktop collapse/expand behaviour for fixed sidenav
(function(){
  var COLLAPSE_KEY = 'blog_toc_collapsed_desktop';
  var btn = document.getElementById('toc_toggle_btn');
  var icon = document.getElementById('toc_toggle_icon');
  var handle = document.getElementById('toc_handle');
  var sidenav = document.getElementById('slide-out');
  var content = document.querySelector('.content_with_sidebar');
  if(!sidenav || !content) return;

  function setCollapsed(collapsed){
    if(collapsed){
      // rely on CSS class to fully hide and move the sidenav off-screen
      sidenav.classList.add('collapsed');
      content.classList.add('sidenav-collapsed');
      // mark the document so header can respond to collapsed state
      try{ document.body.classList.add('toc-collapsed'); document.documentElement.classList.add('toc-collapsed'); }catch(e){}
      if(btn) btn.setAttribute('aria-pressed','true');
      if(icon) icon.textContent = 'chevron_right';
    } else {
      sidenav.classList.remove('collapsed');
      content.classList.remove('sidenav-collapsed');
      try{ document.body.classList.remove('toc-collapsed'); }catch(e){}
      try{ document.documentElement.classList.remove('toc-collapsed'); }catch(e){}
      if(btn) btn.setAttribute('aria-pressed','false');
      if(icon) icon.textContent = 'chevron_left';
    }
    try{ localStorage.setItem(COLLAPSE_KEY, collapsed? '1':'0'); }catch(e){}
  }

  // initialize from storage
  try{ var stored = localStorage.getItem(COLLAPSE_KEY); if(stored === '1') setCollapsed(true); }catch(e){}

  if(btn){
    btn.addEventListener('click', function(e){
      e.preventDefault();
      var isCollapsed = sidenav.classList.toggle('collapsed');
      setCollapsed(isCollapsed);
    });
  }
  // handle (desktop) toggles the same state
  if(handle){
    handle.addEventListener('click', function(e){
      e.preventDefault();
      var isCollapsed = sidenav.classList.toggle('collapsed');
      setCollapsed(isCollapsed);
    });
    // keyboard support
    handle.addEventListener('keydown', function(e){ if(e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handle.click(); } });
  }
})();
