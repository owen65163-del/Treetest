"use strict";
(function(){
if(participantMode)return;
const A=window.TreeTestCore,KEY="treetest-studio:analysis:v1",LIMIT=1000;
let responses=[],datasets=[],selectedKey=null,activeDataset=null,summary=null,tab="overview",selectedTask=0,filter="",page=0,persisted=true,importing=false;
try{const raw=JSON.parse(localStorage.getItem(KEY)||"[]"),seen=new Set();if(Array.isArray(raw))for(const x of raw.slice(0,LIMIT)){try{const r=A.normalizeResponse(x),id=A.identity(r);if(!seen.has(id)){responses.push(r);seen.add(id)}}catch{}}}catch{persisted=false}
function persist(){try{localStorage.setItem(KEY,JSON.stringify(responses));persisted=true}catch{persisted=false}return persisted}
const pct=x=>Math.round((x||0)*100)+"%";
const sec=ms=>ms===null?"—":ms<60000?(ms/1000).toFixed(1)+"s":Math.floor(ms/60000)+"m "+Math.round((ms%60000)/1000)+"s";
const num=x=>Number(x).toFixed(1);
const dateLabel=s=>s?new Date(s).toLocaleString(undefined,{year:"numeric",month:"short",day:"numeric",hour:"numeric",minute:"2-digit"}):"—";
const short=(s,n=72)=>s.length>n?s.slice(0,n-1)+"…":s;
const labels=A.outcomeNames;
function btn(id,label,icon="file"){return '<button class="button secondary" id="'+id+'">'+ico(icon)+' '+esc(label)+'</button>'}
function panel(title,description,body,extra="",wide=false){return '<section class="analysis-panel'+(wide?" wide":"")+'"><div class="analysis-panel-heading"><div><h2>'+esc(title)+'</h2><p>'+esc(description)+'</p></div>'+extra+'</div>'+body+'</section>'}
function feedback(message,errors=[]){const e=$("analysis-import-feedback");e.hidden=false;e.classList.toggle("error-report",errors.length>0);e.innerHTML='<strong>'+esc(message)+'</strong>'+(errors.length?'<ul>'+errors.slice(0,16).map(x=>'<li>'+esc(x)+'</li>').join("")+(errors.length>16?'<li>'+(errors.length-16)+' further issues.</li>':"")+'</ul>':"");announce(message)}
async function importFiles(files){
 if(importing||!files.length)return;importing=true;$("analysis-drop").disabled=true;
 feedback("Reading "+files.length+" JSON file"+(files.length===1?"":"s")+"…");
 const known=new Set(responses.map(A.identity)),issues=[];let added=0,duplicates=0,first=null;
 for(const file of files){
  try{
   if(file.size>100*1024*1024)throw Error("File exceeds 100 MB.");
   if(!file.name.toLowerCase().endsWith(".json")&&file.type!=="application/json")throw Error("Only JSON files are supported.");
   const raw=JSON.parse(await file.text()),items=Array.isArray(raw)?raw:raw?.format==="treetest-analysis"&&Array.isArray(raw.responses)?raw.responses:[raw];
   if(!items.length||items.length>LIMIT)throw Error("Expected 1–1,000 response records.");
   for(let i=0;i<items.length;i++){
    try{const r=A.normalizeResponse(items[i],file.name),id=A.identity(r);if(known.has(id)){duplicates++;continue}if(responses.length>=LIMIT)throw Error("Workspace limit of 1,000 responses reached. Export and clear a dataset first.");known.add(id);responses.push(r);added++;first=first||A.studyKey(r.study)}
    catch(e){issues.push(file.name+(items.length>1?" · response "+(i+1):"")+": "+e.message)}
   }
  }catch(e){issues.push(file.name+": "+(e instanceof SyntaxError?"Invalid JSON.":e.message))}
 }
 if(first){selectedKey=first;selectedTask=0;tab="overview";page=0;filter=""}persist();render();
 feedback(added+" added · "+duplicates+" duplicate"+(duplicates===1?"":"s")+" skipped · "+issues.length+" invalid"+(persisted?"":". Local storage unavailable or full; export a backup before closing."),issues);
 importing=false;$("analysis-drop").disabled=false;$("analysis-files").value="";
}
function addLocal(raw){
 const r=A.normalizeResponse(raw,"Saved from test workspace"),id=A.identity(r),i=responses.findIndex(x=>A.identity(x)===id);
 if(i>=0)responses[i]=r;else{if(responses.length>=LIMIT)throw Error("Workspace limit reached. Export and clear a dataset first.");responses.push(r)}
 selectedKey=A.studyKey(r.study);selectedTask=0;tab="overview";page=0;filter="";return {persisted:persist()};
}
function render(){
 datasets=A.splitDatasets(responses);if(!datasets.some(d=>d.key===selectedKey))selectedKey=datasets[0]?.key||null;
 $("analysis-empty").hidden=!!selectedKey;$("analysis-data").hidden=!selectedKey;$("analysis-export").disabled=!selectedKey;
 if(!selectedKey){summary=null;activeDataset=null;return}
 const ix=datasets.findIndex(d=>d.key===selectedKey);activeDataset=datasets[ix];summary=A.compute(activeDataset.responses);selectedTask=Math.min(selectedTask,summary.tasks.length-1);
 $("analysis-study").innerHTML=datasets.map((d,i)=>'<option value="'+i+'">'+esc(d.study.name+(datasets.filter(x=>x.study.name===d.study.name).length>1?" · "+A.hash(d.key).slice(0,6):""))+' ('+d.responses.length+' responses)</option>').join("");
 $("analysis-study").value=String(ix);
 $("dataset-info").textContent=summary.study.tasks.length+" tasks · "+datasets.length+" dataset"+(datasets.length===1?"":"s")+(persisted?" · stored locally":" · session only; export backup");
 $("analysis-demo-note").hidden=!activeDataset.responses.some(r=>r.synthetic);
 const m=summary.all;
 if(m.unattempted)$("dataset-info").textContent+=" · "+m.unattempted+" tasks not started";
 $("metrics").innerHTML=[["Completed responses",summary.N,"All analysed participants","users"],["Task success",pct(m.success),"Correct selections / all attempts","check"],["Direct success",pct(m.direct_success),"Correct without revisiting","route"],["First-click accuracy",pct(m.first_click),"Started on an accepted branch","pointer"],["Median time",sec(m.median_ms),m.timed_attempts+" timed task attempts","clock"],["Directness",pct(m.directness),"Direct selections, correct or not","tree"],["Skipped",pct(m.skip),m.unattempted?m.unattempted+" not started (included)":"Skipped task attempts","list"],["Mean backtracks",num(m.mean_backtracks),"Return actions per attempt","undo"]].map(([label,value,detail,icon])=>'<article class="metric-card"><div class="metric-label">'+ico(icon)+'<span>'+esc(label)+'</span></div><div class="metric-value">'+esc(value)+'</div><p>'+esc(detail)+'</p></article>').join("");
 renderTab()
}
function renderTab(){
 document.querySelectorAll("[data-tab]").forEach(b=>{b.classList.toggle("active",b.dataset.tab===tab);if(b.dataset.tab===tab)b.setAttribute("aria-current","page");else b.removeAttribute("aria-current")});
 if(!summary)return;({overview,tasks,clicks,paths,outcomes,responses:responsesTab}[tab])()
}
function legend(){return '<div class="outcome-legend" aria-label="Task outcome legend">'+A.OUTCOMES.map(x=>'<span class="outcome-key"><span class="outcome-swatch outcome-'+x+'" aria-hidden="true"></span>'+esc(labels[x])+'</span>').join("")+'</div>'}
function distribution(m){
 return '<div class="outcome-distribution" role="img" aria-label="'+esc(A.OUTCOMES.map(k=>labels[k]+": "+m.distribution[k]+" of "+m.N).join("; "))+'">'+A.OUTCOMES.filter(k=>m.distribution[k]).map(k=>{const x=m.distribution[k],share=x/m.N*100;return '<div class="outcome-segment outcome-'+k+'" style="width:'+share+'%" title="'+esc(labels[k]+": "+x+" ("+pct(x/m.N)+")")+'">'+(share>=14?x:"")+'</div>'}).join("")+'</div>';
}
const taskLabel=(t,i)=>"Task "+(i+1)+": "+t.task.prompt;
function outcomePill(k){return '<span class="outcome-pill outcome-'+k+'">'+esc(labels[k])+'</span>'}
function barRows(items,label="label",value="count",total=null){const max=total||Math.max(1,...items.map(x=>x[value]));return items.length?'<div class="bar-table">'+items.map(x=>'<div class="bar-row"><span class="bar-label">'+esc(x[label])+'</span><div class="bar-track" aria-hidden="true"><div class="bar-fill" style="width:'+Math.min(100,x[value]/max*100)+'%"></div></div><span class="bar-val">'+x[value]+'</span></div>').join("")+'</div>':'<p class="muted-text">No recorded placements.</p>'}
function overview(){
 const s=summary,all=s.all;
 const byDifficulty=[...s.tasks].sort((a,b)=>a.success-b.success||a.first_click-b.first_click).slice(0,5);
 const byTime=s.tasks.filter(t=>t.median_ms!==null).sort((a,b)=>b.median_ms-a.median_ms).slice(0,5);
 const rows=s.tasks.map((t,i)=>'<div class="task-metric-row"><div class="task-metric-label"><span class="task-no">Task '+(i+1)+'</span><span class="task-metric-caption">'+esc(short(t.task.prompt,94))+'</span></div>'+distribution(t)+'<span class="task-success-value">'+pct(t.success)+' success</span></div>').join("");
 const worst=byDifficulty.map(t=>'<div class="pair-row"><div class="pair-label">'+esc(short(t.task.prompt,100))+'<p class="muted-text">'+t.N+' attempts · '+pct(t.first_click)+' correct first click</p></div><span class="pair-percent">'+pct(t.success)+'</span></div>').join("");
 const slow=byTime.map(t=>'<div class="pair-row"><div class="pair-label">'+esc(short(t.task.prompt,90))+'<p class="muted-text">'+num(t.mean_backtracks)+' mean backtracks</p></div><span class="pair-percent">'+esc(sec(t.median_ms))+'</span></div>').join("");
 $("analysis-content").innerHTML='<div class="overview-grid">'+panel("Task outcome distribution","How participants completed each scenario.",legend()+'<div class="task-metric-list">'+rows+'</div>',"",true)+panel("Lowest success rates","Prioritise scenarios with more failures or skips.",'<div class="pair-list">'+worst+'</div>')+panel("Longest median times","Identify tasks that may require more exploration.",'<div class="pair-list">'+(slow||'<p class="muted-text">No timed task attempts.</p>')+'</div>')+panel("Measurement definitions","All percentages use completed response attempts, including skips.",'<div class="method-note"><strong>Success</strong> means the final destination is one of the researcher’s accepted locations. <strong>Direct</strong> means the exact root-to-destination route without backtracking. <strong>First-click accuracy</strong> means the initial branch leads to at least one accepted destination. Time is wall-clock elapsed, including pauses, excluding tasks that were not started. A skipped task (including an unanswered task submitted early) is unsuccessful and not direct. Tasks not started have no recorded duration or first click. These are descriptive findings, not significance tests.</div>',"",true)+'</div>';
}
function metricCell(v,N){return '<strong class="score-value">'+pct(v)+'</strong><span class="score-sub">'+Math.round(v*N)+' / '+N+'</span>'}
function tasks(){
 const s=summary;
 const rows=s.tasks.map((t,i)=>'<tr><th scope="row"><span class="task-no">Task '+(i+1)+'</span><div class="task-prompt-small">'+esc(t.task.prompt)+'</div></th><td>'+t.N+'</td><td>'+metricCell(t.success,t.N)+'</td><td>'+metricCell(t.direct_success,t.N)+'</td><td>'+metricCell(t.directness,t.N)+'</td><td>'+metricCell(t.first_click,t.N)+'</td><td>'+metricCell(t.skip,t.N)+'</td><td>'+t.unattempted+'</td><td>'+esc(sec(t.median_ms))+'</td><td>'+num(t.mean_backtracks)+'</td><td>'+distribution(t)+'</td></tr>').join("");
 $("analysis-content").innerHTML=panel("Task performance","Compare success, directness, initial navigation and elapsed time across tasks.",legend()+'<div class="scroll-table" tabindex="0" role="region" aria-label="Scrollable task performance table"><table class="data-table task-performance-table"><caption>'+s.N+' participant responses · '+s.tasks.length+' tasks</caption><thead><tr><th scope="col">Scenario</th><th scope="col">Attempts</th><th scope="col">Success</th><th scope="col">Direct success</th><th scope="col">Directness</th><th scope="col">Correct first click</th><th scope="col">Skipped</th><th scope="col">Not started</th><th scope="col">Median time</th><th scope="col">Mean backtracks</th><th scope="col">Outcomes</th></tr></thead><tbody>'+rows+'</tbody></table></div>',btn("task-csv","Export task CSV"));
 $("task-csv").onclick=()=>csvDownload("treetest-task-performance.csv",["task_id","scenario","attempts","success_percent","direct_success_percent","directness_percent","first_click_accuracy_percent","skipped_percent","not_started","timed_attempts","median_seconds","mean_backtracks",...A.OUTCOMES],s.tasks.map(t=>[t.task.id,t.task.prompt,t.N,t.success*100,t.direct_success*100,t.directness*100,t.first_click*100,t.skip*100,t.unattempted,t.timed_attempts,t.median_ms===null?"":t.median_ms/1000,t.mean_backtracks,...A.OUTCOMES.map(k=>t.distribution[k])]));
}
const heatColors=["#F2F6FC","#DCE8FA","#B8D0EF","#7CA4D9","#315F9F","#143A78"];
function heat(v){const i=Math.min(5,Math.max(0,Math.floor(v*5+1e-9)));return {bg:heatColors[i],fg:i>=4?"#fff":"#142E53"}}
function clicks(){
 const s=summary,columns=[...s.study.tree.children.map(n=>({id:n.id,label:n.label})),{id:null,label:"No first click"}];
 const legendText='<div class="legend" aria-label="First click share scale">'+[0,.2,.4,.6,.8,1].map(x=>'<span class="legend-sample"><span class="legend-box" style="background:'+heat(x).bg+'"></span>'+pct(x)+'</span>').join("")+'<span class="expected-label">✓ Accepted branch</span></div>';
 const head='<thead><tr><th scope="col">Task</th>'+columns.map(c=>'<th scope="col">'+esc(c.label)+'</th>').join("")+'</tr></thead>';
 const rows=s.tasks.map((t,i)=>'<tr><th scope="row"><span class="task-no">Task '+(i+1)+'</span><div class="task-prompt-small">'+esc(short(t.task.prompt,90))+'</div></th>'+columns.map(c=>{const count=t.clicks.get(c.id)||0,f=count/t.N,col=heat(f),expected=c.id!==null&&t.expectedFirst.includes(c.id);return '<td class="'+(expected?"expected-click":"")+'" style="--heat:'+col.bg+';--heattext:'+col.fg+'"><strong>'+pct(f)+'</strong><span class="score-sub">'+count+' / '+t.N+'</span>'+(expected?'<span class="expected-label">'+ico("check")+' Accepted</span>':"")+'</td>'}).join("")+'</tr>').join("");
 $("analysis-content").innerHTML=panel("Task × first-click matrix","See which top-level navigation item participants chose first, and which branches lead to accepted destinations.",legendText+'<div class="scroll-table" tabindex="0" role="region" aria-label="Scrollable task by first-click matrix"><table class="data-table matrix-table first-click-table"><caption>'+s.N+' completed responses per task · percentages and counts</caption>'+head+'<tbody>'+rows+'</tbody></table></div><div class="method-note">An accepted branch contains at least one correct destination. First-click accuracy is not the same as eventual task success. No first click includes participants who skipped before navigating and tasks that were not started.</div>',btn("click-csv","Export first-click CSV"));
 $("click-csv").onclick=()=>csvDownload("treetest-first-click-matrix.csv",["task_id","scenario",...columns.map(c=>c.label)],s.tasks.map(t=>[t.task.id,t.task.prompt,...columns.map(c=>t.clicks.get(c.id)||0)]));
}
function pathSequence(path,idx){
 return '<div class="path-sequence">'+path.map((id,i)=>{const back=i&&idx.nodes.get(path[i-1]).path.slice(0,-1).includes(id);return (i?'<span class="'+(back?"path-back":"path-divider")+'">'+(back?"Back":"›")+'</span>':"")+'<span class="path-chip">'+esc(idx.nodes.get(id).label)+'</span>'}).join("")+'</div>';
}
function paths(){
 const s=summary,t=s.tasks[selectedTask],idx=s.idx;
 const controls='<div class="task-selector"><label for="path-task">Task to inspect</label><select id="path-task">'+s.tasks.map((t,i)=>'<option value="'+i+'" '+(i===selectedTask?"selected":"")+'>'+esc(taskLabel(t,i))+'</option>').join("")+'</select><p class="path-context"><strong>Accepted destinations:</strong> '+t.task.correct.map(id=>esc(idx.labelPath(id))).join(" · ")+'</p></div>';
 const first=[...t.clicks].map(([id,count])=>({label:id?idx.nodes.get(id).label:"No first click",count})).sort((a,b)=>b.count-a.count);
 const dest=[...t.destinations].map(([id,count])=>({label:id?idx.labelPath(id):"Skipped",count})).sort((a,b)=>b.count-a.count);
 const rows=t.paths.map(p=>'<tr><td>'+(p.unattempted?'<span class="muted-text">Not started</span>':pathSequence(p.path,idx))+'</td><td>'+outcomePill(p.outcome)+'</td><td>'+p.count+' / '+t.N+'</td><td>'+pct(p.count/t.N)+'</td><td>'+esc(sec(p.median_ms))+'</td></tr>').join("");
 $("analysis-content").innerHTML=controls+'<div class="path-layout">'+panel("First-click distribution","Initial branch selection — one count per participant.",barRows(first,"label","count",t.N))+panel("Final destinations","Actual selected locations, including skipped attempts.",barRows(dest,"label","count",t.N))+'</div>'+panel("Observed navigation paths","Each row combines participants with the same navigation sequence and outcome. Tasks not started are identified separately.",'<p class="path-legend">Back indicates returning to an ancestor, including breadcrumb jumps.</p><div class="scroll-table" tabindex="0" role="region" aria-label="Scrollable observed navigation paths"><table class="data-table path-table"><thead><tr><th scope="col">Path</th><th scope="col">Outcome</th><th scope="col">Responses</th><th scope="col">Share</th><th scope="col">Median time</th></tr></thead><tbody>'+rows+'</tbody></table></div>',btn("path-csv","Export paths CSV"));
 $("path-task").onchange=e=>{selectedTask=Number(e.target.value);paths();$("path-task").focus()};
 $("path-csv").onclick=()=>csvDownload("treetest-navigation-paths.csv",["task_id","scenario","path","outcome","not_started","count","share_percent","median_seconds"],t.paths.map(p=>[t.task.id,t.task.prompt,p.unattempted?"":p.path.map(id=>idx.nodes.get(id).label).join(" > "),labels[p.outcome],p.unattempted===true,p.count,p.count/t.N*100,p.median_ms===null?"":p.median_ms/1000]));
}
function outcomes(){
 const s=summary,all=activeDataset.responses;
 const rows=all.map((r,i)=>'<tr><th scope="row">'+esc(r.participant||"Anonymous "+(i+1))+'<span class="score-sub">'+esc(r.response_id.slice(0,8))+'</span></th>'+r.attempts.map(a=>'<td class="outcome-'+a.outcome+'">'+esc(a.unattempted?"Skipped (not started)":labels[a.outcome])+'</td>').join("")+'</tr>').join("");
 $("analysis-content").innerHTML=panel("Participant × task outcome matrix","Inspect every participant's success, directness and skipped tasks.",legend()+'<div class="scroll-table" tabindex="0" role="region" aria-label="Scrollable participant task outcome matrix"><table class="data-table matrix-table participant-matrix"><caption>'+all.length+' responses · '+s.tasks.length+' tasks</caption><thead><tr><th scope="col">Participant</th>'+s.tasks.map((t,i)=>'<th scope="col"><span class="task-no">Task '+(i+1)+'</span><span class="score-sub">'+esc(short(t.task.prompt,52))+'</span></th>').join("")+'</tr></thead><tbody>'+rows+'</tbody></table></div>',btn("outcome-csv","Export outcome CSV"));
 $("outcome-csv").onclick=()=>csvDownload("treetest-participant-matrix.csv",["response_id","participant",...s.tasks.map((t,i)=>"Task "+(i+1)+": "+t.task.prompt)],all.map(r=>[r.response_id,r.participant,...r.attempts.map(a=>a.unattempted?"Skipped (not started)":labels[a.outcome])]));
}
function responsesTab(){
 $("analysis-content").innerHTML=panel("Participant responses","Inspect, remove and export the records used in this dataset.",'<div class="response-table-toolbar"><div><label for="response-filter">Search responses</label><input class="table-search" id="response-filter" value="'+esc(filter)+'" placeholder="Code, source, notes"></div><span id="response-page-status" class="muted-text"></span></div><div id="response-table"></div><div class="pagination"><button class="button secondary" id="previous-page">Previous</button><button class="button secondary" id="next-page">Next</button></div>',btn("raw-csv","Export attempts CSV"));
 $("response-filter").oninput=e=>{filter=e.target.value;page=0;renderResponses()};$("previous-page").onclick=()=>{page--;renderResponses()};$("next-page").onclick=()=>{page++;renderResponses()};
 $("raw-csv").onclick=()=>csvDownload("treetest-all-attempts.csv",rawHeader,activeDataset.responses.flatMap(rawRows));renderResponses();
}
function renderResponses(){
 const query=filter.toLowerCase().trim(),list=activeDataset.responses.filter(r=>!query||[r.participant,r.notes,r.source,r.response_id].some(x=>x.toLowerCase().includes(query))).sort((a,b)=>b.completed_at.localeCompare(a.completed_at)),pages=Math.max(1,Math.ceil(list.length/25));
 page=Math.max(0,Math.min(page,pages-1));const rows=list.slice(page*25,page*25+25);
 $("response-page-status").textContent=list.length?"Showing "+(page*25+1)+"–"+Math.min(list.length,page*25+25)+" of "+list.length+" responses":"No matching responses.";
 $("previous-page").disabled=page===0;$("next-page").disabled=page+1>=pages;
 $("response-table").innerHTML='<div class="scroll-table" tabindex="0" role="region" aria-label="Scrollable response records"><table class="data-table responses"><thead><tr><th scope="col">Participant</th><th scope="col">Completed</th><th scope="col">Success</th><th scope="col">Direct success</th><th scope="col">Not started</th><th scope="col">Total time</th><th scope="col">Source</th><th scope="col">Notes</th><th scope="col">Actions</th></tr></thead><tbody>'+(rows.length?rows.map((r,i)=>{const m=A.metrics(r.attempts);return '<tr><th scope="row">'+esc(r.participant||"Anonymous")+'<span class="score-sub">'+esc(r.response_id.slice(0,8))+'</span></th><td>'+esc(dateLabel(r.completed_at))+'</td><td>'+pct(m.success)+'</td><td>'+pct(m.direct_success)+'</td><td>'+m.unattempted+'</td><td>'+esc(sec(m.timed_attempts?r.attempts.reduce((n,a)=>n+(a.duration_ms??0),0):null))+'</td><td>'+esc(r.source||"Imported")+'</td><td>'+esc(r.notes||"—")+'</td><td><div class="response-actions"><button class="icon-btn" data-download="'+i+'" aria-label="Download response '+esc(r.participant||r.response_id)+'">'+ico("file")+'</button><button class="icon-btn" data-remove="'+i+'" aria-label="Remove response '+esc(r.participant||r.response_id)+'">'+ico("trash")+'</button></div></td></tr>'}).join(""):'<tr><td colspan="9">No responses to display.</td></tr>')+'</tbody></table></div>';
 $("response-table").querySelectorAll("[data-download]").forEach(b=>b.onclick=()=>{const r=rows[Number(b.dataset.download)];download(responseFilename(r)+".json",JSON.stringify(r,null,2),"application/json;charset=utf-8")});
 $("response-table").querySelectorAll("[data-remove]").forEach(b=>b.onclick=()=>{const r=rows[Number(b.dataset.remove)];showDialog("Remove response?",'<p>Remove this response from the analysis? Export it first if you need a backup.</p><div class="dialog-action"><button class="button secondary" data-close>Cancel</button><button class="button primary" id="confirm-remove">Remove response</button></div>',b);$("confirm-remove").onclick=()=>{responses=responses.filter(x=>A.identity(x)!==A.identity(r));persist();closeDialog(false);render();($("response-filter")||$("analysis-drop")).focus();announce("Response removed.")}});
}
function exportAnalysis(){
 const s=summary;if(!s)return;
 const payload={format:"treetest-analysis",version:2,method:{outcomes:"Unanswered tasks submitted early count as skipped. Tasks not started have no duration and are excluded from elapsed-time summaries; success and first-click rates use all submitted tasks."},exported_at:new Date().toISOString(),study:s.study,metrics:s.all,tasks:s.tasks.map(t=>({task:t.task,attempts:t.N,distribution:t.distribution,success:t.success,direct_success:t.direct_success,directness:t.directness,first_click_accuracy:t.first_click,skipped:t.skip,not_started:t.unattempted,timed_attempts:t.timed_attempts,median_ms:t.median_ms,mean_backtracks:t.mean_backtracks,first_click_counts:[...t.clicks].map(([id,count])=>({id,count})),destination_counts:[...t.destinations].map(([id,count])=>({id,count})),paths:t.paths})),responses:activeDataset.responses};
 download("treetest-analysis-"+A.hash(activeDataset.key)+".json",JSON.stringify(payload,null,2),"application/json;charset=utf-8");announce("Analysis and response backup prepared for download.")
}
function clearDataset(){
 if(!activeDataset)return;const key=activeDataset.key;showDialog("Clear this dataset?",'<p>Remove all '+activeDataset.responses.length+' responses from this study in this browser. Export a backup first if needed.</p><div class="dialog-action"><button class="button secondary" data-close>Cancel</button><button class="button primary" id="confirm-clear">Clear dataset</button></div>');
 $("confirm-clear").onclick=()=>{responses=responses.filter(r=>A.studyKey(r.study)!==key);persist();selectedKey=null;selectedTask=0;tab="overview";closeDialog(false);render();$("analysis-drop").focus();announce("Dataset cleared.")};
}
$("analysis-drop").onclick=()=>$("analysis-files").click();$("analysis-files").onchange=e=>importFiles([...e.target.files]);
$("analysis-drop").addEventListener("dragover",e=>{if(e.dataTransfer.types.includes("Files")){e.preventDefault();$("analysis-drop").classList.add("over");e.dataTransfer.dropEffect="copy"}});
$("analysis-drop").addEventListener("dragleave",e=>{if(!$("analysis-drop").contains(e.relatedTarget))$("analysis-drop").classList.remove("over")});
$("analysis-drop").addEventListener("drop",e=>{e.preventDefault();$("analysis-drop").classList.remove("over");importFiles([...e.dataTransfer.files])});
$("analysis-study").onchange=e=>{selectedKey=datasets[Number(e.target.value)].key;selectedTask=0;page=0;filter="";render()};
$("analysis-export").onclick=exportAnalysis;$("analysis-clear").onclick=clearDataset;
$("analysis-example").onclick=()=>{const demo=A.syntheticResponses(),seen=new Set(responses.map(A.identity));for(const r of demo)if(!seen.has(A.identity(r))&&responses.length<LIMIT)responses.push(r);selectedKey=A.studyKey(demo[0].study);selectedTask=0;tab="overview";persist();render();announce("Synthetic example results loaded.")};
document.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>{tab=b.dataset.tab;renderTab()});
window.TreeAnalysis={render,addLocal,importFiles};
})();
