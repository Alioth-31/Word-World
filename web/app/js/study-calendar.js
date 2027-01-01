/* A day opens a read-only view of the same activity used for check-in. */
(function(){
 'use strict';
 const dates=window.WordWorldRoadmap;
 const weekdays=['一','二','三','四','五','六','日'];
 const monthOf=date=>date.slice(0,7);
 const short=date=>Number(date.slice(5,7))+' 月 '+Number(date.slice(-2))+' 日';
 const dayOfWeek=date=>(new Date(date).getUTCDay()+6)%7;
 function el(tag,text,cls){
  const item=document.createElement(tag);
  if(text!=null)item.textContent=text;
  if(cls)item.className=cls;
  return item;
 }

 function mount({read,day,word,wordsOn,recap}){
  const $=id=>document.getElementById(id);
  const dialog=$('study-calendar'),grid=$('calendar-grid'),detail=$('calendar-detail');
  let selected,month,history;
  function refresh(){
   const today=day();
   history=WordWorldCheckinShare.activity(read());
   const week=$('calendar-week');
   week.replaceChildren();
   let active=0;
   for(let i=-6;i<=0;i++){
    const date=dates.add(today,i),cell=el('span');
    const studied=history.has(date);
    if(studied)active++;
    cell.classList.toggle('studied',studied);
    if(i===0)cell.setAttribute('aria-current','date');
    cell.append(el('small',weekdays[dayOfWeek(date)]),el('b',date.slice(-2)));
    week.append(cell);
   }
   $('calendar-recent').textContent=active?'近 7 天学了 '+active+' 天':'查看每一天';
   return history.has(today);
  }
  function showDetail(){
   const row=history.get(selected);
   const title=el('h3',(selected===day()?'今天 · ':'')+short(selected));
   detail.replaceChildren(title);
   if(!row){
    detail.append(el('p',selected===day()?'完成学习后，可以在这里回看新词。':'这一天没有学习记录。'));
    return;
   }
   const stats=el('div',null,'calendar-counts');
   for(const [key,label] of [['newWords','新词'],['reviews','复习'],['skills','专项'],['passages','语篇']]){
    const metric=el('div');
    metric.append(el('b',row[key]),el('small',label));
    stats.append(metric);
   }
   detail.append(stats);
   const ids=wordsOn(selected);
   if(!ids.length){
    if(row.newWords)detail.append(el('p','这一天只保留了新词数量，没有可回看的词条。'));
    return;
   }
   const ratings=new Map();
   for(const event of read().evidence||[]){
    if(event.day===selected&&event.kind==='word'&&!ratings.has(event.id))ratings.set(event.id,event.result);
   }
   const weak=ids.filter(id=>['again','hard'].includes(ratings.get(id)));
   function play(list){
    const date=selected,y=dialog.scrollTop,opener=document.activeElement;
    dialog.close();
    recap(list,date,()=>{
     dialog.showModal();
     dialog.scrollTop=y;
     opener?.focus({preventScroll:true});
    });
   }
   const actions=el('div',null,'calendar-actions');
   const all=el('button','回看新词 · '+ids.length);
   all.onclick=()=>play(ids);
   actions.append(all);
   if(weak.length&&weak.length<ids.length){
    const focus=el('button','只看薄弱 · '+weak.length);
    focus.onclick=()=>play(weak);
    actions.append(focus);
   }
   detail.append(actions,el('p','回看不计分，不改变复习时间。'));
   if(ids.length<row.newWords)detail.append(el('p','当前保留了 '+ids.length+' 个词的明细。'));
   for(const id of ids){
    const item=el('details'),toggle=el('summary'),term=el('b',id);
    term.lang='en';
    toggle.append(term);
    const rating=ratings.get(id);
    if(rating==='again'||rating==='hard')toggle.append(el('span',rating==='again'?'没想起':'费力想起'));
    item.append(toggle,el('p',word(id).meaning));
    detail.append(item);
   }
  }
  function paint(){
   const today=day(),start=month+'-01';
   $('calendar-title').textContent=month.slice(0,4)+' 年 '+Number(month.slice(5))+' 月';
   $('calendar-prev').disabled=month<='0001-01';
   $('calendar-next').disabled=month>=monthOf(today);
   $('calendar-now').disabled=selected===today;
   grid.replaceChildren(...weekdays.map(name=>el('span',name)));
   const rows=[];
   for(let date=start;monthOf(date)===month;date=dates.add(date,1)){
    const button=el('button',Number(date.slice(-2))),row=history.get(date);
    if(date===start)button.style.gridColumnStart=dayOfWeek(date)+1;
    if(row){
     button.classList.add('studied');
     rows.push(row);
    }
    if(date===today)button.setAttribute('aria-current','date');
    button.dataset.date=date;
    button.disabled=date>today;
    button.setAttribute('aria-pressed',String(date===selected));
    button.setAttribute('aria-label',short(date)+(date>today?'':row?'，已学 '+row.completed+' 项':'，没有学习记录'));
    button.onclick=()=>{
     grid.querySelector('[aria-pressed=true]')?.setAttribute('aria-pressed','false');
     selected=date;
     button.setAttribute('aria-pressed','true');
     $('calendar-now').disabled=selected===today;
     showDetail();
    };
    grid.append(button);
   }
   const count=rows.reduce((n,row)=>n+row.newWords,0);
   $('calendar-totals').textContent='本月学习 '+rows.length+' 天 · 新词 '+count+' 个';
   showDetail();
  }
  function changeMonth(step){
   const start=month+'-01';
   month=monthOf(dates.add(start,step<0?-1:32));
   selected=month===monthOf(day())?day():[...history.keys()].filter(d=>dates.validDate(d)&&monthOf(d)===month).sort().pop()||month+'-01';
   paint();
  }
  $('calendar-prev').onclick=()=>changeMonth(-1);
  $('calendar-next').onclick=()=>changeMonth(1);
  function today(){
   selected=day();
   month=monthOf(selected);
   paint();
  }
  $('calendar-now').onclick=today;
  $('calendar-close').onclick=()=>dialog.close();
  $('calendar-open').onclick=()=>{
   refresh();
   today();
   dialog.showModal();
   dialog.scrollTop=0;
  };
  return {refresh};
 }
 window.WordWorldCalendar={mount};
})();
