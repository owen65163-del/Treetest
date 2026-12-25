"use strict";
const $ = id => document.getElementById(id);
const esc = value => String(value ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const paths = {
 layers:'<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 9h8M8 13h5"/>',
 pointer:'<path d="m4 4 7 17 2.5-7.5L21 11 4 4Z"/>',
 help:'<circle cx="12" cy="12" r="9"/><path d="M9.1 9a3 3 0 1 1 4.8 2.4c-1.3.9-1.9 1.4-1.9 2.6M12 17h.01"/>',
 undo:'<path d="M8 8 4 12l4 4M4 12h10a5 5 0 0 1 0 10" transform="translate(0 -3)"/>',
 reset:'<path d="M3 12a9 9 0 1 1 2.7 6.4M3 12V5m0 7h7"/>',
 check:'<path d="m5 12 4 4 10-10"/>',
 stack:'<rect x="7" y="3" width="13" height="16" rx="2"/><path d="M4 7v12a2 2 0 0 0 2 2h10M10 8h7m-7 4h5"/>',
 grip:'<circle cx="9" cy="5" r="1" fill="currentColor"/><circle cx="15" cy="5" r="1" fill="currentColor"/><circle cx="9" cy="12" r="1" fill="currentColor"/><circle cx="15" cy="12" r="1" fill="currentColor"/><circle cx="9" cy="19" r="1" fill="currentColor"/><circle cx="15" cy="19" r="1" fill="currentColor"/>',
 move:'<circle cx="5" cy="12" r="1" fill="currentColor"/><circle cx="12" cy="12" r="1" fill="currentColor"/><circle cx="19" cy="12" r="1" fill="currentColor"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',
 home:'<path d="m3 10 9-7 9 7v10h-6v-6H9v6H3V10Z"/>',
 route:'<circle cx="6" cy="18" r="3"/><circle cx="18" cy="6" r="3"/><path d="M9 18h5a4 4 0 0 0 0-8h-4a2 2 0 0 1 0-4h5"/>',
 map:'<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3V6Zm6-3v15m6-12v15"/>',
 account:'<circle cx="12" cy="8" r="3.5"/><path d="M5 21v-2a7 7 0 0 1 14 0v2M5 21h14"/>',
 folder:'<path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v10H3V7Z"/>',
 edit:'<path d="m4 16-1 5 5-1L21 7l-4-4L4 16Zm10-10 4 4"/>',
 drop:'<path d="M12 3v12m-4-4 4 4 4-4M4 15v5h16v-5"/>',
 close:'<path d="m6 6 12 12M18 6 6 18"/>',
 save:'<path d="M4 3h13l4 4v14H3V3h1Zm3 0v6h9V3M7 21v-8h10v8"/>',
 copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V3H3v13h5"/>',
 link:'<path d="m10 14 4-4m-6 6-2 2a4 4 0 0 1-6-6l4-4a4 4 0 0 1 6 0m4 0 2-2a4 4 0 0 1 6 6l-4 4a4 4 0 0 1-6 0" transform="translate(1 0)"/>',
 import:'<path d="M12 3v12m-4-4 4 4 4-4M4 15v6h16v-6"/>',
 lock:'<rect x="4" y="10" width="16" height="12" rx="2"/><path d="M8 10V6a4 4 0 0 1 8 0v4m-4 5v2"/>',
 play:'<path d="m8 5 12 7-12 7V5Z"/>',
 trash:'<path d="M4 7h16M9 7V4h6v3m3 0-1 14H7L6 7m4 4v6m4-6v6"/>',
 file:'<path d="M6 3h8l4 4v14H6V3Zm8 0v5h4M9 13h6m-6 4h6"/>'
};
Object.assign(paths,{
  upload:'<path d="M12 17V3m-4 4 4-4 4 4M4 15v6h16v-6"/>',
  users:'<path d="M16 21v-2a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v2m20 0v-2a5 5 0 0 0-4-5M9 10a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm9-8a4 4 0 0 1 0 8"/>',
  chart:'<path d="M4 3v18h17M8 17v-5m5 5V8m5 9V4"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2"/>',
  grid:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18m6-18v18M3 9h18M3 15h18"/>'
});
function svg(icon){return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none" aria-hidden="true" focusable="false">'+(paths[icon]||paths.folder)+'</svg>'}
function ico(icon,cl=""){return '<span class="icon '+cl+'" aria-hidden="true">'+svg(icon)+'</span>'}
function staticIcons(){document.querySelectorAll("[data-icon]").forEach(el=>{el.innerHTML=svg(el.dataset.icon);el.setAttribute("aria-hidden","true")})}
Object.assign(paths,{
 tree:'<rect x="9" y="2" width="6" height="5" rx="1"/><path d="M12 7v5M4 12h16M4 12v5m8-5v5m8-5v5"/><rect x="1" y="17" width="6" height="5" rx="1"/><rect x="9" y="17" width="6" height="5" rx="1"/><rect x="17" y="17" width="6" height="5" rx="1"/>',
 list:'<path d="M8 5h13M8 12h13M8 19h13M3 5h.01M3 12h.01M3 19h.01"/>'
});
const T=window.TreeTestCore,ACTIVE="treetest-studio:active:v1",DRAFT="treetest-studio:draft:v1";
let study=null,draft={name:"",instructions:"",root:"Website",outline:"",tree:null,study_id:null,tasks:[]},activeView="setup",participantMode=false,state=null,opener=null;
function announce(message){$("live-status").textContent="";requestAnimationFrame(()=>$("live-status").textContent=message)}
function saveStatus(message){$("save-status").textContent=message}
function safeRead(key){try{return JSON.parse(localStorage.getItem(key)||"null")}catch{return null}}
function safeWrite(key,value){try{localStorage.setItem(key,JSON.stringify(value));return true}catch{return false}}
function saveDraft(){if(!participantMode)safeWrite(DRAFT,draft)}
function responseKey(){return "treetest-studio:response:v1:"+T.hash(T.studyKey(study))}
function initialState(){return {study_key:T.studyKey(study),response_id:T.uid(),participant:"",notes:"",phase:"welcome",started_at:"",completed_at:"",attempts:[],taskIndex:0,path:[study.tree.id],task_started_at:0,saved:false}}
function loadState(){
 const raw=safeRead(responseKey()),fresh=initialState();
 if(!raw||raw.study_key!==fresh.study_key||!["welcome","active","complete"].includes(raw.phase)||!Array.isArray(raw.attempts))return fresh;
 try{
  if(raw.phase==="complete"){T.normalizeResponse({format:"treetest-response",version:1,study,response_id:raw.response_id,participant:raw.participant,attempts:raw.attempts});return raw}
  if(raw.phase==="active"&&raw.taskIndex===raw.attempts.length&&raw.taskIndex<study.tasks.length&&Array.isArray(raw.path)&&raw.path[0]===study.tree.id&&raw.path.every(id=>T.indexTree(study.tree).nodes.has(id)))return raw;
  if(raw.phase==="welcome")return {...fresh,response_id:raw.response_id||fresh.response_id};
 }catch{}
 return fresh
}
function saveState(){if(study&&state){const ok=safeWrite(responseKey(),state);saveStatus(ok?"Progress saved on this device":"Local storage unavailable; export before closing.")}}
function setActive(s){study=T.normalizeStudy(s);if(!participantMode)safeWrite(ACTIVE,study);state=loadState()}
function setView(view){
 if(participantMode)view="test";
 if(view==="test"&&!study){view="setup";announce("Create or import a study first.")}
 activeView=view;
 for(const v of ["setup","test","analysis"]){$(v+"-view").hidden=v!==view;const e=$("nav-"+v);e.classList.toggle("active",v===view);if(v===view)e.setAttribute("aria-current","page");else e.removeAttribute("aria-current")}
 $("nav-test").disabled=!study;$("research-nav").hidden=participantMode;
 if(view==="setup"){renderDraft();document.title="TreeTest Studio — Study setup"}
 if(view==="test"){renderTest();document.title="TreeTest Studio — "+study.name}
 if(view==="analysis"){document.title="TreeTest Studio — Analysis results";window.TreeAnalysis?.render()}
}
const dialog=$("dialog");
function showDialog(title,body,from=document.activeElement){
 if(dialog.open)dialog.close();opener=from;
 $("dialog-content").innerHTML='<div class="dialog-head"><h2 id="dialog-title">'+esc(title)+'</h2><button class="icon-btn" type="button" data-close aria-label="Close dialog">'+ico("close")+'</button></div><div class="dialog-body">'+body+'</div>';
 dialog.showModal();(dialog.querySelector("[data-autofocus]")||dialog.querySelector("input,textarea,button:not([data-close]):not(:disabled)")||dialog.querySelector("[data-close]"))?.focus();
}
function closeDialog(restore=true){if(!restore)opener=null;dialog.close()}
dialog.addEventListener("close",()=>{if(opener?.isConnected)opener.focus({preventScroll:true});opener=null});
dialog.addEventListener("click",e=>{if(e.target.closest("[data-close]"))closeDialog()});
function showHelp(trigger){
 showDialog("How to use TreeTest Studio",'<ol class="instructions-list"><li><strong>Setup.</strong> Create a navigation outline with two spaces per nested level. Apply the tree, write tasks, and select all accepted destinations.</li><li><strong>Test.</strong> Read the scenario, explore the navigation, and select a location. You can use Tab, Enter, and Space, or click and tap.</li><li><strong>Export.</strong> Download JSON or CSV, or save a finished response directly to analysis.</li><li><strong>Analyse.</strong> Import response files from the same study and inspect success, first clicks, paths, and outcomes.</li></ol><p>No identifying details are required. Results stay on this device unless exported.</p><div class="dialog-action"><button class="button primary" data-close>Got it</button></div>',trigger);
}
function blankDraft(){return {name:"",instructions:"For each scenario, use the navigation to show where you would go to find what is described. We are testing the design, not you.",root:"Website",outline:"",tree:null,study_id:null,tasks:[{id:T.uid(),prompt:"",correct:[]}]}}
function fillDraft(s){const n=T.normalizeStudy(s);draft={name:n.name,instructions:n.instructions,root:n.tree.label,outline:T.outline(n.tree),tree:n.tree,study_id:n.study_id,tasks:T.clone(n.tasks)};saveDraft();renderDraft()}
function captureFields(){draft.name=$("study-name").value;draft.instructions=$("study-instructions").value;draft.root=$("root-name").value;draft.outline=$("tree-outline").value;saveDraft()}
function treeList(node){return '<li><span class="tree-label">'+ico(node.children.length?"folder":"file")+'<span>'+esc(node.label)+'</span></span>'+(node.children.length?'<ul>'+node.children.map(treeList).join("")+'</ul>':"")+'</li>'}
function renderTree(){
 if(!draft.tree){$("tree-count").textContent="No navigation items yet.";$("tree-preview").innerHTML="<p>Apply your outline to preview the hierarchy.</p>";return}
 const idx=T.indexTree(draft.tree);$("tree-count").textContent=(idx.order.length-1)+" navigation items · "+Math.max(...idx.order.map(n=>n.depth))+" levels";
 $("tree-preview").innerHTML="<ul>"+treeList(draft.tree)+"</ul>";
}
function renderTasks(){
 if(!draft.tasks.length){$("task-list").innerHTML='<p>No tasks yet. Add a scenario to start.</p>';return}
 const idx=draft.tree?T.indexTree(draft.tree):null;
 $("task-list").innerHTML=draft.tasks.map((task,i)=>'<article class="task-editor"><div class="task-editor-top"><h3>Task '+(i+1)+'</h3><button class="icon-btn" data-remove-task="'+i+'" aria-label="Remove task '+(i+1)+'">'+ico("trash")+'</button></div><label for="prompt-'+i+'">Scenario</label><textarea id="prompt-'+i+'" data-task-prompt="'+i+'" rows="2" maxlength="1500" placeholder="e.g. You want to check station availability.">'+esc(task.prompt)+'</textarea><label>Accepted destinations</label><div class="answer-list">'+(task.correct.length&&idx?task.correct.map(id=>idx.nodes.has(id)?'<span class="answer-chip">'+ico("check")+' '+esc(idx.labelPath(id))+'</span>':"").join(""):'<p class="muted-text">No destinations selected.</p>')+'</div><button class="button secondary" data-pick-task="'+i+'" '+(!idx?"disabled":"")+'>'+ico("check")+' Choose destinations</button></article>').join("");
 $("task-list").querySelectorAll("[data-task-prompt]").forEach(el=>el.oninput=()=>{draft.tasks[Number(el.dataset.taskPrompt)].prompt=el.value;saveDraft()});
 $("task-list").querySelectorAll("[data-remove-task]").forEach(el=>el.onclick=()=>{draft.tasks.splice(Number(el.dataset.removeTask),1);saveDraft();renderTasks();$("add-task").focus();announce("Task removed.")});
 $("task-list").querySelectorAll("[data-pick-task]").forEach(el=>el.onclick=()=>pickDestinations(Number(el.dataset.pickTask),el));
}
function renderDraft(){
 $("study-name").value=draft.name;$("study-instructions").value=draft.instructions;$("root-name").value=draft.root;$("tree-outline").value=draft.outline;
 $("active-study-name").textContent=study?study.name+" · "+study.tasks.length+" tasks":"No active study. Start a new study to generate a participant link.";
 $("active-study-controls").hidden=!study;$("copy-link").disabled=!study;$("share-link").hidden=true;$("share-label").hidden=true;
 renderTree();renderTasks();
}
function applyTree(){
 captureFields();const error=$("tree-error");try{
  const previous=draft.tasks.reduce((n,t)=>n+t.correct.length,0);
  draft.tree=T.fromOutline(draft.root,draft.outline,draft.tree);
  const idx=T.indexTree(draft.tree);for(const t of draft.tasks)t.correct=t.correct.filter(id=>idx.nodes.has(id)&&id!==idx.root);
  const removed=previous-draft.tasks.reduce((n,t)=>n+t.correct.length,0);
  error.hidden=true;saveDraft();renderTree();renderTasks();announce("Navigation tree updated."+(removed?" "+removed+" missing destination choices were removed. Review the tasks.":""));
  if(removed){error.hidden=false;error.textContent="Some accepted destinations no longer exist. Review your tasks."}
  return true;
 }catch(e){error.hidden=false;error.textContent=e.message;return false}
}
function pickDestinations(i,trigger){
 if(!draft.tree)return;
 const idx=T.indexTree(draft.tree),t=draft.tasks[i],selected=new Set(t.correct);
 showDialog("Accepted destinations for Task "+(i+1),'<p>Select one or more acceptable navigation locations. Parent categories may also be destinations.</p><label for="destination-search">Find a destination</label><input class="picker-search" id="destination-search" placeholder="Search navigation labels" data-autofocus><div class="destination-picker" id="destination-options">'+idx.order.slice(1).map(n=>'<label class="destination-option" data-destination-label="'+esc(idx.labelPath(n.id).toLowerCase())+'"><input type="checkbox" value="'+esc(n.id)+'" '+(selected.has(n.id)?"checked":"")+'><span>'+esc(idx.labelPath(n.id))+'</span></label>').join("")+'</div><p id="selection-count" class="muted-text">'+selected.size+' selected</p><div class="dialog-action"><button class="button secondary" data-close>Cancel</button><button class="button primary" id="save-destinations">Save destinations</button></div>',trigger);
 $("destination-search").oninput=e=>{const q=e.target.value.toLowerCase().trim();$("destination-options").querySelectorAll(".destination-option").forEach(el=>el.hidden=!el.dataset.destinationLabel.includes(q))};
 $("destination-options").querySelectorAll("input").forEach(el=>el.onchange=()=>{if(el.checked)selected.add(el.value);else selected.delete(el.value);$("selection-count").textContent=selected.size+" selected"});
 $("save-destinations").onclick=()=>{t.correct=[...selected];closeDialog(false);saveDraft();renderTasks();$("task-list").querySelector('[data-pick-task="'+i+'"]')?.focus();announce(t.correct.length+" accepted destinations saved.")};
}
function startStudy(){
 const error=$("setup-error");error.hidden=true;
 if(!applyTree()){error.textContent="Fix the navigation outline before starting.";error.hidden=false;return}
 try{
  let candidate=T.normalizeStudy({name:draft.name,instructions:draft.instructions,tree:draft.tree,tasks:draft.tasks,study_id:draft.study_id||T.uid()});
  if(study&&candidate.study_id===study.study_id&&T.studyKey(candidate)!==T.studyKey(study))candidate=T.normalizeStudy({...candidate,study_id:T.uid()});
  draft.study_id=candidate.study_id;saveDraft();setActive(candidate);setView("test");focusHeading("test-title");announce("Study ready: "+candidate.name);
 }catch(e){error.textContent=e.message;error.hidden=false;error.scrollIntoView?.({block:"nearest"})}
}
function focusHeading(id){const e=$(id);e.setAttribute("tabindex","-1");e.focus({preventScroll:false})}
function renderTest(){
 const idx=T.indexTree(study.tree);
 $("test-title").textContent=study.name;$("test-instructions").textContent=study.instructions||"Read each task and choose the navigation location where you would look. We are testing the design, not you.";
 $("test-welcome").hidden=state.phase!=="welcome";$("test-active").hidden=state.phase!=="active";$("test-complete").hidden=state.phase!=="complete";
 $("research-completion").hidden=participantMode;$("participant-send-hint").hidden=!participantMode;
 if(state.phase==="welcome"){$("test-welcome-info").textContent=study.tasks.length+" tasks · "+(idx.order.length-1)+" navigation items";$("participant-code").value=state.participant||""}
 else if(state.phase==="complete"){
   $("complete-summary").textContent="Thank you. You have completed "+study.tasks.length+" tasks. You can now download the response.";
   $("complete-code").value=state.participant||"";$("complete-notes").value=state.notes||"";
   $("save-result-status").textContent=state.saved?"Response saved to Analysis results. You may update the saved response.":"Save the completed response to your local analysis workspace.";
   $("save-result").innerHTML=ico(state.saved?"check":"chart")+(state.saved?" Update saved response":" Save to analysis");
 }else{
   const task=study.tasks[state.taskIndex];$("task-progress").max=study.tasks.length;$("task-progress").value=state.attempts.length;
   $("task-progress-label").textContent=state.attempts.length+" of "+study.tasks.length+" completed";
   $("task-number").textContent="Task "+(state.taskIndex+1)+" of "+study.tasks.length;
   $("scenario-heading").textContent="Find the right location";
   $("task-prompt").textContent=task.prompt;
   renderNavigation(idx);
 }
 saveState()
}
function renderNavigation(idx=T.indexTree(study.tree)){
 const current=idx.nodes.get(state.path.at(-1));if(!current)return;
 $("nav-back").disabled=current.id===idx.root;$("choose-node").disabled=current.id===idx.root;
 $("breadcrumbs").innerHTML=current.path.map((id,i)=>{const n=idx.nodes.get(id);return (i?'<span aria-hidden="true" class="breadcrumb-sep">/</span>':"")+(i===current.path.length-1?'<span class="crumb-current" aria-current="location">'+esc(n.label)+'</span>':'<button class="crumb-btn" data-node="'+esc(id)+'">'+esc(n.label)+'</button>')}).join("");
 $("current-node").innerHTML=ico(current.children.length?"folder":"file")+'<span>'+esc(current.label)+'</span>';
 $("node-options").innerHTML=current.children.length?current.children.map(id=>{const n=idx.nodes.get(id);return '<button class="node-option" data-node="'+esc(n.id)+'"><span>'+ico(n.children.length?"folder":"file")+'<span>'+esc(n.label)+'</span></span><span class="node-meta">'+(n.children.length?n.children.length+" subitem"+(n.children.length===1?"":"s"):"Destination")+'</span></button>'}).join(""):'<div class="leaf-notice">You have reached the end of this branch. Select this location, or go back to explore another branch.</div>';
 $("choose-hint").textContent=current.id===idx.root?"Choose a navigation item to begin.":"If this is where you would look, select this location.";
 for(const area of [$("breadcrumbs"),$("node-options")])area.querySelectorAll("[data-node]").forEach(b=>b.onclick=()=>navigate(b.dataset.node));
}
function navigate(id){
 const idx=T.indexTree(study.tree),current=idx.nodes.get(state.path.at(-1)),next=idx.nodes.get(id);
 if(!next||id===current.id|| !(next.parent===current.id||current.path.slice(0,-1).includes(id)))return;
 if(state.path.length>=2000){announce("Navigation limit reached. Select this location or skip the task.");return}
 state.path.push(id);renderNavigation(idx);saveState();$("current-node").setAttribute("tabindex","-1");$("current-node").focus({preventScroll:true});announce("Current location: "+idx.labelPath(id));
}
function beginTest(){
 state.participant=$("participant-code").value.trim().slice(0,120);state.phase="active";state.started_at=new Date().toISOString();state.task_started_at=Date.now();state.path=[study.tree.id];renderTest();focusHeading("scenario-heading");announce("Task 1 of "+study.tasks.length+".")
}
function finishTask(skipped){
 if(state.phase!=="active")return;const id=state.path.at(-1);if(!skipped&&id===study.tree.id)return;
 const attempt=T.scoreAttempt(study.tasks[state.taskIndex],{path:state.path,selected_id:skipped?null:id,skipped,duration_ms:Math.max(0,Date.now()-state.task_started_at)},T.indexTree(study.tree));
 state.attempts.push(attempt);state.taskIndex++;
 if(state.taskIndex===study.tasks.length){state.phase="complete";state.completed_at=new Date().toISOString();renderTest();focusHeading("complete-heading");announce("All tasks completed. Download your response.");}
 else{state.path=[study.tree.id];state.task_started_at=Date.now();renderTest();focusHeading("scenario-heading");announce("Task "+(state.taskIndex+1)+" of "+study.tasks.length+".")}
}
function startNewResponse(trigger=document.activeElement){
 if(!study)return;
 showDialog("Start a new response?",'<p>Keep the same study and begin a new participant test. '+(state?.saved?"Your saved response remains in Analysis results.":"Export the current response first if you want to retain it.")+'</p><div class="dialog-action"><button class="button secondary" data-close>Cancel</button><button class="button primary" id="confirm-new">Start new response</button></div>',trigger);
 $("confirm-new").onclick=()=>{state=initialState();closeDialog(false);setView("test");focusHeading("test-title");announce("New response ready.")}
}
function syncResponse(){if(state?.phase==="complete"){state.participant=$("complete-code").value.trim();state.notes=$("complete-notes").value;saveState()}}
function resultData(){return T.normalizeResponse({format:"treetest-response",version:1,response_id:state.response_id,study,participant:state.participant,notes:state.notes,started_at:state.started_at,completed_at:state.completed_at,attempts:state.attempts})}
function download(name,content,type){const blob=new Blob([content],{type}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),5000)}
function csvCell(x){let s=String(x??"");if(/^[\s]*[=+@-]/.test(s)||/^[\t\r\n]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'}
function csvDownload(name,header,rows){download(name,"\ufeff"+[header,...rows].map(r=>r.map(csvCell).join(",")).join("\r\n"),"text/csv;charset=utf-8")}
const responseFilename=r=>"treetest-"+(r.participant||r.response_id.slice(0,8)).replace(/[^a-zA-Z0-9_-]/g,"_").slice(0,40);
function rawRows(r){
 const idx=T.indexTree(r.study.tree);
 return r.attempts.map(a=>{const t=r.study.tasks.find(t=>t.id===a.task_id);return [r.study.study_id,r.study.name,r.response_id,r.participant,t.id,t.prompt,T.outcomeNames[a.outcome],a.success,a.direct,a.first_click_id?idx.nodes.get(a.first_click_id).label:"",a.first_click_correct,a.selected_id?idx.labelPath(a.selected_id):"",a.path.map(id=>idx.nodes.get(id).label).join(" > "),a.backtracks,a.duration_ms/1000,r.notes,r.completed_at,r.synthetic]})
}
const rawHeader=["study_id","study_name","response_id","participant","task_id","task","outcome","success","direct","first_click","first_click_correct","destination","navigation_path","backtracks","elapsed_seconds","notes","completed_at","synthetic"];
function exportResult(format){syncResponse();const r=resultData();if(format==="json")download(responseFilename(r)+".json",JSON.stringify(r,null,2),"application/json;charset=utf-8");else csvDownload(responseFilename(r)+".csv",rawHeader,rawRows(r));announce(format.toUpperCase()+" response prepared for download.")}
function saveResult(){syncResponse();try{const r=resultData(),status=window.TreeAnalysis.addLocal(r);state.saved=true;saveState();$("save-result-status").textContent=status.persisted?"Response saved to Analysis results.":"Response available in this session; export a backup before closing.";$("save-result").innerHTML=ico("check")+" Update saved response";announce("Response saved to Analysis results.")}catch(e){$("save-result-status").textContent=e.message}}
$("nav-setup").onclick=()=>setView("setup");$("nav-test").onclick=()=>setView("test");$("nav-analysis").onclick=()=>setView("analysis");
$("brand-link").onclick=e=>{e.preventDefault();setView(participantMode?"test":"setup")};
$("help-btn").onclick=e=>showHelp(e.currentTarget);$("footer-help").onclick=e=>showHelp(e.currentTarget);
for(const id of ["study-name","study-instructions","root-name","tree-outline"])$(id).oninput=captureFields;
$("apply-tree").onclick=applyTree;$("add-task").onclick=()=>{if(draft.tasks.length>=30){announce("Maximum 30 tasks.");return}draft.tasks.push({id:T.uid(),prompt:"",correct:[]});saveDraft();renderTasks();$("prompt-"+(draft.tasks.length-1)).focus()};
$("blank-btn").onclick=()=>{draft=blankDraft();saveDraft();renderDraft();$("study-name").focus();announce("Blank study ready.")};
$("sample-btn").onclick=()=>{fillDraft(T.sample);announce("Example navigation and tasks loaded.")};
$("start-study").onclick=startStudy;
$("import-btn").onclick=()=>{const e=$("import-error");try{const next=T.decodeStudy($("import-link").value);fillDraft(next);e.hidden=true;announce("Study imported into setup.")}catch(ex){e.textContent=ex.message;e.hidden=false}};
$("copy-link").onclick=async()=>{if(!study)return;const link=location.origin+location.pathname+"#s="+T.encodeStudy(study);$("share-link").hidden=false;$("share-label").hidden=false;$("share-link").value=link;try{await navigator.clipboard.writeText(link);announce("Participant link copied.");$("copy-link").innerHTML=ico("check")+" Copied participant link"}catch{$("share-link").focus();$("share-link").select();announce("Select and copy the participant link.")}};
$("resume-test").onclick=()=>setView("test");$("setup-new-response").onclick=e=>startNewResponse(e.currentTarget);
$("begin-test").onclick=beginTest;$("nav-back").onclick=()=>{const idx=T.indexTree(study.tree),current=idx.nodes.get(state.path.at(-1));if(current.parent)navigate(current.parent)};
$("choose-node").onclick=()=>finishTask(false);$("skip-task").onclick=()=>{showDialog("Skip this task?",'<p>This task will be recorded as skipped. Continue to the next scenario?</p><div class="dialog-action"><button class="button secondary" data-close>Keep exploring</button><button class="button primary" id="confirm-skip">Skip task</button></div>');$("confirm-skip").onclick=()=>{closeDialog(false);finishTask(true)}};
for(const id of ["restart-response","another-test"])$(id).onclick=e=>startNewResponse(e.currentTarget);
$("complete-code").onchange=syncResponse;$("complete-notes").onchange=syncResponse;
$("export-json").onclick=()=>exportResult("json");$("export-csv").onclick=()=>exportResult("csv");$("save-result").onclick=saveResult;$("open-analysis").onclick=()=>{syncResponse();setView("analysis");focusHeading("analysis-heading")};
function loadInitial(){
 if(location.hash.startsWith("#s=")){try{participantMode=true;setActive(T.decodeStudy(location.hash));$("brand-link").setAttribute("aria-label","TreeTest Studio, participant test");setView("test");return}catch(e){participantMode=false;announce(e.message)}}
 try{const saved=safeRead(ACTIVE);if(saved)setActive(saved)}catch{}
 const stored=safeRead(DRAFT);
 if(stored&&Array.isArray(stored.tasks)&&typeof stored.outline==="string"){draft=stored}
 else if(study){fillDraft(study)}else draft=blankDraft();
 setView("setup")
}
staticIcons();loadInitial();
window.addEventListener("hashchange",()=>location.reload());
