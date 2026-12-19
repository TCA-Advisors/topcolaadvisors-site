/* TCA site analytics and ad measurement.
   Fill in the IDs below. A blank ID means that tool does not load at all.
   - GA4_ID:        Google Analytics 4 measurement ID, looks like G-XXXXXXXXXX
   - META_PIXEL_ID: Meta (Instagram + Facebook) pixel ID, a long number
   - ADS_ID / ADS_LEAD_LABEL: Google Ads conversion, AW-XXXXXXXXX and its label (only if you run Google ads)
   Every visit's ad source (utm_* tags, gclid, fbclid, referrer) is kept for 90 days and sent with the
   contact form, so each lead in the sheet shows which ad, email or text brought them in. */
(function(){
var GA4_ID='', META_PIXEL_ID='', ADS_ID='', ADS_LEAD_LABEL='';

var W=window, D=document, LS;
try{LS=W.localStorage;LS.setItem('tca_t','1');LS.removeItem('tca_t')}catch(e){LS=null}
function get(k){try{return LS?JSON.parse(LS.getItem(k)||'null'):null}catch(e){return null}}
function put(k,v){try{LS&&LS.setItem(k,JSON.stringify(v))}catch(e){}}

/* Privacy choices: Global Privacy Control or the opt-out on /privacy/ turns off ad tracking
   (Meta pixel and Google Ads). Site analytics stays on, without ad features. */
var optedOut=!!(navigator.globalPrivacyControl||get('tca_optout'));
W.tcaPrivacy={optedOut:function(){return optedOut},set:function(out){put('tca_optout',out?1:null);if(!out)try{LS.removeItem('tca_optout')}catch(e){};location.reload()}};

/* Where did this visitor come from? */
var DAYS=90, now=Date.now(), q=new URLSearchParams(location.search), touch={};
['utm_source','utm_medium','utm_campaign','utm_content','utm_term','gclid','fbclid'].forEach(function(k){var v=q.get(k);if(v)touch[k]=v.slice(0,150)});
var ref='';try{ref=D.referrer?new URL(D.referrer).hostname:''}catch(e){}
if(!touch.utm_source){
 if(touch.gclid){touch.utm_source='google';touch.utm_medium='cpc'}
 else if(touch.fbclid){touch.utm_source='meta';touch.utm_medium='paid_social'}
 else if(ref&&ref.replace(/^www\./,'')!==location.hostname.replace(/^www\./,'')){touch.utm_source=ref.replace(/^www\./,'').replace(/^l\.|^lm\.|^m\./,'');touch.utm_medium='referral'}
}
if(touch.utm_source){touch.landing=location.pathname;touch.at=new Date(now).toISOString().slice(0,10);touch.exp=now+DAYS*864e5;
 var first=get('tca_first');if(!first||first.exp<now)put('tca_first',touch);put('tca_last',touch)}
function live(k){var t=get(k);return t&&t.exp>now?t:null}
/* Flat fields for the contact form and the lead sheet */
W.tcaAttribution=function(){var f=live('tca_first')||{},l=live('tca_last')||{},o={};
 o.source=l.utm_source||'direct';o.medium=l.utm_medium||'';o.campaign=l.utm_campaign||'';o.ad=l.utm_content||'';o.keyword=l.utm_term||'';
 o.first_source=f.utm_source||'direct';o.first_campaign=f.utm_campaign||'';o.first_visit=f.at||'';
 o.landing_page=l.landing||location.pathname;o.gclid=l.gclid||'';o.fbclid=l.fbclid||'';return o};

/* Load the tools */
function load(src){var s=D.createElement('script');s.async=true;s.src=src;D.head.appendChild(s)}
W.dataLayer=W.dataLayer||[];function gtag(){W.dataLayer.push(arguments)}
if(GA4_ID||(ADS_ID&&!optedOut)){
 gtag('consent','default',{analytics_storage:'granted',ad_storage:optedOut?'denied':'granted',ad_user_data:optedOut?'denied':'granted',ad_personalization:optedOut?'denied':'granted'});
 gtag('js',new Date());
 if(GA4_ID)gtag('config',GA4_ID,optedOut?{allow_google_signals:false,allow_ad_personalization_signals:false}:{});
 if(ADS_ID&&!optedOut)gtag('config',ADS_ID);
 load('https://www.googletagmanager.com/gtag/js?id='+(GA4_ID||ADS_ID));
}
var fb=null;
if(META_PIXEL_ID&&!optedOut){
 fb=W.fbq=function(){fb.callMethod?fb.callMethod.apply(fb,arguments):fb.queue.push(arguments)};
 if(!W._fbq)W._fbq=fb;fb.push=fb;fb.loaded=true;fb.version='2.0';fb.queue=[];
 load('https://connect.facebook.net/en_US/fbevents.js');
 fb('init',META_PIXEL_ID);fb('track','PageView');
}

/* One call records an event everywhere it belongs */
var META={generate_lead:['track','Lead'],contact_click:['track','Contact'],booking_open:['trackCustom','BookingOpened'],email_click:['track','Contact']};
W.tcaTrack=function(name,params){params=params||{};
 if(GA4_ID)gtag('event',name,params);
 if(fb&&META[name])fb(META[name][0],META[name][1],params);
 if(name==='generate_lead'&&ADS_ID&&ADS_LEAD_LABEL&&!optedOut)gtag('event','conversion',{send_to:ADS_ID+'/'+ADS_LEAD_LABEL});
 if(W.tcaDebug)console.log('[tca]',name,params);
};

/* Clicks worth counting */
D.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a');if(!a)return;var h=a.getAttribute('href')||'',label=(a.textContent||'').trim().slice(0,60);
 if(/^mailto:/i.test(h))return W.tcaTrack('email_click',{link_text:label});
 if(/^tel:/i.test(h))return W.tcaTrack('phone_click',{link_text:label});
 if(/#contact$/.test(h))return W.tcaTrack('contact_click',{link_text:label,page:location.pathname});
 var u;try{u=new URL(a.href)}catch(x){return}
 if(u.hostname&&u.hostname.replace(/^www\./,'')!==location.hostname.replace(/^www\./,'')){
  var host=u.hostname.replace(/^www\./,'');
  if(/instagram|linkedin|facebook|tiktok|x\.com|twitter/.test(host))W.tcaTrack('social_click',{network:host});
  else W.tcaTrack('outbound_click',{link_domain:host,link_text:label});
 }
},true);
})();
