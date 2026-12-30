/* MASA team dashboard.
   Website content is saved to data/content.json in the website's GitHub repository, so it shows on the site.
   Gifts, people to call back and the counting key are saved to a separate private repository.
   The private key is kept only on the device where it was typed. */
(function () {
'use strict';
var CFG = window.MASA, API = 'https://api.github.com';
var $app = document.getElementById('app'), $toast = document.getElementById('toast');

/* ---------- small helpers ---------- */
var ICON = {
  home:'M3 11l9-8 9 8M5 10v10h14V10', events:'M4 6h16v15H4zM8 3v5M16 3v5M4 11h16', fund:'M12 21s-8-5-8-11a4.5 4.5 0 018-2.8A4.5 4.5 0 0120 10c0 6-8 11-8 11z',
  story:'M5 3h11l3 3v15H5zM9 9h6M9 13h6M9 17h4', quotes:'M4 5h16v11H9l-5 4z', stars:'M12 3l2.7 5.8 6.3.7-4.7 4.3 1.3 6.2L12 16.8 6.4 20l1.3-6.2L3 9.5l6.3-.7z',
  numbers:'M5 20V11M12 20V4M19 20v-6', photos:'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M9 9h.01', words:'M4 20h4L19 9l-4-4L4 16zM13 7l4 4',
  faq:'M9.5 9a2.5 2.5 0 114 2c-1 .8-1.5 1.2-1.5 2.5M12 17.5h.01M12 22a10 10 0 100-20 10 10 0 000 20z', partners:'M8 11a3 3 0 100-6 3 3 0 000 6zM17 11a3 3 0 100-6 3 3 0 000 6zM2 20c0-4 3-6 6-6s6 2 6 6M14 15c4-1 8 1 8 5',
  reports:'M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h7', gifts:'M4 11h16v10H4zM3 7h18v4H3zM12 7v14M12 7S8 2 7 5s5 2 5 2 6 1 5-2-5 2-5 2',
  people:'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c0-4.5 3.5-7 8-7s8 2.5 8 7', contacts:'M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z',
  giving:'M3 6h18v12H3zM3 10h18M7 15h4', help:'M12 22a10 10 0 100-20 10 10 0 000 20zM12 11v6M12 7.5h.01', more:'M3.5 12a1.5 1.5 0 103 0 1.5 1.5 0 10-3 0M10.5 12a1.5 1.5 0 103 0 1.5 1.5 0 10-3 0M17.5 12a1.5 1.5 0 103 0 1.5 1.5 0 10-3 0', site:'M12 22a10 10 0 100-20 10 10 0 000 20zM2 12h20M12 2c3 3 4 6 4 10s-1 7-4 10c-3-3-4-6-4-10s1-7 4-10z',
  visitors:'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 15a3 3 0 100-6 3 3 0 000 6z',
  check:'M4 12.5l5 5L20 6.5', plus:'M12 5v14M5 12h14', back:'M15 5l-7 7 7 7', next:'M9 5l7 7-7 7',
  health:'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z', cap:'M2 9l10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5M22 9v6', trophy:'M7 4h10v5a5 5 0 01-10 0zM7 6H4c0 3 1 4 3 4M17 6h3c0 3-1 4-3 4M12 14v4M8 21h8M10 18h4', notes:'M6 3h12v18H6zM9 8h6M9 12h6M9 16h3'
};
function ic(n){ return '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="'+(ICON[n]||ICON.trophy)+'"/></svg>'; }
function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];}); }
function num(v){ var n=Number(String(v==null?'':v).replace(/[,\s]/g,'')); return isFinite(n)?n:0; }
function money(n,cur){ return (cur||'KSh')+' '+num(n).toLocaleString('en-KE'); }
var MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];
var NOW=new Date();
function iso(d){ return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2); }
var TODAY=iso(NOW);
function niceDate(s){ if(!s) return ''; var p=String(s).split('-'); return Number(p[2])+' '+MONTHS[p[1]-1]+' '+p[0]; }
function niceMonth(s){ if(!s) return ''; var p=String(s).split('-'); return MONTHS[p[1]-1]+' '+p[0]; }
function clone(x){ return JSON.parse(JSON.stringify(x)); }
function newId(){ return 'n'+Date.now().toString(36)+Math.random().toString(36).slice(2,6); }
function hash(s){ var h=5381; for(var i=0;i<s.length;i++) h=((h<<5)+h+s.charCodeAt(i))|0; return 'h'+(h>>>0).toString(36); }
/* items written before the dashboard existed get a steady name, so they can be found again */
function withIds(list){ var seen={}; (list||[]).forEach(function(x){ if(!x.id){ var b=hash(JSON.stringify(x)); seen[b]=(seen[b]||0)+1; x.id=seen[b]>1?b+'_'+seen[b]:b; } }); return list||[]; }
var keep_ = {
  get:function(k){ try{ return localStorage.getItem(k)||sessionStorage.getItem(k); }catch(e){ return null; } },
  set:function(k,v,briefly){ try{ (briefly?sessionStorage:localStorage).setItem(k,v); }catch(e){} },
  del:function(k){ try{ localStorage.removeItem(k); sessionStorage.removeItem(k); }catch(e){} }
};
function readJSON(k,fallback){ try{ return JSON.parse(keep_.get(k))||fallback; }catch(e){ return fallback; } }

/* ---------- talking to GitHub ---------- */
var KEY=keep_.get('masa-key')||'';
function Problem(message,status){ var e=new Error(message); e.status=status; e.plain=message; return e; }
function gh(path,options){
  var o=Object.assign({cache:'no-store'},options||{});
  o.headers={'Authorization':'Bearer '+KEY,'Accept':'application/vnd.github+json'};
  return fetch(API+path,o).catch(function(){ throw Problem('No internet, or GitHub cannot be reached. Nothing was changed.',0); }).then(function(r){
    if(r.ok) return r.status===204?{}:r.json();
    var s=r.status;
    throw Problem(s===401?'Your key is not accepted. It may have expired, or a part of it was missed.':
      s===403?'GitHub refused this. The key may be allowed to look but not to change, or too many saves came at once. Wait a minute and try again.':
      s===404?'GitHub cannot find it. The key may not include this repository.':
      s===409||s===422?'Someone else saved at the same moment. Try again.':'GitHub answered with a problem ('+s+'). Try again shortly.',s);
  });
}
function repoPath(repo,path){ return '/repos/'+CFG.owner+'/'+repo+'/contents/'+path.split('/').map(encodeURIComponent).join('/'); }
function toB64(bytes){ var s='',i; for(i=0;i<bytes.length;i+=32768) s+=String.fromCharCode.apply(null,bytes.subarray(i,i+32768)); return btoa(s); }
function textB64(text){ return toB64(new TextEncoder().encode(text)); }
function fromB64(b64){ var bin=atob(b64.replace(/\s/g,'')), a=new Uint8Array(bin.length); for(var i=0;i<bin.length;i++) a[i]=bin.charCodeAt(i); return new TextDecoder().decode(a); }
function readFile(repo,path){
  return gh(repoPath(repo,path)+'?ref='+CFG.branch).then(function(f){ return {json:JSON.parse(fromB64(f.content)),sha:f.sha}; });
}
function putFile(repo,path,b64,message,sha){
  var body={message:message,content:b64,branch:CFG.branch}; if(sha) body.sha=sha;
  return gh(repoPath(repo,path),{method:'PUT',body:JSON.stringify(body)});
}
/* always change the newest copy, so two people do not wipe each other's work */
function change(repo,path,mutate,message,empty,tries){
  tries=tries||0;
  return readFile(repo,path).catch(function(e){ if(e.status===404&&empty) return {json:clone(empty),sha:null}; throw e; }).then(function(f){
    var obj=mutate(f.json)||f.json;
    return putFile(repo,path,textB64(JSON.stringify(obj,null,2)+'\n'),message,f.sha).then(function(){ return obj; },function(e){
      if((e.status===409||e.status===422)&&tries<2) return change(repo,path,mutate,message,empty,tries+1);
      throw e;
    });
  });
}

/* ---------- what is saved ---------- */
var SITE=null, REC=null, RECSTATE='', WORDS={};
var BUILT={mpesa:'+254 722 755 976',mpesa_name:'Molly Katei',blik:'+48 794 539 381',blik_name:'Marcella Abudho',address:'Obed Edom, Syokimau, Machakos',instagram:'https://www.instagram.com/masaelimukwaneema',facebook:'https://www.facebook.com/people/MASA-Elimu-Kwa-Neema/61579175669103/',tiktok:'https://www.tiktok.com/@elimu.kwa.neema'};
var WKEYS=['headline','intro','parents','mission','vision','fees','books','mothers','home','work'];
var EMPTYREC={gifts:[],people:[],counting_key:''};
var STORE={events:'events',quotes:'stories',stars:'allstars',photos:'gallery',faq:'faq',partners:'partners',reports:'reports'};
var STATES={'':'Upcoming',postponed:'Postponed',completed:'Completed'};
var DATA={};

function itemView(k,x){
  var v=clone(x);
  v.on=k==='quotes'?!!x.show:x.show!==false;
  if(k==='events') v.state=STATES[String(x.status||'').toLowerCase()]||'Upcoming';
  if(k==='quotes'){ v.consent=!!x.show; }
  if(k==='photos') v.consent=true;
  return v;
}
function latestRow(rows){ return (rows||[]).filter(function(r){return r.year;}).sort(function(a,b){return String(a.year).localeCompare(String(b.year));}).pop(); }
function view(){
  var s=SITE, d={};
  Object.keys(STORE).forEach(function(k){ d[k]=withIds(s[STORE[k]]||(s[STORE[k]]=[])).map(function(x){return itemView(k,x);}); });
  d.fund=Object.assign({},s.fundraiser,{on:!!(s.fundraiser&&s.fundraiser.show)});
  if(!d.fund.goal) d.fund.goal=''; if(!d.fund.raised) d.fund.raised='';
  var m=s.story_month||{};
  d.story=Object.assign({},m,{on:!!m.show,consent:!!m.image}); if(!d.story.month) d.story.month=TODAY.slice(0,7);
  var row=latestRow(s.impact);
  d.numbers=row?Object.assign({},row,{on:row.show!==false}):{year:String(NOW.getFullYear()),on:false};
  var w={on:true};
  WKEYS.forEach(function(k){ var own=s.words||{}, def=WORDS[k]||{};
    w[k]=own[k]||def.en||''; w[k+'_sw']=own[k]?(own[k+'_sw']||''):def.sw||''; w[k+'_pl']=own[k]?(own[k+'_pl']||''):def.pl||''; });
  w.own=(s.words&&s.words.own)||[];
  d.words=w;
  var c=s.contacts||{}, st=s.settings||{};
  d.contacts={on:true,whatsapp:st.whatsapp?'+'+String(st.whatsapp).replace(/\D/g,''):'',email:st.email||''};
  Object.keys(BUILT).forEach(function(k){ d.contacts[k]=c[k]||BUILT[k]; });
  d.gifts=withIds(REC.gifts).map(clone); d.gifts.forEach(function(g){ g.currency=g.currency||'KSh'; }); d.people=withIds(REC.people).map(clone);
  DATA=d;
}

