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
const T=window.TreeTestCore;
const participantPage=document.body.dataset.mode==="remote";
const legacyRemote=!participantPage&&/^#(?:s|remote)=/.test(location.hash);
const participantMode=participantPage||legacyRemote;
let study=null,draft=blankDraft(),draftBase=null,generatedStudy=null,generatedDraftSignature="",activeView=participantMode?"test":"setup",state=null,opener=null;
function announce(message){$("live-status").textContent="";requestAnimationFrame(()=>$("live-status").textContent=message)}
function saveStatus(message){$("save-status").textContent=message}
function clearOldDraftStorage(){
  // Remove only the old setup and unfinished-test cache, never saved analysis.
  for(const name of ["localStorage","sessionStorage"])try{
    const storage=window[name];for(let i=storage.length-1;i>=0;i--){
      const key=storage.key(i);
      if(key&&/^treetest-studio:(active|draft|response):/.test(key))storage.removeItem(key);
    }
  }catch{}
}
if(!participantMode)clearOldDraftStorage();
function saveDraft(){
  // Drafts are deliberately session-only. A modified draft needs new links.
  if(!participantMode&&generatedStudy&&generatedDraftSignature!==JSON.stringify(draft))clearLinks("Study details changed. Save again to generate updated links.");
}
function initialState(){return {study_key:T.studyKey(study),response_id:T.uid(),participant:"",notes:"",phase:"welcome",started_at:"",completed_at:"",attempts:[],taskIndex:0,path:[study.tree.id],task_started_at:0,saved:false}}
function saveState(){saveStatus(participantMode?"Download your JSON response before closing or refreshing.":activeView==="test"?"Unfinished tests reset on refresh. Save completed responses to analysis.":"Only saved analysis results are kept on this device")}
function setActive(s){
  const next=T.normalizeStudy(s);
  if(!study||T.studyKey(study)!==T.studyKey(next)){study=next;state=initialState()}
}
function setView(view){
 if(participantMode){
   activeView="test";if(!study)return;$("test-view").hidden=false;renderTest();document.title="TreeTest Studio — "+study.name;return;
 }
 if(view==="test"&&!study){view="setup";announce("Create or import a study first, then start it.")}
 activeView=view;
 for(const v of ["setup","test","analysis"]){$(v+"-view").hidden=v!==view;const e=$("nav-"+v);e.classList.toggle("active",v===view);if(v===view)e.setAttribute("aria-current","page");else e.removeAttribute("aria-current")}
 $("nav-test").disabled=!study;
 if(view==="setup"){renderDraft();document.title="TreeTest Studio — Study setup"}
 if(view==="test"){renderTest();document.title="TreeTest Studio — "+study.name}
 if(view==="analysis"){document.title="TreeTest Studio — Analysis results";window.TreeAnalysis?.render()}
 saveState();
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
 const common='<li><strong>Test.</strong> Read the scenario, explore the navigation, and select a location. You can use Tab, Enter, and Space, or click and tap.</li><li><strong>Skip or finish early.</strong> Skip a task if unsure, or choose Finish with unanswered tasks to record remaining scenarios as skipped.</li>';
 const steps=participantMode?common+'<li><strong>Download.</strong> Download the completed JSON response and send it to the researcher.</li>':'<li><strong>Setup.</strong> Create a navigation outline with two spaces per nested level. Apply the tree, write tasks, and select all accepted destinations, or import a study.</li><li><strong>Save or start.</strong> Save creates an edit link, remote user link and optional study JSON. Start this study opens the test on this computer.</li>'+common+'<li><strong>Analyse.</strong> Save a completed local test directly to analysis, or import JSON results sent by remote participants.</li>';
 showDialog("How to use TreeTest Studio",'<ol class="instructions-list">'+steps+'</ol><p>'+(participantMode?"No identifying details are required. Nothing is submitted automatically. Refreshing resets your test.":"Study setup and unfinished tests reset on refresh. Only saved analysis results stay in this browser.")+'</p><div class="dialog-action"><button class="button primary" data-close>Got it</button></div>',trigger);
}
function blankDraft(){return {name:"",instructions:"",root:"Website",outline:"",tree:null,study_id:null,tasks:[{id:T.uid(),prompt:"",correct:[]}]}}
function fillDraft(s){const n=T.normalizeStudy(s);draft={name:n.name,instructions:n.instructions,root:n.tree.label,outline:T.outline(n.tree),tree:n.tree,study_id:n.study_id,tasks:T.clone(n.tasks)};draftBase=T.clone(n);saveDraft();renderDraft()}
function clearLinks(message="Save the study to generate both links."){
 generatedStudy=null;generatedDraftSignature="";$("link-status").textContent=message;
 for(const type of ["edit","remote"]){$(type+"-link").value="";$(type+"-link-field").hidden=true;$("copy-"+type+"-link").disabled=true}
 $("download-study").disabled=true;
}
function openTemplate(s=null,{clearHash=true}={}){
 if(clearHash&&/^#(?:edit|s|remote)=/.test(location.hash))window.history.replaceState(null,"",location.pathname+location.search);
 study=null;state=null;draftBase=null;clearLinks();
 if(s)fillDraft(s);else{draft=blankDraft();renderDraft()}
 $("setup-error").hidden=true;$("tree-error").hidden=true;setView("setup");
}
function studyURL(kind,definition){
 const url=new URL(kind==="remote"?"participant.html":"index.html",location.href);
 url.hash=(kind==="remote"?"remote":"edit")+"="+T.encodeStudy(definition);return url.href;
}
function displayLinks(definition){
 generatedStudy=T.clone(definition);generatedDraftSignature=JSON.stringify(draft);
 for(const type of ["edit","remote"]){$(type+"-link").value=studyURL(type,definition);$(type+"-link-field").hidden=false;$("copy-"+type+"-link").disabled=false}
 $("download-study").disabled=false;$("link-status").textContent="Links are ready. Copy them or download a study JSON backup.";
 if(location.hash.startsWith("#edit="))window.history.replaceState(null,"",location.pathname+location.search+"#edit="+T.encodeStudy(definition));
 announce("Study saved. Both links are ready.");
}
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
function commitStudy(saveOnly=false){
 const error=$("setup-error");error.hidden=true;
 if(!applyTree()){error.textContent="Fix the navigation outline before continuing.";error.hidden=false;return}
 try{
  let candidate=T.normalizeStudy({name:draft.name,instructions:draft.instructions,tree:draft.tree,tasks:draft.tasks,study_id:draft.study_id||T.uid()});
  if(draftBase&&candidate.study_id===draftBase.study_id&&T.studyKey(candidate)!==T.studyKey(draftBase))candidate=T.normalizeStudy({...candidate,study_id:T.uid()});
  fillDraft(candidate);
  if(saveOnly){
    if(study&&T.studyKey(study)!==T.studyKey(candidate)){study=null;state=null;$("nav-test").disabled=true}
    displayLinks(candidate);$("link-status").scrollIntoView?.({block:"nearest"});
  }else{
    setActive(candidate);setView("test");focusHeading("test-title");announce("Study ready: "+candidate.name);
  }
 }catch(e){error.textContent=e.message;error.hidden=false;error.scrollIntoView?.({block:"nearest"})}
}
function focusHeading(id){const e=$(id);e.setAttribute("tabindex","-1");e.focus({preventScroll:false})}
function renderTest(){
 const idx=T.indexTree(study.tree);
 $("test-title").textContent=study.name;$("test-instructions").textContent=study.instructions||"Read each task and choose the navigation location where you would look. We are testing the design, not you.";
 $("test-welcome").hidden=state.phase!=="welcome";$("test-active").hidden=state.phase!=="active";$("test-complete").hidden=state.phase!=="complete";
 if(!participantMode){$("research-completion").hidden=false;$("participant-send-hint").hidden=true;}
 if(state.phase==="welcome"){$("test-welcome-info").textContent=study.tasks.length+" tasks · "+(idx.order.length-1)+" navigation items";$("participant-code").value=state.participant||""}
 else if(state.phase==="complete"){
   const skipped=state.attempts.filter(a=>a.skipped).length;
   $("complete-summary").textContent="Thank you. "+(study.tasks.length-skipped)+" of "+study.tasks.length+" tasks answered"+(skipped?" · "+skipped+" skipped":"")+". "+(participantMode?"Download your JSON response and send it back to the researcher.":"Save the response to analysis or export it.");
   $("complete-code").value=state.participant||"";$("complete-notes").value=state.notes||"";
   if(!participantMode){$("save-result-status").textContent=state.saved?"Response saved to Analysis results. You may update the saved response.":"Save the completed response to your local analysis workspace.";
   $("save-result").innerHTML=ico(state.saved?"check":"chart")+(state.saved?" Update saved response":" Save to analysis");}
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
 if(!study||state.phase!=="welcome")return;
 state.participant=$("participant-code").value.trim().slice(0,120);state.phase="active";state.started_at=new Date().toISOString();state.task_started_at=Date.now();state.path=[study.tree.id];renderTest();focusHeading("scenario-heading");announce("Task 1 of "+study.tasks.length+".")
}
function finishTask(skipped){
 if(state.phase!=="active")return;const id=state.path.at(-1);if(!skipped&&id===study.tree.id)return;
 const attempt=T.scoreAttempt(study.tasks[state.taskIndex],{path:state.path,selected_id:skipped?null:id,skipped,duration_ms:Math.max(0,Date.now()-state.task_started_at)},T.indexTree(study.tree));
 state.attempts.push(attempt);state.taskIndex++;
 if(state.taskIndex===study.tasks.length){state.phase="complete";state.completed_at=new Date().toISOString();renderTest();focusHeading("complete-heading");announce("All tasks completed. Download your response.");}
 else{state.path=[study.tree.id];state.task_started_at=Date.now();renderTest();focusHeading("scenario-heading");announce("Task "+(state.taskIndex+1)+" of "+study.tasks.length+".")}
}
function finishRemaining(trigger=document.activeElement){
 if(!study||!["welcome","active"].includes(state.phase))return;
 const remaining=study.tasks.length-state.attempts.length;
 showDialog("Finish with unanswered tasks?",'<p>'+remaining+' remaining '+(remaining===1?"task will":"tasks will")+' be recorded as skipped. Any task you have not opened will be marked not started, with no recorded time.</p><div class="dialog-action"><button class="button secondary" data-close>Keep testing</button><button class="button primary" id="confirm-finish-remaining">Finish test</button></div>',trigger);
 $("confirm-finish-remaining").onclick=()=>{
   const idx=T.indexTree(study.tree);
   if(state.phase==="welcome")state.participant=$("participant-code").value.trim().slice(0,120);
   else if(state.phase==="active"){
     state.attempts.push(T.scoreAttempt(study.tasks[state.taskIndex],{path:state.path,selected_id:null,skipped:true,duration_ms:Math.max(0,Date.now()-state.task_started_at)},idx));state.taskIndex++;
   }
   while(state.taskIndex<study.tasks.length){
     state.attempts.push(T.scoreAttempt(study.tasks[state.taskIndex],{path:[idx.root],selected_id:null,skipped:true,unattempted:true,duration_ms:null},idx));state.taskIndex++;
   }
   state.phase="complete";state.completed_at=new Date().toISOString();
   closeDialog(false);renderTest();focusHeading("complete-heading");announce("Response completed with unanswered tasks.");
 };
}
function startNewResponse(trigger=document.activeElement){
 if(participantMode||!study)return;
 showDialog("Start a new response?",'<p>Keep the same study and begin a new participant test. '+(state?.saved?"Your saved response remains in Analysis results.":"Export the current response first if you want to retain it.")+'</p><div class="dialog-action"><button class="button secondary" data-close>Cancel</button><button class="button primary" id="confirm-new">Start new response</button></div>',trigger);
 $("confirm-new").onclick=()=>{state=initialState();closeDialog(false);setView("test");focusHeading("test-title");announce("New response ready.")}
}
function syncResponse(){if(state?.phase==="complete"){state.participant=$("complete-code").value.trim();state.notes=$("complete-notes").value;saveState()}}
function resultData(){return T.normalizeResponse({format:"treetest-response",version:state.attempts.some(a=>a.unattempted)?2:1,response_id:state.response_id,study,participant:state.participant,notes:state.notes,started_at:state.started_at,completed_at:state.completed_at,attempts:state.attempts})}
function download(name,content,type){const blob=new Blob([content],{type}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),5000)}
function csvCell(x){let s=String(x??"");if(/^[\s]*[=+@-]/.test(s)||/^[\t\r\n]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'}
function csvDownload(name,header,rows){download(name,"\ufeff"+[header,...rows].map(r=>r.map(csvCell).join(",")).join("\r\n"),"text/csv;charset=utf-8")}
const responseFilename=r=>"treetest-"+(r.participant||r.response_id.slice(0,8)).replace(/[^a-zA-Z0-9_-]/g,"_").slice(0,40);
function rawRows(r){
 const idx=T.indexTree(r.study.tree);
 return r.attempts.map(a=>{const t=r.study.tasks.find(t=>t.id===a.task_id);return [r.study.study_id,r.study.name,r.response_id,r.participant,t.id,t.prompt,T.outcomeNames[a.outcome],a.unattempted===true,a.success,a.direct,a.first_click_id?idx.nodes.get(a.first_click_id).label:"",a.first_click_correct,a.selected_id?idx.labelPath(a.selected_id):"",a.unattempted?"":a.path.map(id=>idx.nodes.get(id).label).join(" > "),a.backtracks,a.duration_ms===null?"":a.duration_ms/1000,r.notes,r.completed_at,r.synthetic]})
}
const rawHeader=["study_id","study_name","response_id","participant","task_id","task","outcome","not_started","success","direct","first_click","first_click_correct","destination","navigation_path","backtracks","elapsed_seconds","notes","completed_at","synthetic"];
function exportResult(format){syncResponse();const r=resultData();if(format==="json")download(responseFilename(r)+".json",JSON.stringify(r,null,2),"application/json;charset=utf-8");else csvDownload(responseFilename(r)+".csv",rawHeader,rawRows(r));announce(format.toUpperCase()+" response prepared for download.")}
function saveResult(){if(participantMode)return;syncResponse();try{const r=resultData(),status=window.TreeAnalysis.addLocal(r);state.saved=true;saveState();$("save-result-status").textContent=status.persisted?"Response saved to Analysis results.":"Response available in this session; export a backup before closing.";$("save-result").innerHTML=ico("check")+" Update saved response";announce("Response saved to Analysis results.")}catch(e){$("save-result-status").textContent=e.message}}
function parseImportedStudy(text){
  let value=String(text).trim();
  if(!value)throw new Error("The study file or link is empty.");
  if(value.startsWith("{")||value.startsWith('"')){
    let raw;try{raw=JSON.parse(value)}catch{throw new Error("Invalid study JSON.")}
    if(typeof raw==="string")return T.decodeStudy(raw);
    if(raw?.format==="treetest-study")raw=raw.study;
    else if(raw?.format)throw new Error("This is not a study definition. Import response files in Analysis results.");
    return T.normalizeStudy(raw);
  }
  // Browser shortcuts and plain text files containing a study URL are also accepted.
  const url=value.match(/(?:https?:|file:)\/\/[^\s<>"']+/i);
  if(url)value=url[0].replace(/&amp;/g,"&");
  return T.decodeStudy(value);
}
function showStudyImport(trigger){
  showDialog("Import a study",'<button type="button" class="import-drop study-import-drop" id="study-import-drop">'+ico("upload")+'<span><strong>Drop study JSON or a study link here</strong><small>or browse files</small></span></button><input id="study-import-file" type="file" accept=".json,.txt,.url,.webloc,application/json,text/plain" class="sr-only" tabindex="-1" aria-label="Choose study file"><form id="study-link-import" class="study-link-import" autocomplete="off"><label for="study-import-link">Paste study link</label><div class="study-link-import-row"><input id="study-import-link" type="text" inputmode="url" autocomplete="off" autocapitalize="off" spellcheck="false" required data-autofocus placeholder="Paste a copied study link here"><button class="button primary" type="submit">'+ico("import")+' Import link</button></div><p class="field-hint">Open a copied study link to edit its study details.</p></form><p id="study-import-error" class="error" role="alert" hidden></p>',trigger);
  const drop=$("study-import-drop"),fileInput=$("study-import-file"),linkForm=$("study-link-import"),linkInput=$("study-import-link");
  const fail=message=>{if(drop.isConnected&&dialog.open){$("study-import-error").textContent=message;$("study-import-error").hidden=false}};
  const importText=text=>{
    if(!drop.isConnected||!dialog.open)return;
    try{const next=parseImportedStudy(text);closeDialog(false);openTemplate(next);$("study-name").focus();announce("Study imported. Edit the study details, then save or start.")}
    catch(e){fail(e.message)}
  };
  linkForm.onsubmit=e=>{e.preventDefault();importText(linkInput.value)};
  linkInput.oninput=()=>{$("study-import-error").hidden=true};
  const importFiles=async files=>{
    if(files.length!==1){fail("Choose one study file.");return}
    const file=files[0];
    if(file.size>2*1024*1024){fail("Study files must be under 2 MB.");return}
    drop.disabled=true;
    try{importText(await file.text())}catch{fail("The file could not be read.")}
    finally{drop.disabled=false;fileInput.value=""}
  };
  drop.onclick=()=>fileInput.click();fileInput.onchange=()=>{if(fileInput.files.length)importFiles(fileInput.files)};
  drop.addEventListener("dragover",e=>{e.preventDefault();drop.classList.add("over");e.dataTransfer.dropEffect="copy"});
  drop.addEventListener("dragleave",e=>{if(!drop.contains(e.relatedTarget))drop.classList.remove("over")});
  drop.addEventListener("drop",e=>{e.preventDefault();drop.classList.remove("over");if(e.dataTransfer.files.length)importFiles(e.dataTransfer.files);else importText(e.dataTransfer.getData("text/uri-list")||e.dataTransfer.getData("text/plain"))});
  drop.onpaste=e=>{e.preventDefault();if(e.clipboardData.files.length)importFiles(e.clipboardData.files);else importText(e.clipboardData.getData("text/plain"))};
}

// Shared controls present in the separate participant page.
$("help-btn").onclick=e=>showHelp(e.currentTarget);$("footer-help").onclick=e=>showHelp(e.currentTarget);
$("begin-test").onclick=beginTest;
$("finish-empty").onclick=e=>finishRemaining(e.currentTarget);$("finish-remaining").onclick=e=>finishRemaining(e.currentTarget);
$("nav-back").onclick=()=>{const idx=T.indexTree(study.tree),current=idx.nodes.get(state.path.at(-1));if(current.parent)navigate(current.parent)};
$("choose-node").onclick=()=>finishTask(false);$("skip-task").onclick=()=>{showDialog("Skip this task?",'<p>This task will be recorded as skipped. Continue to the next scenario?</p><div class="dialog-action"><button class="button secondary" data-close>Keep exploring</button><button class="button primary" id="confirm-skip">Skip task</button></div>');$("confirm-skip").onclick=()=>{closeDialog(false);finishTask(true)}};
$("complete-code").onchange=syncResponse;$("complete-notes").onchange=syncResponse;
$("export-json").onclick=()=>{exportResult("json");if(participantMode)$("participant-send-hint").textContent="Send the downloaded JSON response to your researcher before closing this page."};
staticIcons();
document.querySelector(".skip").onclick=e=>{e.preventDefault();$("main").focus();$("main").scrollIntoView({block:"start"})};
if(legacyRemote){
 $("setup-view").hidden=true;$("research-nav").hidden=true;
 const url=new URL("participant.html",location.href);url.hash=location.hash;location.replace(url.href);
}else if(participantPage){
 try{if(!/^#(?:remote|s)=/.test(location.hash))throw Error("Missing study link.");setActive(T.decodeStudy(location.hash));setView("test")}
 catch(e){$("test-view").hidden=true;$("remote-error").hidden=false;document.title="TreeTest Studio — Study link unavailable"}
}else{
 // The same workflow buttons are used in the desktop header and mobile dock.
 const navigateWorkflow=view=>{
   const previous=activeView;setView(view);
   if(previous!==activeView&&window.matchMedia?.("(max-width: 900px)")?.matches)window.scrollTo?.({top:0,left:0,behavior:"auto"});
 };
 $("nav-setup").onclick=()=>navigateWorkflow("setup");$("nav-test").onclick=()=>navigateWorkflow("test");$("nav-analysis").onclick=()=>navigateWorkflow("analysis");
 $("brand-link").onclick=e=>{e.preventDefault();navigateWorkflow("setup")};
 for(const id of ["study-name","study-instructions","root-name","tree-outline"])$(id).oninput=captureFields;
 $("apply-tree").onclick=applyTree;
 $("add-task").onclick=()=>{if(draft.tasks.length>=30){announce("Maximum 30 tasks.");return}draft.tasks.push({id:T.uid(),prompt:"",correct:[]});saveDraft();renderTasks();$("prompt-"+(draft.tasks.length-1)).focus()};
 $("blank-btn").onclick=()=>{openTemplate();$("study-name").focus();announce("Blank study ready.")};
 $("sample-btn").onclick=()=>{openTemplate(T.sample);announce("Example navigation and tasks loaded.")};
 $("save-study").onclick=()=>commitStudy(true);$("start-study").onclick=()=>commitStudy(false);
 $("import-btn").onclick=e=>showStudyImport(e.currentTarget);
 for(const type of ["edit","remote"]){
   $("copy-"+type+"-link").onclick=async()=>{
     if(!generatedStudy)return;const input=$(type+"-link"),button=$("copy-"+type+"-link");
     try{await navigator.clipboard.writeText(input.value);announce("Study link copied.");button.innerHTML=ico("check")+" Copied link";setTimeout(()=>{button.innerHTML=ico("copy")+(type==="edit"?" Copy edit study link":" Copy remote user link")},1600)}
     catch{input.focus();input.select();announce("Select and copy this study link.")}
   };
 }
 $("download-study").onclick=()=>{
   if(!generatedStudy)return;
   const name=generatedStudy.name.toLowerCase().replace(/[^a-z0-9_-]+/g,"-").replace(/^-|-$/g,"").slice(0,60)||"study";
   download("treetest-study-"+name+".json",JSON.stringify({format:"treetest-study",version:1,study:generatedStudy},null,2),"application/json;charset=utf-8");announce("Study JSON prepared for download.");
 };
 for(const id of ["restart-response","another-test"])$(id).onclick=e=>startNewResponse(e.currentTarget);
 $("export-csv").onclick=()=>exportResult("csv");$("save-result").onclick=saveResult;$("open-analysis").onclick=()=>{syncResponse();setView("analysis");focusHeading("analysis-heading")};
 if(location.hash.startsWith("#edit=")){
   try{openTemplate(T.decodeStudy(location.hash),{clearHash:false});announce("Study opened for editing.")}
   catch(e){openTemplate(null,{clearHash:false});$("setup-error").textContent=e.message;$("setup-error").hidden=false;}
 }else openTemplate(null,{clearHash:false});
}
window.addEventListener("hashchange",e=>{if(/^#(?:edit|remote|s)=/.test(location.hash)||/^#(?:edit|remote|s)=/.test(new URL(e.oldURL).hash))location.reload()});
window.addEventListener("pageshow",e=>{if(e.persisted)location.reload()});
