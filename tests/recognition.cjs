const assert=require('node:assert/strict'),R=require('../seal-recognition.cjs');
const vector=n=>Array(63).fill(n),feature=n=>({count:1,values:vector(n)}),profile=n=>[{count:1,mean:vector(n),limit:.1}];
const profiles={rat:profile(0),tiger:profile(.6)};
assert.equal(R.match(feature(.125),profiles,'standard').key,null);assert.equal(R.match(feature(.125),profiles,'relaxed').key,'rat');
assert.equal(R.match(feature(.20),profiles,'relaxed').key,null);assert.equal(R.match(feature(.20),profiles,'generous').key,'rat');
for(const mode of ['standard','relaxed','generous']){assert.equal(R.match(feature(.04),profiles,mode).key,'rat');assert.equal(R.match(feature(.4),{rat:profile(0)},mode).key,null);assert.equal(R.match(feature(.2),{rat:profile(0),tiger:profile(.4)},mode).key,null);assert.equal(R.match({count:2,values:Array(126).fill(0)},profiles,mode),null);}
assert.equal(R.match(feature(.16),{rat:profile(0),tiger:profile(.35)},'relaxed').key,null,'Expanded range must still require a clear winner');
let observation=null;for(const t of [0,50,100,150])observation=R.observe(observation,'rat',t,'relaxed');observation=R.observe(observation,null,200,'relaxed');assert.equal(observation.ready,false,'No seal event may be emitted from a missing frame');observation=R.observe(observation,'rat',250,'relaxed');assert.equal(observation.since,0);observation=R.observe(observation,'rat',350,'relaxed');assert.equal(observation.ready,true);
observation=R.observe(observation,null,600,'relaxed');assert.equal(observation,null,'A longer loss must reset');observation=R.observe(observation,'rat',650,'relaxed');assert.equal(observation.ready,false);observation=R.observe(observation,'tiger',700,'relaxed');assert.equal(observation.since,700,'Another recognized seal must start a new hold');
assert.equal(R.settings('invalid').id,'relaxed');console.log('PASS: expanded pose ranges, clear-winner ambiguity rejection, wrong hand counts, fresh-frame holds and short tracking-loss grace. Synthetic vectors only.');