/* ---------- what each area is, and the boxes it has ---------- */
var KINDS=['School visit','Fundraising','Mentorship','Outreach','Graduation','Volunteering'];
var PICS=['boysuniform','students','newbooks','supplies','handingout','mothers','meeting','opening','newchair','oldchair','visitor','elders','boysplay','sixsiblings','student'].map(function(n){return 'photos/'+n+'.webp';});
function f(k,label,type,o){ return Object.assign({k:k,label:label,type:type||'text'},o||{}); }
var AREA={
 events:{name:'Events',one:'event',list:true,web:true,about:'Visits, fundraisers and other days people can join. Past dates move to the past events list by themselves.',
   fields:[f('title','Name of the event','text',{req:1,tr:1,ph:'e.g. Back to school day'}),f('date','Date','date',{req:1}),f('place','Place','text',{req:1,ph:'e.g. Kilifi town'}),f('category','Kind of event','choice',{opts:KINDS,req:1}),f('description','What will happen','area',{tr:1,ph:'Two or three short sentences'}),f('state','Is it going ahead?','choice',{opts:['Upcoming','Postponed','Completed'],def:'Upcoming'}),f('link','Sign-up link','text',{url:1,ph:'https://',hint:'Leave empty to use the message form on your website.'})],
   title:function(d){return d.title;},sub:function(d){return [niceDate(d.date),d.place,d.state!=='Upcoming'?d.state:''].filter(Boolean).join(' \u00b7 ');}},
 fund:{name:'Fundraiser',one:'fundraiser',web:true,about:'One goal at a time, with a bar showing how far you are. You type in the amount raised.',
   fields:[f('title','What are you raising money for?','text',{req:1,tr:1,ph:'e.g. Back to school, January'}),f('about','What the money will pay for','area',{req:1,tr:1}),f('goal','Goal in shillings','number',{req:1,ph:'e.g. 100000'}),f('raised','Raised so far in shillings','number',{ph:'e.g. 35000',hint:'Check your M-Pesa or bank records, then type the total.'})]},
 story:{name:'Story of the month',one:'story',web:true,child:1,about:'One child or family each month. Any box you leave empty does not show.',
   fields:[f('month','Month','month',{req:1}),f('image','Photo','photo',{req:1}),f('alt','Say what the photo shows','text',{req:1,tr:1,hint:'Read aloud to people who cannot see the photo.'}),f('caption','Line under the photo','text',{tr:1}),f('background','Where they started','area',{req:1,tr:1,hint:'Leave out full names, school names and home places.'}),f('challenge','What stood in the way','area',{tr:1}),f('help','How MASA helped','area',{tr:1}),f('journey','Their school journey since','area',{tr:1}),f('achievements','What they have achieved','area',{tr:1}),f('hopes','What they hope to be','area',{tr:1}),f('consent','A parent or guardian has agreed to this photo and story','consent')]},
 quotes:{name:'In their own words',one:'quote',list:true,web:true,child:1,about:'Short words from a student or parent.',
   fields:[f('name','Name to show','text',{req:1,ph:'A first name, or a changed name'}),f('role','Who they are','text',{req:1,tr:1,ph:'e.g. Mother, Tailoring graduate'}),f('quote','Their words','area',{req:1,tr:1}),f('consent','They (or a parent) have signed the consent form','consent')],
   title:function(d){return d.name;},sub:function(d){return !d.on&&!d.consent?'Check it is real and agreed before showing it.':d.role;}},
 stars:{name:'All Stars',one:'achievement',list:true,web:true,about:'What your students achieved this year.',
   fields:[f('year','Year','text',{req:1,def:String(NOW.getFullYear()),num:1}),f('icon','Small picture','choice',{opts:['health','cap','trophy','notes'],names:{health:'Health',cap:'Graduation cap',trophy:'Trophy',notes:'Exam paper'},icons:1,def:'trophy'}),f('title','Heading','text',{req:1,tr:1,ph:'e.g. 5 KJSEA Candidates'}),f('text','The good news','area',{req:1,tr:1,hint:'Leave out school names that could point to one child.'})],
   title:function(d){return d.title;},sub:function(d){return d.year;}},
 numbers:{name:'Our numbers',one:'set of figures',web:true,about:'Type only figures you have counted. Empty boxes stay hidden.',
   fields:[f('year','Year','text',{req:1,num:1}),f('students','Students supported','number'),f('schools','Schools','number'),f('graduates','Students who have graduated','number'),f('mothers','Young mothers supported','number'),f('vocational','Vocational training graduates','number'),f('communities','Communities reached','number'),f('programmes','Programmes running','number')]},
 photos:{name:'Photos',one:'photo',list:true,web:true,child:1,about:'These show in "More from the ground". Only photos with consent.',
   fields:[f('image','Photo','photo',{req:1}),f('alt','Say what the photo shows','text',{req:1,tr:1,ph:'e.g. Students receiving new books'}),f('consent','Everyone in it (or a parent) has agreed','consent')],
   title:function(d){return d.alt;},sub:function(){return 'Photo';}},
 words:{name:'Website words',one:'wording',web:true,noHide:1,about:'The main sentences on your website. Change them when your work changes.',
   fields:[f('headline','Big heading at the top','text',{req:1,tr:1}),f('intro','Who we are, the large sentence','area',{req:1,tr:1,hint:'The student and school counts under it follow "Our numbers".'}),f('parents','Line under the Kilifi meeting photo','text',{req:1,tr:1}),f('mission','Our mission','area',{req:1,tr:1}),f('vision','Our vision','area',{req:1,tr:1}),f('fees','Uniforms and school fees','area',{req:1,tr:1}),f('books','Books and mentorship','area',{req:1,tr:1}),f('mothers','Young mothers','area',{req:1,tr:1}),f('home','Food and shelter','area',{req:1,tr:1}),f('work','From the classroom to a career','area',{req:1,tr:1})]},
 faq:{name:'Questions people ask',one:'question',list:true,web:true,about:'Answers to what donors and parents ask you most.',
   fields:[f('q','Question','text',{req:1,tr:1}),f('a','Answer','area',{req:1,tr:1})],title:function(d){return d.q;},sub:function(d){var a=d.a||'';return a.slice(0,70)+(a.length>70?'\u2026':'');}},
 partners:{name:'Partners',one:'partner',list:true,web:true,about:'Organisations that stand with MASA. Ask them before you list them.',
   fields:[f('name','Name','text',{req:1}),f('url','Their website','text',{url:1,ph:'https://'})],title:function(d){return d.name;},sub:function(d){return d.url||'No website given';}},
 reports:{name:'Reports and accounts',one:'report',list:true,web:true,about:'Documents that show donors where money goes.',
   fields:[f('title','Title','text',{req:1,tr:1,ph:'e.g. Annual report 2026'}),f('file','The document (PDF)','file',{req:1})],title:function(d){return d.title;},sub:function(d){return d.file;}},
 gifts:{name:'Gifts',one:'gift',list:true,about:'Write down each gift so nobody is forgotten. Only your team sees this.',
   fields:[f('date','Date received','date',{req:1,def:TODAY}),f('name','Who gave','text',{ph:'Leave empty if they did not say'}),f('currency','Currency','choice',{opts:['KSh','USD','PLN','EUR'],def:'KSh',req:1}),f('amount','Amount','number',{req:1,ph:'e.g. 2500'}),f('how','How it came','choice',{opts:['M-Pesa','BLIK','Card','Bank','Cash','Goods'],req:1}),f('purpose','What it is for','choice',{opts:['Where most needed','School fees','Uniforms','Books','Young mothers','Fundraiser'],def:'Where most needed'}),f('thanked','We have said thank you','consent')],
   title:function(d){return money(d.amount,d.currency)+' from '+(d.name||'someone');},sub:function(d){return [niceDate(d.date),d.how,d.purpose].join(' \u00b7 ');}},
 people:{name:'People to call back',one:'person',list:true,about:'People who asked to volunteer, mentor or partner. Their messages arrive in your email or on WhatsApp; note them here so none are missed.',
   fields:[f('name','Name','text',{req:1}),f('phone','Phone or email','text',{req:1}),f('want','What they want','choice',{opts:['Volunteer','Mentor a student','Partner as an organisation','Give','Join an event','Something else'],req:1}),f('note','Notes','area'),f('status','Where are you with them?','choice',{opts:['New','Contacted','Joined'],def:'New'}),f('date','Date they asked','date',{def:TODAY})],
   title:function(d){return d.name;},sub:function(d){return d.want+' \u00b7 '+niceDate(d.date);}},
 contacts:{name:'Contacts and social media',one:'contact details',web:true,noHide:1,about:'These appear at the bottom of your website and on the WhatsApp buttons.',
   fields:[f('whatsapp','WhatsApp number','text',{req:1,hint:'With the country code, like +254 722 000 000.'}),f('mpesa','M-Pesa number','text',{hint:'Donors send money here. Check every digit.'}),f('mpesa_name','Name donors see on M-Pesa','text'),f('blik','BLIK number','text',{hint:'Donors send money here. Check every digit.'}),f('blik_name','Name donors see on BLIK','text'),f('email','Email','text',{req:1,email:1}),f('address','Where you are','text'),f('instagram','Instagram link','text',{url:1}),f('facebook','Facebook link','text',{url:1}),f('tiktok','TikTok link','text',{url:1})]}
};

var MENU=[['',['home']],['On your website',['events','fund','story','quotes','stars','numbers','photos','words','faq','partners','reports']],['Only your team sees',['visitors','gifts','people']],['Settings and help',['contacts','giving','help']]];
var NAMES={home:'Home',visitors:'Visitors',giving:'Online giving',help:'Help',more:'More',website:'Your website'};
function nameOf(k){ return AREA[k]?AREA[k].name:NAMES[k]; }

/* ---------- state ---------- */
var drafts=readJSON('masa-drafts',{}), errors={}, log=readJSON('masa-log',[]), doneInfo=null, confirmFor=null, saving='', failed='', lang='en', filter='All', calMonth=null, thanksLang='en';
var mode='loading', signMsg='', PENDING={}, translating=false;

function route(){ var h=location.hash.slice(1)||'home'; var p=h.split('-'); return {key:h,area:p[0],arg:p[1]||''}; }
function go(h){ if(location.hash.slice(1)===h) render(true); else location.hash=h; }
function storeDrafts(){ keep_.set('masa-drafts',JSON.stringify(drafts)); }
function dropDraft(k){ delete drafts[k]; storeDrafts(); }

function count(k){
  if(!DATA[k]) return 0;
  if(k==='gifts') return DATA.gifts.filter(function(g){return !g.thanked;}).length;
  if(k==='people') return DATA.people.filter(function(g){return g.status==='New';}).length;
  return 0;
}

/* ---------- shell ---------- */
function shell(body){
  var r=route(), cur=r.area;
  var rail='<nav class="rail" aria-label="Dashboard"><div class="brand"><img src="../images/logo-mark.svg" alt=""><div><b>MASA</b><span>Team dashboard</span></div></div>';
  MENU.forEach(function(g){ if(g[0]) rail+='<h2>'+g[0]+'</h2>';
    g[1].forEach(function(k){ var n=count(k); rail+='<a class="nav" href="#'+k+'"'+(cur===k?' aria-current="page"':'')+'>'+ic(k)+'<span>'+nameOf(k)+'</span>'+(n?'<span class="n">'+n+'<span class="sr"> waiting</span></span>':'')+'</a>'; });
  });
  rail+='<h2>This screen</h2><button class="nav" data-act="big">'+ic('words')+'<span>'+(document.documentElement.classList.contains('big')?'Normal text':'Bigger text')+'</span></button><button class="nav" data-act="signout">'+ic('back')+'<span>Sign out</span></button></nav>';
  var tabs='<nav class="tabs" aria-label="Main">';
  var web=MENU[1][1];
  [['home','Home','home'],['website','Website','site'],['gifts','Gifts','gifts'],['people','People','people'],['more','More','more']].forEach(function(t){
    var on=cur===t[0]||(t[0]==='website'&&web.indexOf(cur)>-1)||(t[0]==='more'&&['contacts','giving','help','visitors'].indexOf(cur)>-1), n=count(t[0]);
    tabs+='<a href="#'+t[0]+'"'+(on?' aria-current="page"':'')+'>'+ic(t[2])+'<span>'+t[1]+'</span>'+(n?'<span class="n">'+n+'</span>':'')+'</a>';
  });
  tabs+='</nav>';
  return '<div class="shell">'+rail+'<main><div class="wrap">'+body+'</div></main></div>'+tabs;
}
var STROKE='<svg class="stroke" viewBox="0 0 120 10" preserveAspectRatio="none" aria-hidden="true"><path d="M2 7C30 2 70 1 118 5"/></svg>';
function head(title,back,extra,about){ return '<header class="cover">'+(back?'<a class="back" href="#'+back[0]+'">'+ic('back')+back[1]+'</a>':'')+'<div class="head"><div class="htxt"><h1 tabindex="-1">'+title+'</h1>'+STROKE+'</div></div>'+(about?'<p class="about">'+about+'</p>':'')+(extra?'<div class="extra">'+extra+'</div>':'')+'</header>'; }
function imgSrc(p){ return !p?'':PENDING[p]?PENDING[p].url:/^(data:|blob:|https?:)/.test(p)?p:'../'+p; }

