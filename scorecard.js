// Set this to the public URL of a MailerLite form connected to the PRIME50 nurture group.
// Leave blank until configured. Never put API keys in this file.
const MAILERLITE_FORM_URL = '';

function calculatePrimeScore(answers) {
  if (answers.length !== 15) throw new Error('Exactly 15 answers required');
  if (answers.some(v => v !== null && (!Number.isInteger(v) || v < 0 || v > 4))) throw new Error('Invalid answer');
  const categories = ['Strength','Mobility','Longevity habits'].map((name,i)=>{
    const values=answers.slice(i*5,i*5+5);
    return {name, answered:values.filter(v=>v!==null).length, score:values.includes(null)?null:Math.round(values.reduce((a,b)=>a+b,0)/20*100)};
  });
  return {categories,total:answers.includes(null)?null:Math.round(answers.reduce((a,b)=>a+b,0)/60*100)};
}
function calculateStructureScore(consistency,tracking) {
  if(consistency===null||tracking===null)return null;
  if(!Number.isInteger(consistency)||consistency<0||consistency>3||!Number.isInteger(tracking)||tracking<0||tracking>2)throw new Error('Invalid structure response');
  return Math.round((consistency/3*70)+(tracking/2*30));
}
if(typeof module!=='undefined') module.exports={calculatePrimeScore,calculateStructureScore};
if(typeof document!=='undefined') {
  const form=document.getElementById('prime-form');
  form.querySelector('button[type="submit"]').style.background='#ef5b26';
  const results=document.getElementById('score-results');
  const gapSection=document.getElementById('gap-assessment');
  const gapForm=document.getElementById('gap-form');
  let baselineReport=null;
  form.addEventListener('submit',event=>{
    event.preventDefault();
    if(!form.reportValidity())return;
    const data=new FormData(form);
    const answers=Array.from({length:15},(_,i)=>data.get('q'+i)==='unsure'?null:Number(data.get('q'+i)));
    baselineReport=calculatePrimeScore(answers);
    showBaselineReport(baselineReport);
    form.hidden=true;results.hidden=false;results.focus();results.scrollIntoView({behavior:'smooth',block:'start'});
  });
  function showBaselineReport(report){
    document.getElementById('score-total').textContent=report.total===null?'Incomplete score':report.total+' / 100';
    document.getElementById('score-summary').textContent=report.total===null?'One or more baseline answers were marked “not sure.” Those are never treated as zero. Completed category scores appear below.':'Your self-reported baseline. Optional goal questions never change your PRIME score.';
    const list=document.getElementById('category-results');list.replaceChildren();
    report.categories.forEach(c=>{const p=document.createElement('p');p.textContent=c.name+': '+(c.score===null?'Not scored ('+c.answered+'/5 answered)':c.score+' / 100');list.appendChild(p);});
    const completed=report.categories.filter(c=>c.score!==null).sort((a,b)=>a.score-b.score);
    document.getElementById('next-step').textContent=completed.length?'Your lowest completed baseline category is '+completed[0].name.toLowerCase()+'. Consider it alongside your personal goals. A free performance review can help you choose a realistic next step.':'You can review unanswered items or discuss your goals during a free performance review.';
    document.getElementById('gap-results').replaceChildren();
    document.getElementById('gap-invite').hidden=false;
  }
  document.getElementById('start-gap').addEventListener('click',()=>{
    results.hidden=true;gapSection.hidden=false;gapSection.scrollIntoView({behavior:'smooth',block:'start'});
  });
  gapForm.addEventListener('submit',event=>{
    event.preventDefault();if(!gapForm.reportValidity()||!baselineReport)return;
    const d=new FormData(gapForm);
    const goal=d.get('goal'),barrier=d.get('barrier'),timeline=d.get('timeline'),coaching=d.get('coaching');
    const consistency=d.get('consistency')==='unsure'?null:Number(d.get('consistency'));
    const tracking=d.get('tracking')==='unsure'?null:Number(d.get('tracking'));
    const structure=calculateStructureScore(consistency,tracking);
    const report=baselineReport;
    document.getElementById('score-total').textContent=report.total===null?'Incomplete score':report.total+' / 100';
    document.getElementById('score-summary').textContent=report.total===null?'One or more baseline answers were marked “not sure.” Those are never treated as zero. Completed category scores appear below.':'Your self-reported baseline. Your goals and coaching interest do not change your PRIME score.';
    const list=document.getElementById('category-results');list.replaceChildren();
    report.categories.forEach(c=>{const p=document.createElement('p');p.textContent=c.name+': '+(c.score===null?'Not scored ('+c.answered+'/5 answered)':c.score+' / 100');list.appendChild(p);});
    const goalText={strength:'build strength and lean muscle',mobility:'improve mobility',energy:'improve energy and conditioning',sports:'improve performance in favorite activities'};
    const barrierText={consistency:'staying consistent',plan:'finding a clear plan',progress:'seeing measurable progress',limitations:'managing physical limitations'};
    const area=document.getElementById('gap-results');area.replaceChildren();
    const heading=document.createElement('h3');heading.textContent='Your performance gap and next 7 days';area.appendChild(heading);
    const score=document.createElement('p');score.textContent='Training structure snapshot: '+(structure===null?'Not scored (one or more answers unsure)':structure+' / 100')+'. This reflects only reported routine consistency (70%) and progress tracking (30%); it is not a measure of physical fitness or a validated clinical score.';area.appendChild(score);
    const context=document.createElement('p');context.textContent='You want to '+goalText[goal]+'. Your biggest challenge is '+barrierText[barrier]+'.';area.appendChild(context);
    const advice=document.createElement('p');
    advice.textContent=barrier==='consistency'?'Start with two realistic training appointments each week and record whether you completed them. Review the routine after seven days.':barrier==='plan'?'Write down one realistic weekly training schedule and ask a qualified professional for guidance if you are unsure where to begin.':barrier==='progress'?'Choose one meaningful progress measure and record a baseline you can safely repeat.':'Avoid pushing through pain or unsafe movements. Ask an appropriate health professional about limitations before changing your exercise routine.';
    area.appendChild(advice);
    const timelineText={now:'ready to start now',soon:'hoping to start within 30 days',later:'planning for the next 3–6 months',explore:'exploring your options'};
    const note=document.createElement('p');note.textContent='You are '+timelineText[timeline]+'. '+(coaching==='maybe'?'Not sure about coaching yet? A free 15-minute review can help you understand your options without any obligation.':coaching==='yes'?'If you want help, a free review can explore whether coaching fits your goals.':'Prefer to work independently? Use the free plan above. Coaching is optional.');area.appendChild(note);
    const offer=document.createElement('p');offer.textContent='For those seeking structured support, PRIME30 Accelerator ($997 / 30 days) and PRIME90 Transformation ($2,997 / 90 days) may be discussed during a review if appropriate. Neither is required to use this report.';area.appendChild(offer);
    const privacy=document.createElement('p');privacy.className='score-note';privacy.textContent='Your answers are processed locally in this browser. No quiz responses are sent to PRIME50. Booking a call or joining an email list opens a separate service with its own data collection.';area.appendChild(privacy);
    const completed=report.categories.filter(c=>c.score!==null).sort((a,b)=>a.score-b.score);
    document.getElementById('next-step').textContent=completed.length?'Your lowest completed baseline category is '+completed[0].name.toLowerCase()+'. Consider it alongside your personal goal; a free performance review can help you choose a realistic next step.':'Your baseline categories were not fully scored. You can review your answers or discuss your goals during a free call.';
    document.getElementById('gap-invite').hidden=true;
    gapSection.hidden=true;results.hidden=false;results.focus();results.scrollIntoView({behavior:'smooth',block:'start'});
  });
  document.getElementById('edit-answers').addEventListener('click',()=>{results.hidden=true;gapSection.hidden=true;form.hidden=false;form.querySelector('input').focus();});
  document.getElementById('print-report').addEventListener('click',()=>window.print());
  // Keep the form unavailable until both local-only submit handlers and controls are ready.
  const unavailable=document.getElementById('score-unavailable');
  if(unavailable){unavailable.hidden=true;form.hidden=false;}
  if(MAILERLITE_FORM_URL){try{const url=new URL(MAILERLITE_FORM_URL);if(url.protocol==='https:'){document.getElementById('mailer-signup').href=url.href;document.getElementById('email-followup').hidden=false;}}catch{}}
}
