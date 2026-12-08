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

 function snapshot(state,date,timeZone){
  if(typeof date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(date))return null;
  const today=Date.parse(date);
  if(!Number.isFinite(today)||new Date(today).toISOString().slice(0,10)!==date)return null;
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
  if(!byDate.has(date))return null;
  const {newWords,reviews,skills,passages}=byDate.get(date);
  const completed=newWords+reviews+skills+passages.size;
  if(!completed)return null;
  let streak=0,at=today;
  while(byDate.has(new Date(at).toISOString().slice(0,10))){
   streak++;
   at-=DAY;
  }
  return {date,newWords,reviews,skills,passages:passages.size,completed,streak};
 }

 function createImage(document,model){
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
  const box=(x,y,width,height,radius,fill)=>{
   ctx.beginPath();
   ctx.roundRect(x,y,width,height,radius);
   ctx.fillStyle=fill;
   ctx.fill();
  };
  const bg=ctx.createLinearGradient(40,80,980,1310);
  bg.addColorStop(0,'#103a31');
  bg.addColorStop(1,'#092521');
  ctx.fillStyle=bg;
  ctx.fillRect(0,0,1080,1350);

  // A globe and orbit echo the app name. All marks are drawn locally.
  ctx.save();
  ctx.translate(827,354);
  ctx.strokeStyle='#a4e2ae55';
  ctx.lineWidth=2.5;
  for(const [rx,ry,angle] of [[151,151,0],[72,151,-.36],[118,151,-.36],[151,61,-.36],[205,118,-.46]]){
   ctx.beginPath();
   ctx.ellipse(0,0,rx,ry,angle,0,Math.PI*2);
   ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(-139,55);
  ctx.lineTo(139,-55);
  ctx.stroke();
  for(const [x,y,r] of [[-112,-103,10],[141,-54,6],[157,117,5]]){
   ctx.beginPath();
   ctx.arc(x,y,r,0,Math.PI*2);
   ctx.fillStyle='#c8f2af';
   ctx.fill();
  }
  ctx.restore();

  box(78,80,64,64,16,'#c8f2af');
  text('W',91,127,37,'#103a31',800,46);
  text('Word World',163,126,38,'#f3faef',700);
  ctx.textAlign='right';
  text(model.date,1001,123,32,'#b6d4c4',550);
  ctx.textAlign='left';
  text('今日学习',78,296,91,'#f6f9e8',760);
  text('已打卡',78,415,91,'#c8f2af',780);

  box(78,554,924,430,40,'#eaf2e6');
  ctx.fillStyle='#bfd0c2';
  ctx.fillRect(548,629,2,267);
  text(number.format(model.completed),132,788,142,'#153e31',770,360);
  text('今日完成 · 项',137,868,34,'#315446',600);
  text(number.format(model.streak),602,788,142,'#153e31',770,340);
  text('连续学习 · 天',607,868,34,'#315446',600);

  let x=81;
  const tags=COUNT_LABELS.filter(([key])=>model[key]>0);
  for(const [key,label] of tags){
   const width=918/tags.length;
   text(label, x,1077,32,'#b6d4c4',600,width-24);
   text(number.format(model[key]),x,1151,58,'#f6f9e8',730,width-24);
   x+=width;
  }
  ctx.fillStyle='#a4e2ae55';
  ctx.fillRect(78,1223,924,2);
  text('WORD WORLD',78,1281,24,'#b6d4c4',700);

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
  const dialog=node('dialog','checkin-share');
  const heading=node('h2',null,'学习打卡分享');
  heading.id='checkin-share-title';
  dialog.setAttribute('aria-labelledby',heading.id);
  const close=node('button','checkin-close','关闭');
  const header=node('header');
  header.append(heading,close);
  const preview=node('img','checkin-image');
  const actions=node('div','checkin-actions');
  const share=node('button','checkin-primary','分享图片');
  const save=node('button',null,'保存 PNG');
  actions.append(share,save);
  const status=node('p','checkin-status');
  status.setAttribute('role','status');
  dialog.append(header,preview,actions,status);
  document.body.append(dialog);
  let image=null,busy=false;

  function controls(){share.disabled=save.disabled=busy||!image;}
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
  dialog.addEventListener('close',()=>{image=null;preview.removeAttribute('src');});

  const stats=()=>snapshot(read(),day());
  return {
   available:()=>!!stats(),
   open(){
    if(dialog.open)return true;
    const model=stats();
    if(!model)return false;
    status.textContent='';
    try{
     image=createImage(document,model);
     preview.src=image.dataUrl;
     preview.alt=TITLE+'，'+model.date+'，今日完成 '+model.completed+' 项，连续学习 '+model.streak+' 天。'+
      COUNT_LABELS.filter(([key])=>model[key]>0).map(([key,label])=>label+' '+model[key]+' 项。').join('');
     preview.hidden=false;
    }catch{
     preview.hidden=true;
     status.textContent='无法生成打卡图片。';
    }
    controls();
    dialog.showModal();
    return true;
   }
  };
 }

 return {snapshot,deliver,mount};
});