/* ---------- home ---------- */
function hasFigures(n){ return ['students','schools','graduates','mothers','vocational','communities','programmes'].some(function(k){return num(n[k])>0;}); }
function webState(k){
  var a=AREA[k];
  if(a.list){ var all=DATA[k], on=all.filter(function(x){return x.on;}).length;
    if(on) return ['on',on+' showing'];
    return ['off',all.length?'Hidden: none switched on':'Hidden: nothing added yet']; }
  if(k==='words') return ['on','Showing'];
  if(k==='numbers') return DATA.numbers.on&&hasFigures(DATA.numbers)?['on','Showing']:['off','Hidden'];
  if(k==='fund') return DATA.fund.on&&num(DATA.fund.goal)>0?['on','Showing']:['off','Hidden'];
  return DATA[k].on&&DATA[k].image?['on','Showing']:['off','Hidden'];
}
function tile(k,icon){ return '<span class="tile">'+ic(icon||k)+'</span>'; }
function webList(){
  return MENU[1][1].map(function(k){ var s=webState(k);
    return '<a class="row" href="#'+k+'">'+tile(k)+'<span class="grow"><b>'+AREA[k].name+'</b><span class="chip '+s[0]+'">'+s[1]+'</span></span>'+ic('next')+'</a>'; }).join('');
}
function todos(){
  var t=[], g=count('gifts'), p=count('people');
  if(g) t.push([g+(g===1?' gift is':' gifts are')+' waiting for a thank-you.','gifts','Say thank you']);
  if(p) t.push([p+(p===1?' person is':' people are')+' waiting for a call back.','people','See who']);
  var s=DATA.story;
  if(s.on&&s.month<TODAY.slice(0,7)) t.push(['The story of the month is from '+niceMonth(s.month)+'.','story','Write a new one']);
  else if(s.on&&(!s.journey||!s.hopes)) t.push(['This month\u2019s story has empty parts: their school journey or hopes.','story','Finish it']);
  if(!DATA.events.some(function(e){return e.on&&e.date>=TODAY;})) t.push(['Your website shows no coming events.','events','Add one']);
  if(!countingOn()) t.push(['Visitor counting is not switched on yet.','visitors','Set it up']);
  if(RECSTATE!=='ready') t.push(['Gifts and people cannot be saved yet.','gifts','See why']);
  return t;
}
var TASKS=[['events-new','events','Add an event','A visit, fundraiser or meet-up'],['fund','fund','Update the fundraiser','Change the amount raised'],['story','story','Story of the month','One child, one story'],['stars-new','stars','Add an All Star','Share a success'],['photos-new','photos','Add a photo','With consent'],['gifts-new','gifts','Write down a gift','Then say thank you']];
function home(){
  var h=NOW.getHours(), hello=h<12?'Good morning':h<17?'Good afternoon':'Good evening';
  var nb=DATA.numbers, stars=DATA.stars.filter(function(x){return x.on;}).length;
  var out='<header class="cover home"><img src="../photos/students-s.webp" alt="MASA students holding their new supplies"><div class="homewords"><h1 tabindex="-1">'+hello+'</h1>'+STROKE+'<div class="homefigs">'+(num(nb.students)?'<p><b>'+esc(nb.students)+'</b> students</p>':'')+(num(nb.schools)?'<p><b>'+esc(nb.schools)+'</b> schools</p>':'')+(stars?'<p><b>'+stars+'</b> All Stars</p>':'')+'</div></div></header><h2>What would you like to do?</h2><div class="tasks">'+TASKS.map(function(t){
    return '<a class="task" href="#'+t[0]+'"><span class="ic">'+ic(t[1])+'</span><span><b>'+t[2]+'</b><small>'+t[3]+'</small></span></a>'; }).join('')+'</div>';
  var seen=VIS.data['7'];
  out+='<a class="seen" href="#visitors">'+tile('visitors')+'<span class="grow"><b>'+(!countingOn()?'Count your visitors':seen?seen.people+(seen.people===1?' visitor':' visitors')+' in the last 7 days':'Your visitors')+'</b><small>'+(countingOn()?'See where they came from.':'Switch it on in a few minutes.')+'</small></span>'+ic('next')+'</a>';
  var t=todos();
  out+='<div class="two"><section class="panel"><h2>Waiting for you</h2>'+(t.length?t.map(function(x){return '<a class="todo" href="#'+x[1]+'">'+'<span class="grow">'+x[0]+'<b>'+x[2]+' '+ic('next')+'</b></span></a>';}).join(''):'<p>You are all caught up.</p>')+'</section>';
  out+='<section class="panel"><h2>Recent changes</h2>'+changes(4)+'</section></div>';
  out+='<section class="panel"><div class="split"><h2>What your website shows now</h2><a class="b quiet small" href="../index.html" target="_blank" rel="noopener">'+ic('site')+'Open website</a></div><div>'+webList()+'</div></section>';
  return out;
}
function changes(n){
  if(!log.length) return '<div class="quietbox"><p>Nothing yet. Changes made on this device are listed here, and you can undo the latest one.</p></div>';
  return log.slice(0,n).map(function(c,i){ return '<div class="line"><div>'+esc(c.text)+'<small>'+esc(c.when)+'</small></div>'+(i===0&&c.undo?'<button class="b quiet small" data-act="undo">Undo</button>':'')+'</div>'; }).join('');
}
function website(){ return head('Your website',null,'','Tap a part to change it.')+'<div class="list">'+webList()+'</div>'; }
function more(){
  return head('More',null,'','Visitors, contacts, online giving, help and your recent changes.')+'<div class="list">'+['visitors','contacts','giving','help'].map(function(k){return '<a class="row" href="#'+k+'">'+tile(k)+'<span class="grow"><b>'+nameOf(k)+'</b></span>'+ic('next')+'</a>';}).join('')+'</div><section class="panel"><h2>Recent changes</h2>'+changes(6)+'</section><button class="b quiet" data-act="big">'+(document.documentElement.classList.contains('big')?'Normal text':'Bigger text')+'</button><button class="b quiet" data-act="signout">Sign out</button>';
}

/* ---------- visitors: real figures from GoatCounter ---------- */
var VIS={range:'7',picked:-1,data:{},busy:{},error:'',setup:false,msg:''};
var RANGES={'7':'Last 7 days','30':'Last 30 days','365':'Last 12 months'};
function countName(){ return (SITE&&SITE.settings&&SITE.settings.counting)||''; }
function countingOn(){ return !!(countName()&&REC&&REC.counting_key); }
function gc(name,key,path,again){
  return fetch('https://'+name+'.goatcounter.com/api/v0/'+path,{cache:'no-store',headers:{'Authorization':'Bearer '+key,'Content-Type':'application/json'}})
    .catch(function(){ throw Problem('The counting service cannot be reached. An ad blocker or privacy blocker in this browser may be stopping it: pause it for this page, or use another browser. If not, check your internet and try again.',0); })
    .then(function(r){ if(r.ok) return r.json();
      /* a reading key's first use of the day can answer "not found" once, so ask a second time before saying so */
      if(r.status===404&&!again) return pause().then(function(){ return gc(name,key,path,true); });
      throw Problem(r.status===401||r.status===403?'The counting service did not accept the reading key. Make a new one with "Read statistics" ticked.':r.status===404?'No counting account was found under that name.':'The counting service answered with a problem ('+r.status+'). Try again shortly.',r.status); });
}
function pause(){ return new Promise(function(ok){setTimeout(ok,300);}); } /* the service allows four questions a second */
function loadVisitors(range){
  if(VIS.busy[range]||!countingOn()) return;
  VIS.busy[range]=true; VIS.error='';
  var name=countName(), key=REC.counting_key, days=+range;
  var end=new Date(), start=new Date(end.getFullYear(),end.getMonth(),end.getDate()-days+1);
  var q='start='+encodeURIComponent(start.toISOString().slice(0,19)+'Z')+'&end='+encodeURIComponent(end.toISOString().slice(0,19)+'Z');
  var out={days:days,people:0,pages:0,donate:0,msg:0,series:[],splits:[]};
  gc(name,key,'stats/hits?limit=100&'+q).then(function(res){
    var hits=res.hits||[], byName={}, came=null, langs=[], reads=[];
    hits.forEach(function(h){
      var p=String(h.path);
      if(h.event){ byName[p]=h; if(p.indexOf('lang-')===0) langs.push([{en:'English',sw:'Kiswahili',pl:'Polish'}[p.slice(5)]||p.slice(5),h.count]); }
      else { out.pages+=h.count; reads.push([{'/':'Home page','/give':'Donate page','/privacy':'Privacy policy','/cookies':'Cookie policy'}[p]||p,h.count]); }
    });
    came=byName.came; out.people=came?came.count:0;
    out.donate=byName.donate?byName.donate.count:0;
    out.msg=(byName.whatsapp?byName.whatsapp.count:0)+(byName['message-sent']?byName['message-sent'].count:0);
    out.series=came&&came.stats?came.stats.filter(function(s){return s.day>=iso(start);}).map(function(s){return [s.day,s.daily];}):[];
    out.splits.push(['What they read',reads],['Language they chose',langs]);
    if(!came) return;
    var only='&include_paths='+came.path_id, list=function(page){ return pause().then(function(){return gc(name,key,'stats/'+page+'?limit=8&'+q+only);}).then(function(r){return r.stats||[];}); };
    return list('locations').then(function(s){
      out.splits.unshift(['Countries',s.map(function(x){return [x.name||'Not known',x.count];})]);
      return list('toprefs');
    }).then(function(s){
      out.splits.splice(1,0,['How they found you',s.map(function(x){return [x.name||'Typed the address, or from an app',x.count];})]);
      return list('sizes');
    }).then(function(s){
      var phone=0, comp=0; s.forEach(function(x){ var id=String(x.id||x.name).toLowerCase(); if(/phone|tablet/.test(id)) phone+=x.count; else if(/desktop/.test(id)) comp+=x.count; });
      if(phone||comp) out.splits.push(['Phone or computer',[['Phone or tablet',phone],['Computer',comp]]]);
      var places=[], region=function(code,title){ return list('locations/'+code).then(function(r){
        var named=r.filter(function(x){return x.name;});
        if(named.length) places.push([title,named.map(function(x){return [x.name,x.count];})]);
      },function(){}); };
      return region('KE','Places in Kenya (roughly)').then(function(){ return region('PL','Places in Poland (roughly)'); })
        .then(function(){ Array.prototype.splice.apply(out.splits,[1,0].concat(places)); });
    });
  }).then(function(){ VIS.data[range]=out; VIS.busy[range]=false; if(/^(visitors|home)$/.test(route().area)) render(false); })
    .catch(function(e){ VIS.busy[range]=false; VIS.error=e.plain||'The visitor figures could not be read.'; if(route().area==='visitors') render(false); });
}
function bars(d){
  var s=d.series.slice(), out=[];
  if(d.days<=7) out=s.map(function(x){return [niceDate(x[0]).replace(/ \d{4}$/,''),x[1],new Date(x[0]+'T12:00').toLocaleDateString('en-GB',{weekday:'short'})];});
  else if(d.days<=31){ for(var i=s.length;i>0;i-=7){ var w=s.slice(Math.max(0,i-7),i); out.unshift(['Week from '+niceDate(w[0][0]).replace(/ \d{4}$/,''),w.reduce(function(n,x){return n+x[1];},0),String(Number(w[0][0].slice(8)))+' '+MONTHS[w[0][0].slice(5,7)-1].slice(0,3)]); } }
  else { var by={}, order=[]; s.forEach(function(x){ var m=x[0].slice(0,7); if(!(m in by)){ by[m]=0; order.push(m); } by[m]+=x[1]; }); out=order.slice(-12).map(function(m){return [niceMonth(m),by[m],MONTHS[m.slice(5)-1].slice(0,1)];}); }
  return out;
}
function setupForm(){
  return '<section class="panel"><h2>'+(countingOn()?'Counting settings':'Switch on visitor counting')+'</h2><ol class="steps-list"><li>Open <a href="https://www.goatcounter.com/signup" target="_blank" rel="noopener">goatcounter.com/signup</a> and make an account. The short name you choose there is your counting name.</li><li>In that account, press your name at the top, then <b>API</b>, and make a key with <b>Read statistics</b> ticked.</li><li>Type both here.</li></ol>'
    +'<form data-counting novalidate class="stack"><div class="field'+(VIS.msg?' bad':'')+'"><label for="gcname">Counting name</label><input class="in" id="gcname" autocomplete="off" autocapitalize="none" placeholder="e.g. masaelimu" value="'+esc(countName())+'"></div><div class="field"><label for="gckey">Reading key</label><input class="in" id="gckey" type="password" autocomplete="off"></div>'+(VIS.msg?'<p class="err" role="alert">'+esc(VIS.msg)+'</p>':'')
    +'<div class="actions"><button class="b main" type="submit">'+(saving==='counting'?'<span class="spin" aria-hidden="true"></span>Checking':'Check and switch on')+'</button>'+(countName()?'<button type="button" class="b quiet" data-act="countoff">Stop counting</button>':'')+'</div></form></section>';
}
function visitors(){
  var about='Who comes to your website and what they do. Numbers and places only, never names.';
  if(RECSTATE!=='ready') return head('Visitors',['home','Home'],'',about)+recordsProblem();
  if(!countingOn()) return head('Visitors',['home','Home'],'<span class="chip wait">Not switched on</span>',about)+setupForm()+'<p class="note">Counting starts when you switch it on. Earlier visits cannot be counted. Visitors are asked first, and those who say no are not counted.</p>';
  var range=VIS.range, d=VIS.data[range];
  var out=head('Visitors',['home','Home'],'',about);
  out+='<div class="filters" role="group" aria-label="Period">'+Object.keys(RANGES).map(function(k){return '<button class="pick" aria-pressed="'+(range===k)+'" data-act="range" data-v="'+k+'">'+RANGES[k]+'</button>';}).join('')+'</div>';
  if(VIS.error) return out+'<div class="saveerr" role="alert"><p>'+esc(VIS.error)+'</p><button class="b" data-act="reload">Try again</button></div>'+setupForm();
  if(!d){ loadVisitors(range); return out+'<div class="loading" role="status"><span class="spin" aria-hidden="true"></span>Reading your figures</div>'; }
  out+='<div class="stats">'+[[d.people,'visitors'],[d.pages,'pages read'],[d.donate,'pressed Donate'],[d.msg,'started a message']].map(function(x){return '<div class="stat"><b>'+x[0].toLocaleString('en-KE')+'</b><span>'+x[1]+'</span></div>';}).join('')+'</div>';
  if(!d.people&&!d.pages) out+='<section class="panel"><h2>No visits counted yet</h2><p>Open your website on another phone, answer "Yes, count me", and come back in a few minutes.</p><button class="b" data-act="reload">Check again</button></section>';
  else {
    var b=bars(d);
    if(b.length){ var top=Math.max.apply(null,b.map(function(x){return x[1];}).concat(1)), at=VIS.picked<0||VIS.picked>=b.length?b.length-1:VIS.picked;
      out+='<section class="panel"><h2>Visitors over time</h2><p class="hint">Tap a bar to read it.</p><div class="columns">'+b.map(function(x,i){return '<button data-act="bar" data-v="'+i+'" aria-pressed="'+(i===at)+'" aria-label="'+esc(x[0])+': '+x[1]+' visitors"><span style="height:'+Math.round(x[1]/top*100)+'%"></span></button>';}).join('')+'</div><div class="ticks" aria-hidden="true">'+b.map(function(x){return '<span>'+esc(x[2])+'</span>';}).join('')+'</div><p role="status"><b>'+esc(b[at][0])+': '+b[at][1]+(b[at][1]===1?' visitor':' visitors')+'</b></p></section>'; }
    out+='<div class="two">'+d.splits.filter(function(s){return s[1].length;}).map(function(s){
      var total=s[1].reduce(function(n,r){return n+r[1];},0)||1;
      return '<section class="panel"><h2>'+s[0]+'</h2>'+s[1].map(function(r){var pc=Math.round(r[1]/total*100);return '<div><div class="pair"><span>'+esc(r[0])+'</span><b>'+pc+'%</b></div><div class="bar" aria-hidden="true"><span style="width:'+pc+'%"></span></div></div>';}).join('')+'</section>';}).join('')+'</div>';
    out+='<section class="panel"><h2>Share with your team or donors</h2><p id="copytext">MASA website, '+RANGES[range].toLowerCase()+': '+d.people.toLocaleString('en-KE')+' visitors, '+d.pages.toLocaleString('en-KE')+' pages read, '+d.donate+' pressed Donate.</p><button class="b" data-act="copy">Copy summary</button><p class="hint">"Pressed Donate" does not mean a gift was paid.</p></section>';
  }
  out+='<details><summary>Counting settings</summary><div class="inner"><p>Your own visits on this device are not counted.</p>'+setupForm()+'</div></details>';
  return out;
}

