
const $=id=>document.getElementById(id);const FIELDS=["role", "company", "skills", "goals"];const SECTIONS=["Days 1-30: Learn", "Days 31-60: Contribute", "Days 61-90: Lead", "Weekly check-in questions", "Risks + how to avoid"];const SAMPLES=[{"role": "Operations Executive", "company": "Logistics team", "skills": "Excel, process improvement", "goals": "Reduce delays, weekly reporting"}, {"role": "Content Writer", "company": "SaaS startup", "skills": "SEO writing", "goals": "4 posts/month, grow traffic"}, {"role": "ডিজাইনার", "company": "Agency", "skills": "Branding, social media", "goals": "Template system"}];
const KEY='clt_onboarding-plan-30-60-90';let lastText='';
function settings(){try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return{}}}
function badge(){const s=settings(),on=!!s.apiKey,t=on?'🟢 Live AI Active ('+(s.provider==='openai'?'OpenAI':'Gemini')+')':'🟡 Free Demo Mode';['modeBadge','modeBadge2'].forEach(id=>{const e=$(id);e.textContent=t;e.className='badge '+(on?'badge-live':'badge-demo')})}
function vals(){const v={};FIELDS.forEach(f=>v[f]=$(f).value.trim());v.language=$('language').value;v.tone=$('tone').value;return v}
function demo(v){ return [`Meet team, learn tools/processes for ${v.role}, shadow, document questions, agree success metrics with manager. Quick win: one small fix.`,
`Own a defined area using ${String(v.skills).slice(0,60)}, deliver first measurable result toward: ${String(v.goals).slice(0,80)}, ask feedback weekly.`,
`Propose one improvement, mentor/help others, present 90-day results + next-quarter plan.`,
`What should I prioritise? What am I missing? Who should I talk to? Am I on track for 30/60/90 goals?`,
`Trying to change everything early, not asking questions, silent struggles. Fix: listen first, weekly check-ins, write things down.`]; }
function render(parts){lastText=parts.map((p,i)=>SECTIONS[i]+'\n'+p).join('\n\n');$('results').innerHTML=parts.map((p,i)=>`<article class="result-card"><h3>${SECTIONS[i]}</h3><pre>${p.replace(/&/g,'&amp;').replace(/</g,'&lt;')}</pre><button class="btn btn-ghost copy-one" data-i="${i}" type="button">Copy</button></article>`).join('');$('resultsSection').classList.remove('hidden');document.querySelectorAll('.copy-one').forEach(b=>b.onclick=()=>navigator.clipboard.writeText(parts[+b.dataset.i]))}
async function ai(v){const s=settings();const prompt=`You are $30-60-90 Day Onboarding Plan. Language: ${v.language}. Tone: ${v.tone}. Inputs: ${JSON.stringify(v)}. Return exactly ${SECTIONS.length} sections separated by lines starting with ## and these titles: ${SECTIONS.join(' | ')}. Honest only: never invent experience, numbers, offers or guarantees.`;
 if(s.provider==='openai'){const r=await fetch('https://api.openai.com/v1/chat/completions',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+s.apiKey},body:JSON.stringify({model:s.model||'gpt-4o-mini',messages:[{role:'user',content:prompt}]})});if(!r.ok)throw new Error('OpenAI key error ('+r.status+'). Check your key.');const j=await r.json();return j.choices[0].message.content}
 for(const m of [s.model||'gemini-2.5-flash','gemini-1.5-flash']){const r=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent?key=${s.apiKey}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({contents:[{parts:[{text:prompt}]}]})});if(r.ok){const j=await r.json();return j.candidates[0].content.parts.map(p=>p.text).join('')}if(m==='gemini-1.5-flash')throw new Error('Gemini key error ('+r.status+'). Check your key in Settings.')}}
function parseAI(t){const parts=t.split(/^##\s*/m).filter(Boolean).map(x=>x.replace(/^[^\n]*\n/,'').trim());return parts.length>=2?parts.slice(0,SECTIONS.length):[t]}
async function generate(e){if(e)e.preventDefault();const v=vals();if(!v[FIELDS[0]]){$('status').textContent='Please fill the first field / example try করুন।';return}$('errorBanner').classList.add('hidden');$('status').textContent='Generating…';
 if(settings().apiKey){try{render(parseAI(await ai(v)));$('status').textContent='Done — Live AI result.';return}catch(err){$('errorBanner').textContent='⚠ '+err.message+' Showing demo result instead.';$('errorBanner').classList.remove('hidden')}}
 render(demo(v));$('status').textContent='Done — demo result. Add API key for Live AI in any language.'}
$('generatorForm').addEventListener('submit',generate);$('regenerate').onclick=()=>generate();
$('copyAll').onclick=()=>navigator.clipboard.writeText(lastText);
$('downloadTxt').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([lastText],{type:'text/plain'}));a.download='onboarding-plan-30-60-90.txt';a.click()};
document.querySelectorAll('.chip').forEach(c=>c.onclick=()=>{const s=SAMPLES[+c.dataset.sample];FIELDS.forEach(f=>$(f).value=s[f]||'');generate()});
$('openSettings').onclick=()=>{const s=settings();$('provider').value=s.provider||'gemini';$('apiKey').value=s.apiKey||'';$('model').value=s.model||'';$('settingsModal').classList.remove('hidden')};
$('closeSettings').onclick=()=>$('settingsModal').classList.add('hidden');
$('toggleKey').onclick=()=>$('apiKey').type=$('apiKey').type==='password'?'text':'password';
$('saveSettings').onclick=()=>{localStorage.setItem(KEY,JSON.stringify({provider:$('provider').value,apiKey:$('apiKey').value.trim(),model:$('model').value.trim()}));badge();$('settingsStatus').textContent='Saved.'};
$('clearKey').onclick=()=>{localStorage.removeItem(KEY);$('apiKey').value='';badge()};
badge();
