(function(){
  var COLORS=['#0E6B63','#1F4E9C','#8A2D5B','#B4531A','#2E3440'];
  var SAMPLE={
    name:'Aarti Sharma', role:'BSc IT Student', phone:'98200 00000', city:'Mumbai', email:'aarti@example.com',
    summary:'Final year IT student jise web development aur data entry mein interest hai. Sikhne ke liye hamesha taiyaar.',
    edu:[{a:'BSc Information Technology',b:'Shri G.P.M. Degree College',c:'2024 - 2027'},{a:'HSC (Science)',b:'Mumbai Board',c:'2024'}],
    work:[{a:'Mobile App Usage Survey',b:'20 sawalon ka survey banaya aur urban vs rural youth ka data analyse kiya.'}],
    skills:'MS Excel, HTML, Python (basic), Canva, Typing',
    langs:'Hindi, Marathi, English',
    accent:COLORS[0], tpl:'simple'
  };
  var EMPTY={name:'',role:'',phone:'',city:'',email:'',summary:'',edu:[{a:'',b:'',c:''}],work:[{a:'',b:''}],skills:'',langs:'',accent:COLORS[0],tpl:'simple'};
  var KEY='resume-banao-v1';
  var S=clone(SAMPLE);

  try{ var raw=localStorage.getItem(KEY); if(raw){ var p=JSON.parse(raw); if(p&&p.edu&&p.work) S=p; } }catch(e){}

  function clone(o){return JSON.parse(JSON.stringify(o));}
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function save(){ try{ localStorage.setItem(KEY,JSON.stringify(S)); }catch(e){} }
  function $(id){return document.getElementById(id);}
  function split(s){return String(s||'').split(',').map(function(x){return x.trim();}).filter(Boolean);}

  // simple fields
  var simple=document.querySelectorAll('[data-k]');
  function fillSimple(){
    simple.forEach(function(el){ var k=el.getAttribute('data-k'); el.value=S[k]||''; });
  }
  simple.forEach(function(el){
    el.addEventListener('input',function(){ S[el.getAttribute('data-k')]=el.value; render(); });
  });

  // lists
  function listHTML(kind,items){
    return items.map(function(it,i){
      if(kind==='edu'){
        return '<div class="item">'+
          '<label>Course ya degree</label><input type="text" data-l="edu" data-i="'+i+'" data-f="a" value="'+esc(it.a)+'">'+
          '<div class="row2"><div><label>College ya school</label><input type="text" data-l="edu" data-i="'+i+'" data-f="b" value="'+esc(it.b)+'"></div>'+
          '<div><label>Saal</label><input type="text" data-l="edu" data-i="'+i+'" data-f="c" value="'+esc(it.c)+'"></div></div>'+
          '<p style="margin:8px 0 0"><button type="button" class="btn small danger" data-del="edu" data-i="'+i+'">Hatao</button></p></div>';
      }
      return '<div class="item">'+
        '<label>Project ya kaam ka naam</label><input type="text" data-l="work" data-i="'+i+'" data-f="a" value="'+esc(it.a)+'">'+
        '<label>Kya kiya</label><textarea data-l="work" data-i="'+i+'" data-f="b">'+esc(it.b)+'</textarea>'+
        '<p style="margin:8px 0 0"><button type="button" class="btn small danger" data-del="work" data-i="'+i+'">Hatao</button></p></div>';
    }).join('');
  }
  function buildLists(){
    $('eduList').innerHTML=listHTML('edu',S.edu);
    $('workList').innerHTML=listHTML('work',S.work);
  }
  document.addEventListener('input',function(e){
    var t=e.target; if(!t.getAttribute||!t.getAttribute('data-l')) return;
    S[t.getAttribute('data-l')][+t.getAttribute('data-i')][t.getAttribute('data-f')]=t.value; render();
  });
  document.addEventListener('click',function(e){
    var b=e.target.closest&&e.target.closest('[data-del]'); if(!b) return;
    var k=b.getAttribute('data-del'); S[k].splice(+b.getAttribute('data-i'),1); buildLists(); render();
  });
  $('addEdu').onclick=function(){S.edu.push({a:'',b:'',c:''});buildLists();render();};
  $('addWork').onclick=function(){S.work.push({a:'',b:''});buildLists();render();};

  // design
  function buildSwatches(){
    $('swatches').innerHTML=COLORS.map(function(c){
      return '<button type="button" style="background:'+c+'" data-c="'+c+'" aria-label="Rang '+c+'" aria-pressed="'+(S.accent===c)+'"></button>';
    }).join('');
  }
  $('swatches').addEventListener('click',function(e){
    var b=e.target.closest('[data-c]'); if(!b) return; S.accent=b.getAttribute('data-c'); buildSwatches(); render();
  });
  $('tplSeg').addEventListener('click',function(e){
    var b=e.target.closest('[data-tpl]'); if(!b) return; S.tpl=b.getAttribute('data-tpl'); syncTpl(); render();
  });
  function syncTpl(){
    document.querySelectorAll('#tplSeg button').forEach(function(b){
    b.setAttribute('aria-pressed',String(b.getAttribute('data-tpl')===S.tpl));
    });
  }

  // render resume
  function render(){
    var sh=$('sheet');
    sh.className=S.tpl; sh.style.setProperty('--ac',S.accent);
    var skills=split(S.skills), langs=split(S.langs);
    var contact=[S.phone,S.email,S.city].filter(Boolean);
    var edu=S.edu.filter(function(x){return x.a||x.b||x.c;}).map(function(x){
      return '<div class="entry"><b>'+esc(x.a)+'</b><span>'+esc([x.b,x.c].filter(Boolean).join(' | '))+'</span></div>';
    }).join('');
    var work=S.work.filter(function(x){return x.a||x.b;}).map(function(x){
      return '<div class="entry"><b>'+esc(x.a)+'</b><p>'+esc(x.b)+'</p></div>';
    }).join('');
    var chips=function(a){return '<div class="chips">'+a.map(function(s){return '<i>'+esc(s)+'</i>';}).join('')+'</div>';};
    var sec=function(t,h){return h?'<div class="sec"><h2>'+t+'</h2>'+h+'</div>':'';};
    var name=esc(S.name||'Aapka Naam'), role=S.role?'<div class="rl">'+esc(S.role)+'</div>':'';
    var html;
    if(S.tpl==='sidebar'){
      html='<div class="wrap"><aside><div class="sec"><div class="nm">'+name+'</div>'+role+'</div>'+
        sec('SAMPARK',contact.length?'<div class="ct">'+contact.map(function(c){return '<div>'+esc(c)+'</div>';}).join('')+'</div>':'')+
        sec('SKILLS',skills.length?chips(skills):'')+
        sec('LANGUAGES',langs.length?chips(langs):'')+
        '</aside><div class="mainc">'+
        sec('PROFILE',S.summary?'<div>'+esc(S.summary)+'</div>':'')+
        sec('PADHAI',edu)+sec('PROJECTS / EXPERIENCE',work)+'</div></div>';
    }else{
      html='<div class="wrap"><div class="head"><div class="nm">'+name+'</div>'+role+
        (contact.length?'<div class="ct">'+contact.map(esc).join(' &nbsp;|&nbsp; ')+'</div>':'')+'</div>'+
        sec('PROFILE',S.summary?'<div>'+esc(S.summary)+'</div>':'')+
        sec('PADHAI',edu)+sec('PROJECTS / EXPERIENCE',work)+
        sec('SKILLS',skills.length?chips(skills):'')+sec('LANGUAGES',langs.length?chips(langs):'')+'</div>';
    }
    sh.innerHTML=html;
    fit(); save();
  }

  // scale preview to container
  function fit(){
    var stage=$('stage'), sc=$('scaler'), sh=$('sheet');
    if(stage.offsetParent===null){return;}
    var w=stage.clientWidth, k=Math.min(1,w/794);
    sc.style.width='794px';
    sc.style.transform='scale('+k+')';
    stage.style.height=(sh.offsetHeight*k)+'px';
  }
  window.addEventListener('resize',fit);
  if(window.ResizeObserver){ new ResizeObserver(fit).observe($('stage')); }

  // tabs
  function view(v){
    document.body.setAttribute('data-view',v);
    $('tabForm').setAttribute('aria-selected',String(v==='form'));
    $('tabPrev').setAttribute('aria-selected',String(v==='preview'));
    if(v==='preview'){ setTimeout(fit,0); window.scrollTo(0,0); }
  }
  $('tabForm').onclick=function(){view('form');};
  $('tabPrev').onclick=function(){view('preview');};

  $('printBtn').onclick=function(){ try{window.print();}catch(e){} };
  $('clearAll').onclick=function(){
    if(!confirm('Sab kuch hat jayega. Naya resume shuru karein?')) return;
    var keep={accent:S.accent,tpl:S.tpl}; S=clone(EMPTY); S.accent=keep.accent; S.tpl=keep.tpl;
    fillSimple(); buildLists(); render();
  };

  fillSimple(); buildLists(); buildSwatches(); syncTpl(); render();
})();