import {copy,explain} from './cloud.js?v=3.0.0';
const id=location.hash.slice(1);
const output=document.querySelector('#response'),button=document.querySelector('#generate');
if(location.protocol!=='chrome-extension:' && /^[\da-f-]{36}$/.test(id)){
  history.replaceState(null,'',location.pathname);
  const channel=new BroadcastChannel(id);
  channel.onmessage=({data})=>{
    if(!data || !Object.hasOwn(copy,data.lang) || typeof data.text!=='string') return;
    channel.onmessage=null;
    const {lang,text}=data, labels=copy[lang];
    document.documentElement.lang=lang;
    document.documentElement.toggleAttribute('data-dark',data.dark);
    document.querySelector('#warning').textContent=labels[6];
    output.textContent='Puter…';
    const fail=()=>{output.textContent=labels[5];channel.postMessage({error:true});channel.close();};
    const sdk=document.createElement('script');
    sdk.src='https://js.puter.com/v2/';
    let timeout=setTimeout(()=>{sdk.onload=null;fail();},20000);
    sdk.onerror=()=>{clearTimeout(timeout);fail();};
    sdk.onload=()=>{
      clearTimeout(timeout);
      output.textContent=text;
      button.textContent=labels[3];
      button.hidden=false;
      button.onclick=async()=>{
        button.disabled=true;
        output.textContent='GPT-4.1 mini…';
        try {
          const answer=await Promise.race([explain(window.puter,lang,text),
            new Promise((_,reject)=>{timeout=setTimeout(reject,120000);})]);
          output.textContent=answer;
          channel.postMessage({answer});
          channel.close();
        } catch {fail();}
        finally {clearTimeout(timeout);button.hidden=true;}
      };
    };
    document.head.append(sdk);
  };
  channel.postMessage('ready');
}
