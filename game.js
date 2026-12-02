(() => {
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  const $ = id => document.getElementById(id);
  const ui = {
    levelTag:$('levelTag'),scene:$('sceneLabel'),nodes:$('nodeList'),angle:$('angleValue'),
    slider:$('angleSlider'),pol:$('polValue'),clarity:$('clarityValue'),status:$('stageStatus'),
    hint:$('canvasHint'),target:$('targetValue'),note:$('panelNote'),objective:$('objectiveText'),
    modal:$('resultModal'),resultTitle:$('resultTitle'),resultMessage:$('resultMessage'),
    resultEyebrow:$('resultEyebrow'),symbol:$('resultSymbol'),next:$('nextBtn')
  };
  const state = {level:1,selected:0,angles:[0,0,0],targets:[42,132,82],solved:false,lost:false,elapsed:0,remaining:75,last:0,clarity:100,spot:0,canvasW:900,canvasH:515};
  const nodeNames=['Polarizer A','Analyzer B','Fog compensator'];
  const nodeSub=['ENTRY FILTER','CROSS FILTER','REFRACTION FILTER'];
  const nodes=[{x:.30,y:.43},{x:.55,y:.43},{x:.74,y:.43}];
  const wrapAngle = a => ((a%180)+180)%180;
  const diffAngle = (a,b) => Math.min(Math.abs(wrapAngle(a)-wrapAngle(b)),180-Math.abs(wrapAngle(a)-wrapAngle(b)));
  const count=()=>state.level===1?2:3;
  const aligned=i=>diffAngle(state.angles[i],state.targets[i])<=7;
  const allAligned=()=>Array.from({length:count()},(_,i)=>aligned(i)).every(Boolean);
  function reset(level=state.level){
    state.level=level;state.selected=0;state.angles=[0,0,0];state.targets=level===1?[42,132,82]:[28,118,72];
    state.solved=false;state.lost=false;state.elapsed=0;state.remaining=75;state.clarity=100;state.spot=0;
    ui.modal.classList.add('hidden');
    document.querySelectorAll('.level-btn').forEach(b=>b.classList.toggle('active',Number(b.dataset.level)===level));
    ui.levelTag.textContent='LEVEL 0'+level;ui.scene.textContent=level===1?'LIGHTHOUSE · CALM CONDITIONS':'LIGHTHOUSE · DENSE SEA FOG';
    ui.objective.textContent=level===1?'Align both filters to illuminate the bridge stress lines.':'Align all filters and catch the bridge in the rotating beam before fog closes in.';
    ui.note.textContent=level===1?'Match each filter to its hidden stress direction. Select a node, then rotate until its indicator turns cyan.':'Fog refracts the beam. Keep the filters aligned and wait for the rotating spotlight to sweep across the bridge.';
    ui.hint.textContent=level===1?'SELECT A FILTER · ROTATE TO ALIGN':'FOG ACTIVE · FOLLOW THE ROTATING BEAM';
    ui.target.textContent='Hidden in glass';renderNodes();sync();draw();
  }
  function renderNodes(){
    ui.nodes.innerHTML='';
    for(let i=0;i<count();i++){
      const b=document.createElement('button');b.className='node-item'+(i===state.selected?' active':'');b.innerHTML='<span class="node-chip">'+String.fromCharCode(65+i)+'</span><span class="node-copy"><strong>'+nodeNames[i]+'</strong><small>'+nodeSub[i]+'</small></span><span class="node-state">'+(aligned(i)?'LOCKED':'TUNE')+'</span>';
      b.addEventListener('click',()=>{state.selected=i;renderNodes();sync();draw();});ui.nodes.appendChild(b);
    }
  }
  function sync(){
    const a=Math.round(state.angles[state.selected]);ui.angle.innerHTML=a+'<span>°</span>';ui.slider.value=a;ui.pol.textContent=a+'°';
    ui.clarity.textContent=Math.round(state.clarity)+'%';ui.status.textContent=state.solved?'BRIDGE VERIFIED':state.lost?'SIGNAL LOST':allAligned()?'FILTERS ALIGNED':'SYSTEM READY';
    ui.target.textContent=aligned(state.selected)?'Stress line revealed':'Hidden in glass';
  }
  function rotate(delta){
    if(state.solved||state.lost)return;
    state.angles[state.selected]=wrapAngle(state.angles[state.selected]+delta);renderNodes();sync();draw();
    if(allAligned()&&(state.level===1||beamHitsBridge()))win();
  }
  function beamHitsBridge(){return state.spot>.22&&state.spot<.78;}
  function win(){
    state.solved=true;ui.modal.classList.remove('hidden');ui.symbol.textContent='✦';ui.resultEyebrow.textContent='OPTICAL LOCK ACHIEVED';ui.resultTitle.textContent=state.level===1?'First light, found.':'The bridge is revealed.';ui.resultMessage.textContent=state.level===1?'Both cross-filters are aligned. The hidden stress lines glow through the transparent span.':'All three filters are aligned and the spotlight has caught the bridge through the sea fog.';ui.next.textContent=state.level===1?'Enter the fog level →':'Play again ↻';sync();draw();
  }
  function lose(){
    state.lost=true;ui.modal.classList.remove('hidden');ui.symbol.textContent='◌';ui.resultEyebrow.textContent='OPTICAL SIGNAL LOST';ui.resultTitle.textContent='Fog swallowed the beam.';ui.resultMessage.textContent='The refraction bands overwhelmed the lighthouse. Recalibrate the filters and try again.';ui.next.textContent='Retry level ↻';sync();draw();
  }
  function resize(){
    const rect=canvas.getBoundingClientRect();const dpr=Math.min(window.devicePixelRatio||1,2);
    canvas.width=Math.round(rect.width*dpr);canvas.height=Math.round(rect.width/1.75*dpr);
    state.canvasW=canvas.width/dpr;state.canvasH=canvas.height/dpr;ctx.setTransform(dpr,0,0,dpr,0,0);draw();
  }
  function line(x1,y1,x2,y2,color,width=1){ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();}
  function draw(){
    const w=state.canvasW,h=state.canvasH;if(!w||!h)return;ctx.clearRect(0,0,w,h);
    const sky=ctx.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#0b2235');sky.addColorStop(.65,'#0a1c2b');sky.addColorStop(1,'#06121d');ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
    // Distant coastal silhouettes
    ctx.fillStyle='#102b3b';ctx.beginPath();ctx.moveTo(0,h*.59);ctx.lineTo(w*.13,h*.48);ctx.lineTo(w*.22,h*.55);ctx.lineTo(w*.34,h*.47);ctx.lineTo(w*.48,h*.58);ctx.lineTo(w*.62,h*.49);ctx.lineTo(w*.76,h*.56);ctx.lineTo(w*.9,h*.46);ctx.lineTo(w,h*.55);ctx.lineTo(w,h);ctx.lineTo(0,h);ctx.fill();
    // Water with subtle horizontal glints
    ctx.fillStyle='#081925';ctx.fillRect(0,h*.63,w,h*.37);
    for(let i=0;i<28;i++){const y=h*(.66+i*.012);const x=(i*97+state.elapsed*12)%(w+100)-50;line(x,y,x+25+(i%4)*13,y,'#23485a'+(state.level===2?'55':'44'),.7);}
    // Lighthouse tower and beacon
    ctx.fillStyle='#132e40';ctx.beginPath();ctx.moveTo(w*.105,h*.52);ctx.lineTo(w*.13,h*.25);ctx.lineTo(w*.155,h*.52);ctx.fill();
    ctx.fillStyle='#23465a';ctx.fillRect(w*.118,h*.22,w*.024,h*.045);ctx.fillStyle='#8deafa';ctx.fillRect(w*.122,h*.235,w*.016,h*.012);
    // Beam cone, level 2 rotates
    const beamAngle=state.level===2?Math.sin(state.elapsed*1.05)*.34:0;
    const bx=w*.13,by=h*.255;ctx.save();ctx.translate(bx,by);ctx.rotate(beamAngle);
    const beam=ctx.createLinearGradient(0,0,w*.85,0);beam.addColorStop(0,'#a5f5ff25');beam.addColorStop(1,'#a5f5ff00');ctx.fillStyle=beam;ctx.beginPath();ctx.moveTo(0,-h*.015);ctx.lineTo(w*.83,-h*.26);ctx.lineTo(w*.83,h*.27);ctx.lineTo(0,h*.015);ctx.closePath();ctx.fill();ctx.restore();
    // Bridge pylons and glass span
    const bridgeX=w*.28,bridgeY=h*.57,bridgeW=w*.53,bridgeH=h*.15;
    ctx.fillStyle='#25485b';ctx.fillRect(bridgeX,bridgeY+bridgeH*.75,bridgeW,bridgeH*.25);
    ctx.fillStyle='#13384b';ctx.fillRect(bridgeX+w*.04,bridgeY-bridgeH*.85,w*.025,bridgeH*1.7);ctx.fillRect(bridgeX+bridgeW-w*.065,bridgeY-bridgeH*.85,w*.025,bridgeH*1.7);
    ctx.fillStyle='#17465c88';ctx.fillRect(bridgeX,bridgeY,bridgeW,bridgeH*.75);ctx.strokeStyle='#67dff566';ctx.lineWidth=1.3;ctx.strokeRect(bridgeX,bridgeY,bridgeW,bridgeH*.75);
    // Glass stress lines: reveal progressively when filters lock
    const reveal=state.solved?1:state.angles.slice(0,count()).filter((a,i)=>aligned(i)).length/count();
    ctx.save();ctx.globalAlpha=.16+reveal*.84;ctx.strokeStyle=state.solved?'#a4fbff':'#5de4f5';ctx.lineWidth=1.3+reveal*1.3;ctx.shadowColor='#58eaff';ctx.shadowBlur=7*reveal;
    for(let k=0;k<6;k++){ctx.beginPath();ctx.moveTo(bridgeX+w*.04+k*w*.075,bridgeY+bridgeH*.05);ctx.bezierCurveTo(bridgeX+w*(.18+k*.06),bridgeY+bridgeH*.25,bridgeX+w*(.25+k*.04),bridgeY+bridgeH*.2,bridgeX+w*.24+k*w*.075,bridgeY+bridgeH*.7);ctx.stroke();}
    ctx.restore();
    // Filter nodes and optical ray
    for(let i=0;i<count();i++){
      const n=nodes[i],x=w*n.x,y=h*n.y,ang=state.angles[i]*Math.PI/180,ok=aligned(i);
      ctx.save();ctx.translate(x,y);
      ctx.strokeStyle=ok?'#8df5e0':'#6c9bad';ctx.lineWidth=i===state.selected?2:1.3;ctx.beginPath();ctx.arc(0,0,Math.min(w*.035,20),0,Math.PI*2);ctx.stroke();
      ctx.strokeStyle=ok?'#b6fff0':'#79d8ec';ctx.globalAlpha=.65;ctx.beginPath();ctx.moveTo(-Math.cos(ang)*w*.027,-Math.sin(ang)*w*.027);ctx.lineTo(Math.cos(ang)*w*.027,Math.sin(ang)*w*.027);ctx.stroke();
      ctx.globalAlpha=1;ctx.fillStyle=ok?'#a5ffdf':'#5bb9d1';ctx.beginPath();ctx.arc(0,0,3.2,0,Math.PI*2);ctx.fill();
      if(i===state.selected){ctx.strokeStyle='#f5d18d';ctx.setLineDash([3,4]);ctx.beginPath();ctx.arc(0,0,Math.min(w*.046,27),0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);}
      ctx.fillStyle='#c6e6f2';ctx.font='10px DM Mono';ctx.textAlign='center';ctx.fillText(String.fromCharCode(65+i),0,-Math.min(w*.05,29));ctx.restore();
      if(i<count()-1){line(x+15,y,nodes[i+1].x*w-15,nodes[i+1].y*h,ok?'#80e9df77':'#4d819666',1.2);}
    }
    // rotating spotlight cone across bridge in level 2
    if(state.level===2){
      const sx=w*.13,sy=h*.25;const t=(Math.sin(state.elapsed*1.05)+1)/2;state.spot=t;
      ctx.save();ctx.globalCompositeOperation='screen';ctx.fillStyle='#9cefff13';ctx.beginPath();ctx.moveTo(sx,sy);ctx.lineTo(w*(.35+t*.45),h*.42);ctx.lineTo(w*(.35+t*.45),h*.72);ctx.closePath();ctx.fill();ctx.restore();
      // Fog bands slide across the optical path
      for(let i=0;i<4;i++){const yy=h*(.31+i*.13)+Math.sin(state.elapsed*.7+i)*h*.025;const xx=(state.elapsed*(18+i*6)+i*w*.27)%(w+w*.35)-w*.2;const fog=ctx.createLinearGradient(xx,yy,xx+w*.36,yy);fog.addColorStop(0,'#b5d9e000');fog.addColorStop(.5,'#b5d9e02b');fog.addColorStop(1,'#b5d9e000');ctx.fillStyle=fog;ctx.fillRect(xx,yy,w*.36,h*.045);}
      // screen fog accumulation when filters are not aligned
      state.clarity=Math.max(8,100-state.elapsed*1.1-(allAligned()?0:state.elapsed*.45));ctx.fillStyle='#c6e3ed'+Math.round((100-state.clarity)*.24).toString(16).padStart(2,'0');ctx.fillRect(0,0,w,h);
      ui.clarity.textContent=Math.round(state.clarity)+'%';
    }else{state.spot=1;state.clarity=100;}
    // Stage labels
    ctx.fillStyle='#8eb6c8';ctx.font='9px DM Mono';ctx.textAlign='left';ctx.fillText(state.level===1?'CALM AIR · NO REFRACTION':'SEA FOG · REFRACTION BAND ACTIVE',w*.04,h*.09);
    ctx.textAlign='right';ctx.fillStyle='#5e8297';ctx.fillText('POLARISCOPE / '+(state.level===1?'02':'03')+' NODES',w*.96,h*.09);
    if(state.level===2&&!state.solved&&!state.lost){ctx.fillStyle='#f1c77c';ctx.textAlign='center';ctx.font='11px DM Mono';ctx.fillText('TIME '+Math.ceil(state.remaining)+'s',w*.5,h*.93);}
    if(state.solved){ctx.fillStyle='#a8fff0';ctx.textAlign='center';ctx.font='bold 13px DM Mono';ctx.fillText('STRESS LINES REVEALED',w*.5,h*.92);}
  }
  function frame(ts){
    if(!state.last)state.last=ts;const dt=Math.min((ts-state.last)/1000,.05);state.last=ts;
    if(state.level===2&&!state.solved&&!state.lost){state.elapsed+=dt;state.remaining-=dt;if(state.remaining<=0)lose();}
    else if(!state.solved&&!state.lost)state.elapsed+=dt;
    draw();\n    if(state.level===2&&!state.solved&&!state.lost&&allAligned()&&beamHitsBridge())win();\n    requestAnimationFrame(frame);
  }
  canvas.addEventListener('click',e=>{
    const rect=canvas.getBoundingClientRect(),x=(e.clientX-rect.left)/rect.width,y=(e.clientY-rect.top)/rect.height;
    let best=-1,dist=1;
    for(let i=0;i<count();i++){const d=Math.hypot(x-nodes[i].x,y-nodes[i].y);if(d<dist){dist=d;best=i;}}
    if(best>=0&&dist<.09){state.selected=best;renderNodes();sync();draw();}
  });
  $('angleSlider').addEventListener('input',e=>{if(state.solved||state.lost)return;state.angles[state.selected]=wrapAngle(Number(e.target.value));renderNodes();sync();draw();if(allAligned()&&(state.level===1||beamHitsBridge()))win();});
  $('rotateLeft').addEventListener('click',()=>rotate(-5));$('rotateRight').addEventListener('click',()=>rotate(5));
  $('restartBtn').addEventListener('click',()=>reset());document.querySelectorAll('.level-btn').forEach(b=>b.addEventListener('click',()=>reset(Number(b.dataset.level))));
  ui.next.addEventListener('click',()=>reset(state.level===1?2:state.level));
  window.addEventListener('keydown',e=>{
    if(e.key.toLowerCase()==='r'){reset();return;}
    if(['a','ArrowLeft'].includes(e.key)){e.preventDefault();rotate(-5);}
    if(['d','ArrowRight'].includes(e.key)){e.preventDefault();rotate(5);}
    if(['1','2','3'].includes(e.key)){const i=Number(e.key)-1;if(i<count()){state.selected=i;renderNodes();sync();draw();}}
  });
  window.addEventListener('resize',resize);
  reset(1);resize();requestAnimationFrame(frame);
})();