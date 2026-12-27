(function(root){
"use strict";
const clean=(v,max)=>typeof v==="string"?v.trim().slice(0,max):"";
const uid=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+"-"+Math.random().toString(36).slice(2);
const clone=x=>JSON.parse(JSON.stringify(x));
const date=v=>{const d=new Date(v);return typeof v==="string"&&Number.isFinite(d.getTime())?d.toISOString():""};
const hash=s=>{let a=2166136261,b=0;for(let i=0;i<s.length;i++){let c=s.charCodeAt(i);a=Math.imul(a^c,16777619);b=Math.imul(b,31)+c|0}return (a>>>0).toString(36)+"-"+(b>>>0).toString(36)};
const OUTCOMES=["direct_success","indirect_success","direct_failure","indirect_failure","skipped"];
const outcomeNames={direct_success:"Direct success",indirect_success:"Indirect success",direct_failure:"Direct failure",indirect_failure:"Indirect failure",skipped:"Skipped"};
function indexTree(tree){
  const nodes=new Map(),order=[];
  function visit(n,parent,path,depth){
    const item={id:n.id,label:n.label,parent,depth,path:[...path,n.id],children:n.children.map(x=>x.id)};
    nodes.set(n.id,item);order.push(item);n.children.forEach(c=>visit(c,n.id,item.path,depth+1));
  }
  visit(tree,null,[],0);
  return {nodes,order,root:tree.id,labelPath:id=>(nodes.get(id)?.path||[]).map(x=>nodes.get(x).label).join(" / ")};
}
function normalizeStudy(raw){
  if(!raw||typeof raw!=="object"||!raw.tree)throw Error("The study needs a navigation tree.");
  const name=clean(raw.name,140);if(!name)throw Error("Enter a study name.");
  const ids=new Set();let total=0;
  function n(node,depth){
    if(!node||typeof node!=="object"||depth>8)throw Error("A tree can have up to 8 nested levels.");
    const id=clean(node.id,120),label=clean(node.label,180);if(!id||!label||ids.has(id))throw Error("Every node needs a unique ID and a label.");
    ids.add(id);if(++total>300)throw Error("A navigation tree may contain up to 300 nodes.");
    if(node.children!==undefined&&!Array.isArray(node.children))throw Error("Invalid child nodes.");
    const children=(node.children||[]).map(c=>n(c,depth+1));if(new Set(children.map(c=>c.label.toLowerCase())).size!==children.length)throw Error("Sibling navigation labels must be unique.");
    return {id,label,children};
  }
  const tree=n(raw.tree,0);if(!tree.children.length)throw Error("Add at least one navigation item.");
  if(!Array.isArray(raw.tasks)||raw.tasks.length<1||raw.tasks.length>30)throw Error("Add 1–30 tasks.");
  const taskIDs=new Set();
  const tasks=raw.tasks.map(t=>{
    const id=clean(t.id,120),prompt=clean(t.prompt,1500);if(!id||!prompt||taskIDs.has(id))throw Error("Each task needs a unique ID and scenario.");
    taskIDs.add(id);
    if(!Array.isArray(t.correct)||!t.correct.length)throw Error("Choose at least one accepted destination for every task.");
    const correct=[...new Set(t.correct.map(x=>clean(x,120)))].sort();
    if(correct.some(x=>x===tree.id||!ids.has(x)))throw Error("A task refers to an invalid destination. Select a node below the root.");
    return {id,prompt,correct};
  });
  return {v:1,name,study_id:clean(raw.study_id,120)||uid(),instructions:clean(raw.instructions,1500),tree,tasks};
}
function outline(tree){const lines=[];function visit(n,d){lines.push("  ".repeat(d)+n.label);n.children.forEach(c=>visit(c,d+1))}tree.children.forEach(c=>visit(c,0));return lines.join("\n")}
function fromOutline(rootName,text,prior){
  const label=clean(rootName,180);if(!label)throw Error("Enter a root navigation label.");
  const old=new Map();if(prior){const walk=(n,labels)=>{old.set(JSON.stringify(labels),n.id);n.children.forEach(c=>walk(c,[...labels,c.label]))};walk(prior,[])}
  const tree={id:prior?.id||"node-"+uid(),label,children:[]},stack=[tree],paths=[[]];
  const lines=String(text).split(/\r?\n/);let count=0;
  for(let lineNo=0;lineNo<lines.length;lineNo++){
    const raw=lines[lineNo].replace(/\t/g,"  ");if(!raw.trim())continue;
    const m=raw.match(/^ */),spaces=m[0].length;
    if(spaces%2)throw Error("Use two spaces for each level (line "+(lineNo+1)+").");
    const depth=spaces/2;if(depth>=8||depth>=stack.length)throw Error("Invalid indentation at line "+(lineNo+1)+".");
    const name=clean(raw,180),parent=stack[depth],chain=[...paths[depth],name];
    if(parent.children.some(c=>c.label.toLowerCase()===name.toLowerCase()))throw Error("Duplicate sibling label at line "+(lineNo+1)+".");
    const node={id:old.get(JSON.stringify(chain))||"node-"+uid(),label:name,children:[]};
    parent.children.push(node);stack.length=depth+1;stack.push(node);paths.length=depth+1;paths.push(chain);
    if(++count>=300)throw Error("A navigation tree may contain at most 299 items plus the root.");
  }
  if(!tree.children.length)throw Error("Enter at least one navigation item.");
  return tree;
}
function encodeStudy(raw){const bytes=new TextEncoder().encode(JSON.stringify(normalizeStudy(raw)));let binary="";bytes.forEach(b=>binary+=String.fromCharCode(b));return btoa(binary).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")}
function decodeStudy(value){
  let token=String(value).trim(),found=token.match(/(?:#|[?&])(?:s|edit|remote)=([^&#]+)/);if(found)token=found[1];else token=token.replace(/^(?:s|edit|remote)=/,"");
  if(!/^[\w+\/=\-.%]+$/.test(token)||token.length>350000)throw Error("Provide a valid TreeTest Studio study link.");
  try{token=decodeURIComponent(token).replace(/-/g,"+").replace(/_/g,"/");const b=atob(token.padEnd(Math.ceil(token.length/4)*4,"="));return normalizeStudy(JSON.parse(new TextDecoder().decode(Uint8Array.from(b,c=>c.charCodeAt(0)))))}catch(e){throw Error("Unable to import the study. Check that the complete study link was copied. "+e.message)}
}
function studyKey(s){return JSON.stringify([s.study_id,s.name,s.instructions,s.tree,s.tasks.map(t=>({id:t.id,prompt:t.prompt,correct:[...t.correct].sort()}))])}
function pathValid(visits,idx){
  if(!Array.isArray(visits)||visits.length<1||visits.length>2000||visits[0]!==idx.root)return false;
  for(let i=1;i<visits.length;i++){
    const prior=idx.nodes.get(visits[i-1]),next=idx.nodes.get(visits[i]);if(!prior||!next||prior.id===next.id)return false;
    if(next.parent!==prior.id&&!prior.path.slice(0,-1).includes(next.id))return false;
  }
  return true;
}
function scoreAttempt(task,attempt,idx){
  const path=attempt.path,selected=attempt.selected_id||null,skipped=!!attempt.skipped;
  const backtracks=path.slice(1).filter((id,i)=>idx.nodes.get(path[i]).path.slice(0,-1).includes(id)).length;
  const first=path[1]||null,expectedFirst=new Set(task.correct.map(id=>idx.nodes.get(id).path[1]));
  const success=!skipped&&task.correct.includes(selected);
  const direct=!skipped&&selected!==null&&JSON.stringify(path)===JSON.stringify(idx.nodes.get(selected)?.path);
  const outcome=skipped?"skipped":success?(direct?"direct_success":"indirect_success"):(direct?"direct_failure":"indirect_failure");
  return {task_id:task.id,path:[...path],selected_id:skipped?null:selected,skipped,duration_ms:attempt.duration_ms,first_click_id:first,first_click_correct:first!==null&&expectedFirst.has(first),backtracks,success,direct,outcome,...(attempt.unattempted===true?{unattempted:true}:{})};
}
function normalizeResponse(raw,source=""){
  if(!raw||raw.format!=="treetest-response"||![1,2].includes(raw.version))throw Error("Expected a TreeTest Studio response JSON file.");
  const study=normalizeStudy(raw.study),idx=indexTree(study.tree),response_id=clean(raw.response_id,160);
  if(!response_id)throw Error("Response ID is missing.");
  if(!Array.isArray(raw.attempts)||raw.attempts.length!==study.tasks.length)throw Error("Only completed responses, including skipped tasks, can be imported.");
  const map=new Map();
  for(const a of raw.attempts){if(!a||map.has(a.task_id))throw Error("Duplicate or invalid task attempt.");map.set(a.task_id,a)}
  const attempts=study.tasks.map(t=>{
    const a=map.get(t.id);if(!a||!pathValid(a.path,idx))throw Error("A task contains an invalid navigation path.");
    const skipped=a.skipped===true,selected=skipped?null:clean(a.selected_id,120);
    if(!skipped&&(!selected||selected===idx.root||selected!==a.path.at(-1)))throw Error("The selected destination does not match its path.");
    const unattempted=a.unattempted===true;
    if(unattempted){
      if(!skipped||a.path.length!==1||a.selected_id!=null||a.duration_ms!==null)throw Error("A task not started must be skipped with no destination, visits or timing.");
      return scoreAttempt(t,{path:a.path,selected_id:null,skipped:true,unattempted:true,duration_ms:null},idx);
    }
    if(typeof a.duration_ms!=="number"||!Number.isFinite(a.duration_ms)||a.duration_ms<0)throw Error("Invalid task duration.");
    return scoreAttempt(t,{path:a.path,selected_id:selected,skipped,duration_ms:Math.round(a.duration_ms)},idx);
  });
  return {format:"treetest-response",version:attempts.some(a=>a.unattempted)?2:1,response_id,participant:clean(raw.participant,120),notes:clean(raw.notes,3000),study,started_at:date(raw.started_at),completed_at:date(raw.completed_at),attempts,synthetic:raw.synthetic===true,source:clean(source||raw.source,180)};
}
function identity(r){return JSON.stringify([r.study.study_id,r.response_id])}
function splitDatasets(responses){const map=new Map();for(const r of responses){const key=studyKey(r.study);if(!map.has(key))map.set(key,{key,study:r.study,responses:[]});map.get(key).responses.push(r)}return [...map.values()].sort((a,b)=>a.study.name.localeCompare(b.study.name)||a.key.localeCompare(b.key))}
const median=xs=>{if(!xs.length)return null;const x=[...xs].sort((a,b)=>a-b),m=Math.floor(x.length/2);return x.length%2?x[m]:(x[m-1]+x[m])/2};
function metrics(attempts){
  const N=attempts.length,distribution=Object.fromEntries(OUTCOMES.map(x=>[x,0]));for(const a of attempts)distribution[a.outcome]++;
  const rate=n=>N?n/N:0;
  return {N,distribution,success:rate(distribution.direct_success+distribution.indirect_success),direct_success:rate(distribution.direct_success),directness:rate(distribution.direct_success+distribution.direct_failure),first_click:rate(attempts.filter(a=>a.first_click_correct).length),skip:rate(distribution.skipped),unattempted:attempts.filter(a=>a.unattempted).length,timed_attempts:attempts.filter(a=>Number.isFinite(a.duration_ms)).length,median_ms:median(attempts.map(a=>a.duration_ms).filter(Number.isFinite)),mean_backtracks:N?attempts.reduce((s,a)=>s+a.backtracks,0)/N:0};
}
function countMap(values,fn){const m=new Map();values.forEach(a=>{const key=fn(a);m.set(key,(m.get(key)||0)+1)});return m}
function compute(responses){
  if(!responses.length)return null;
  const study=responses[0].study,key=studyKey(study),idx=indexTree(study.tree);
  if(responses.some(r=>studyKey(r.study)!==key))throw Error("Incompatible studies cannot be combined.");
  const all=responses.flatMap(r=>r.attempts);
  const tasks=study.tasks.map(t=>{
    const attempts=responses.map(r=>r.attempts.find(a=>a.task_id===t.id)),expectedFirst=[...new Set(t.correct.map(x=>idx.nodes.get(x).path[1]))];
    const clicks=countMap(attempts,a=>a.first_click_id||null),destinations=countMap(attempts,a=>a.selected_id||null);
    const sequences=new Map();for(const a of attempts){const k=JSON.stringify([a.path,a.outcome,a.unattempted===true]);if(!sequences.has(k))sequences.set(k,{path:a.path,outcome:a.outcome,unattempted:a.unattempted===true,count:0,elapsed:[]});const item=sequences.get(k);item.count++;if(Number.isFinite(a.duration_ms))item.elapsed.push(a.duration_ms)}
    const paths=[...sequences.values()].map(x=>({path:x.path,outcome:x.outcome,unattempted:x.unattempted,count:x.count,median_ms:median(x.elapsed)})).sort((a,b)=>b.count-a.count||a.path.length-b.path.length);
    return {task:t,...metrics(attempts),attempts,expectedFirst,clicks,destinations,paths};
  });
  return {study,idx,N:responses.length,all:metrics(all),tasks};
}
const sample={
 v:1,name:"CCT333",study_id:"ttst-cct333-mxf6xizb",instructions:"For each scenario, use the navigation to show where you would go to find what is described. There are no right or wrong answers — we are testing the design, not you.",
 tree:{id:"n0",label:"UTM Bike Share",children:[
 {id:"n1",label:"Home",children:[{id:"n2",label:"How Bike Share Works",children:[]},{id:"n3",label:"About the Project",children:[]},{id:"n4",label:"Quick Links: trip, map and demo",children:[]}]},
 {id:"n5",label:"Plan a Trip",children:[{id:"n6",label:"Station Availability: Pickup Station and Return Station",children:[]},{id:"n7",label:"Route Options: Cycling, Walking and Transit",children:[]},{id:"n8",label:"Interactive Trip Map",children:[]}]},
 {id:"n9",label:"Map & Search",children:[{id:"n10",label:"Station Map & Building Directory",children:[]},{id:"n11",label:"Search & Category Filters",children:[]},{id:"n12",label:"Bike-Share Demo",children:[]},{id:"n13",label:"Station Details",children:[]},{id:"n14",label:"Service Updates: Station Status, Service Alerts and Operating Hours",children:[]}]},
 {id:"n15",label:"Account & Help",children:[{id:"n16",label:"Registration: Full Name, UTM Email and Password",children:[]},{id:"n17",label:"Display Options",children:[{id:"n18",label:"Cream, Paper and Night",children:[]}]},{id:"n19",label:"Help & Support (FAQs)",children:[]}]},
 {id:"n20",label:"About",children:[{id:"n21",label:"Project Overview & Team",children:[]},{id:"n22",label:"Project Portfolio",children:[{id:"n23",label:"The Systemic Issue",children:[]},{id:"n24",label:"User Research",children:[]},{id:"n25",label:"Analysis and Findings",children:[]},{id:"n26",label:"Design Rationale and Solution",children:[]},{id:"n27",label:"Prototype",children:[]},{id:"n28",label:"Evaluation and Results",children:[]},{id:"n29",label:"Anticipated Impact and Reflection",children:[]}]}]}
 ]},
 tasks:[
 {id:"task-1",prompt:"You are using the bicycle service but you want to check the return location and see if there are any available spots?",correct:["n8","n6"]},
 {id:"task-6",prompt:"Would you like to know what the project is about?",correct:["n3","n22","n23","n21","n20","n24","n25","n26","n27","n28","n29"]},
 {id:"task-7",prompt:"You want view information such as the map and interact with the interface.",correct:["n9","n10","n11","n12","n13"]},
 {id:"task-8",prompt:"You want to check the service status.",correct:["n14"]},
 {id:"task-9",prompt:"You want to register here.",correct:["n15","n16"]}]
};
function syntheticResponses(){
  const study=normalizeStudy({...sample,name:"Example — UTM Bike Share (synthetic)",study_id:"treetest-synthetic-demo-v1"}),idx=indexTree(study.tree);
  return Array.from({length:10},(_,i)=>{
    const attempts=study.tasks.map((t,j)=>{
      const good=t.correct[(i+j)%t.correct.length],correctPath=idx.nodes.get(good).path;
      const wrong=study.tree.children.find(n=>n.id!==correctPath[1]&&!t.correct.some(id=>idx.nodes.get(id).path[1]===n.id))||study.tree.children.find(n=>n.id!==correctPath[1]);
      const mode=(i+j*2)%10;let path=[...correctPath],selected=good,skipped=false;
      if(mode===6){path=[...correctPath,idx.root,wrong.id];selected=wrong.id}
      if(mode===7){path=[idx.root,wrong.id,idx.root,...correctPath.slice(1)]}
      if(mode===8){path=[idx.root,wrong.id];selected=wrong.id}
      if(mode===9){path=[idx.root,wrong.id,idx.root];selected=null;skipped=true}
      return {task_id:t.id,path,selected_id:selected,skipped,duration_ms:9000+i*1300+j*2100+(mode>=7?18000:0)};
    });
    return normalizeResponse({format:"treetest-response",version:1,response_id:"demo-"+(i+1),participant:"Demo "+(i+1),study,attempts,synthetic:true,started_at:"2024-01-01T00:00:00Z",completed_at:"2024-01-01T00:05:00Z"},"Synthetic example");
  });
}
const api={clean,clone,uid,date,hash,normalizeStudy,indexTree,outline,fromOutline,encodeStudy,decodeStudy,studyKey,scoreAttempt,normalizeResponse,identity,splitDatasets,compute,metrics,OUTCOMES,outcomeNames,sample,syntheticResponses};
if(typeof module!=="undefined"&&module.exports)module.exports=api;root.TreeTestCore=api;
})(typeof globalThis!=="undefined"?globalThis:this);
