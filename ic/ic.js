(function(){
  function toast(m){var t=document.getElementById('toast');if(!t)return;t.textContent=m;t.classList.add('show');setTimeout(function(){t.classList.remove('show')},1800)}
  async function start(){
    var API=window.StafforaAPI;
    API.readToken();
    var root=document.getElementById('icRoot');
    if(!API.getToken()){
      root.innerHTML='<p style="color:#8994b2">Weiterleitung zu Discord …</p>';
      API.login(location.href);
      return;
    }
    try{
      var me=await API.me();
      var u=me.user||me;
      root.innerHTML='<p>Logged in as <b>'+ (u.username||u.id||me.username||me.id) +'</b></p><p style="color:#8994b2">Open Dashboard for full settings.</p><a class="btn btn-primary" href="/dashboard/">Dashboard</a>';
    }catch(e){
      try{API.logout();}catch(x){}
      root.innerHTML='<p style="color:#8994b2">Weiterleitung zu Discord …</p>';
      API.login(location.href);
    }
  }
  document.addEventListener('DOMContentLoaded',function(){
    if(window.StafforaGate) window.start();
    else start();
  });
})();
