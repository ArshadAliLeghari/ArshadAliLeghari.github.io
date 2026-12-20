/*
 * The floating monogram is an orthographic 3D assembly. Its metal, glass,
 * machined edges and PCB traces are drawn locally, including on devices
 * without WebGL. Textures live in memory and are shared by all the frames.
 */
'use strict';
(() => {
  const canvas = document.querySelector('#assembly');
  if (!canvas || !canvas.getContext) return;
  const g = canvas.getContext('2d', {alpha:true});
  if (!g) return;
  const PI = Math.PI, TAU = PI*2, {sin,cos,abs,min,max,round} = Math;
  const clamp = (x,a=0,b=1)=>max(a,min(x,b));
  const mix = (a,b,t)=>a+(b-a)*t;
  let seed = 8151;
  const rand = ()=>((seed = Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const off = (w,h) => {const c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d')};
  const stops = (grad, colors) => {
    colors.forEach((s,i)=>Array.isArray(s)?grad.addColorStop(clamp(s[0]),s[1]):grad.addColorStop(i/(colors.length-1),s));
    return grad;
  };
  const grad = (ctx,x1,y1,x2,y2,...cs) => stops(ctx.createLinearGradient(x1,y1,x2,y2),cs);
  const radiate = (ctx,x,y,r,...cs)=>stops(ctx.createRadialGradient(x,y,0,x,y,r),cs);
  const box = (c,x,y,w,h,r,fill,stroke,width=1) => {
    c.beginPath();c.roundRect(x,y,w,h,r);
    if(fill){c.fillStyle=fill;c.fill()}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
  };
  const line = (c,x,y,X,Y,color,w=1)=>{
    c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=color;c.lineWidth=w;c.stroke();
  };
  const texture = (c,power) => {
    const n = c.getImageData(0,0,c.canvas.width,c.canvas.height), v=n.data;
    for(let i=0;i<v.length;i+=4) {
      const delta=(rand()+rand()-1)*power;
      v[i]+=delta;v[i+1]+=delta;v[i+2]+=delta;
    }
    c.putImageData(n,0,0);
  };
  const mark = new Path2D('M0 32 17.3 1h9L9 32z M13 32 29.9 1l4.6 8.4L22.4 32z M26.8 32 36.9 13.6 47.2 32z');
  const W=340, S=3, R=23;
  function screw(c,x,y,rad){
    c.save();c.translate(x,y);c.rotate(rand()*PI);
    const shine = (...cs)=>grad(c,-rad,-rad*.5,rad,rad*.5,...cs);
    const disk = (r,f) => {c.beginPath();c.arc(0,0,r,0,TAU);c.fillStyle=f;c.fill()};
    disk(rad+1.25,shine('#08090a','#08090a','#91948e'));
    disk(rad, '#020305');
    disk(rad*.86,shine('#ffffff','#575d60','#131818','#777','#e7e9e7'));
    disk(rad*.76,shine('#303436','#575b5d','#343739','#181b1d'));
    c.beginPath();
    for(let i=0;i<6;i++)c.lineTo(.37*rad*cos(i*PI/3),.37*rad*sin(i*PI/3));
    c.closePath();c.fillStyle='#040505';c.fill();
    c.strokeStyle=shine('#000','#222','#ccc');c.lineWidth=.67;c.stroke();c.restore();
  }
  function face(kind){
    const c=off(W*S,W*S);
    c.scale(S,S);
    const glass=kind==='glass', lid=kind==='lid';
    if(lid){
      // Bead-blasted graphite and fine machined perimeter grooves.
      c.fillStyle=grad(c,15,0,295,365,'#767a7d','#343839','#242728','#111415','#171b1a','#303434');
      c.fillRect(0,0,W,W);
      c.fillStyle=radiate(c,254,10,256,'#c0c8d12b','#2e33342a','#0000');
      c.fillRect(0,0,W,W);
      texture(c,22);
      box(c,7,7,W-14,W-14,18,null,'#d1dbd949',1);
      box(c,6.1,6.1,W-12.2,W-12.2,18,null,'#040507cf',1.1);
      // Two sparse vents, on opposite corners of the enclosure.
      for(let j=0;j<2;j++){
        if(j){c.translate(W,W);c.rotate(PI)}
        for(let y=0;y<4;y++) for(let i=0;i<20-y*1.8;i++){
          const x=47+i*4.45+y*2.15;
          c.fillStyle='#e0eaea50';c.beginPath();c.arc(x,20.5+y*4,1.16,0,TAU);c.fill();
          c.fillStyle='#08090a';c.beginPath();c.arc(x,19.6+y*4,1.19,0,TAU);c.fill();
        }
        for(let i=0;i<17;i++)line(c,226+i*4,24,226+i*4, i%4===0?31:27,'#faffef80',.78);
        line(c,220,24,220,32,'#c1ff48',1.5);
      }
      c.translate(W,W);c.rotate(PI);
      for(const i of [24,W-24]) for(const j of [24,W-24])screw(c,i,j,7);
      c.save();
      c.translate(170,170);c.rotate(-.10);c.scale(4.12,4.12);c.translate(-23.6,-16.5);
      c.shadowBlur=65;c.shadowColor='#bbff355c';c.fillStyle='#bcf741';c.fill(mark);
      c.shadowBlur=0;c.lineWidth=1.2;c.strokeStyle='#0b1007';c.stroke(mark);
      c.fillStyle='#101704';c.fill(mark);
      c.restore();
    }else{
      c.fillStyle=glass?grad(c,0,0,300,376,'#90f936','#75ca1c','#263d0f','#62970b','#c7fc38'):
        grad(c,0,0,160,380,'#3a4140','#0b100e','#1a1f1d','#363f3c');
      c.fillRect(0,0,W,W);
      for(let j=0;j<4;j++) {
        c.translate(W,0);c.rotate(PI/2);
        for(let i=0;i<45;i++){
          const x=39+i*5.9, b=22+rand()*61, e=(W*.5-x)*.37;
          c.beginPath(); c.moveTo(x,15);c.lineTo(x,b);c.lineTo(x+e,b+abs(e));c.lineTo(x+e,165);
          c.lineWidth=.36+rand()*.92;
          c.strokeStyle=glass?(i%8===1?'#faff8aad':'#10230070'):(i%8===1?'#c2ff57':'#94bb7480');
          c.stroke();
          if(i%2){box(c,x-1,6,2,8,1,glass?'#e6ff6a':'#94958e');}
          if(rand()<.42){c.beginPath();c.arc(x,b,2.1,0,TAU);c.fillStyle=glass?'#a7ef25':'#232a26';c.fill();c.stroke()}
        }
        if(!glass)for (let i=0;i<5;i++){
          const x=25+i*58, y=20+rand()*20, w=32+rand()*13;
          box(c,x-2,y-2,w+5,24,1,'#59604b');
          box(c,x,y,w,21,1,'#101412','#070807',2);
          for(let k=0;k<10;k++)box(c,x+.8+k*(w-1)/10,y-4,1.4,5,0,'#aea890');
        }
      }
      texture(c,glass?12:24);
      for(let i=0;i<3;i++)box(c,5+i*3,5+i*3,W-10-i*6,W-10-i*6,17-i*2,null,i===1?'#1416109a':'#eeffc174',.75);
      for(const i of [22,W-22]) for(const j of [22,W-22])screw(c,i,j,7);
      c.fillStyle=radiate(c,170,170,217,glass?'#041004ea':'#0e170bea','#132004ca','#89cc1700');c.fillRect(0,0,W,W);
    }
    return c.canvas;
  }
  const tops={lid:face('lid'),base:face('board'),board:face('board'),glass:face('glass')};
  // Decals drawn on the actual rotating vertical surfaces.
  function edgeMap(kind,side){
    const c=off(900,90);
    c.scale(3,3);
    if(kind==='glass'){
      for(let i=0;i<400;i++){
        const x=rand()*300,w=rand()**5*7+.18;
        const l=rand()>.52?'#f1ff98':'#2d5403';
        c.globalAlpha=rand()*.47;c.fillStyle=grad(c,x,0,x+rand()*5,30,l+'00',l,l+'00');
        c.fillRect(x,0,w,30);
      }
      c.globalAlpha=1;
      for(let i=0;i<52;i++) {
        let x=rand()*300,y=rand()*22;
        box(c,x,y+2,.68,.74,0,'#fffcc8');
      }
      for(let j of [4,23,26])line(c,0,j,300,j,'#eeff8780',j===4?.6:.38);
    }else if(kind==='board'){
      for(let i=0;i<77;i++){
        const x=4+i*3.8;
        box(c,x,9,2.5,14,.5,grad(c,x,9,x+1,23,'#444','#bbbdb3','#718068','#2b3327','#a4b39d'));
        if(i%15<4)box(c,x,11,2.5,5,.5,'#bcff3c');
      }
    }else{
      const vent=(x,w)=>{
        box(c,x,6,w,18,3,'#060808','#949c9766',.7);
        for(let j=4;j<w-3;j+=4.4)box(c,x+j,6,2.4,18,.85,grad(c,x+j,0,x+j+2.4,0,'#101213','#666a6a','#202324'));
      };
      const led=(x,y,w,h,on=true)=>{
        box(c,x-1.5,y-1.7,w+3,h+3.4,2,'#030503','#898c857a',.7);
        c.save();if(on){c.shadowColor='#acff16';c.shadowBlur=17}
        box(c,x,y,w,h,1,on?'#cdff4e':'#2a2d2c');c.restore();
      };
      if(kind==='lid'){
        if(side%2===0){vent(8,84);led(250,13,32,4);led(235,13,6,4)}
        else{for(let j=0;j<7;j++)led(12+j*8,11,3,8,j<4);vent(168,124)}
      }else{
        if(side%2===0){for(let j=0;j<12;j++)led(16+7*j,11,3,7,j<4);vent(204,82)}
        else {vent(6,109);led(218,13,62,3)}
      }
      for(const x of [138,155]){c.fillStyle='#030505';c.beginPath();c.arc(x,15,2,0,TAU);c.fill()}
    }
    return c.canvas;
  }
  const edges=['lid','glass','board','base'].reduce((maps,k)=>{maps[k]=[edgeMap(k,0),edgeMap(k,1)];return maps},{});
  // Map unit world axes to the screen. Z increases toward the top of the assembly.
  let cs,sn,tilt,lift,angle,px,py,modelScale,pixelWidth,pixelHeight;
  function plane(z){
    g.transform(cs,sn*tilt,-sn,cs*tilt,0,-z*lift);
  }

  function sideMap(z,h,width,kind){
    for(let i=0;i<4;i++){
      const a=angle+i*PI/2,dx=cos(a),dy=sin(a);
      if(dx<.006)continue;
      const len=width-2*R-2;
      g.save();g.transform(dx,dy*tilt,0,lift,-len/2*dx-dy*width/2,(-len/2*dy+dx*width/2)*tilt-z*lift);
      g.globalAlpha=min(1,dx*3);
      g.drawImage(edges[kind][i%2],0,0,len,h);
      g.restore();
    }
  }
  // Along the projected silhouette, each corner has its own specular highlight.
  function perimeter(w,r){
    const points=[],d=w/2-r;
    for(let j=0;j<4;j++){
      const x=j===0||j===3?d:-d,y=j<2?d:-d;
      for(let k=0;k<=24;k++){
        const t=(j+k/24)*PI/2;
        const u=x+r*cos(t),v=y+r*sin(t);
        points.push([cs*u-sn*v,(sn*u+cs*v)*tilt]);
      }
    }
    let first=0,last=0;
    points.forEach((p,i)=>{if(p[0]>points[first][0])first=i;if(p[0]<points[last][0])last=i});
    const front=points.concat(points).slice(first,(last>first?last:last+points.length)+1);
    return {front,L:front[0][0],cx:d*Math.sign(cs*sn)*(abs(cs)-abs(sn)),r};
  }
  function section(points,top,thick,fill){
    const y=-top*lift, h=thick*lift;
    g.beginPath();g.moveTo(points[0][0],points[0][1]+y);
    for(let i=1;i<points.length;i++)g.lineTo(points[i][0],points[i][1]+y);
    for(let i=points.length-1;i>=0;i--)g.lineTo(points[i][0],points[i][1]+y+h);
    g.closePath();g.fillStyle=fill;g.fill();
  }
  function spectrum(per,colors){
    const {L,cx,r}=per, a=clamp(cx,-L+r,L-r), scale=min(1,(L-abs(a))/r);
    const v=g.createLinearGradient(-L,0,L,0);
    colors.forEach(([x,c])=>v.addColorStop(clamp((x< -2?0:x>2?2*L:L+a+r*x*scale)/(2*L)),c));
    return v;
  }
  function specular(edges,light=false){
    return spectrum(edges,light?[
      [-3,'#a6ff22'],[-1,'#9dec0b'],[-.91,'#caff3a'],[-.65,'#7cb603'],[-.54,'#426903'],[-.42,'#d5ff52'],[-.37,'#f4ffb0'],[-.2,'#e4ff5b'],[.28,'#abdf03'],[.5,'#628f01'],[.69,'#82c803'],[.86,'#d8ff36'],[1,'#85c502'],[3,'#b6ff00']]:
      [[-3,'#161b1a'],[-1,'#303331'],[-.87,'#262929'],[-.57,'#1a1e1c'],[-.16,'#101211'],[.33,'#141716'],[.56,'#252827'],[.7,'#5c6261'],[.78,'#808383'],[.9,'#292d2d'],[1,'#1a1d1c'],[3,'#050807']]);
  }
  const metals = [
    [0,'#a5aba8'],[.008,'#313939'],[.025,'#0c100f'],[.056,'#323536'],[.095,'#555858'],[.17,'#272929'],[.34,'#111415'],[.53,'#252b28'],[.74,'#050707'],[.885,'#121414'],[.95,'#313a33'],[.975,'#070906'],[.991,'#8c9692'],[1,'#282e27']
  ];
  const crystals = [
    [0,'#f1ffb7'],[.008,'#bbff20'],[.024,'#699300'],[.049,'#edff89'],[.08,'#b0ff06'],[.12,'#72b502'],[.19,'#c1ff18'],[.28,'#669903'],[.33,'#a3ed07'],[.51,'#d4ff36'],[.58,'#ebff78'],[.73,'#80ba00'],[.86,'#a7fe09'],[.93,'#74d500'],[.965,'#e2ff77'],[.978,'#75d200'],[.99,'#cafe07'],[1,'#f2ff8e']
  ];
  const blend=(a,fn)=>{g.save();g.globalAlpha=a;fn();g.restore()};
  function slab(z,h,w,kind,spacing){
    const glass=kind==='glass', lid=kind==='lid', board=kind==='board',base=kind==='base';
    const edge=perimeter(w,R), f=edge.front,l=edge.L;
    const roll=specular(edge,glass);
    const bar=grad(g,-l,0,l,0,...(glass?crystals:metals));
    const rim=grad(g,-l,0,l,0,'#b5bcbe','#525654','#e3e9e8','#494e4b','#111514','#898e8e','#303a36');
    // Bevel, internal visible edges, reflected light, then the top.
    section(f,z,h,roll);
    blend(glass?.61:.52,()=>section(f,z,h,bar));
    if(glass){
      section(f,z-h+1.7,1.65,'#d8ff4a');
      section(f,z-h+5,1.05,'#548207');
      section(f,z-3.1,1.2,'#f1ff9e');
      section(f,z-h*.61,2.1,'#3151006e');
      sideMap(z,h,w,kind);
      for(let k=1;k<6;k++)section(f,z-h+1-k*1.25,2.7,'#adff0015');
    }else{
      if(!base){
        for(let k=0;k<10;k++){
          blend((1-k/10)**1.7*.67,()=>section(f,z-h+2+k*1.24,1.8,grad(g,-l,0,l,0,'#ccff31','#95ec00','#668e04','#b9ff2e','#446501','#a4ef01')));
        }
      }
      section(f,z-h+2,2,'#050808');
      section(f,z-h+2.8,.9,base?rim:'#d0ff70');
      section(f,z-2,1.3,'#050606');
      section(f,z-3.15,.58,'#c5d0cc66');
      if(board){section(f,z-5,h-10,'#080a0a');sideMap(z-3,h-6,w,kind)}
      else sideMap(z-3.4,h-7,w,kind);
      if(!lid)for(let k=0;k<6;k++)blend(.11*(6-k)/6,()=>section(f,z-2.8-k*1.4,1.75,'#abff18'));
    }
    g.save();plane(z);
    box(g,-w/2,-w/2,w,w,R,'#151914');g.clip();
    g.drawImage(tops[kind],-w*.5,-w*.5,w,w);
    if(!lid){
      // Occlusion from the slab above changes as the stack opens.
      const cut=clamp(.38+.14*(spacing-1),.30,.55);
      const tint=glass?'#153600':'#baff16';
      g.fillStyle=grad(g,-sn*w*.70,-cs*w*.70,sn*w*.70,cs*w*.70,[0,tint+'00'],[cut,'#071100c9'],[.70,'#080f05c2'],[.91,tint+'47'],[1,tint+'07']);
      g.fillRect(-w/2,-w/2,w,w);
      for(let k=0;k<7;k++)box(g,-w/2+1+k*3,-w/2+1+k*3,w-2-k*6,w-2-k*6,R-k*2,null,(glass?'#e1ff43':'#aff82c')+['9f','57','3b','28','1c','12','0b'][k],3.8);
    }
    g.restore();
    g.save();plane(z+.15);
    box(g,-w/2+1,-w/2+1,w-2,w-2,R-1,null,glass?'#ebff91':grad(g,-w/2,-w/2,w/2,w/2,'#ecf3fa','#7d8380','#2e3b39','#939994','#fcfff3'),1.6);
    g.restore();
    section(f,z,.94,glass?'#eeff98':rim);
    if(lid){
      // The hand-drawn brand glyph is raised from the metal.
      for(let j=1;j<=6;j++){
        g.save();plane(z+j*.88);g.rotate(-.10);g.scale(4.12,4.12);g.translate(-23.6,-16.5);
        g.fillStyle=j===6?grad(g,7,4,43,32,'#dcff7b','#c8ff31','#b1fa0e','#dcff66'):grad(g,0,0,46,15,'#b8eb29','#658905','#a8cb12','#5a7c00');
        g.fill(mark);
        if(j===6){g.strokeStyle='#efffa5';g.lineWidth=.18;g.stroke(mark)}
        g.restore();
      }
    }
  }
  function voxel(x,y,z,r,a,lit){
    const dx=cos(a)*r,dy=sin(a)*r;
    const p=[[x-dx+dy,y+(-dy-dx)*tilt],[x+dx+dy,y+(dy-dx)*tilt],[x+dx-dy,y+(dy+dx)*tilt],[x-dx-dy,y+(dx-dy)*tilt]];
    const face=(idx,f)=>{
      g.fillStyle=f;g.beginPath();for(const i of idx)g.lineTo(p[i%4][0],p[i%4][1]+(i>3?2*r*lift:0)-z);g.closePath();g.fill();
    };
    if(lit&&r>3){g.fillStyle=radiate(g,x,y-z,5*r,'#baff2645','#bbff1300');g.fillRect(x-5*r,y-z-5*r,10*r,10*r)}
    face([1,2,6,5],lit?'#79b400':'#292c28');
    face([2,3,7,6],lit?'#b0f211':'#11140f');
    face([0,1,2,3],lit?'#d5ff77':'#555956');
  }
  // Thin drafting lines sit behind the physical parts and fade into the page.
  let backdrop;
  function makeBackdrop(){
    const g=off(768,768);
    g.translate(384,384);
    const glow=radiate(g,0,12,366,'#a1fa102e','#8cec0914','#8de30800');
    g.fillStyle=glow;g.fillRect(-370,-370,740,740);
    g.setLineDash([2,5]);g.lineWidth=.72;
    for(const a of [-1,1]){
      for(const j of [-1,1]){
        const x=a*201,y=j*209;
        line(g,x,-282,x,282,'#c2ff6644',.8);
        line(g,x-213,y+106,x+213,y-106,'#b3e18052',.8);
        line(g,x-213,y-106,x+213,y+106,'#b3e18052',.8);
      }
    }
    g.setLineDash([]);
    for(let i=0;i<4;i++){
      const x=i%2===0?201:-201, y=i<2?209:-209;
      line(g,x-5,y,x+5,y,'#caff75ae',.9);line(g,x,y-5,x,y+5,'#caff75ae',.9);
    }
    g.translate(0,230);g.scale(1,.255);
    g.fillStyle=radiate(g,0,0,210,'#000000c4','#0000');
    g.fillRect(-210,-210,420,420);
    return g.canvas;
  }
  const dust=Array.from({length:132},()=>[rand()*TAU,rand()*150+188,rand()*2+.32,rand()*TAU,rand()*.7+.2]);
  function sparks(t,front){
    for(const [a,d,r,p,l] of dust){
      const phi=a+t*.042;
      const x=cos(phi)*d,y=sin(phi)*d*.57+sin(p)*139+12*sin(p+t*.8);
      const onTop=r<1.36&&sin(phi)>0&&p>3.1;
      if(onTop!==front)continue;
      g.globalAlpha=l*(.65+.35*sin(p+t*1.2));
      g.fillStyle=r>1.45?'#bcff31':'#f2ffde';g.fillRect(x,y,r,r);
    }
    g.globalAlpha=1;
    if(!front){
      const pieces=[[-235,-107,6,1],[-199,136,9,0],[222,-142,10,0],[235,91,7,1],[125,205,4,1],[-94,-199,4,1],[-258,46,3,1],[272,-44,3,1],[156,-201,3,1]];
      pieces.forEach(([x,y,s,n],i)=>voxel(x+sin(t*.53+i*3.3)*12,y,cos(t*.83+i*1.5)*9,s,.72+.45*sin(t*.65+i),n));
    }
  }
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  let clock=0,turn=0,pitch=0,targetYaw=0,targetPitch=0,dragStart,over=false,
    pull=0,view=true,blocked=false,scroll=0,targetScroll=0,last=0,raf=0,enter=0;
  let drawAfter=0,contextLost=false,mask;
  function frame(now){
    raf=0;
    if(!view||blocked||document.hidden||!modelScale||contextLost)return;
    // Draw on the display's frame boundary; avoid the irregular 42 fps cadence
    // on 60 Hz displays. On faster screens, cap the canvas work near 60 fps.
    const interval=1000/60;
    if(!motion.matches&&now+1<drawAfter)return schedule();
    drawAfter=drawAfter&&now-drawAfter<interval ? drawAfter+interval : now+interval;
    const dt=last?min(.05,(now-last)*.001):1/60;last=now;
    const reduce=motion.matches;
    const easing=reduce?1:1-Math.exp(-dt*(dragStart?22:12));
    if(!reduce)clock+=dt;
    turn=mix(turn,targetYaw,easing);pitch=mix(pitch,reduce&&!dragStart?0:targetPitch,easing);
    pull=mix(pull,!reduce&&(dragStart||over)?1:0,1-Math.exp(-dt*6));
    scroll=mix(scroll,reduce?0:targetScroll,1-Math.exp(-dt*10));
    enter=reduce?1:min(1,enter+dt*.92);
    const open=1-(1-enter)**3;
    const zt=reduce?0:clock*.8;
    angle=.668+sin(zt*.62)*.115+turn-.27*(1-open);
    const elevation=.535+pitch+.024*sin(zt*.76)+(reduce?0:scroll*.045);
    cs=cos(angle);sn=sin(angle);tilt=sin(elevation);lift=cos(elevation);
    const exp=1.01+.085*sin(zt*1.32)+(reduce?0:.17*pull+.20*scroll)-.28*(1-open);
    // Setting the drawing buffer size clears it immediately. Keep the last
    // frame intact until this one can paint, even if a resize occurs offscreen.
    if(canvas.width!==pixelWidth){canvas.width=pixelWidth;mask=null}
    if(canvas.height!==pixelHeight){canvas.height=pixelHeight;mask=null}
    g.resetTransform();g.clearRect(0,0,canvas.width,canvas.height);
    g.setTransform(modelScale,0,0,modelScale,px,py);
    backdrop??=makeBackdrop();
    g.drawImage(backdrop,-384,-384);
    sparks(reduce?0:clock,false);
    g.globalCompositeOperation='destination-in';
    mask??=radiate(g,0,0,Math.min(px,py)/modelScale,[0,'#000'],[.68,'#000'],[1,'#0000']);
    g.fillStyle=mask;
    const span=canvas.width/modelScale+canvas.height/modelScale;
    g.fillRect(-span,-span,span*2,span*2);
    g.globalCompositeOperation='source-over';
    // Keep the moving corners inside the canvas even at maximum tilt and lift.
    const scale=min(1,(py/modelScale-14)/(231*tilt+(exp*114+20)*lift));
    g.scale(scale,scale);
    g.translate(0,5*sin(zt)+10*(1-open));
    const z=exp*57;
    slab(-z*2+10,30,338,'base',exp);
    slab(-z+2,22,324,'glass',exp);
    slab(4,24,337,'board',exp);
    slab(z+5,29,326,'glass',exp);
    slab(z*2+12,31,340,'lid',exp);
    sparks(reduce?0:clock,true);
    if(!canvas.classList.contains('ready'))canvas.classList.add('ready');
    if(!reduce)schedule();
  }
  function schedule(){if(!raf&&view&&!blocked&&!document.hidden&&!contextLost)raf=requestAnimationFrame(frame)}
  function resize(){
    const b=canvas.getBoundingClientRect();
    // Minimized windows can briefly report an almost zero-width viewport.
    // Keep the last real buffer or the fallback artwork until layout settles.
    if (b.width<80 || b.height<80) return;
    const narrow=matchMedia('(max-width:760px)').matches;
    const dpr=min(narrow?1.35:1.7,devicePixelRatio||1,1280/b.width);
    const w=round(b.width*dpr),h=round(b.height*dpr);
    pixelWidth=w;pixelHeight=h;px=w/2;py=h*.495;
    modelScale=min(w/622,h/568);
    schedule();
  }
  function updateScroll(){
    const b=canvas.getBoundingClientRect();
    targetScroll=b.height<80?0:clamp(-b.top/(b.height*.86));
  }
  canvas.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return;
    dragStart={x:e.clientX,y:e.clientY,yaw:targetYaw,alt:targetPitch};
    canvas.setPointerCapture(e.pointerId);canvas.classList.add('grabbing');schedule();
  });
  canvas.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')over=true});
  canvas.addEventListener('pointermove',e=>{
    if(!e.isPrimary)return;
    if(dragStart){
      targetYaw=dragStart.yaw+(e.clientX-dragStart.x)*.011;
      targetPitch=clamp(dragStart.alt+(e.clientY-dragStart.y)*.0023,-.21,.17);schedule();
    }else if(e.pointerType==='mouse'){
      targetPitch=clamp((e.offsetY/canvas.clientHeight-.5)*.15,-.1,.1);
    }
  });
  canvas.addEventListener('pointerleave',()=>{over=false;if(!dragStart)targetPitch=0;schedule()});
  function release(){dragStart=null;canvas.classList.remove('grabbing');targetPitch=0;schedule()}
  canvas.addEventListener('lostpointercapture',release);
  canvas.addEventListener('contextlost',()=>{contextLost=true;canvas.classList.remove('ready');});
  canvas.addEventListener('contextrestored',()=>{contextLost=false;mask=null;last=drawAfter=0;resize();});
  canvas.addEventListener('keydown',e=>{
    if(!['ArrowLeft','ArrowRight','Home'].includes(e.key))return;
    e.preventDefault();targetYaw=e.key==='Home'?0:targetYaw+(e.key==='ArrowLeft'?-1:1)*PI/6;targetPitch=0;schedule();
  });
  if('ResizeObserver' in window)new ResizeObserver(resize).observe(canvas);
  addEventListener('resize',resize);
  if('IntersectionObserver' in window)new IntersectionObserver(([e])=>{view=e.isIntersecting;if(view){last=drawAfter=0;updateScroll();resize()}}).observe(canvas);
  addEventListener('scroll',()=>{if(view)updateScroll()},{passive:true});
  function resume(){
    if(document.hidden)return;
    last=drawAfter=0;
    updateScroll();resize();
  }
  motion.addEventListener('change',resume);
  document.addEventListener('visibilitychange',resume);
  addEventListener('pageshow',resume);
  addEventListener('focus',resume);
  document.addEventListener('art-state', e=>{
    blocked=e.detail.blocked;last=drawAfter=0;
    updateScroll();schedule();
  });
  resize();
})();
