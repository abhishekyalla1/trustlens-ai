import {allowance,wording} from './availability.js?v=3.2.0';
import {copy,explain} from './cloud.js?v=3.2.0';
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
    const w=wording(lang), account=document.querySelector('#account');
    document.querySelector('#fallback').textContent=w.fallback;
    document.querySelector('#cost').textContent=w.cost;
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
      account.textContent='';
      output.textContent=result.closed ? w.fallback : result.answer ? w.cloud+' · GPT-4.1 mini\n'+result.answer : messages[lang][result.error];
      channel.postMessage(result.closed ? {closed:true} : result);
      channel.close();
    }
    window.addEventListener('pagehide',()=>finish({error:job?6:0,closed:!job}),{once:true});
    const sdk=document.createElement('script');
    sdk.src='https://js.puter.com/v2/';
    timer=setTimeout(()=>finish({error:5}),20000);
    sdk.onerror=()=>finish({error:5});
    sdk.onload=()=>{
      if(finished)return;
      if(!window.puter?.auth?.isSignedIn || !window.puter?.ai?.chat)return finish({error:5});
      clearTimeout(timer);
      const signInLabel=w.login;
      const client=window.puter;
      let signingIn, retry=false, generation=0;
      async function showAction(error=''){
        if(finished)return;
        const turn=++generation;
        clearTimeout(timer);
        timer=undefined;
        try {
          signingIn=!client.auth.isSignedIn();
        } catch {
          return finish({error:5});
        }
        if(signingIn && typeof client.auth.signIn!=='function')return finish({error:5});
        button.hidden=true;
        output.textContent=error ? error+'\n\n'+text : text;
        if(error)channel.postMessage({status:error+' '+w.fallback});
        account.textContent=signingIn ? w.login : w.signed+' …';
        if(!signingIn){
          let limit, quota='unknown';
          try{
            quota=allowance(await Promise.race([
              client.auth.getMonthlyUsage?.(),
              new Promise(resolve=>{limit=setTimeout(resolve,5000);})
            ]));
          }catch{ /* A failed lookup says nothing about the remaining allowance. */ }
          finally{clearTimeout(limit);}
          if(finished || turn!==generation)return;
          account.textContent=w.signed+' · '+(quota==='unknown'?w.quotaUnknown:w[quota]);
          if(quota==='empty'){
            channel.postMessage({status:w.empty+' '+w.fallback});
            return;
          }
        }
        button.textContent=signingIn?signInLabel:retry?w.retry:labels[3];
        button.hidden=false;
        button.disabled=false;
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
        if(finished||button.disabled||button.hidden)return;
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
        const current=job=new AbortController();
        output.textContent='GPT-4.1 mini…';
        channel.postMessage({status:output.textContent});
        function recover(index){
          if(finished || job!==current)return;
          job=undefined;
          current.abort();
          retry=index!==4;
          showAction(messages[lang][index]);
        }
        timer=setTimeout(()=>recover(6),120000);
        try {
          const answer=await explain(client,lang,text,current.signal);
          if(job===current)finish({answer});
        }catch(e){
          recover(e?.message==='sign-in'?4:7);
        }
      };
    };
    document.head.append(sdk);
  };
  channel.postMessage('ready');
}
