import {copy,explain} from './cloud.js?v=3.0.1';
import {messages} from './ai-state.js?v=3.0.1';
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
      output.textContent=text;
      button.textContent=labels[3];
      button.hidden=false;
      button.onclick=async()=>{
        if(finished||button.disabled)return;
        button.disabled=true;
        job=new AbortController();
        output.textContent='GPT-4.1 mini…';
        timer=setTimeout(()=>finish({error:6}),120000);
        try {
          const answer=await explain(window.puter,lang,text,job.signal);
          finish({answer});
        }catch(e){finish({error:e?.message==='sign-in'?4:7});}
      };
    };
    document.head.append(sdk);
  };
  channel.postMessage('ready');
}
