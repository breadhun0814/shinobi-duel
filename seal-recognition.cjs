// Expanded acceptance requires a clear winner; ambiguous poses never advance seals.
const SealRecognition=(()=>{
 const presets={standard:{id:'standard',scale:1,extra:0,cap:.3,hold:280,grace:0,spread:.14},relaxed:{id:'relaxed',scale:1.45,extra:.025,cap:.26,hold:320,grace:150,spread:.18},generous:{id:'generous',scale:1.75,extra:.04,cap:.3,hold:420,grace:200,spread:.2}};
 const settings=id=>presets[id]||presets.relaxed;
 function rms(a,b){if(a.length!==b.length)return Infinity;let sum=0;for(let i=0;i<a.length;i++)sum+=(a[i]-b[i])**2;return Math.sqrt(sum/a.length);}
 function match(feature,profiles,id='relaxed'){
  if(!feature)return null;const p=settings(id),ranks=[];
  for(const[key,variants]of Object.entries(profiles)){let best=null;for(const v of variants){if(v.count!==feature.count)continue;const d=rms(feature.values,v.mean);if(!best||d<best.d)best={key,d,limit:v.limit};}if(best)ranks.push(best);}
  ranks.sort((a,b)=>a.d-b.d);const a=ranks[0],b=ranks[1];if(!a||!Number.isFinite(a.d))return null;const margin=b?b.d-a.d:Infinity,limit=Math.max(a.limit,Math.min(p.cap,a.limit*p.scale+p.extra));
  const original=a.d<=a.limit,clear=!b||a.d<=b.d*.82;
  return {key:a.d<=limit&&margin>=.025&&(original||clear)?a.key:null,distance:a.d,margin,limit};
 }
 function observe(previous,key,now,id='relaxed'){
  const p=settings(id);if(!key){if(previous&&now-previous.seenAt<=p.grace)return {...previous,ready:false};return null;}
  const continued=previous?.key===key&&now-previous.seenAt<=p.grace+90;
  const next={key,since:continued?previous.since:now,seenAt:now,ready:false};next.ready=now-next.since>=p.hold;return next;
 }
 return {settings,match,observe};
})();
if(typeof module!=='undefined')module.exports=SealRecognition;
