// Pack reviewed Eleven v4 exports. No network or credentials in the game.
const fs=require('node:fs'),path=require('node:path'),{execFileSync:run}=require('node:child_process');
const rows=fs.readFileSync(path.join(__dirname,'eleven-v4.tsv'),'utf8').trim().split(/\r?\n/).slice(1);
const root=path.resolve(__dirname,'..'),games=require('../warungindie-catalog.json').games.slice(0,16);
if(rows.length!==48||new Set(rows.map(r=>r.split('\t')[3])).size!==48)throw Error('Expected 48 different lines');
const input=process.argv[2],output=process.argv[3];
if(!!input!==!!output)throw Error('Expected input and staging directories');
const staged=[];
const voices=fs.readFileSync(path.join(__dirname,'cast-v4.tsv'),'utf8').trim().split(/\r?\n/).slice(1).map(row=>row.split('\t'));
if(voices.length!==48||new Set(voices.map(r=>r[1])).size!==48)throw Error('Expected 48 distinct voices');
const speakers=[];
global.window={};
for(let i=0;i<16;i++){
 const n=i+1,num=String(n).padStart(2,'0'),file='cast'+n+'.js';
 require('../shared/audio/'+file);
 const source=window.NightTakes[n];
 if(source.length!==3||!fs.readFileSync(path.join(root,games[i].entry),'utf8').includes('/'+file))throw Error('Missing cast '+num);
 const lines=source.map((_,j)=>{
   const [game,speaker,direction,text,...extra]=rows[i*3+j].split('\t');
   if(game!==num||!speaker||!direction||!text||extra.length)throw Error('Check '+num+' slot '+j);
   const stem=num+'-'+(j+1);
   const [slot,voice]=voices[i*3+j];
   if(slot!==stem||!voice)throw Error('Voice mismatch '+stem);
   if(!input)return {speaker,text};
   const wav=path.join(input,stem+'.wav');
   const data=run('ffmpeg',['-nostdin','-v','error','-i',wav,'-af','loudnorm=I=-18:TP=-2:LRA=9','-ac','1','-ar','24000','-codec:a','libmp3lame','-b:a','56k','-f','mp3','pipe:1']);
   const pcm=run('ffmpeg',['-nostdin','-v','error','-i','pipe:0','-f','s16le','pipe:1'],{input:data,maxBuffer:2000000});
   const duration=pcm.length/48000;
   if(duration<.6||duration>7||!pcm.some(x=>x))throw Error('Review '+stem);
   return {role:speaker,voice,text,duration,data:data.toString('base64')};
 });
 speakers.push(lines.map(l=>l.role));
 staged.push([file,'window.NightTakes??={};window.NightTakes['+n+']='+JSON.stringify(lines)+';\n']);
}
if(output){
 staged.push(['speakers.js','window.MalamSpeakers='+JSON.stringify(speakers)+';\n']);
 fs.mkdirSync(output,{recursive:true});
 for(const [name,value] of staged)fs.writeFileSync(path.join(output,name),value,{flag:'wx'});
}
console.log(games.length,'casts,',rows.length,'lines',output?'packed':'script check only');
