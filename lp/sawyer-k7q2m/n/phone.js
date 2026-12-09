// 핸드폰판: 이미지는 영화/폴더별 묶음(m.js)에서 꺼내 쓰고, 노트 내용은 처음 열 때 한 번 불러와요.
(function(){
  var MEDIA={},LOADING={},PEND=new Map(),CH=window.__CHUNKS||{};
  var BASE=decodeURIComponent(new URL('.',location.href).pathname);
  window.__M=function(m){
    for(var k in m){if(m[k]!==0){MEDIA[k]=m[k];if(k.indexOf('/stills/')>0){var t=k.replace('/stills/','/thumbs/');if(!MEDIA[t])MEDIA[t]=m[k]}}}
    for(var k2 in m){if(m[k2]===0){var s=k2.replace('/thumbs/','/stills/');if(MEDIA[s])MEDIA[k2]=MEDIA[s]}}
    flush();
  };
  function rel(u){try{if(!u||/^(data|blob):/.test(u))return null;var a=new URL(u,location.href);if(a.origin!==location.origin)return null;var p=decodeURIComponent(a.pathname);if(p.indexOf(BASE)===0)p=p.slice(BASE.length);return p.normalize('NFC')}catch(e){return null}}
  function chunkOf(p){var CF=window.__CHUNKF||{};if(CF[p])return CF[p];var d=p.replace(/\/[^\/]*$/,'').replace(/\/(stills|thumbs)$/,'');return CH[d]||null}
  function apply(el,attr,p){var v=MEDIA[p];if(!v)return;if(attr==='src'){if(el.getAttribute('src')!==v)el.setAttribute('src',v)}else{el.style.backgroundImage='url("'+v+'")'}}
  function want(el,attr,p){if(MEDIA[p]){apply(el,attr,p);return}var c=chunkOf(p);if(!c)return;
    if(!PEND.has(p))PEND.set(p,[]);PEND.get(p).push([el,attr]);
    if(!LOADING[c]){LOADING[c]=1;var s=document.createElement('script');s.src=c;document.head.appendChild(s)}}
  function flush(){PEND.forEach(function(arr,p){if(MEDIA[p]){arr.forEach(function(x){apply(x[0],x[1],p)});PEND.delete(p)}})}
  function chk(img){var s=img.getAttribute('src');if(!s||/^(data|blob):/.test(s))return;var p=rel(s);if(p)want(img,'src',p)}
  function bg(el){var b=el.style&&el.style.backgroundImage;if(!b||b.indexOf('url(')<0)return;var m=/url\(["']?([^"')]+)["']?\)/.exec(b);if(!m||/^data:/.test(m[1]))return;var p=rel(m[1]);if(p)want(el,'bg',p)}
  function scan(el){if(el.nodeType!==1)return;if(el.tagName==='IMG')chk(el);else bg(el);if(el.querySelectorAll){el.querySelectorAll('img').forEach(chk);el.querySelectorAll('[style*="url("]').forEach(bg)}}
  new MutationObserver(function(ms){ms.forEach(function(m){if(m.type==='childList')m.addedNodes.forEach(scan);else if(m.attributeName==='src'&&m.target.tagName==='IMG')chk(m.target);else if(m.attributeName==='style')bg(m.target)})})
    .observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['src','style']});
  // 노트 내용 불러오기 (맥에서 저장한 최신 내용)
  window.addEventListener('load',function(){setTimeout(function(){
    var d=window.__PHONE_DATA;if(!d||typeof svImport!=='function')return;var done=null;
    try{done=localStorage.getItem('phoneImported')}catch(e){}
    if(done===d.exported)return;
    try{svImport(d);try{localStorage.setItem('phoneImported',d.exported)}catch(e){}}catch(e){console.warn('import',e)}
  },400)});
})();
// 핸드폰 화면: 노트 슬라이드를 화면 너비로, 누르면 발표 화면으로
(function(){
  var narrow=function(){return innerWidth<=820};
  function fit(){var s=document.getElementById('side');if(!s||!narrow())return;var w=Math.min(innerWidth,820)-32;s.style.setProperty('--thW',w+'px');s.style.setProperty('--thS',(w/1920).toFixed(5))}
  function key(k){document.dispatchEvent(new KeyboardEvent('keydown',{key:k,bubbles:true}));window.dispatchEvent(new KeyboardEvent('keydown',{key:k,bubbles:true}))}
  function decoratePresent(ov){if(ov.__ph)return;ov.__ph=1;ov.style.cursor='auto';
    var b=document.createElement('button');b.textContent='닫기';b.className='phclose';b.onclick=function(e){e.stopPropagation();key('Escape');var p=document.querySelector('.present');if(p)p.remove()};ov.appendChild(b);
    var x0=null,y0=null;ov.addEventListener('touchstart',function(e){x0=e.touches[0].clientX;y0=e.touches[0].clientY},{passive:true});
    ov.addEventListener('touchend',function(e){if(x0==null)return;var dx=e.changedTouches[0].clientX-x0,dy=e.changedTouches[0].clientY-y0;if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)){e.preventDefault();key(dx<0?'ArrowRight':'ArrowLeft')}x0=null},{passive:false});
  }
  new MutationObserver(function(){fit();var p=document.querySelector('.present');if(p)decoratePresent(p)}).observe(document.documentElement,{childList:true,subtree:true});
  addEventListener('resize',function(){fit();var p=document.querySelector('.present');if(p)key('_resize')});
  document.addEventListener('click',function(e){if(!narrow())return;var t=e.target.closest&&e.target.closest('#side .thumb');if(!t||e.target.closest('.tacts'))return;setTimeout(function(){var b=document.getElementById('pres');if(b)b.click()},60)});
})();
