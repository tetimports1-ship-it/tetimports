/* T&T Imports — tracking maximal gratuit (GA4 + Clarity après consentement LGPD, Meta Pixel déjà installé).
   Aucune donnée personnelle: pas de nom, téléphone, e-mail, CPF ni contenu de formulaire/message. */
(function(){
'use strict';
var qs=new URLSearchParams(location.search),ctx={page_path:location.pathname,page_title:document.title.slice(0,120)};
['utm_source','utm_medium','utm_campaign','utm_content','utm_term'].forEach(function(k){var v=qs.get(k);if(v)ctx[k]=v.slice(0,80);});
if(qs.get('gclid'))ctx.has_gclid=1; if(qs.get('fbclid'))ctx.has_fbclid=1;
try{var saved=JSON.parse(sessionStorage.getItem('tt-attribution')||'{}');Object.keys(ctx).forEach(function(k){if(k.indexOf('utm_')===0)saved[k]=ctx[k];});sessionStorage.setItem('tt-attribution',JSON.stringify(saved));Object.keys(saved).forEach(function(k){if(!ctx[k])ctx[k]=saved[k];});}catch(e){}
function pageType(p){if(p==='/'||p==='/index.html')return'home';if(p.indexOf('/faq')===0)return'faq';if(p.indexOf('/modelos/')===0)return p==='/modelos/'?'modelos':'modelo';if(p.indexOf('/blog/')===0)return'blog';if(p.indexOf('/lojas/')===0)return'loja';if(p.indexOf('/servicos')===0)return'servicos';return'landing';}
ctx.page_type=pageType(location.pathname);
var mm=location.pathname.match(/\/modelos\/([^/]+)\//); if(mm)ctx.model=mm[1];
function ga(name,params){try{if(window.__ttAnalyticsOn&&typeof window.gtag==='function'){var p=Object.assign({},ctx,params||{});window.gtag('event',name,p);}}catch(e){}}
function clarityEv(name){try{if(window.__ttAnalyticsOn&&typeof window.clarity==='function')window.clarity('event',name);}catch(e){}}
function pixel(name,params,custom){try{if(typeof window.fbq==='function')window.fbq(custom?'trackCustom':'track',name,Object.assign({content_name:ctx.page_type,content_category:ctx.model||ctx.page_type},params||{}));}catch(e){}}
function track(name,params,pixelName,custom){ga(name,params);clarityEv(name);if(pixelName)pixel(pixelName,params,custom);}
window.ttTrackMax=track;
/* Tags Clarity dès consentement (vérifié périodiquement, sans charger Clarity nous-mêmes) */
var tagTries=0,tagTimer=setInterval(function(){tagTries++;try{if(window.__ttAnalyticsOn&&typeof window.clarity==='function'){window.clarity('set','page_type',ctx.page_type);if(ctx.model)window.clarity('set','model',ctx.model);if(ctx.utm_source)window.clarity('set','utm_source',ctx.utm_source);clearInterval(tagTimer);}}catch(e){}if(tagTries>40)clearInterval(tagTimer);},500);
/* Vue modèle / FAQ pour Meta */
if(ctx.page_type==='modelo')pixel('ViewContent',{content_ids:[ctx.model],content_type:'product'});
if(ctx.page_type==='faq')track('faq_page_view',{},'FAQView',true);
/* Consentement */
document.addEventListener('click',function(e){
  if(e.target.closest&&e.target.closest('#tt-cookie-accept'))setTimeout(function(){track('cookie_consent_accept',{},'CookieConsentAccept',true);},300);
  if(e.target.closest&&e.target.closest('#tt-cookie-refuse'))pixel('CookieConsentRefuse',{},true);
},true);
/* Tous les clics CTA / liens classifiés */
document.addEventListener('click',function(e){
  var el=e.target.closest?e.target.closest('a[href],button'):null; if(!el)return;
  var href=el.getAttribute&&el.getAttribute('href')||'',text=(el.textContent||el.getAttribute&&el.getAttribute('aria-label')||'').trim().replace(/\s+/g,' ').slice(0,80);
  var sec=el.closest('section[id],header,footer');var loc=sec?(sec.id||sec.tagName.toLowerCase()):'body';
  var clean=href.split('?')[0].slice(0,160);
  track('cta_click',{cta_text:text,cta_location:loc,link_url:clean});
  if(/wa\.me|api\.whatsapp\.com/.test(href)){track('generate_lead',{method:'whatsapp',cta_location:loc,cta_text:text},'Lead');track('whatsapp_click',{cta_location:loc,cta_text:text});if(/CONTA/i.test(text)||/CONTA/.test(href))track('conta_click',{cta_location:loc});if(/TESTE|test drive/i.test(text))track('test_drive_click',{cta_location:loc,cta_text:text},'Schedule');}
  else if(href.indexOf('tel:')===0){track('generate_lead',{method:'phone',cta_location:loc},'Lead');}
  else if(/docs\.google\.com\/forms|test-drive/.test(href)){track('test_drive_click',{cta_location:loc,cta_text:text},'Schedule');}
  else if(/g\.page|google\.[^/]+\/maps|maps\.google|goo\.gl\/maps/.test(href)){track('directions_or_review_click',{link_url:clean,cta_location:loc},'FindLocation');}
  else if(/instagram\.com|facebook\.com|tiktok\.com|youtube\.com/.test(href)){track('social_click',{link_url:clean,cta_location:loc},'SocialClick',true);}
  else if(/\/modelos\/[^/]+\//.test(href)){var m=href.match(/\/modelos\/([^/]+)\//);track('select_item',{item_id:m?m[1]:'',cta_location:loc},'ViewContent');}
  else if(/\/blog\//.test(href)){track('blog_click',{link_url:clean,cta_location:loc},'BlogClick',true);}
  else if(/\/faq\//.test(href)){track('faq_click',{cta_location:loc},'FAQClick',true);}
  if(el.classList&&el.classList.contains('vbtn'))track('model_video_button',{model:(el.closest('[data-model]')||{}).dataset?el.closest('[data-model]').dataset.model:'',cta_text:text},'ModelVideoClick',true);
  if(el.id==='heroSound')track('hero_video_sound_toggle',{cta_text:text},'HeroSoundToggle',true);
},true);
/* FAQ: ouverture (toutes pages) + recherche (longueur seulement, jamais le texte tapé) */
document.querySelectorAll('details').forEach(function(d){d.addEventListener('toggle',function(){if(d.open){var q=d.querySelector('summary');track('faq_open_max',{question:q?q.textContent.trim().slice(0,120):''},'FAQOpen',true);}});});
var search=document.getElementById('faq-search');
if(search){var st;search.addEventListener('input',function(){clearTimeout(st);st=setTimeout(function(){track('faq_search',{query_length:search.value.trim().length,results_visible:document.querySelectorAll('.faq-item:not([hidden])').length});},700);});}
/* Formulaire test drive (iframe Google Forms): vue + interaction proxy, aucun contenu lu */
document.querySelectorAll('iframe').forEach(function(f){
  var label=(f.getAttribute('title')||'iframe').slice(0,80),seen=false;
  if('IntersectionObserver'in window){new IntersectionObserver(function(en){en.forEach(function(x){if(x.isIntersecting&&!seen){seen=true;track('form_view',{form_name:label},'FormView',true);track('test_drive_form_view',{form_name:label},'TestDriveFormView',true);}});},{threshold:.35}).observe(f);}
  ['mouseenter','focus','touchstart'].forEach(function(ev){f.addEventListener(ev,function(){track('form_interaction_proxy',{form_name:label,interaction:ev},'FormInteraction',true);track('test_drive_form_interaction',{form_name:label,interaction:ev},'TestDriveFormInteraction',true);},{once:true,passive:true});});
});
/* Vidéos: play, progression, fin, son */
function bindVideo(v){
  if(v.__ttBound)return;v.__ttBound=true;
  var name=(v.currentSrc||v.src||v.getAttribute('aria-label')||'video').split('/').pop().split('?')[0].slice(0,80),marks={};
  v.addEventListener('play',function(){track('video_start',{video_name:name,video_current_time:Math.round(v.currentTime||0)},'VideoStart',true);});
  v.addEventListener('pause',function(){if(!v.ended)track('video_pause',{video_name:name,video_current_time:Math.round(v.currentTime||0)});});
  v.addEventListener('ended',function(){track('video_complete',{video_name:name},'VideoComplete',true);});
  v.addEventListener('volumechange',function(){track('video_sound_change',{video_name:name,muted:v.muted?1:0});});
  v.addEventListener('timeupdate',function(){if(!v.duration)return;var p=Math.round(v.currentTime/v.duration*100);[25,50,75].forEach(function(m){if(p>=m&&!marks[m]){marks[m]=1;track('video_progress',{video_name:name,percent:m});}});});
}
document.querySelectorAll('video').forEach(bindVideo);
new MutationObserver(function(){document.querySelectorAll('video').forEach(bindVideo);}).observe(document.documentElement,{childList:true,subtree:true});
/* Sections vues (générique, en plus de l'existant) */
if('IntersectionObserver'in window){var so=new IntersectionObserver(function(en){en.forEach(function(x){if(x.isIntersecting){track('section_view_max',{section:x.target.id||(x.target.querySelector('h2')||{}).textContent&&x.target.querySelector('h2').textContent.trim().slice(0,60)||'section'});so.unobserve(x.target);}});},{threshold:.3});document.querySelectorAll('section').forEach(function(s){so.observe(s);});}
/* Engagement: copie, impression, retour page, erreurs JS, Web Vitals basiques */
document.addEventListener('copy',function(){track('content_copy',{});});
window.addEventListener('beforeprint',function(){track('page_print',{});});
var hiddenAt=0;document.addEventListener('visibilitychange',function(){if(document.hidden)hiddenAt=Date.now();else if(hiddenAt)track('page_return',{away_seconds:Math.round((Date.now()-hiddenAt)/1000)});});
window.addEventListener('error',function(e){track('js_error',{error_message:String(e.message||'').slice(0,120)});});
try{var lcp=0;new PerformanceObserver(function(l){l.getEntries().forEach(function(en){lcp=en.startTime;});}).observe({type:'largest-contentful-paint',buffered:true});
var cls=0;new PerformanceObserver(function(l){l.getEntries().forEach(function(en){if(!en.hadRecentInput)cls+=en.value;});}).observe({type:'layout-shift',buffered:true});
window.addEventListener('pagehide',function(){ga('web_vitals',{lcp_ms:Math.round(lcp),cls:Math.round(cls*1000)/1000,transport_type:'beacon'});});}catch(e){}

/* v2 additions */
try{var ref=document.referrer?new URL(document.referrer).hostname:'';if(ref&&ref!==location.hostname)track('referrer_domain',{referrer_domain:ref.slice(0,80)});}catch(e){}
try{var visits=+(localStorage.getItem('tt-visits')||0)+1;localStorage.setItem('tt-visits',visits);track('visit_number',{visit_number:Math.min(visits,50),returning:visits>1?1:0,viewport_w:innerWidth,language:(navigator.language||'').slice(0,10)});}catch(e){}
document.addEventListener('click',function(e){var img=e.target.closest&&e.target.closest('img');if(img)track('image_click',{image_alt:(img.alt||'').slice(0,80)});var b=e.target.closest&&e.target.closest('button');if(b&&/topo|voltar/i.test(b.textContent||''))track('back_to_top',{});});
var hiddenAt=0;document.addEventListener('visibilitychange',function(){if(document.hidden){hiddenAt=Date.now();track('page_hidden',{});}else if(hiddenAt){track('page_visible_again',{away_seconds:Math.round((Date.now()-hiddenAt)/1000)});}});
window.addEventListener('pagehide',function(){track('page_exit',{seconds_on_page:Math.round(performance.now()/1000),scroll_max:window.__ttScrollMax||0});});

})();
