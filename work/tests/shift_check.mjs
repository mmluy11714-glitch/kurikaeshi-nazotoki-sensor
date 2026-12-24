globalThis.window=undefined;
const { shiftOn, stOf } = await import('../src/ui/explore.js');
const ST={id:'cafe',art:{bg:'hall'},shift:{to:'cafe_sunny',at:0.5,line:'x'}};
const mk=n=>({ST,G:{puzzles:[...Array(10)].map((_,i)=>({id:i}))},S:{solved:Object.fromEntries([...Array(n)].map((_,i)=>[i,1]))}});
for(const n of [0,4,5,9]){const A=mk(n);console.log(n,!!shiftOn(A),JSON.stringify(stOf(A).art));}
const ST2={id:'cafe',art:{bg:'hall'},shift:[{to:'cafe_evening',at:0.34,line:'a'},{to:'cafe_sunny',at:0.67,line:'b'}]};
for(const n of [0,2,3,6,7,10]){const A={ST:ST2,G:{puzzles:[...Array(10)].map((_,i)=>({id:i}))},S:{solved:Object.fromEntries([...Array(n)].map((_,i)=>[i,1]))}};console.log('chain',n,stOf(A).art.dir||'-');}
