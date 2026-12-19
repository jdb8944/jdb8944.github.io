// 맥 ↔ 핸드폰 실시간 동기화: 고친 내용을 Firestore(plans/<plan>/st)에 올리고, 다른 기기에서 고친 걸 받아 와요.
// 처음 저장소가 비어 있을 때는 맥(SYNC_SEED)만 채울 수 있어요.
(function(){
  'use strict';
  var CID = Math.random().toString(36).slice(2,10);
  var LAST = {};          // 단위별로 마지막으로 맞춘 내용의 해시
  var REMOTE = {};        // 단위별 원격 문서 {j,t,c}
  var DB = null, ASSETS = null, OWNER = false, READY = false, BUSY = false;
  var AMAP = {}; try { AMAP = JSON.parse(localStorage.getItem('syncAssetMap') || '{}'); } catch (e) {}
  var MAXJ = 200000; var PLAN = window.SYNC_PLAN || 'uz2ysulzvf2nn73dkgtl5pq5euef39bs'; var COLL = window.SYNC_COLL || 'st';

  function h(str){ var x = 2166136261 >>> 0; for (var i = 0; i < str.length; i++) { x ^= str.charCodeAt(i); x = Math.imul(x, 16777619) >>> 0; } return str.length.toString(36) + '.' + x.toString(36); }
  function lsGet(k, d){ try { var v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } }
  function lsSet(k, v){ try { localStorage.setItem(k, v); } catch (e) {} }
  function toast(m){ try { (window.wsToast || function(){})(m); } catch (e) {} }

  // ---------- 지금 이 기기의 내용 → 단위들 ----------
  function lpAll(){ try { return JSON.parse(localStorage.getItem('lightplot_clone_projects') || '[]'); } catch (e) { return []; } }
  function localUnits(){
    var U = {};
    (typeof PROJ !== 'undefined' ? PROJ : []).forEach(function(p){ U['p~' + p.id] = p; });
    try { (window.NOTE && NOTE.exportDocs() || []).forEach(function(d){ U['n~' + d.id] = d; }); } catch (e) {}
    lpAll().forEach(function(p){
      var meta = {}; for (var k in p) if (k !== 'scenes') meta[k] = p[k];
      meta.sceneIds = (p.scenes || []).map(function(s){ return s.id; });
      U['l~' + p.id] = meta;
      (p.scenes || []).forEach(function(s){ U['s~' + p.id + '~' + s.id] = s; });
    });
    if (typeof SKETCH !== 'undefined') Object.keys(SKETCH).forEach(function(pid){ U['k~' + pid] = SKETCH[pid]; });
    if (typeof BDALL !== 'undefined') {
      var by = {};
      Object.keys(BDALL).forEach(function(key){ var i = key.lastIndexOf('#'); var pid = key.slice(0, i); (by[pid] = by[pid] || {})[key.slice(i + 1)] = BDALL[key]; });
      Object.keys(by).forEach(function(pid){ U['b~' + pid] = by[pid]; });
    }
    var out = {}; Object.keys(U).forEach(function(k){ out[k] = JSON.stringify(U[k]); }); return out;
  }

  // ---------- 원격 단위들 → 이 기기에 넣기 ----------
  function applyUnits(map, removed){
    // map: key -> json string (적용할 것), removed: [key]
    var proj = (typeof PROJ !== 'undefined') ? PROJ : null, projCh = false;
    var lp = null, lpCh = false, notes = [], skCh = false, bdPuts = []; var delNotes = [];
    function lpLoad(){ if (!lp) lp = lpAll(); return lp; }
    function lpProj(id){ var a = lpLoad(); var p = a.find(function(x){ return x.id === id; }); if (!p) { p = { id: id, scenes: [] }; a.push(p); } return p; }
    Object.keys(map).forEach(function(key){
      var v; try { v = JSON.parse(map[key]); } catch (e) { return; }
      var t = key.split('~');
      if (t[0] === 'p' && proj) { var i = proj.findIndex(function(x){ return x.id === t[1]; }); if (i >= 0) proj[i] = v; else proj.push(v); projCh = true; }
      else if (t[0] === 'n') notes.push(v);
      else if (t[0] === 'l') { var p = lpProj(t[1]); var ids = v.sceneIds || []; for (var k in v) if (k !== 'sceneIds') p[k] = v[k];
        var have = {}; (p.scenes || []).forEach(function(s){ have[s.id] = s; }); p.scenes = ids.map(function(id){ return have[id] || { id: id, name: '', objects: [], room: { w: 6, h: 4 } }; }); lpCh = true; }
      else if (t[0] === 's') { var pp = lpProj(t[1]); var j = (pp.scenes || []).findIndex(function(s){ return s.id === t[2]; }); if (j >= 0) pp.scenes[j] = v; else (pp.scenes = pp.scenes || []).push(v); lpCh = true; }
      else if (t[0] === 'k' && typeof SKETCH !== 'undefined') { SKETCH[t[1]] = v; skCh = true; }
      else if (t[0] === 'b' && typeof BDALL !== 'undefined') {
        var pid = t[1]; Object.keys(BDALL).forEach(function(kk){ if (kk.indexOf(pid + '#') === 0 && !(kk.slice(pid.length + 1) in v)) bdPuts.push([kk, null]); });
        Object.keys(v).forEach(function(n){ bdPuts.push([pid + '#' + n, v[n]]); });
      }
    });
    (removed || []).forEach(function(key){
      var t = key.split('~');
      if (t[0] === 'p' && proj) { var i = proj.findIndex(function(x){ return x.id === t[1]; }); if (i >= 0) { proj.splice(i, 1); projCh = true; } }
      else if (t[0] === 'l') { var a = lpLoad(); var i2 = a.findIndex(function(x){ return x.id === t[1]; }); if (i2 >= 0) { a.splice(i2, 1); lpCh = true; } }
      else if (t[0] === 's') { var a2 = lpLoad(); var p2 = a2.find(function(x){ return x.id === t[1]; }); if (p2) { p2.scenes = (p2.scenes || []).filter(function(s){ return s.id !== t[2]; }); lpCh = true; } }
      else if (t[0] === 'k' && typeof SKETCH !== 'undefined') { delete SKETCH[t[1]]; skCh = true; }
      else if (t[0] === 'b' && typeof BDALL !== 'undefined') { Object.keys(BDALL).forEach(function(kk){ if (kk.indexOf(t[1] + '#') === 0) bdPuts.push([kk, null]); }); }
      // 다른 기기에서 지운 프로젝트: 이 기기에 남은 그 프로젝트의 노트 문서도 지워요
      if (t[0] === 'p' && window.NOTE && NOTE.deleteDoc) delNotes.push(t[1]);
    });
    var jobs = [];
    if (projCh) lsSet('refProjects', JSON.stringify(proj));
    if (lpCh) lsSet('lightplot_clone_projects', JSON.stringify(lp));
    if (notes.length && window.NOTE && NOTE.importDocs) jobs.push(NOTE.importDocs(notes));
    if (skCh && typeof skSave === 'function') jobs.push(skSave());
    bdPuts.forEach(function(x){ if (typeof bdAllPut === 'function') jobs.push(bdAllPut(x[0], x[1])); });
    delNotes.forEach(function(pid){ try { jobs.push(Promise.resolve(NOTE.deleteDoc(pid))); } catch (e) {} });
    return Promise.all(jobs).then(function(){ return { proj: projCh, lp: lpCh, notes: notes.length, other: skCh || bdPuts.length }; });
  }

  // 지난번에 받아 넣은 원격 문서 지문 (열 때마다 같은 걸 다시 넣고 화면을 다시 그리지 않게)
  var RH = {}; try { RH = JSON.parse(localStorage.getItem('syncRH') || '{}') || {}; } catch (e) { RH = {}; }
  var pendingRedraw = false, lpReload = false;
  function redraw(res){
    if (res && res.lp) lpReload = true;
    pendingRedraw = true; tryRedraw();
  }
  function tryRedraw(){
    if (!pendingRedraw) return;
    var a = document.activeElement;
    if (a && (a.tagName === 'INPUT' || a.tagName === 'TEXTAREA' || a.isContentEditable) && !a.closest('.lpov')) { setTimeout(tryRedraw, 1500); return; }
    if (document.querySelector('.modal .mbox, .ctlb, .lpov, .jgov, .present')) { setTimeout(tryRedraw, 2000); return; }
    pendingRedraw = false;
    var fr = document.getElementById('lpframe');
    if (fr) { if (lpReload) { lpReload = false; try { fr.contentWindow.location.reload(); } catch (e) {} } return; }
    var y = window.scrollY; try { if (typeof route === 'function') route(); else if (typeof render === 'function') render(); } catch (e) {} window.scrollTo(0, y);
  }

  // ---------- 큰 사진은 따로 올리고 주소로 바꾸기 ----------
  function dataUrlToBlob(u){ var m = /^data:([^;,]+)(;base64)?,(.*)$/.exec(u); if (!m) return null; var b = m[2] ? atob(m[3]) : decodeURIComponent(m[3]); var a = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return new Blob([a], { type: m[1] }); }
  function shrinkJson(json){
    if (json.length <= MAXJ || !ASSETS) return Promise.resolve(json);
    var re = /"(data:image\/[a-z+]+;base64,[A-Za-z0-9+\/=]+)"/g, found = [], m;
    while ((m = re.exec(json))) if (m[1].length > 4000) found.push(m[1]);
    found.sort(function(a, b){ return b.length - a.length; });
    var out = json, chain = Promise.resolve();
    found.forEach(function(u){ chain = chain.then(function(){
      if (out.length <= MAXJ) return;
      var key = h(u);
      var got = AMAP[key] ? Promise.resolve(AMAP[key]) : ASSETS.upload(dataUrlToBlob(u)).then(function(r){ AMAP[key] = r.url; lsSet('syncAssetMap', JSON.stringify(AMAP)); return r.url; });
      return got.then(function(url){ out = out.split(u).join(url); });
    }); });
    return chain.then(function(){ return out; });
  }

  // ---------- 올리기 ----------
  function push(){
    if (!READY || !OWNER || BUSY) return;
    BUSY = true;
    var U = localUnits(), jobs = [];
    Object.keys(U).forEach(function(key){
      var hv = h(U[key]); if (LAST[key] === hv) return;
      jobs.push(function(){ return shrinkJson(U[key]).then(function(j){
        if (j.length > 900000) { toast('저장 못 한 항목이 있어요 (내용이 너무 커요)'); LAST[key] = hv; return; }
        if (REMOTE[key] && REMOTE[key].j === j) { LAST[key] = hv; return; }
        var body = { j: j, t: Date.now(), c: CID };
        return DB.doc(COLL + '/' + key).set(body).then(function(){ LAST[key] = hv; REMOTE[key] = body; status('저장됨'); });
      }); });
    });
    // 지운 프로젝트의 노트 문서도 같이 지워요 (남아 있으면 다른 기기에서 프로젝트가 다시 생겨요)
    var goneP = {}; Object.keys(LAST).forEach(function(key){ if (!(key in U) && key.indexOf('p~') === 0) goneP[key.slice(2)] = 1; });
    Object.keys(REMOTE).forEach(function(key){
      if (key.indexOf('n~') !== 0 || key in U) return;
      var r; try { r = JSON.parse(REMOTE[key].j || '{}').ref; } catch (e) { return; }
      if (r && goneP[r]) jobs.push(function(){ return DB.doc(COLL + '/' + key).delete().then(function(){ delete LAST[key]; delete REMOTE[key]; }); });
    });
    Object.keys(LAST).forEach(function(key){
      if (key in U) return;
      if (key.charAt(0) === 'n') { delete LAST[key]; return; }
      jobs.push(function(){ return DB.doc(COLL + '/' + key).delete().then(function(){ delete LAST[key]; delete REMOTE[key]; }); });
    });
    if (jobs.length) status('저장 중…');
    var chain = Promise.resolve();
    jobs.forEach(function(f){ chain = chain.then(f); });
    chain.catch(function(e){ status('저장 실패'); console.warn('sync', e); if (e && (e.code === 'quota_exceeded')) toast('사이트 저장 공간이 꽉 찼어요'); })
      .then(function(){ BUSY = false; });
  }

  // ---------- 상태 표시 (주인만) ----------
  var stEl = null;
  function status(t){
    if (!stEl) { stEl = document.createElement('div'); stEl.id = 'syncst'; document.body.appendChild(stEl); }
    stEl.textContent = '동기화 ' + t; stEl.className = t === '저장 중…' ? 'busy' : t === '저장 실패' ? 'err' : '';
  }

  // ---------- 공개본 / 원격 처음 맞추기 ----------
  function applyStatic(){
    var S = window.__STATE; if (!S || !S.units) return Promise.resolve(null);
    if (lsGet('stateRev', '') === S.rev) return Promise.resolve(null);
    var have = localUnits(), removed = Object.keys(have).filter(function(k){ return !(k in S.units) && k.charAt(0) !== 'n'; });
    return applyUnits(S.units, removed).then(function(r){ lsSet('stateRev', S.rev); return r; });
  }

  function fsAdapter(){
    var SDK = 'https://www.gstatic.com/firebasejs/11.0.2/';
    return Promise.all([import(SDK + 'firebase-app.js'), import(SDK + 'firebase-firestore.js')]).then(function(m){
      var A = m[0], FS = m[1];
      var cfg = {apiKey:"AIzaSyCU2VRAxSfMuJM2sf_yC8HTAvqXZxGSQAo",authDomain:"sawyer-lightplan.firebaseapp.com",projectId:"sawyer-lightplan",storageBucket:"sawyer-lightplan.firebasestorage.app",messagingSenderId:"843762912882",appId:"1:843762912882:web:e4cae3b199e97195dffceb"};
      var app = (A.getApps().find(function(x){ return x.name === 'stsync'; })) || A.initializeApp(cfg, 'stsync');
      var db = FS.getFirestore(app);
      return {
        collection: function(name){ return { onSnapshot: function(cb, eb){ return FS.onSnapshot(FS.collection(db, 'plans', PLAN, name), cb, eb); } }; },
        doc: function(path){ var p = path.split('/'); var ref = FS.doc(db, 'plans', PLAN, p[0], p[1]);
          return { set: function(b){ return FS.setDoc(ref, b); }, delete: function(){ return FS.deleteDoc(ref); } }; }
      };
    });
  }
  function start(){
    fsAdapter().then(function(db){
      DB = db; ASSETS = null; OWNER = true;
      var first = true;
      DB.collection(COLL).onSnapshot(function(snap){
        var map = {}, removed = [];
        snap.docChanges().forEach(function(ch){
          var key = ch.doc.id, d = ch.doc.data() || {};
          if (ch.type === 'removed') { delete REMOTE[key]; removed.push(key); delete LAST[key]; return; }
          REMOTE[key] = d;
          if (d.c === CID) return;
          map[key] = d.j;
        });
        var wasFirst = first;
        if (first) {
          first = false;
          if (snap.empty) {
            if (window.SYNC_SEED) { READY = true; status('준비'); push(); }
            else status('맥에서 먼저 열어 주세요');
            return;
          }
          if (!window.SYNC_SEED) { var have = localUnits();
            Object.keys(have).forEach(function(k){ if (!(k in map) && k.charAt(0) !== 'n') removed.push(k); }); }
        }
        var keys = Object.keys(map).filter(function(k){ var hk = h(map[k]); if (hk === LAST[k]) return false;
          // 처음 받을 때, 이 기기에 이미 똑같이 있는 건 다시 넣지 않아요 (열 때마다 화면을 다시 그리지 않게)
          if (wasFirst && RH[k] === hk) return false;
          return true; });
        var sub = {}; keys.forEach(function(k){ sub[k] = map[k]; });
        if (!keys.length && !removed.length) { if (!READY) { READY = true; status('준비'); } return; }
        applyUnits(sub, removed).then(function(r){
          keys.forEach(function(k){ RH[k] = h(map[k]); }); removed.forEach(function(k){ delete RH[k]; }); try { localStorage.setItem('syncRH', JSON.stringify(RH)); } catch (e) {}
          var U = localUnits(); Object.keys(U).forEach(function(k){ if (k in REMOTE) LAST[k] = h(U[k]); });
          if (!READY) { READY = true; status('준비'); }
          redraw(r);
        });
      }, function(e){ console.warn('sync snapshot', e); status('연결 끊김'); });
      setInterval(push, 3000);
      setInterval(tryRedraw, 2500);
      window.addEventListener('beforeunload', function(){ push(); });
      document.addEventListener('visibilitychange', function(){ if (document.hidden) push(); });
    }).catch(function(e){ console.warn('sync start', e); status('연결 안 됨'); });
  }

  var css = document.createElement('style');
  css.textContent = '#syncst{position:fixed;left:12px;bottom:10px;z-index:400;font-size:11px;color:#8d8a84;background:#161616cc;border:1px solid #2a2a2a;border-radius:999px;padding:3px 10px;pointer-events:none}#syncst.busy{color:#d9b36c}#syncst.err{color:#e57373}';
  document.head.appendChild(css);
  window.addEventListener('load', function(){ setTimeout(start, 300); });
})();