/* ---------- lists ---------- */
var FILTERS={gifts:['All','Not thanked yet'],people:['All','New','Contacted','Joined']};
function passes(k,x){
  if(filter==='All') return true;
  if(k==='gifts') return !x.thanked;
  return x.status===filter;
}
function chipFor(k,x){
  if(k==='gifts') return x.thanked?'<span class="chip on">Thanked</span>':'<span class="chip wait">Not thanked</span>';
  if(k==='people') return '<span class="chip '+(x.status==='New'?'wait':'on')+'">'+esc(x.status)+'</span>';
  return x.on?'<span class="chip on">On website</span>':'<span class="chip off">Not on website</span>';
}
function giftSummary(){
  var m=TODAY.slice(0,7), mine=DATA.gifts.filter(function(g){return (g.date||'').slice(0,7)===m;});
  /* each currency is totalled on its own: they are never added together */
  var curs=['KSh','USD','PLN','EUR'].filter(function(c){return mine.some(function(g){return g.currency===c;});});
  return '<section class="panel"><p>Received in '+niceMonth(m)+'</p>'+(curs.length?curs:['KSh']).map(function(c){
    var total=0, by={};
    mine.forEach(function(g){ if(g.currency!==c) return; total+=num(g.amount); by[g.purpose]=(by[g.purpose]||0)+num(g.amount); });
    return '<p class="big-number">'+money(total,c)+'</p>'+Object.keys(by).map(function(p){
      return '<div><div class="pair"><span>'+esc(p)+'</span><b>'+money(by[p],c)+'</b></div><div class="bar" aria-hidden="true"><span style="width:'+Math.round(by[p]/(total||1)*100)+'%"></span></div></div>'; }).join('');
  }).join('')+'</section>';
}
function recordsProblem(){
  return '<section class="panel bad-news"><h2>'+(RECSTATE==='public'?'The private store is not private':'The private store is not connected')+'</h2><p>'+(RECSTATE==='public'?'The place for gifts and people is open to everyone, so nothing will be saved there. Ask the account owner to make "'+esc(CFG.records)+'" private.':'Ask the account owner to create a <b>private</b> repository called <b>'+esc(CFG.records)+'</b> and add it to your key.')+'</p><button class="b" data-act="retry">Check again</button></section>';
}
function listView(k){
  var a=AREA[k], items=DATA[k].slice();
  if(k==='events') items.sort(function(x,y){return x.date<y.date?-1:1;});
  if(k==='gifts'||k==='people') items.sort(function(x,y){return x.date>y.date?-1:1;});
  var locked=!a.web&&RECSTATE!=='ready';
  var out=head(a.name,MENU[1][1].indexOf(k)>-1?['home','Home']:null,locked?'':'<a class="b sun" href="#'+k+'-new">'+ic('plus')+'Add '+(/^[aeiou]/.test(a.one)?'an ':'a ')+a.one+'</a>',a.about);
  if(locked) return out+recordsProblem();
  if(k==='gifts') out+=giftSummary();
  if(FILTERS[k]) out+='<div class="filters" role="group" aria-label="Show">'+FILTERS[k].map(function(x){return '<button class="pick" aria-pressed="'+(filter===x)+'" data-act="filter" data-v="'+x+'">'+x+'</button>';}).join('')+'</div>';
  var shown=items.filter(function(x){return passes(k,x);});
  if(!shown.length) return out+'<div class="list"><div class="empty">'+tile(k)+'<p>'+(items.length?'Nobody here under "'+filter+'".':'Nothing added yet.'+(a.web?' This part stays hidden on your website until you add something.':''))+'</p>'+(items.length?'<button class="b quiet" data-act="filter" data-v="All">Show all</button>':'<a class="b main" href="#'+k+'-new">Add the first one</a>')+'</div></div>';
  return out+'<div class="list">'+shown.map(function(x){
    return '<a class="row" href="#'+k+'-'+esc(x.id)+'">'+(x.image?'<img class="thumb" src="'+esc(imgSrc(x.image))+'" alt="">':tile(k,k==='stars'?(x.icon||'stars'):k))+'<span class="grow"><b>'+esc(a.title(x))+'</b><small>'+esc(a.sub(x))+'</small><span>'+chipFor(k,x)+'</span></span>'+ic('next')+'</a>'; }).join('')+'</div>';
}

/* ---------- translating ----------
   Website words only, never gifts or people. A box is filled when it is empty, or when the English has
   changed and nobody has touched the old translation by hand. */
