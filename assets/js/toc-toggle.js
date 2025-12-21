document.addEventListener('DOMContentLoaded', function(){
  // Initialize all Materialize sidenavs
  if(typeof M !== 'undefined' && M.Sidenav){
    var elems = document.querySelectorAll('.sidenav');
    M.Sidenav.init(elems, {edge: 'left'});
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
      try{ document.body.classList.add('toc-collapsed'); }catch(e){}
      if(btn) btn.setAttribute('aria-pressed','true');
      if(icon) icon.textContent = 'chevron_right';
    } else {
      sidenav.classList.remove('collapsed');
      content.classList.remove('sidenav-collapsed');
      try{ document.body.classList.remove('toc-collapsed'); }catch(e){}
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
