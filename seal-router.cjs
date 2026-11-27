// Shared prefixes wait for the next sign; a held short sequence resolves explicitly.
const SealRouter=(()=>{
 const HOLD=2800;
 const create=()=>({keys:[],at:0});
 const candidates=(flow,skills)=>skills.filter(s=>s.seals.length&&flow.keys.every((k,i)=>s.seals[i]===k));
 function push(flow,key,now,skills){
  const keys=[...flow.keys,key],next={keys,at:now},matches=candidates(next,skills);
  if(!matches.length)return {flow,accepted:false,skill:null};
  return {flow:next,accepted:true,skill:matches.length===1?matches[0]:null};
 }
 function held(flow,key,now,skills,since=flow.at){const list=candidates(flow,skills),short=list.find(s=>s.seals.length===flow.keys.length);return flow.keys.length&&key===flow.keys.at(-1)&&now-Math.max(flow.at,since)>=HOLD?short||null:null;}
 return {HOLD,create,candidates,push,held};
})();
if(typeof module!=='undefined')module.exports=SealRouter;
