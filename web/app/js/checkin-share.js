/* Offline PNG export from recorded learning activity. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.WordWorldCheckinShare=api;
})(typeof window==='undefined'?null:window,function(){
 'use strict';
 const DAY=86400000;
 const COUNT_LABELS=[['newWords','新词'],['reviews','复习'],['skills','专项'],['passages','语篇']];
 const TITLE='Word World 学习打卡';
 const count=value=>Number.isSafeInteger(value)&&value>0?value:0;

 function activity(state,timeZone){
  const byDate=new Map();
  const entry=day=>{
   if(!byDate.has(day))byDate.set(day,{newWords:0,reviews:0,skills:0,passages:new Set()});
   return byDate.get(day);
  };
  for(const [day,record] of Object.entries(state?.daily||{})){
   const fresh=count(record?.new),reviews=Math.max(0,count(record?.reviews)-fresh);
   if(fresh||reviews)Object.assign(entry(day),{newWords:fresh,reviews});
  }
  for(const event of state?.evidence||[]){
   if(event?.kind==='ability'&&typeof event.day==='string'&&typeof event.correct==='boolean')entry(event.day).skills++;
  }
  for(const [day,record] of Object.entries(state?.adaptiveDays||{})){
   for(const [id,assignment] of Object.entries(record?.assigned||{})){
    if(assignment?.done===true)entry(day).passages.add(id);
   }
  }
  const localDate=new Intl.DateTimeFormat('sv-SE',{timeZone,year:'numeric',month:'2-digit',day:'2-digit'});
  for(const [id,record] of Object.entries(state?.passageGroups?.records||{})){
   for(const result of [record?.first,record?.last]){
    const at=Date.parse(result?.at);
    if(Number.isFinite(at))entry(localDate.format(at)).passages.add(id);
   }
  }
  for(const row of byDate.values()){
   row.passages=row.passages.size;
   row.completed=row.newWords+row.reviews+row.skills+row.passages;
  }
  return byDate;
 }

 function snapshot(state,date,timeZone){
  if(typeof date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(date))return null;
  const today=Date.parse(date);
  if(!Number.isFinite(today)||new Date(today).toISOString().slice(0,10)!==date)return null;
  const byDate=activity(state,timeZone);
  if(!byDate.has(date))return null;
  const {newWords,reviews,skills,passages,completed}=byDate.get(date);

  if(!completed)return null;
  let streak=0,at=today;
  while(byDate.has(new Date(at).toISOString().slice(0,10))){
   streak++;
   at-=DAY;
  }
  return {date,newWords,reviews,skills,passages,completed,streak};
 }

 const themes=[
  {label:'晴空',sky:'#2746c9',horizon:'#93ceff',far:'#779cfe',near:'#4567ea',ink:'#2543bd',sun:'#fff0b7'},
  {label:'晚霞',sky:'#8e325f',horizon:'#ffb46b',far:'#f17a77',near:'#bf5070',ink:'#9b345f',sun:'#fff1ac'},
  {label:'星夜',sky:'#101d49',horizon:'#725ebf',far:'#554b9c',near:'#322e74',ink:'#38317d',sun:'#fff8cd',night:true}
 ];
 function createImage(document,model,theme){
  const canvas=document.createElement('canvas');
  canvas.width=1080;
  canvas.height=1350;
  const ctx=canvas.getContext('2d');
  if(!ctx)throw new Error('Canvas is unavailable');
  const font='system-ui, "Microsoft YaHei", "Noto Sans CJK SC", sans-serif';
  const number=new Intl.NumberFormat('zh-CN');
  const text=(label,x,y,size,fill,weight=500,maxWidth)=>{
   ctx.fillStyle=fill;
   ctx.font=weight+' '+size+'px '+font;
   if(maxWidth===undefined)ctx.fillText(label,x,y);
   else ctx.fillText(label,x,y,maxWidth);
  };
  const shape=(d,color)=>{
   ctx.fillStyle=color;
   ctx.fill(new Path2D(d));
  };
  const disc=(x,y,r,color)=>{
   ctx.beginPath();
   ctx.arc(x,y,r,0,Math.PI*2);
   ctx.fillStyle=color;
   ctx.fill();
  };
  const {sky,horizon,far,near,ink,sun}=theme;
  const light=ctx.createLinearGradient(80,100,620,825);
  light.addColorStop(0,sky);
  light.addColorStop(1,horizon);
  ctx.fillStyle=light;
  ctx.fillRect(0,0,1080,1350);
  const glow=ctx.createRadialGradient(876,392,96,876,392,502);
  glow.addColorStop(0,sun+'60');
  glow.addColorStop(1,sun+'00');
  disc(876,392,502,glow);
  if(theme.night){
   for(let n=1;n<=50;n++){
    disc(56+n*293%988,155+n*113%475,n%3+1,'#ffffff90');
   }
   shape('M905 192A94 94 0 1 0 1004 319A97 97 0 0 1 905 192',sun);
  }else{
   disc(910,321,134,'#ffffff1c');
   disc(910,321,106,sun);
   shape('M597 272Q610 228 662 230Q694 163 757 223Q812 222 826 272Z','#ffffff18');
   shape('M860 561Q883 526 920 532Q960 467 1023 518Q1069 520 1080 543V561Z','#ffffff2b');
  }
  shape('M0 716Q170 642 380 716T779 699Q923 622 1080 627V964H0Z',far);
  shape('M0 728C315 749 363 866 712 775Q948 702 1080 752V988H0Z',near);
  // The dashed flight path stops at the folded paper plane.
  ctx.save();
  ctx.strokeStyle='#ffffffbf';
  ctx.lineWidth=5;
  ctx.lineCap='round';
  ctx.setLineDash([12,19]);
  ctx.stroke(new Path2D('M-12 653C146 606 209 777 416 702C577 644 517 502 447 555C340 639 576 724 720 539'));
  ctx.restore();
  shape('M588 438L958 293L805 568L729 498Z','#edf3ff');
  shape('M695 477L704 577L958 293Z','#b6c8f9');
  shape('M704 577L758 529L732 496Z','#6d84cb');
  shape('M588 438L695 477L958 293Z','white');
  shape('M732 496L815 569L958 293Z','#f9fbff');
  for(const [x,y,r] of [[549,374,16],[991,586,11],[515,198,11],[638,633,9]]){
   ctx.save();
   ctx.translate(x,y);
   ctx.scale(r,r);
   shape('M0 -1L.25 -.25 1 0 .25 .25 0 1 -.25 .25 -1 0 -.25 -.25Z','white');
   ctx.restore();
  }

  ctx.save();
  ctx.translate(72,50);
  ctx.scale(2.15,2.15);
  shape('M0 7h8l7 21h-5Q8 28 7 25ZM16 7h7l6 21h-6Z','#ffffff9e');
  shape('M10 28l6-21h6l-6 19q-1 2-3 2ZM23 28l6-21h7l-7 19q-1 2-3 2Z','white');
  ctx.restore();
  text('Word World',165,105,45,'white',740);
  ctx.textAlign='right';
  text(model.date.replaceAll('-','.'),1004,103,36,'white',600);
  ctx.textAlign='left';
  text('连续学习',75,271,56,'white',650);
  const streak=number.format(model.streak);
  text(streak,61,496,225,'white',800,405);
  const width=Math.min(ctx.measureText(streak).width,405);
  text('天',78+width,488,60,'white',640);

  shape('M0 876C255 739 596 980 1080 819V1350H0Z','#ffffff3d');
  shape('M0 908C291 787 677 1001 1080 851V1350H0Z','#fafbff');
  text('今日完成',76,1044,56,ink,740);
  ctx.textAlign='right';
  text('项',1004,1041,37,ink,600);
  text(number.format(model.completed),950,1048,97,ink,760,500);
  ctx.fillStyle=ink+'28';
  ctx.fillRect(76,1103,928,3);
  ctx.textAlign='left';
  const tags=COUNT_LABELS.filter(([key])=>model[key]>0);
  const column=928/tags.length;
  tags.forEach(([key,label],i)=>{
   const x=76+column*i;
   text(label,x,1188,39,'#526280',570,column-24);
   text(number.format(model[key]),x,1285,74,ink,760,column-22);
  });

  const dataUrl=canvas.toDataURL('image/png'),base64=dataUrl.split(',')[1];
  if(!base64)throw new Error('PNG encoding failed');
  const bytes=Uint8Array.from(window.atob(base64),char=>char.charCodeAt(0));
  const name='word-world-'+model.date+'.png';
  const file=new File([bytes],name,{type:'image/png'});
  return {name,base64,dataUrl,file};
 }

 const canceled=error=>error?.name==='AbortError'||/^share cancel(?:led|ed)$/i.test(error?.message||'');

 async function deliver(image,action,{Capacitor,navigator,download}){
  try{
   const plugin=Capacitor?.isNativePlatform?.()?Capacitor.Plugins:null;
   const write=(path,directory,recursive=false)=>plugin.Filesystem.writeFile({path,data:image.base64,directory,recursive});
   if(plugin?.Filesystem&&action==='save'){
    try{
     const savedName=image.name.replace(/\.png$/, '-'+Date.now()+'.png');
     await write('Word World/'+savedName,'DOCUMENTS',true);
     return 'saved';
    }catch(error){
     if(canceled(error))return 'canceled';
     if(!plugin.Share)throw error;
    }
   }
   if(plugin?.Filesystem&&plugin.Share){
    const {uri}=await write(image.name,'CACHE');
    await plugin.Share.share({title:TITLE,files:[uri],dialogTitle:action==='save'?'保存打卡图片':'分享打卡图片'});
    return action==='save'?'save-menu':'shared';
   }
   if(action==='share'&&navigator?.share){
    const options={title:TITLE,files:[image.file]};
    if(navigator.canShare?.(options)){
     try{
      await navigator.share(options);
      return 'shared';
     }catch(error){
      if(canceled(error))return 'canceled';
     }
    }
   }
   download(image);
   return 'downloaded';
  }catch(error){
   if(canceled(error))return 'canceled';
   throw error;
  }
 }

 function mount({read,day}){
  const document=window.document;
  function node(tag,className,text){
   const el=document.createElement(tag);
   if(className)el.className=className;
   if(text)el.textContent=text;
   if(tag==='button')el.type='button';
   return el;
  }
  const dialog=node('dialog','checkin-share system-sheet');
  const heading=node('h2',null,'学习打卡分享');
  heading.id='checkin-share-title';
  dialog.setAttribute('aria-labelledby',heading.id);
  const close=node('button','checkin-close system-close','×');
  close.setAttribute('aria-label','关闭分享');
  const header=node('header');
  header.append(heading,close);
  const poster=node('div','checkin-poster');
  const palette=node('div','checkin-palette');
  palette.setAttribute('role','group');
  palette.setAttribute('aria-label','打卡图片风格');
  const swatches=themes.map((theme,i)=>{
   const button=node('button',null,theme.label);
   button.style.setProperty('--sky',theme.sky);
   button.style.setProperty('--horizon',theme.horizon);
   button.onclick=()=>draw(i);
   palette.append(button);
   return button;
  });
  const actions=node('div','checkin-actions');
  const share=node('button','checkin-primary system-primary','分享图片');
  const save=node('button',null,'保存 PNG');
  actions.append(share,save);
  const status=node('p','checkin-status');
  status.setAttribute('role','status');
  dialog.append(header,poster,palette,actions,status);
  document.body.append(dialog);
  let model=null,image=null,busy=false,choice=0;

  function controls(){
   share.disabled=save.disabled=busy||!image;
   swatches.forEach(button=>button.disabled=busy);
  }
  function draw(index){
   if(!model||busy||image&&index===choice)return;
   status.textContent='';
   try{
    const next=createImage(document,model,themes[index]);
    const preview=node('img','checkin-image');
    preview.alt=TITLE+'，'+model.date+'，今日完成 '+model.completed+' 项，连续学习 '+model.streak+' 天。'+
     COUNT_LABELS.filter(([key])=>model[key]>0).map(([key,label])=>label+' '+model[key]+' 项。').join('');
    preview.src=next.dataUrl;
    poster.replaceChildren(preview);
    image=next;
    choice=index;
    swatches.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===choice)));
   }catch{
    status.textContent='无法生成打卡图片，请重试。';
   }
   controls();
  }
  function download({file,name}){
   const url=window.URL.createObjectURL(file);
   const anchor=node('a');
   anchor.href=url;
   anchor.download=name;
   dialog.append(anchor);
   anchor.click();
   anchor.remove();
   window.setTimeout(()=>window.URL.revokeObjectURL(url),1000);
  }
  async function exportImage(action){
   if(!image||busy)return;
   const activeImage=image;
   busy=true;
   controls();
   status.textContent=action==='save'?'正在保存图片…':'正在准备分享…';
   try{
    const outcome=await deliver(activeImage,action,{Capacitor:window.Capacitor,navigator:window.navigator,download});
    if(activeImage===image)status.textContent={
     shared:'可在系统分享菜单选择接收应用。',
     saved:'图片已保存到「文档 / Word World」。',
     downloaded:'已开始下载 PNG。',
     canceled:'已取消。',
     'save-menu':'可在系统菜单中选择保存位置。'
    }[outcome];
   }catch{
    if(activeImage===image)status.textContent=action==='save'?'图片保存失败，请重试。':'分享未完成，可选择保存 PNG。';
   }finally{
    busy=false;
    controls();
   }
  }
  close.onclick=()=>dialog.close();
  share.onclick=()=>exportImage('share');
  save.onclick=()=>exportImage('save');
  dialog.addEventListener('close',()=>{model=image=null;poster.replaceChildren();});

  const stats=()=>snapshot(read(),day());
  return {
   available:()=>!!stats(),
   open(){
    if(dialog.open)return true;
    model=stats();
    if(!model||busy)return false;
    draw(choice);
    dialog.showModal();
    return true;
   }
  };
 }

 return {activity,snapshot,deliver,mount};
});
