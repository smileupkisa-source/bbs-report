/* BBS — 오프라인에서도 열리게 하는 서비스 워커 (캐시 이름은 릴리스 스크립트가 버전 번호로 자동 맞춰요) */
var V='bbs-v1.1.1';
var SHELL=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',function(e){
  e.waitUntil(caches.open(V).then(function(c){return c.addAll(SHELL)}).then(function(){return self.skipWaiting()}))});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==V}).map(function(k){return caches.delete(k)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener('fetch',function(e){
  var r=e.request;if(r.method!=='GET')return;
  var u=new URL(r.url),same=u.origin===location.origin;
  if(r.mode==='navigate'||(same&&/\.html?$/.test(u.pathname))){
    /* 화면(HTML)은 인터넷이 되면 항상 최신, 안 되면 저장본 */
    e.respondWith(fetch(r).then(function(res){var cp=res.clone();caches.open(V).then(function(c){c.put('./index.html',cp)});return res})
      .catch(function(){return caches.match('./index.html').then(function(m){return m||caches.match('./')})}));return}
  /* 글꼴·아이콘 등은 저장본을 먼저 보여주고 뒤에서 갱신 */
  e.respondWith(caches.match(r).then(function(m){
    var net=fetch(r).then(function(res){if(res&&(res.ok||res.type==='opaque')){var cp=res.clone();caches.open(V).then(function(c){c.put(r,cp)})}return res}).catch(function(){return m});
    return m||net}))});
