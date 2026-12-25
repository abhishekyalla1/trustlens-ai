import {copy,explain} from './cloud.js?v=3.1.0';
import {messages} from './ai-state.js?v=3.1.0';
const id=location.hash.slice(1);
const output=document.querySelector('#response'),button=document.querySelector('#generate');
if(location.protocol!=='chrome-extension:' && /^[\da-f-]{36}$/.test(id)){
  history.replaceState(null,'',location.pathname);
  const channel=new BroadcastChannel(id);
  const handshake=setTimeout(()=>{
    channel.close();
    output.textContent='Preview expired. Reopen Cloud AI from the message checker.';
  },15000);
  channel.onmessage=({data})=>{
    if(!data || !Object.hasOwn(copy,data.lang) || typeof data.text!=='string') return;
    clearTimeout(handshake);
    channel.onmessage=null;
    const {lang,text}=data, labels=copy[lang];
    document.documentElement.lang=lang;
    document.documentElement.toggleAttribute('data-dark',data.dark);
    document.querySelector('#warning').textContent=labels[6];
    output.textContent='Puter…';
    const expiry=setTimeout(()=>finish({error:6}),300000);
    let finished=false,job,timer;
    function finish(result){
      if(finished)return;
      finished=true;
      job?.abort();
      clearTimeout(timer);
      clearTimeout(expiry);
      button.hidden=true;
      output.textContent=result.answer||messages[lang][result.error];
      channel.postMessage(result);
      channel.close();
    }
    window.addEventListener('pagehide',()=>finish({error:6}),{once:true});
    const sdk=document.createElement('script');
    sdk.src='https://js.puter.com/v2/';
    timer=setTimeout(()=>finish({error:5}),20000);
    sdk.onerror=()=>finish({error:5});
    sdk.onload=()=>{
      if(finished)return;
      if(!window.puter?.auth?.isSignedIn || !window.puter?.ai?.chat)return finish({error:5});
      clearTimeout(timer);
      const signInLabel={
        en:'Sign in to Puter', te:'Puter లో సైన్ ఇన్ చేయండి',
        hi:'Puter में साइन इन करें', ta:'Puter உள்நுழைவு', kn:'Puter ಗೆ ಸೈನ್ ಇನ್ ಮಾಡಿ'
      }[lang];
      const client=window.puter;
      let signingIn;
      function showAction(error=''){
        if(finished)return;
        clearTimeout(timer);
        timer=undefined;
        try {
          signingIn=!client.auth.isSignedIn();
        } catch {
          return finish({error:5});
        }
        if(signingIn && typeof client.auth.signIn!=='function')return finish({error:5});
        button.textContent=signingIn?signInLabel:labels[3];
        button.hidden=false;
        button.disabled=false;
        output.textContent=error ? error+'\n\n'+text : text;
      }
      // Recover when a popup completed but the SDK did not settle its promise.
      window.addEventListener('focus',()=>{
        if(!finished && signingIn && button.disabled && !job){
          try { if(client.auth.isSignedIn()) showAction(); }
          catch { finish({error:5}); }
        }
      });
      showAction();
      button.onclick=async()=>{
        if(finished||button.disabled)return;
        button.disabled=true;
        if(signingIn){
          // Keep popup creation in the click handler. A late login cannot send text.
          output.textContent=signInLabel+'…';
          timer=setTimeout(()=>showAction(messages[lang][4]),120000);
          const attempt=timer;
          try{
            if(!client.auth.isSignedIn()) await client.auth.signIn();
            if(timer===attempt)showAction(client.auth.isSignedIn()?'':messages[lang][4]);
          }catch{
            if(timer===attempt)showAction(messages[lang][4]);
          }
          return;
        }
        job=new AbortController();
        output.textContent='GPT-4.1 mini…';
        timer=setTimeout(()=>finish({error:6}),120000);
        try {
          const answer=await explain(client,lang,text,job.signal);
          finish({answer});
        }catch(e){
          if(e?.message==='sign-in'){job=undefined;showAction(messages[lang][4]);}
          else finish({error:7});
        }
      };
    };
    document.head.append(sdk);
  };
  channel.postMessage('ready');
}
