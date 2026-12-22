// Only reads the displayed orientation of a previously verified archived game.
// This function is serialized by chrome.scripting; keep all helpers inside it.
export function readBoardOrientation(expectedPath) {
  if (!['chess.com','www.chess.com'].includes(location.hostname) || location.pathname.replace(/\/$/,'') !== expectedPath) return null;
  const candidates = [...document.querySelectorAll('wc-chess-board, chess-board, #board-layout-chessboard, .board-layout-chessboard, #chessboard')];
  const visible = candidates.map(el=>({el,rect:el.getBoundingClientRect()})).filter(x=>x.rect.width>150&&x.rect.height>150&&Math.abs(x.rect.width/x.rect.height-1)<.2);
  // Prefer the actual board element to a surrounding layout container.
  visible.sort((a,b)=>Number(['WC-CHESS-BOARD','CHESS-BOARD'].includes(b.el.tagName))-Number(['WC-CHESS-BOARD','CHESS-BOARD'].includes(a.el.tagName)) || b.rect.width*b.rect.height-a.rect.width*a.rect.height);
  for (const {el,rect} of visible) {
    const roots=[el]; if(el.shadowRoot)roots.push(el.shadowRoot);
    // The visible coordinate labels are the strongest indicator. Their screen
    // positions reflect CSS transforms as well as coordinate text changes.
    const labels=[];
    for(const root of roots)for(const text of root.querySelectorAll('svg text, .coordinates span, .coordinate')) {
      const value=text.textContent.trim().toLowerCase();if(!/^[a-h1-8]$/.test(value))continue;
      const r=text.getBoundingClientRect();if(!r.width||!r.height)continue;
      labels.push({value,x:r.left+r.width/2,y:r.top+r.height/2});
    }
    for(const a of labels.filter(x=>x.value==='a'))for(const h of labels.filter(x=>x.value==='h'))if(Math.abs(a.y-h.y)<rect.height*.15&&Math.abs(a.x-h.x)>rect.width*.55)return a.x<h.x?'white':'black';
    for(const one of labels.filter(x=>x.value==='1'))for(const eight of labels.filter(x=>x.value==='8'))if(Math.abs(one.x-eight.x)<rect.width*.15&&Math.abs(one.y-eight.y)>rect.height*.55)return one.y>eight.y?'white':'black';
    for(const value of [el.getAttribute('orientation'),el.getAttribute('data-orientation'),el.getAttribute('data-board-orientation')])if(typeof value==='string'&&['white','black','w','b'].includes(value.toLowerCase()))return ['b','black'].includes(value.toLowerCase())?'black':'white';
    if(['flipped','board-flipped','orientation-black','black-orientation'].some(c=>el.classList.contains(c)))return 'black';
    if(['orientation-white','white-orientation'].some(c=>el.classList.contains(c)))return 'white';
    if(el.hasAttribute('flipped'))return el.getAttribute('flipped')==='false'?'white':'black';
    if(['WC-CHESS-BOARD','CHESS-BOARD'].includes(el.tagName))return 'white';
  }
  return null;
}
