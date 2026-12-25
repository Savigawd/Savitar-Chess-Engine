export function createVoiceInput({button,label,status,canListen,positionKey,apply}) {
  const Recognition=globalThis.SpeechRecognition||globalThis.webkitSpeechRecognition;
  let active=null, listening=false;
  function paint(on,message) {
    listening=on;
    button.setAttribute('aria-pressed',String(on));
    label.textContent=on?'Stop listening':'Start mic';
    if(message)status.textContent=message;
  }
  function stop(message='Microphone off.') {
    const session=active;active=null;
    if(session){try{session.recognition.abort();}catch{}}
    paint(false,message);
  }
  button.disabled=!Recognition;
  if(!Recognition)status.textContent='Speech recognition unavailable here. Type a move instead.';
  button.addEventListener('click',()=>{
    if(active){stop();return;}
    if(!Recognition||!canListen())return;
    const recognition=new Recognition();
    const session={recognition,key:positionKey(),index:0};active=session;
    recognition.lang='en-US';recognition.interimResults=false;recognition.continuous=true;recognition.maxAlternatives=1;
    recognition.onstart=()=>{if(active===session)paint(true,'Listening. Say one move at a time.');};
    recognition.onerror=e=>{
      if(active!==session)return;
      const messages={'not-allowed':'Microphone access was not granted. Type a move or allow mic access and retry.','service-not-allowed':'Speech service unavailable. Type a move instead.','audio-capture':'No microphone was available.','network':'Speech service connection failed. Type a move or retry.','no-speech':'No speech detected. Try again.'};
      stop(messages[e.error]||'Speech recognition stopped. Try again or type a move.');
    };
    recognition.onend=()=>{if(active===session){active=null;paint(false,'Microphone off. Start again to continue.');}};
    recognition.onresult=event=>{
      if(active!==session)return;
      if(!canListen()||session.key!==positionKey()){stop('Board changed. Start the microphone again.');return;}
      for(let i=Math.max(event.resultIndex,session.index);i<event.results.length;i++){
        const result=event.results[i];if(!result.isFinal)continue;
        session.index=i+1;
        const spoken=result[0].transcript;
        if(!canListen()||session.key!==positionKey()){stop('Board changed. Start the microphone again.');return;}
        apply(spoken);
        session.key=positionKey();
        // One final utterance = one move, never replay earlier results.
        break;
      }
    };
    try{paint(true,'Starting microphone...');recognition.start();}catch{stop('Could not start the microphone. Type a move instead.');}
  });
  return {stop, get active(){return listening;}};
}
