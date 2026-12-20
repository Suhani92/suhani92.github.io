/* ---- Settings you fill in -------------------------------------------------
   CONTACT_FORM: your Formspree endpoint, e.g. "https://formspree.io/f/abcdwxyz".
     Until it is set, "Send message" opens the visitor's email app with the
     message filled in, so the form is never a dead end.
   EN_POINTE_VIDEO: link to the video of you performing with En Pointe.
     The "Watch me perform" link stays hidden until this is set. */
var CONTACT_FORM = "";
var EN_POINTE_VIDEO = "";
var CONTACT_EMAIL = "suhanig@andrew.cmu.edu";

/* ---- YouTube clips -------------------------------------------------------
   Paste each link (or just the 11-character video id) between the quotes.
   A clip left empty is simply left out of the page. */
var YT = {
  darpa:   "https://youtu.be/d3jWORL8ors?t=369",   // DARPA Triage Challenge talk
  f1tenth: "",   // F1TENTH race video
  skills:  "",   // agentic skill transfer demo
  ballet:  ""    // ballet performance
};

/* Photos are optional: if a file is missing from images/, its slot is removed and the
   layout closes up, so the page never shows an empty box. */
function miss(el){
  var slot=el.closest('.slot'); if(!slot) return;
  var entry=slot.closest('.entry')||slot.closest('.pub'), gal=slot.closest('.gal');
  slot.remove();
  if(entry && !entry.querySelector('.thumb,.pthumb')) entry.classList.add('no-thumb');
  if(gal && !gal.querySelector('.slot')) gal.remove();
}
function portraitMiss(img){
  var s=img.closest('.portrait'); if(!s) return;
  s.classList.add('initials'); s.innerHTML='<span>SG</span>';
}

document.addEventListener('DOMContentLoaded',function(){
  /* YouTube: thumbnail with a play button, loads the player only when clicked */
  function ytId(s){
    s=String(s||'').trim();
    var m=s.match(/(?:youtu\.be\/|[?&]v=|embed\/|shorts\/)([\w-]{11})/);
    if(m) return m[1];
    return /^[\w-]{11}$/.test(s)?s:'';
  }
  document.querySelectorAll('[data-yt]').forEach(function(el){
    var raw=YT[el.getAttribute('data-yt')], id=ytId(raw);
    var tm=String(raw||'').match(/[?&](?:t|start)=(\d+)/), start=tm?'&start='+tm[1]:'';
    if(!id){ miss(el); return; }
    var label=el.getAttribute('data-label')||'video';
    el.innerHTML='<button class="yt-btn" type="button" aria-label="Play video: '+label+'">'+
      '<img src="https://i.ytimg.com/vi/'+id+'/hqdefault.jpg" alt=""><span class="play"></span></button>';
    el.querySelector('button').addEventListener('click',function(){
      el.innerHTML='<iframe src="https://www.youtube-nocookie.com/embed/'+id+'?autoplay=1&rel=0'+start+'" title="'+label+
        '" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>';
    });
  });


  /* En Pointe video link */
  var ep=document.getElementById('enpointe');
  if(ep && EN_POINTE_VIDEO){ ep.querySelector('a').href=EN_POINTE_VIDEO; ep.hidden=false; }

  /* Looping project clips: respect reduced motion */
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){
    document.querySelectorAll('video[autoplay]').forEach(function(v){ v.removeAttribute('autoplay'); v.pause(); v.controls=true; });
  }

  /* Contact form */
  var f=document.getElementById('cform');
  if(f){
    var st=document.getElementById('fstatus'), btn=f.querySelector('button[type=submit]');
    function say(msg,kind){ st.textContent=msg; st.className='fstatus '+(kind||''); }
    f.addEventListener('submit',function(e){
      e.preventDefault();
      var name=f.name.value.trim(), email=f.email.value.trim(), msg=f.message.value.trim();
      f.querySelectorAll('[aria-invalid]').forEach(function(x){x.removeAttribute('aria-invalid')});
      var bad=null;
      if(!name){ bad=f.name; }
      else if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){ bad=f.email; }
      else if(msg.length<5){ bad=f.message; }
      if(bad){ bad.setAttribute('aria-invalid','true'); bad.focus();
        say(bad===f.email?'Please enter a valid email address.':bad===f.name?'Please add your name.':'Please write a short message.','err'); return; }
      if(f._gotcha.value) return;   // bot filled the hidden field
      if(!CONTACT_FORM){
        var subject='Message from '+name+' via your website';
        var body=msg+'\n\n'+name+' ('+email+')';
        window.location.href='mailto:'+CONTACT_EMAIL+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
        say('Your email app should open with the message ready to send.','ok'); return;
      }
      btn.disabled=true; say('Sending…');
      fetch(CONTACT_FORM,{method:'POST',body:new FormData(f),headers:{'Accept':'application/json'}})
        .then(function(r){ return r.json().catch(function(){return {};}).then(function(d){ return {ok:r.ok,d:d}; }); })
        .then(function(res){
          if(res.ok){ f.reset(); say('Thanks, your message was sent. I\'ll get back to you soon.','ok'); }
          else{ var m=(res.d&&res.d.errors&&res.d.errors.map(function(x){return x.message}).join(' '))||'';
            say('Sorry, that didn\'t go through. '+(m?m+' ':'')+'You can email me at '+CONTACT_EMAIL+'.','err'); }
        })
        .catch(function(){ say('Sorry, that didn\'t go through. You can email me at '+CONTACT_EMAIL+'.','err'); })
        .finally(function(){ btn.disabled=false; });
    });
  }

  /* Light / dark switch. Follows the device setting until the button is pressed. */
  var b=document.getElementById('theme'), root=document.documentElement;
  if(b){
    var mq=window.matchMedia('(prefers-color-scheme: dark)');
    var isDark=function(){var t=root.getAttribute('data-theme'); return t?t==='dark':mq.matches;};
    b.addEventListener('click',function(){
      var next=isDark()?'light':'dark'; root.setAttribute('data-theme',next);
      try{localStorage.setItem('theme',next);}catch(e){}
      window.dispatchEvent(new Event('themechange'));
    });
    if(mq.addEventListener) mq.addEventListener('change',function(){window.dispatchEvent(new Event('themechange'))});
  }
});