var TRANSLATOR='https://api.mymemory.translated.net/get';
var LANGNAMES={_sw:'sw',_pl:'pl'};
function plainText(t){ return new DOMParser().parseFromString(t,'text/html').documentElement.textContent; }
/* the service takes up to 500 bytes at a time, so long writing goes sentence by sentence */
function pieces(text){
  var size=function(t){return new TextEncoder().encode(t).length;}, out=[], now='';
  (text.match(/[^.!?]+[.!?]*["'\u201d\u2019)]*\s*/g)||[text]).forEach(function(sentence){
    var parts=size(sentence)>450?sentence.split(/(\s+)/):[sentence];
    parts.forEach(function(p){ if(now&&size(now+p)>450){ out.push(now.trim()); now=''; } now+=p; });
  });
  if(now.trim()) out.push(now.trim());
  return out;
}
function translatePiece(q,to){
  var mail=(DATA.contacts&&DATA.contacts.email)||'';
  return fetch(TRANSLATOR+'?q='+encodeURIComponent(q)+'&langpair=en%7C'+to+(mail?'&de='+encodeURIComponent(mail):'')).then(function(r){return r.json();}).then(function(j){
    var machine=(j.matches||[]).filter(function(m){return m['created-by']==='MT!';})[0];
    var out=(machine&&machine.translation)||(j.responseData&&j.responseData.translatedText)||'';
    if(Number(j.responseStatus)!==200||!out||/MYMEMORY WARNING|QUERY LENGTH LIMIT/i.test(out)) throw Problem('The free translation service said no. Its daily allowance may be used up.');
    return plainText(out);
  });
}
function translate(text,to){
  return text.split(/\n+/).reduce(function(all,line){
    return all.then(function(done){
      return pieces(line).reduce(function(c,p){ return c.then(function(got){ return translatePiece(p,to).then(function(t){ got.push(t); return got; }); }); },Promise.resolve([]))
        .then(function(got){ done.push(got.join(' ')); return done; });
    });
  },Promise.resolve([])).then(function(lines){ return lines.filter(Boolean).join('\n'); });
}
function savedCopy(k,arg){ return (!AREA[k].list?DATA[k]:DATA[k].filter(function(x){return String(x.id)===arg;})[0])||{}; }
/* a box the team typed in themselves is remembered, and never replaced */
function byHand(key,d,base){ return !!(d._typed&&d._typed[key])||((base.own||[]).indexOf(key)>-1&&String(d[key]||'')===String(base[key]||'')); }
function trBoxes(k){ var out=[]; AREA[k].fields.filter(function(x){return x.tr;}).forEach(function(x){ ['_sw','_pl'].forEach(function(s){ out.push({field:x.k,suffix:s,key:x.k+s}); }); }); return out; }
/* which boxes need translating */
function wanted(k,d,arg){
  var base=savedCopy(k,arg), list=[];
  trBoxes(k).forEach(function(b){
    var en=String(d[b.field]||'').trim(), now=String(d[b.key]||'').trim(), hand=byHand(b.key,d,base), made=d._mt&&d._mt[b.key];
    var moved=made?en!==made.from:en!==String(base[b.field]||'').trim();
    if(!en){ if(now&&!hand) d[b.key]=''; return; }
    if(!now||(!hand&&moved)) list.push({key:b.key,en:en,to:LANGNAMES[b.suffix],field:b.field,suffix:b.suffix});
  });
  return list;
}
function handKeys(k,d,arg){ var base=savedCopy(k,arg); return trBoxes(k).filter(function(b){ return String(d[b.key]||'').trim()&&byHand(b.key,d,base); }).map(function(b){return b.key;}); }
/* their own translation is kept when the English changes, so say it may need a look */
function handStale(k,d,arg){ var base=savedCopy(k,arg); return trBoxes(k).some(function(b){ return !(d._typed&&d._typed[b.key])&&byHand(b.key,d,base)&&String(d[b.field]||'').trim()!==String(base[b.field]||'').trim(); }); }
function fillTranslations(k,d,arg){
  var list=wanted(k,d,arg), done=0;
  return list.reduce(function(chain,w){
    return chain.then(function(){
      /* wording put back to how it was built keeps its built-in translation */
      var built=k==='words'&&WORDS[w.field];
      if(built&&w.en===built.en) return built[w.to];
      return translate(w.en,w.to);
    }).then(function(t){ d[w.key]=t; (d._mt||(d._mt={}))[w.key]={from:w.en,to:t}; done++; });
  },Promise.resolve()).then(function(){ return {done:done,failed:''}; },function(e){
    /* an old translation of changed English would mislead: better to show the English */
    list.slice(done).forEach(function(w){ d[w.key]=''; });
    return {done:done,failed:e.plain||'The translation service could not be reached.'};
  });
}

/* ---------- forms ---------- */
function current(){
  var r=route(), a=AREA[r.area];
  if(drafts[r.key]) return drafts[r.key];
  var base;
  if(!a.list) base=clone(DATA[r.area]);
  else if(r.arg==='new'){ base={}; a.fields.forEach(function(x){ if(x.def) base[x.k]=x.def; }); }
  else { var it=DATA[r.area].filter(function(x){return String(x.id)===r.arg;})[0]; if(!it) return null; base=clone(it); }
  return base;
}
function keep(d){ drafts[route().key]=d; storeDrafts(); }
function lab(x){ return x.label+(x.req||x.type==='consent'?'':' <span class="opt">Optional</span>'); }
function fieldHtml(x,d,sfx){
  var k=x.k+(sfx||''), v=d[k]==null?'':d[k], e=errors[k], fid='f-'+k;
  var label=sfx?x.label+' ('+(sfx==='_sw'?'Kiswahili':'Polish')+')':lab(x);
  var hint=(!sfx&&x.hint)?'<p class="hint" id="h-'+k+'">'+x.hint+'</p>':'';
  var err=e?'<p class="err" id="e-'+k+'">'+e+'</p>':'';
  var aria=(e?' aria-invalid="true" aria-describedby="e-'+k+'"':'');
  var wrap='<div class="field'+(e?' bad':'')+'" data-field="'+k+'">';
  if(x.type==='consent') return wrap+'<button type="button" class="tick" role="checkbox" aria-checked="'+!!v+'" data-act="tick" data-k="'+k+'"><span class="box">'+ic('check')+'</span><span>'+x.label+'</span></button>'+err+'</div>';
  if(x.type==='choice') return wrap+'<span class="lab" id="'+fid+'">'+label+'</span><div class="chips" role="group" aria-labelledby="'+fid+'">'+x.opts.map(function(o){
      return '<button type="button" class="pick" aria-pressed="'+(v===o)+'" data-act="choose" data-k="'+k+'" data-v="'+esc(o)+'">'+(x.icons?ic(o):'')+esc(x.names?x.names[o]:o)+'</button>'; }).join('')+'</div>'+err+'</div>';
  if(x.type==='date'){
    var cm=(calMonth&&calMonth.k===k)?calMonth:null, base=String(v||TODAY).split('-'), y=cm?cm.y:+base[0], m=cm?cm.m:base[1]-1;
    var first=(new Date(y,m,1).getDay()+6)%7, n=new Date(y,m+1,0).getDate(), cells=['Mo','Tu','We','Th','Fr','Sa','Su'].map(function(s){return '<span aria-hidden="true">'+s+'</span>';}).join('');
    for(var i=0;i<first;i++) cells+='<span></span>';
    for(var day=1;day<=n;day++){ var val=iso(new Date(y,m,day)); cells+='<button type="button" aria-pressed="'+(v===val)+'" aria-label="'+niceDate(val)+'" data-act="day" data-k="'+k+'" data-v="'+val+'">'+day+'</button>'; }
    return wrap+'<span class="lab">'+label+'</span><details data-cal="'+k+'"'+(cm||e?' open':'')+'><summary>'+(v?niceDate(v):'Choose a date')+'</summary><div class="inner"><div class="cal"><div class="calhead"><button type="button" class="b quiet small" data-act="cal" data-k="'+k+'" data-y="'+y+'" data-m="'+(m-1)+'" aria-label="Month before">'+ic('back')+'</button><b>'+MONTHS[m]+' '+y+'</b><button type="button" class="b quiet small" data-act="cal" data-k="'+k+'" data-y="'+y+'" data-m="'+(m+1)+'" aria-label="Month after">'+ic('next')+'</button></div><div class="days">'+cells+'</div></div></div></details>'+err+'</div>';
  }
  if(x.type==='month'){
    var opts=[]; for(var j=-2;j<=2;j++){ var dt=new Date(NOW.getFullYear(),NOW.getMonth()+j,1); opts.push(iso(dt).slice(0,7)); }
    if(v&&opts.indexOf(v)<0) opts.unshift(v);
    return wrap+'<span class="lab">'+label+'</span><div class="chips">'+opts.map(function(o){return '<button type="button" class="pick" aria-pressed="'+(v===o)+'" data-act="choose" data-k="'+k+'" data-v="'+o+'">'+niceMonth(o)+'</button>';}).join('')+'</div>'+err+'</div>';
  }
  if(x.type==='photo'){
    var pics=PICS.slice(); if(v&&pics.indexOf(v)<0) pics.unshift(v);
    return wrap+'<span class="lab">'+label+'</span><label class="b" for="'+fid+'">'+ic('plus')+'Upload from this device</label><input class="sr" type="file" id="'+fid+'" accept="image/*" data-file="'+k+'"><p class="hint">Or tap one of your website\u2019s photos.</p><div class="photos">'+pics.map(function(p,i){return '<button type="button" aria-pressed="'+(v===p)+'" aria-label="Photo '+(i+1)+'" data-act="choose" data-k="'+k+'" data-v="'+esc(p)+'"><img src="'+esc(imgSrc(p))+'" alt="" loading="lazy"></button>';}).join('')+'</div>'+err+'</div>';
  }
  if(x.type==='file') return wrap+'<span class="lab">'+label+'</span><label class="b" for="'+fid+'">'+ic('plus')+(v?'Choose a different file':'Choose a file')+'</label><input class="sr" type="file" id="'+fid+'" accept="application/pdf" data-file="'+k+'">'+(v?'<p>Chosen: <b>'+esc(PENDING[v]?PENDING[v].name:v.replace(/^files\//,''))+'</b></p>':'')+err+'</div>';
  var ph=x.ph&&!sfx?' placeholder="'+esc(x.ph)+'"':'';
  var control=x.type==='area'?'<textarea class="in" id="'+fid+'" data-k="'+k+'"'+ph+aria+'>'+esc(v)+'</textarea>':'<input class="in" type="text" id="'+fid+'" data-k="'+k+'" value="'+esc(v)+'" autocomplete="off"'+(x.type==='number'||x.num?' inputmode="numeric"':'')+(x.url?' inputmode="url" autocapitalize="none"':'')+(x.email?' inputmode="email" autocapitalize="none"':'')+ph+aria+'>';
  return wrap+'<label for="'+fid+'">'+label+'</label>'+control+hint+err+'</div>';
}

/* ---------- how it will look on the website ---------- */
function preview(k,d){
  function t(key){ return (lang!=='en'&&d[key+'_'+lang])||d[key]||''; }
  function p(s,cls){ return s?'<p'+(cls?' class="'+cls+'"':'')+'>'+esc(s)+'</p>':''; }
  function h(s,fb){ return '<h3>'+esc(s||fb)+'</h3>'; }
  var img=d.image?'<img src="'+esc(imgSrc(d.image))+'" alt="'+esc(t('alt'))+'">':'';
  if(k==='events') return p(niceDate(d.date)||'Date','date')+h(t('title'),'Name of the event')+p([d.place,d.category,d.state].filter(Boolean).join(' \u00b7 '))+p(t('description'))+(d.state==='Upcoming'?'<span class="fake">Sign up to join</span>':'');
  if(k==='fund'){ var goal=num(d.goal), got=num(d.raised), pc=goal?Math.min(100,Math.round(got/goal*100)):0;
    return h(t('title'),'Your fundraiser')+p(t('about'))+'<div class="bar" role="img" aria-label="'+pc+' percent raised"><span style="width:'+pc+'%"></span></div><p><b>'+money(got)+'</b> raised of '+money(goal)+' ('+pc+'%)</p>'+p('Amount updated '+niceDate(TODAY))+'<span class="fake">Donate to this fundraiser</span>'; }
  if(k==='story'){ var parts=[['background','Background'],['challenge','The challenge'],['help','How MASA helped'],['journey','School journey'],['achievements','Achievements'],['hopes','Hopes']];
    return img+p(t('caption'))+h('MASA story of the month')+p(niceMonth(d.month),'date')+parts.map(function(x){return t(x[0])?'<div><b>'+x[1]+'</b>'+p(t(x[0]))+'</div>':'';}).join('')+'<span class="fake">Help a child like them</span>'; }
  if(k==='quotes') return '<h3>\u201c'+esc(t('quote')||'Their words')+'\u201d</h3>'+p([d.name,t('role')].filter(Boolean).join(', '));
  if(k==='stars') return '<span style="color:var(--maroon)">'+ic(d.icon||'trophy')+'</span>'+p('Our '+(d.year||'')+' All Stars','date')+h(t('title'),'Heading')+p(t('text'));
  if(k==='numbers'){ var labs={students:'students',schools:'schools',graduates:'graduates',mothers:'young mothers',vocational:'vocational graduates',communities:'communities',programmes:'programmes'};
    var fig=Object.keys(labs).filter(function(x){return num(d[x])>0;}).map(function(x){return '<div><b>'+esc(d[x])+'</b>'+labs[x]+'</div>';}).join('');
    return h('Our impact')+p(d.year,'date')+(fig?'<div class="figs">'+fig+'</div>':p('No figures typed yet, so this part stays hidden.')); }
  if(k==='photos') return h('More from the ground')+(img||p('Your photo will show here.'))+p(t('alt'));
  if(k==='words') return '<h2>'+esc(t('headline'))+'</h2>'+p(t('intro'))+'<span class="fake">Donate to a child\u2019s schooling</span>';
  if(k==='faq') return h(t('q'),'Question')+p(t('a'));
  if(k==='partners') return h('Our partners')+p(d.name||'Partner name')+p(d.url);
  if(k==='reports') return h('Where your money goes')+p(d.title||'Report title');
  if(k==='contacts') return h('Talk to us')+p(d.mpesa+' '+d.mpesa_name+' (M-Pesa)')+p(d.blik+' '+d.blik_name+' (BLIK)')+p(d.email)+p(d.address)+'<span class="fake">Chat with us on WhatsApp</span>';
  return '';
}
function previewBlock(k,d){
  var tr=AREA[k].fields.some(function(x){return x.tr;});
  return '<aside class="preview" aria-label="How it will look"><h2>How it will look</h2>'+(tr?'<div class="filters" role="group" aria-label="Preview language">'+[['en','English'],['sw','Kiswahili'],['pl','Polish']].map(function(l){return '<button type="button" class="pick" aria-pressed="'+(lang===l[0])+'" data-act="lang" data-v="'+l[0]+'">'+l[1]+'</button>';}).join('')+'</div>':'')+'<div class="frame" id="frame">'+preview(k,d)+'</div></aside>';
}
function thanksText(d){
  var who=d.name?' '+d.name:'';
  if(thanksLang==='pl') return 'Dzie\u0144 dobry'+who+'. Bardzo dzi\u0119kujemy za dar w wysoko\u015bci '+money(d.amount,d.currency)+' dla MASA Elimu Kwa Neema. Pomagasz dziecku zosta\u0107 w szkole. Niech B\u00f3g Ci b\u0142ogos\u0142awi.';
  return thanksLang==='sw'?'Habari'+who+'. Asante sana kwa mchango wako wa '+money(d.amount,d.currency)+' kwa MASA Elimu Kwa Neema. Unamsaidia mtoto kubaki shuleni. Mungu akubariki.':'Hello'+who+'. Thank you so much for your gift of '+money(d.amount,d.currency)+' to MASA Elimu Kwa Neema. You are helping a child stay in school. God bless you.';
}
function sideFor(k,d){
  if(AREA[k].web) return previewBlock(k,d);
  if(k==='gifts') return '<aside class="preview"><h2>Thank-you message</h2><div class="filters" role="group" aria-label="Message language">'+[['en','English'],['sw','Kiswahili'],['pl','Polish']].map(function(l){return '<button type="button" class="pick" aria-pressed="'+(thanksLang===l[0])+'" data-act="tlang" data-v="'+l[0]+'">'+l[1]+'</button>';}).join('')+'</div><div class="frame"><p id="copytext">'+esc(thanksText(d))+'</p><button type="button" class="b" data-act="copy">Copy message</button><p class="hint">Paste it into WhatsApp, SMS or email.</p></div></aside>';
  var who=d.name?' '+d.name:'', reply={en:'Hello'+who+'. Thank you for reaching out to MASA Elimu Kwa Neema. When is a good time for us to call you?',sw:'Habari'+who+'. Asante kwa kuwasiliana na MASA Elimu Kwa Neema. Ni wakati gani mzuri tukupigie simu?',pl:'Dzie\u0144 dobry'+who+'. Dzi\u0119kujemy za kontakt z MASA Elimu Kwa Neema. Kiedy mo\u017cemy do Ciebie zadzwoni\u0107?'};
  return '<aside class="preview"><h2>Ready-made reply</h2><div class="filters" role="group" aria-label="Message language">'+[['en','English'],['sw','Kiswahili'],['pl','Polish']].map(function(l){return '<button type="button" class="pick" aria-pressed="'+(thanksLang===l[0])+'" data-act="tlang" data-v="'+l[0]+'">'+l[1]+'</button>';}).join('')+'</div><div class="frame"><p id="copytext">'+esc(reply[thanksLang])+'</p><button type="button" class="b" data-act="copy">Copy message</button><button type="button" class="b quiet" data-act="copyv" data-v="'+esc(d.phone||'')+'">Copy their number</button></div></aside>';
}
function formView(){
  var r=route(), k=r.area, a=AREA[k];
  if(!a.web&&RECSTATE!=='ready') return head(a.name,[k,a.name])+recordsProblem();
  var d=current();
  if(!d) return head('Not found',[k,a.name])+'<p>That item has been removed.</p>';
  var isNew=a.list&&r.arg==='new';
  var title=a.list?(isNew?'New '+a.one:'Change this '+a.one):a.name;
  var back=a.list?[k,a.name]:['home','Home'];
  var out=head(title,back,(a.web&&!isNew&&!a.noHide)?(webOn(k,r.arg)?'<span class="chip on">On website</span>':'<span class="chip off">Not on website</span>'):'',a.about);
  var nerr=Object.keys(errors).length;
  if(nerr) out+='<p class="summary" role="alert">Not saved yet. '+(nerr===1?'One box needs':nerr+' boxes need')+' your attention, marked below.</p>';
  if(failed) out+='<div class="saveerr" role="alert"><p>Not saved. '+esc(failed)+'</p><p>What you typed is still here.</p></div>';
  if(drafts[r.key]) out+='<p class="kept">We are keeping what you typed until you save it. <button type="button" class="back" data-act="discard">Start again</button></p>';
  var form='<form class="panel" novalidate>';
  if(a.web) form+='<p class="public-note">What you save here goes into your website\u2019s files, which anyone can look up, even while it is hidden.</p>';
  if(k==='fund') form+='<div class="note"><b>Money just came in?</b><div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:8px"><label class="sr" for="addamt">Amount received in shillings</label><input class="in" id="addamt" inputmode="numeric" placeholder="e.g. 2000" style="flex:1;min-width:140px"><button type="button" class="b" data-act="addmoney">Add to the total</button></div><p class="err" id="adderr"></p></div>';
  if(k==='numbers') form+='<p class="hint">Starting a new year? Change the year, then type the new figures.</p>';
  form+=a.fields.map(function(x){return fieldHtml(x,d);}).join('');
  var tr=a.fields.filter(function(x){return x.tr;});
  if(tr.length){ var has=tr.some(function(x){return d[x.k+'_sw']||d[x.k+'_pl'];});
    form+='<div class="translate"><div><b>Kiswahili and Polish</b><p>Filled in for you when you save. Press the button to read them first.</p></div><button type="button" class="b" data-act="translate">'+(saving==='translate'?'<span class="spin" aria-hidden="true"></span>Translating':'Translate for me')+'</button></div>';
    form+='<details data-tr><summary>'+(has?'Check or change the translations':'Type the translations yourself')+'</summary><div class="inner"><p class="hint">The English is sent to a free translation service, MyMemory. It can get a meaning wrong, so read children\u2019s stories before showing them. What you type here yourself is never replaced.</p>'+['_sw','_pl'].map(function(s){return tr.map(function(x){return fieldHtml(x,d,s);}).join('');}).join('')+'</div></details>'; }
  if(confirmFor===r.key) form+='<div class="confirm" role="alertdialog" aria-label="Confirm removing"><p>'+(k==='story'?'Empty this story? Its words and photo are taken out. This cannot be undone.':k==='photos'&&/^photos\/up-/.test(d.image||'')?'Remove this photo and delete the file? This cannot be undone.':'Remove this '+a.one+'? You can undo it straight after.')+'</p><button type="button" class="b main" data-act="remove">'+(k==='story'?'Yes, empty it':'Yes, remove it')+'</button><button type="button" class="b quiet" data-act="noremove">Keep it</button></div>';
  var busy=function(x,label){ return saving===x?'<span class="spin" aria-hidden="true"></span>'+(translating?'Translating':'Saving'):label; };
  var on=a.web&&!isNew&&webOn(k,r.arg);
  form+='<div class="actions">';
  if(a.web&&!a.noHide){ form+='<button type="submit" class="b main">'+busy('publish',on?'Save to website':'Put on website')+'</button>';
    form+='<button type="button" class="b quiet" data-act="hide">'+busy('hide',on?'Take off':'Save for later')+'</button>'; }
  else form+='<button type="submit" class="b main">'+busy('publish',a.web?'Save to website':'Save '+a.one)+'</button>';
  if(((a.list&&!isNew)||(k==='story'&&DATA.story.image))&&confirmFor!==r.key) form+='<button type="button" class="b quiet" data-act="askremove">'+(k==='story'?'Empty the story':'Remove')+'</button>';
  form+='</div></form>';
  return out+'<div class="formgrid">'+form+sideFor(k,d)+'</div>';
}
/* whether the saved copy (not what is being typed) is showing */
function webOn(k,arg){
  if(!AREA[k].list) return !!DATA[k].on;
  var it=DATA[k].filter(function(x){return String(x.id)===arg;})[0];
  return !!(it&&it.on);
}

/* ---------- other screens ---------- */
function giving(){
  var open=SITE.settings.giving_open;
  if(open) return head('Online giving',['home','Home'],'<span class="chip on">On</span>','Visitors can give on the website by M-Pesa in shillings, or by card in shillings or dollars.')+'<section class="panel"><h2>When a gift comes in</h2><div class="flow">'+[['gifts','Sign in to Paystack and open Transactions'],['quotes','Check the amount and reference number'],['people','Write the gift down here']].map(function(x){return '<div>'+tile(x[0])+'<p>'+x[1]+'</p></div>';}).join('')+'</div><h2>Keep in mind</h2><p>Confirm a gift only from what Paystack or M-Pesa shows you, never from a screenshot someone sends.</p><p>Paystack may hold payouts until it has finished checking the account. A Starter account stops taking money at KSh 600,000 in total.</p><p>Euros are still arranged by message, and złoty go by BLIK.</p><p class="hint">Card numbers and M-Pesa PINs never pass through this dashboard.</p></section>';
  return head('Online giving',['home','Home'],open?'<span class="chip on">On</span>':'<span class="chip wait">Off for now</span>','Visitors cannot pay on the website yet. Until they can, this is how a gift reaches you.')+'<section class="panel"><h2>For now</h2><div class="flow">'+[['people','They message you the amount'],['quotes','You reply with how to pay'],['gifts','You write the gift down']].map(function(x){return '<div>'+tile(x[0])+'<p>'+x[1]+'</p></div>';}).join('')+'</div><h2>Before online payment can be switched on</h2><div class="line"><div><b>A Paystack account in MASA\u2019s name</b><small>Paystack handles M-Pesa and card payments.</small></div><span class="chip wait">To do</span></div><div class="line"><div><b>One small test payment reaches your bank</b><small>So no donor is the first to try it.</small></div><span class="chip wait">To do</span></div><p class="hint">It is switched on by whoever set up your website, once both are done. Card numbers and M-Pesa PINs never pass through this dashboard.</p></section>';
}
var HELP=[
 ['Do I have to translate?','No. Type the English and save: Kiswahili and Polish fill themselves in. Machine translation can be wrong, so read them for anything that matters, and correct the box if needed.'],
 ['How do I put something on the website?','Press a task on the Home screen, fill in the boxes, check "How it will look", then press "Put on website". It shows on the website in a minute or two.'],
 ['I saved, but the website looks the same.','Wait two minutes, then refresh the website page.'],
 ['I made a mistake. What do I do?','Press "Undo" in Recent changes. You can also open the item, fix it and save again, or press "Take off".'],
 ['I am not ready to show it yet.','Press "Save for later". It stays off the website until you press "Put on website".'],
 ['What must I check before adding a child\u2019s photo or story?','A parent or guardian has signed the consent form. No full name, school name or home place. If a family changes their mind, remove it the same day.'],
 ['Who can see what I type?','Gifts and people are stored privately, for your team only. Treat everything under "On your website" as public, even while it is switched off.'],
 ['A family wants everything erased.','Remove it here the same day. Earlier copies are still kept in the website\u2019s history, so ask your technical person to erase those too.'],
 ['Can I see who visited?','You see how many, which country or area, and what they read. Never names. Anyone can choose not to be counted.'],
 ['Can two of us use it?','Yes. Each person signs in on their own phone or computer. If you both change the same item, the last save is the one that shows.'],
 ['I lost my phone.','Ask the account owner to delete that key on GitHub and make you a new one. The old one stops working at once.'],
 ['I have no internet.','You can keep typing. Saving needs internet, and the dashboard tells you if it did not go through.']
];
function help(){ return head('Help',['home','Home'],'','Short answers, in plain words.')+HELP.map(function(h){return '<details><summary>'+h[0]+'</summary><div class="inner"><p>'+h[1]+'</p></div></details>';}).join(''); }
var stayIn=true;
function signin(){
  return '<main><div class="wrap signin"><form class="panel" data-signin novalidate><img src="../images/logo-mark.svg" alt="MASA"><h1 tabindex="-1">Team sign in</h1><p class="lead">Paste your private key. You only do this once on each phone or computer.</p><div class="field'+(signMsg?' bad':'')+'"><label for="key">Private key</label><input class="in" id="key" type="password" autocomplete="off" autocapitalize="none" spellcheck="false">'+(signMsg?'<p class="err" role="alert">'+esc(signMsg)+'</p>':'')+'</div><button type="button" class="tick" role="checkbox" aria-checked="'+stayIn+'" data-act="stay"><span class="box">'+ic('check')+'</span><span>Keep me signed in on this device</span></button><button class="b main" type="submit">'+(mode==='checking'?'<span class="spin" aria-hidden="true"></span>Checking':'Sign in')+'</button><p class="hint">No key? Ask the person who owns the website\u2019s GitHub account.</p></form></div></main>';
}
function doneView(){
  var d=doneInfo;
  return head(d.title)+'<section class="panel done enter"><div class="ring">'+ic('check')+'</div><h2>'+esc(d.line)+'</h2><p>'+esc(d.more)+'</p><div class="filters" style="justify-content:center"><a class="b main" href="#'+d.back+'" data-act="closedone">'+d.backLabel+'</a>'+(d.again?'<a class="b" href="#'+d.again+'" data-act="closedone">Add another</a>':'')+(d.web?'<a class="b quiet" href="../index.html" target="_blank" rel="noopener">Open website</a>':'')+(d.undo?'<button class="b quiet" data-act="undo">Undo</button>':'')+'</div></section>';
}

/* ---------- render ---------- */
function render(moved){
  if(mode==='loading'){ $app.innerHTML='<div class="loading" role="status"><span class="spin" aria-hidden="true"></span>Opening the dashboard</div>'; return; }
  if(mode==='offline'){ $app.innerHTML='<main><div class="wrap signin"><section class="panel"><h1 tabindex="-1">Cannot open yet</h1><p>'+esc(signMsg)+'</p><button class="b main" data-act="retry">Try again</button><button class="b quiet" data-act="signout">Sign out</button></section></div></main>'; return; }
  if(mode!=='in'){ var typed=document.getElementById('key'), was=typed?typed.value:''; $app.innerHTML=signin(); if(was) document.getElementById('key').value=was; return; }
  var r=route(), y=window.scrollY, active=document.activeElement, keepSel=null;
  if(active&&active!==document.body){
    if(active.dataset&&active.dataset.act) keepSel='[data-act="'+active.dataset.act+'"]'+(active.dataset.k?'[data-k="'+active.dataset.k+'"]':'')+(active.dataset.v?'[data-v="'+active.dataset.v.replace(/"/g,'\\"')+'"]':'');
  }
  var typedCount=['gcname','gckey'].map(function(id){var i=document.getElementById(id); return i?[id,i.value]:null;}).filter(Boolean);
  var open=[].map.call($app.querySelectorAll('details[open]'),function(x){return x.querySelector('summary').textContent;});
  var body;
  if(doneInfo) body=doneView();
  else if(r.area==='home') body=home();
  else if(r.area==='website') body=website();
  else if(r.area==='more') body=more();
  else if(r.area==='visitors') body=visitors();
  else if(r.area==='giving') body=giving();
  else if(r.area==='help') body=help();
  else if(AREA[r.area]) body=(AREA[r.area].list&&!r.arg)?listView(r.area):formView();
  else body=home();
  $app.innerHTML=shell(body);
  if(!moved){
    typedCount.forEach(function(t){ var i=document.getElementById(t[0]); if(i&&!VIS.fresh) i.value=t[1]; }); VIS.fresh=false;
    [].forEach.call($app.querySelectorAll('details'),function(x){ if(!x.dataset.cal&&open.indexOf(x.querySelector('summary').textContent)>-1) x.open=true; });
    var bad=Object.keys(errors).some(function(k){return /_(sw|pl)$/.test(k);}), trb=$app.querySelector('details[data-tr]'); if(bad&&trb) trb.open=true;
    window.scrollTo(0,y);
    if(keepSel){ var el=$app.querySelector(keepSel); if(el) el.focus({preventScroll:true}); }
  } else { window.scrollTo(0,0); var h=$app.querySelector('h1'); if(h) h.focus({preventScroll:true}); }
}

var toastTimer, toastAt=0;
function toast(text,undoable){
  clearTimeout(toastTimer); toastAt=Date.now();
  $toast.innerHTML='<div><span>'+esc(text)+'</span>'+(undoable?'<button class="b small" data-act="undo">Undo</button>':'')+'</div>';
  toastTimer=setTimeout(function(){$toast.innerHTML='';},6000);
}
function record(text,undo){
  log.unshift({text:text,undo:undo||null,when:new Date().toLocaleString('en-KE',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'})});
  log=log.slice(0,20); log.slice(5).forEach(function(c){c.undo=null;});
  keep_.set('masa-log',JSON.stringify(log));
}

/* ---------- writing changes ---------- */
function saveSite(mutate,message){ return change(CFG.repo,'data/content.json',mutate,'Dashboard: '+message).then(function(s){ SITE=s; view(); }); }
function saveRec(mutate,message){
  if(RECSTATE!=='ready') return Promise.reject(Problem('The private store is not connected.'));
  return change(CFG.records,'records.json',function(o){ o.gifts=o.gifts||[]; o.people=o.people||[]; mutate(o); },'Dashboard: '+message,EMPTYREC).then(function(o){ REC=o; view(); });
}
function uploadPending(values){
  var paths=values.filter(function(v){return PENDING[v]&&!PENDING[v].done;});
  return paths.reduce(function(chain,p){ return chain.then(function(){ return putFile(CFG.repo,p,PENDING[p].b64,'Dashboard: add '+p).then(function(){ PENDING[p].done=true; }); }); },Promise.resolve());
}
/* a file the dashboard uploaded is deleted once nothing on the website points at it */
function deleteUnused(path){
  if(!/^(photos|files)\/up-/.test(path||'')||JSON.stringify(SITE).indexOf(path)>-1) return Promise.resolve();
  return gh(repoPath(CFG.repo,path)+'?ref='+CFG.branch).then(function(f){ return gh(repoPath(CFG.repo,path),{method:'DELETE',body:JSON.stringify({message:'Dashboard: delete '+path,sha:f.sha,branch:CFG.branch})}); });
}
function replaceIn(list,id,item){ var at=-1; list.forEach(function(x,i){ if(String(x.id)===String(id)) at=i; }); if(at<0) list.push(item); else list[at]=item; }
function listOf(obj,k){ return withIds(obj[STORE[k]]||(obj[STORE[k]]=[])); }
/* turn what was typed into what the website reads */
function toStored(k,d,publishing,prev){
  var a=AREA[k], out=Object.assign({},prev);
  a.fields.forEach(function(x){
    if(x.type==='consent'&&a.web) return;
    var v=d[x.k];
    if(x.type==='number') v=String(v==null?'':v).trim()===''?0:num(v);
    else if(typeof v==='string') v=v.trim();
    out[x.k]=v==null?'':v;
    if(x.tr) ['_sw','_pl'].forEach(function(s){ var t=String(d[x.k+s]||'').trim(); if(t) out[x.k+s]=t; else delete out[x.k+s]; });
  });
  if(!a.web){ out.id=d.id||newId(); return out; }
  if(d.own&&d.own.length) out.own=d.own; else delete out.own;
  out.show=publishing;
  if(k==='events'){ out.status=d.state==='Postponed'?'postponed':d.state==='Completed'?'completed':''; delete out.state; }
  if(k==='fund') out.updated=TODAY;
  if(a.list) out.id=d.id||newId();
  return out;
}
function performSave(k,d,publishing){
  var a=AREA[k], label=a.list?a.title(toStored(k,d,publishing,{})):a.name;
  var verb=!a.web?'Saved ':a.noHide?'Updated ':publishing?'Put on website: ':d.on?'Taken off website: ':'Saved for later: ';
  var files=a.fields.filter(function(x){return x.type==='photo'||x.type==='file';}).map(function(x){return d[x.k];});
  var undo=null;
  if(!a.web){
    var item=toStored(k,d,true);
    return saveRec(function(o){ var list=withIds(o[k]); var i=-1; list.forEach(function(x,n){ if(x.id===item.id) i=n; }); undo={kind:'rec',k:k,id:item.id,before:i<0?null:clone(list[i])}; replaceIn(list,item.id,item); },verb+a.one).then(function(){ record(verb+label,undo); });
  }
  return uploadPending(files).then(function(){
    return saveSite(function(s){
      if(a.list){
        var list=listOf(s,k), prev=list.filter(function(x){return x.id===d.id;})[0], item=toStored(k,d,publishing,prev);
        if(!d.id) d.id=item.id; else item.id=d.id;
        undo={kind:'list',k:k,id:item.id,before:prev?clone(prev):null};
        replaceIn(list,item.id,item);
      } else if(k==='fund'){ undo={kind:'key',key:'fundraiser',before:clone(s.fundraiser||{show:false})}; s.fundraiser=toStored(k,d,publishing,s.fundraiser); }
      else if(k==='story'){ undo={kind:'key',key:'story_month',before:clone(s.story_month||{show:false})}; s.story_month=toStored(k,d,publishing,s.story_month); }
      else if(k==='numbers'){
        undo={kind:'key',key:'impact',before:clone(s.impact||[])};
        var rows=s.impact||(s.impact=[]), year=num(d.year)||String(d.year).trim(), at=-1;
        rows.forEach(function(x,i){ if(String(x.year)===String(year)) at=i; });
        var row=toStored(k,d,publishing,at<0?{}:rows[at]); row.year=String(year);
        a.fields.forEach(function(x){ if(x.type==='number'&&!row[x.k]) delete row[x.k]; });
        if(at<0) rows.push(row); else rows[at]=row;
      } else if(k==='words'){
        undo={kind:'key',key:'words',before:clone(s.words||{})};
        var w={};
        WKEYS.forEach(function(key){ var def=WORDS[key]||{}, en=String(d[key]||'').trim(), sw=String(d[key+'_sw']||'').trim(), pl=String(d[key+'_pl']||'').trim();
          var enSame=!en||en===def.en;
          if(enSame&&(!sw||sw===def.sw)&&(!pl||pl===def.pl)) return;
          w[key]=enSame?def.en:en;
          /* a new English line with the old translation would be out of date, so those visitors get the English */
          if(sw&&(enSame||sw!==def.sw)) w[key+'_sw']=sw;
          if(pl&&(enSame||pl!==def.pl)) w[key+'_pl']=pl;
        });
        if(d.own&&d.own.length) w.own=d.own;
        s.words=w;
      } else if(k==='contacts'){
        undo={kind:'contacts',settings:{whatsapp:s.settings.whatsapp,email:s.settings.email},before:clone(s.contacts||{})};
        var digits=String(d.whatsapp).replace(/\D/g,''); if(/^0\d{9}$/.test(digits)) digits='254'+digits.slice(1);
        s.settings.whatsapp=digits; s.settings.email=String(d.email).trim();
        var c=s.contacts||(s.contacts={});
        Object.keys(BUILT).forEach(function(key){ var v=String(d[key]||'').trim(); c[key]=v===BUILT[key]?'':v; });
      }
    },verb+a.one).then(function(){ record(verb+label,undo); });
  });
}
function undo(){
  var c=log[0]; if(!c||!c.undo||saving) return;
  var u=c.undo, job;
  saving='undo'; doneInfo=null; toast('Undoing');
  if(u.kind==='rec') job=saveRec(function(o){ var list=withIds(o[u.k]); if(!u.before) o[u.k]=list.filter(function(x){return x.id!==u.id;}); else replaceIn(list,u.id,u.before); },'undo');
  else job=saveSite(function(s){
    if(u.kind==='list'){ var list=listOf(s,u.k); if(!u.before) s[STORE[u.k]]=list.filter(function(x){return x.id!==u.id;}); else replaceIn(list,u.id,u.before); }
    else if(u.kind==='contacts'){ s.settings.whatsapp=u.settings.whatsapp; s.settings.email=u.settings.email; s.contacts=u.before; }
    else s[u.key]=u.before;
  },'undo');
  job.then(function(){ saving=''; log.shift(); keep_.set('masa-log',JSON.stringify(log)); render(false); toast('Undone: '+c.text); },
    function(e){ saving=''; render(false); toast('Could not undo. '+(e.plain||'Try again.')); });
}

/* ---------- saving ---------- */
function validate(k,d,publishing){
  var a=AREA[k], e={};
  a.fields.forEach(function(x){
    var v=String(d[x.k]==null?'':d[x.k]).trim();
    if(x.req&&!v&&(publishing||x===a.fields[0])) e[x.k]=x.type==='photo'?'Choose a photo.':x.type==='date'?'Choose a date.':x.type==='choice'||x.type==='month'?'Tap one.':x.type==='file'?'Choose a file.':'Fill in this box.';
    else if(v&&x.type==='number'&&!/^\d+$/.test(v.replace(/[,\s]/g,''))) e[x.k]='Type numbers only, like 2500.';
    else if(v&&x.email&&!/^\S+@\S+\.\S+$/.test(v)) e[x.k]='Type an email like name@example.com.';
    else if(v&&x.url&&!/^https?:\/\/\S+\.\S+/.test(v)) e[x.k]='Paste the whole link, starting with https://';
    else if(x.type==='consent'&&a.web&&!d[x.k]) e[x.k]=publishing?'This cannot go on the website until someone has agreed.':'Even hidden, this is saved where the public could find it. Tick the box once someone has agreed.';
  });
  if(k==='gifts'&&d.amount&&num(d.amount)<1) e.amount='Type an amount above 0.';
  if(k==='fund'&&publishing&&d.goal&&num(d.goal)<1) e.goal='Type a goal above 0.';
  if(k==='contacts'&&d.whatsapp){ var n=String(d.whatsapp).replace(/\D/g,''); if(n.length<10||n.length>15) e.whatsapp='Type the whole number with the country code, like +254 722 000 000.'; }
  if(k==='contacts') ['mpesa','blik'].forEach(function(key){ var v=String(d[key]||'').trim(), n=v.replace(/\D/g,''); if(v&&(!/^[+\d ]+$/.test(v)||n.length<9||n.length>15)) e[key]='Type the whole number, digits only, like +254 722 000 000.'; });
  return e;
}
function save(how){
  if(saving) return;
  var r=route(), k=r.area, a=AREA[k], d=current(), publishing=how==='publish';
  var takingOff=how==='hide'&&webOn(k,r.arg);
  failed=''; errors=takingOff?{}:validate(k,d,publishing);
  if(Object.keys(errors).length){ render(false); var first=$app.querySelector('.bad'); if(first){ first.scrollIntoView({block:'center'}); var c=first.querySelector('input:not(.sr),textarea,button,summary'); if(c) c.focus({preventScroll:true}); } return; }
  keep(d); saving=how; confirmFor=null;
  var isNew=a.list&&r.arg==='new', send, words={done:0,failed:''}, stale=!takingOff&&a.web&&handStale(k,d,r.arg);
  translating=!takingOff&&a.web&&wanted(k,d,r.arg).length>0;
  render(false);
  (translating?fillTranslations(k,d,r.arg):Promise.resolve(words)).then(function(result){
    words=result; if(translating){ translating=false; storeDrafts(); }
    /* taking something off only hides the saved copy; half-typed changes are not sent along */
    send=clone(takingOff?savedCopy(k,r.arg):d);
    if(!takingOff&&a.web) send.own=handKeys(k,d,r.arg);
    delete send._mt; delete send._typed; send.on=takingOff;
    return performSave(k,send,publishing);
  }).then(function(){
    saving=''; dropDraft(r.key); Object.keys(PENDING).forEach(function(p){ if(PENDING[p].done) delete PENDING[p].b64; });
    var line=!a.web?(a.one.charAt(0).toUpperCase()+a.one.slice(1))+' saved.':takingOff?'Taken off your website.':publishing?'Saved to your website.':'Saved for later.';
    var more=!a.web?'Only your team can see it.':takingOff||publishing?'The website catches up in a minute or two.':'Visitors do not see it. Open it again when you are ready.';
    if(words.failed) more+=' Saved without translation: '+words.failed+' Kiswahili and Polish readers see the English for now. Save it again later to translate.';
    else if(words.done) more+=' Kiswahili and Polish were translated for you. Open it again to read them.';
    if(stale) more+=' The translation you typed yourself was kept: check it still matches the new English.';
    var canUndo=!!(log[0]&&log[0].undo);
    if(route().key!==r.key){ render(false); toast(line,canUndo); return; }
    doneInfo={title:a.name,line:line,more:more,back:a.list?k:'home',backLabel:a.list?'Back to '+a.name:'Back to Home',again:isNew?k+'-new':'',web:a.web,undo:canUndo};
    render(true);
  },function(e){
    saving=''; failed=e.plain||'Something went wrong. Try again.';
    if(route().key!==r.key){ failed=''; render(false); toast('Not saved. '+(e.plain||'')); return; }
    render(false); var box=$app.querySelector('.saveerr'); if(box) box.scrollIntoView({block:'center'});
  });
}
function removeItem(){
  if(saving) return;
  var r=route(), k=r.area, a=AREA[k];
  saving='remove'; confirmFor=null; failed=''; toast(k==='story'?'Emptying the story':'Removing');
  var undoInfo=null, gone='', job;
  if(!a.web) job=saveRec(function(o){ var list=withIds(o[k]), x=list.filter(function(v){return String(v.id)===r.arg;})[0]; if(x) undoInfo={kind:'rec',k:k,id:x.id,before:clone(x)}; o[k]=list.filter(function(v){return String(v.id)!==r.arg;}); },'remove '+a.one);
  else if(k==='story') job=saveSite(function(s){ gone=(s.story_month||{}).image||''; s.story_month={show:false}; },'empty the story');
  else job=saveSite(function(s){ var list=listOf(s,k), x=list.filter(function(v){return String(v.id)===r.arg;})[0];
    if(x){ gone=x.image||x.file||''; undoInfo={kind:'list',k:k,id:x.id,before:clone(x)}; }
    s[STORE[k]]=list.filter(function(v){return String(v.id)!==r.arg;}); },'remove '+a.one);
  job.then(function(){
    var uploaded=/^(photos|files)\/up-/.test(gone);
    return deleteUnused(gone).then(function(){ return uploaded; },function(){ toast('Removed from the page, but the file could not be deleted.'); return uploaded; });
  }).then(function(uploaded){
    saving=''; dropDraft(r.key); if(uploaded) undoInfo=null;
    record(k==='story'?'Emptied the story of the month':'Removed from '+a.name,undoInfo);
    go(a.list?k:'home'); render(true); toast(k==='story'?'The story is empty and off your website.':'Removed.',!!undoInfo);
  },function(e){ saving=''; failed=e.plain||'Try again.'; render(false); toast('Not removed. '+failed); });
}

/* ---------- photos and documents from the device ---------- */
function stamp(){ return 'up-'+TODAY.replace(/-/g,'')+'-'+Math.random().toString(36).slice(2,8); }
/* photos are made small for slow connections; redrawing also drops the hidden location data */
function shrink(file){
  return new Promise(function(ok,no){
    var url=URL.createObjectURL(file), img=new Image();
    img.onload=function(){
      var s=Math.min(1,1400/Math.max(img.naturalWidth,img.naturalHeight)), c=document.createElement('canvas');
      c.width=Math.round(img.naturalWidth*s); c.height=Math.round(img.naturalHeight*s);
      var g=c.getContext('2d'); g.fillStyle='#fff'; g.fillRect(0,0,c.width,c.height); g.drawImage(img,0,0,c.width,c.height); URL.revokeObjectURL(url);
      var data=c.toDataURL('image/webp',0.8), ext='webp';
      if(data.indexOf('data:image/webp')!==0){ data=c.toDataURL('image/jpeg',0.82); ext='jpg'; }
      ok({path:'photos/'+stamp()+'.'+ext,url:data,b64:data.split(',')[1],name:file.name});
    };
    img.onerror=function(){ URL.revokeObjectURL(url); no(Problem('That picture could not be opened. Try a JPG or PNG.')); };
    img.src=url;
  });
}
function readPdf(file){
  return new Promise(function(ok,no){
    if(!/\.pdf$/i.test(file.name)&&file.type!=='application/pdf') return no(Problem('Choose a PDF file.'));
    if(file.size>8*1024*1024) return no(Problem('That file is too big. Keep it under 8 MB.'));
    var rd=new FileReader(); rd.onload=function(){ ok({path:'files/'+stamp()+'.pdf',url:'',b64:String(rd.result).split(',')[1],name:file.name}); }; rd.onerror=function(){ no(Problem('That file could not be read.')); }; rd.readAsDataURL(file);
  });
}

/* ---------- actions ---------- */
function setValue(k,v){ var d=current(); d[k]=v; keep(d); delete errors[k]; }
function copy(text){
  var fail=function(){ var el=document.getElementById('copytext'); if(el){ var s=window.getSelection(), rg=document.createRange(); rg.selectNodeContents(el); s.removeAllRanges(); s.addRange(rg); } toast('Could not copy. Press and hold the words to copy them.'); };
  if(!navigator.clipboard) return fail();
  navigator.clipboard.writeText(text).then(function(){toast('Copied.');},fail);
}
function signOut(){
  KEY=''; keep_.del('masa-key'); keep_.del('masa-drafts'); keep_.del('masa-log'); drafts={}; log=[]; SITE=null; REC=null; DATA={}; PENDING={}; VIS.data={}; doneInfo=null; signMsg=''; mode='out'; render(true);
}
function countSwitch(name,key){
  saving='counting'; VIS.msg=''; render(false);
  var end=new Date().toISOString().slice(0,19)+'Z';
  return gc(name,key,'stats/total?start='+encodeURIComponent(end.slice(0,10)+'T00:00:00Z')+'&end='+encodeURIComponent(end))
    .then(function(){ return saveRec(function(o){ o.counting_key=key; },'save counting key'); })
    .then(function(){ return saveSite(function(s){ s.settings.counting=name; },'switch visitor counting on'); })
    .then(function(){ saving=''; VIS.data={}; VIS.error=''; VIS.fresh=true; record('Visitor counting switched on'); render(false); toast('Counting is on. Visitors are asked first.'); },
      function(e){ saving=''; VIS.msg=e.plain||'That did not work. Try again.'; render(false); });
}
document.addEventListener('click',function(ev){
  var link=ev.target.closest('a[href^="#"]');
  if(link&&link.getAttribute('href')===location.hash){ ev.preventDefault(); doneInfo=null; errors={}; failed=''; render(true); return; }
  var b=ev.target.closest('[data-act]'); if(!b) return;
  var act=b.dataset.act, k=b.dataset.k, v=b.dataset.v;
  if(act==='closedone'){ doneInfo=null; return; }
  if(act==='undo'){ $toast.innerHTML=''; var was=doneInfo; undo(); if(was) go(was.back); return; }
  if(act==='big'){ var on=document.documentElement.classList.toggle('big'); keep_.set('masa-big',on?'1':''); render(false); return; }
  if(act==='signout'){ signOut(); return; }
  if(act==='retry'){ load(); return; }
  if(act==='stay'){ stayIn=!stayIn; render(false); var s=$app.querySelector('[data-act="stay"]'); if(s) s.focus(); return; }
  if(act==='range'){ VIS.range=v; VIS.picked=-1; VIS.error=''; render(false); return; }
  if(act==='reload'){ delete VIS.data[VIS.range]; VIS.error=''; render(false); return; }
  if(act==='bar'){ VIS.picked=+v; render(false); return; }
  if(act==='countoff'){ saving='counting'; saveSite(function(s){ s.settings.counting=''; },'switch visitor counting off').then(function(){ saving=''; record('Visitor counting switched off'); render(false); toast('Counting is off.'); },function(e){ saving=''; toast('Not changed. '+(e.plain||'')); }); return; }
  if(act==='filter'){ filter=v; render(false); return; }
  if(act==='lang'){ lang=v; render(false); return; }
  if(act==='tlang'){ thanksLang=v; render(false); return; }
  if(act==='copy'){ copy(document.getElementById('copytext').textContent); return; }
  if(act==='copyv'){ if(!v) toast('No number typed yet.'); else copy(v); return; }
  if(saving) return;
  if(act==='choose'){ setValue(k,v); render(false); return; }
  if(act==='tick'){ setValue(k,!current()[k]); render(false); return; }
  if(act==='day'){ setValue(k,v); calMonth=null; render(false); var sm=$app.querySelector('details[data-cal="'+k+'"]'); if(sm){ sm.open=false; sm.querySelector('summary').focus({preventScroll:true}); } return; }
  if(act==='cal'){ var dt=new Date(+b.dataset.y,+b.dataset.m,1); calMonth={k:k,y:dt.getFullYear(),m:dt.getMonth()}; render(false); return; }
  if(act==='hide'){ save('hide'); return; }
  if(act==='translate'){
    var here=route(), draft=current();
    if(!AREA[here.area].fields.some(function(x){return x.tr&&String(draft[x.k]||'').trim();})){ toast('Type the English first.'); return; }
    if(!wanted(here.area,draft,here.arg).length){ toast('Already filled in. Empty a box to translate it again.'); return; }
    keep(draft); saving='translate'; render(false);
    fillTranslations(here.area,draft,here.arg).then(function(res){
      saving=''; storeDrafts(); render(false);
      var box=route().key===here.key&&$app.querySelector('details[data-tr]'); if(box) box.open=true;
      toast(res.failed?'Not translated. '+res.failed:'Translated. Read them through, then save.');
    });
    return;
  }
  if(act==='discard'){ dropDraft(route().key); errors={}; failed=''; render(false); toast('Put back as it was.'); return; }
  if(act==='askremove'){ confirmFor=route().key; render(false); var c=$app.querySelector('[data-act="noremove"]'); if(c) c.focus(); return; }
  if(act==='noremove'){ confirmFor=null; render(false); return; }
  if(act==='remove'){ removeItem(); return; }
  if(act==='addmoney'){
    var inp=document.getElementById('addamt'), typed=inp.value.replace(/[,\s]/g,''), amt=Number(typed);
    if(!/^\d+$/.test(typed)||amt<1){ document.getElementById('adderr').textContent='Type the amount in numbers, like 2000.'; inp.focus(); return; }
    var d=current(); d.raised=num(d.raised)+amt; keep(d); render(false);
    toast(money(amt)+' added. Press the maroon button below to save it.'); return;
  }
});
document.addEventListener('input',function(ev){
  var t=ev.target; if(!t.dataset||!t.dataset.k||t.dataset.act) return;
  setValue(t.dataset.k,t.value);
  if(/_(sw|pl)$/.test(t.dataset.k)){ var dr=current(), typed=dr._typed||(dr._typed={}); if(t.value.trim()) typed[t.dataset.k]=true; else delete typed[t.dataset.k]; if(dr._mt) delete dr._mt[t.dataset.k]; keep(dr); }
  var fl=t.closest('.field'); if(fl){ fl.classList.remove('bad'); var e=fl.querySelector('.err'); if(e) e.remove(); t.removeAttribute('aria-invalid'); }
  var r=route(), frame=document.getElementById('frame');
  if(frame) frame.innerHTML=preview(r.area,current());
  if(r.area==='gifts'){ var c=document.getElementById('copytext'); if(c) c.textContent=thanksText(current()); }
});
document.addEventListener('change',function(ev){
  var t=ev.target; if(!t.dataset||!t.dataset.file||!t.files[0]) return;
  var file=t.files[0], k=t.dataset.file, at=route().key;
  toast('Preparing '+file.name);
  (t.accept==='image/*'?shrink(file):readPdf(file)).then(function(p){
    PENDING[p.path]=p; if(route().key!==at) return;
    setValue(k,p.path); render(false); toast('Ready: '+file.name+'. It is uploaded when you save.');
  },function(e){ toast(e.plain||'That file could not be used.'); });
});
document.addEventListener('submit',function(ev){
  ev.preventDefault();
  var form=ev.target;
  if(form.hasAttribute('data-signin')){
    var typed=document.getElementById('key').value.replace(/\s/g,'');
    if(!typed){ signMsg='Paste your private key first.'; render(false); return; }
    KEY=typed; signMsg=''; load(true); return;
  }
  if(form.hasAttribute('data-counting')){
    if(saving) return;
    var name=document.getElementById('gcname').value.trim().toLowerCase().replace(/^https?:\/\//,'').replace(/\.goatcounter\.com.*$/,''), key=document.getElementById('gckey').value.replace(/\s/g,'')||(REC&&REC.counting_key)||'';
    if(!/^[a-z0-9-]{2,60}$/.test(name)){ VIS.msg='Type your counting name: letters, numbers and dashes.'; render(false); return; }
    if(!key){ VIS.msg='Paste the reading key too.'; render(false); return; }
    countSwitch(name,key); return;
  }
  save('publish');
});
/* a photo saved a moment ago may not be on the website yet: fetch it straight from the files */
document.addEventListener('error',function(ev){
  var img=ev.target; if(img.tagName!=='IMG'||img.dataset.retried) return;
  var src=img.getAttribute('src')||''; if(src.indexOf('../')!==0) return;
  img.dataset.retried='1'; img.src='https://raw.githubusercontent.com/'+CFG.owner+'/'+CFG.repo+'/'+CFG.branch+'/'+src.slice(3);
},true);
window.addEventListener('hashchange',function(){ errors={}; failed=''; confirmFor=null; calMonth=null; filter='All'; doneInfo=null; VIS.msg=''; if(Date.now()-toastAt>400) $toast.innerHTML=''; if(mode==='in') render(true); });
window.addEventListener('beforeunload',function(e){ if(saving){ e.preventDefault(); e.returnValue=''; } });

/* ---------- start ---------- */
function loadRecords(){
  return gh('/repos/'+CFG.owner+'/'+CFG.records).then(function(repo){
    if(repo.private!==true){ RECSTATE='public'; return; }
    return readFile(CFG.records,'records.json').then(function(f){ REC=Object.assign(clone(EMPTYREC),f.json); RECSTATE='ready'; },function(e){ if(e.status!==404) throw e; RECSTATE='ready'; });
  },function(e){ if(e.status!==404&&e.status!==403) throw e; RECSTATE='missing'; });
}
function load(signingIn){
  mode=signingIn?'checking':'loading'; REC=clone(EMPTYREC); RECSTATE=''; render(false);
  gh('/repos/'+CFG.owner+'/'+CFG.repo).then(function(){
    return Promise.all([readFile(CFG.repo,'data/content.json'),fetch('words.json',{cache:'no-cache'}).then(function(r){return r.json();}),loadRecords()]);
  }).then(function(res){
    SITE=res[0].json; SITE.settings=SITE.settings||{}; WORDS=res[1]; view(); mode='in';
    if(signingIn){ keep_.set('masa-key',KEY,!stayIn); toast('Signed in.'); }
    /* the team's own visits are left out of the figures */
    keep_.set('nocount','1');
    Object.keys(drafts).forEach(function(k){ var d=drafts[k]; if(d&&d.image&&/^photos\/up-/.test(d.image)&&JSON.stringify(SITE).indexOf(d.image)<0) d.image=''; if(d&&d.file&&/^files\/up-/.test(d.file)&&JSON.stringify(SITE).indexOf(d.file)<0) d.file=''; });
    render(true); if(countingOn()) loadVisitors('7');
  }).catch(function(e){
    var msg=e.plain||'The website\u2019s files could not be read.';
    if(signingIn||e.status===401){ if(e.status===401) keep_.del('masa-key'); KEY=''; mode='out'; signMsg=e.status===404?'This key does not include the website. Ask for a key that does.':msg; }
    else { mode='offline'; signMsg=msg; }
    render(true);
  });
}
if(keep_.get('masa-big')) document.documentElement.classList.add('big');
if(KEY) load(); else { mode='out'; render(false); }
})();
