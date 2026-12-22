/* ============ music ============
   The score, written as notes and recorded on the device the first time a track is needed (js/audio.js has the instruments).
   A track: {bpm, beats (per bar), ch: one chord per bar ('D', 'A/C#', 'Gmaj7'; 'G,A' shares a bar), vol, parts}.
   A part: {i: instrument, v: level, pan: -1..1, w: how much room, bars: [from,to] to play only there, and one of
     n    a melody: 'F#5:2 G5:.5 -:1' (note:beats; a length stays until the next one; - rests; | is just for reading)
     pad  the bar's chord held around that midi note; pads move as little as they can between chords
     bass the bar's lowest note, once per entry of the pattern: '1 . 1' over the bar
     arp  a running figure: steps into the chord, spread evenly over the bar ('0 1 2 3 2 1', . rests)
     hit  a drum pattern over the bar: 'x..o' (x loud, o soft); several bars separated by spaces take turns}
   Tracks loop without a seam: what is still ringing at the end is folded back into the start.
   One tune runs through all of it: the Gloamling theme, F# G A E, opening bars of 'home'. tools/music-check.js reads the scores
   for wrong lengths and for melody notes that fight the chord under them. */
const CHORD_Q={'':[0,4,7],m:[0,3,7],'7':[0,4,7,10],m7:[0,3,7,10],maj7:[0,4,7,11],sus4:[0,5,7],sus2:[0,2,7],add9:[0,4,7,14],madd9:[0,3,7,14],dim:[0,3,6],'6':[0,4,7,9]};
function chordOf(s){const m=/^([A-G][#b]?)([a-z0-9]*)(?:\/([A-G][#b]?))?$/.exec(s),q=CHORD_Q[m[2]];if(!q)throw new Error('bad chord '+s);const r=noteNo(m[1]+'0')%12;return {s,r,q,b:m[3]?noteNo(m[3]+'0')%12:r}}
const THEME_A='F#5:2 G5:.5 A5 | E5:2 C#5:1 | D5:2 F#5:1 | B4:3 | A4:1 D5 F#5 | G5:2 F#5:1 | E5:3 | -:1 E5 G5 | A5:2 B5:1 | C#6:2 A5:1 | B5:2 F#5:1 | A5:3 | B5:1 A5 G5 | F#5:2 D5:1 | E5:1.5 F#5:.5 C#5:1 | D5:3';
const THEME_B='B4:1 D5 G5 | F#5:2 E5:1 | C#5:1 F#5 A5 | F#5:3 | G5:1 F#5 D5 | E5:2 C#5:1 | D5:3 | -:3 | B4:1 D5 G5 | A5:2 G5:1 | F#5:1 E5 C#5 | D5:3 | E5:1 G5 B5 | B5:2 G5:1 | E5:3 | -:1 A4:.5 C#5 E5 A5';
const CH_A='D A/C# Bm G D/F# Em7 A A7 D A/C# Bm F#m G D/F# Em7,A D',CH_B='G A F#m Bm G A D D G A F#m Bm Em G A A7';
const MUSIC={
 /* the fen: a music-box waltz */
 home:{bpm:92,beats:3,vol:.55,ch:CH_A+' '+CH_B,parts:[
  {i:'cel',v:.16,pan:.12,w:.45,n:THEME_A,bars:[0,16]},
  {i:'flute',v:.075,pan:-.12,w:.4,n:THEME_B,bars:[16,32]},
  {i:'harp',v:.055,pan:-.3,w:.35,arp:'0 1 2 3 2 1',at:55},
  {i:'str',v:.026,pan:.25,w:.5,pad:57},{i:'choir',v:.016,pan:-.2,w:.6,pad:64,bars:[16,32]},
  {i:'bass',v:.085,w:.12,bass:'1 . .'},{i:'cel',v:.03,pan:.4,w:.6,arp:'. 4 5',at:62,bars:[16,32]},
  {i:'shk',v:.016,pan:.35,w:.2,hit:'..o..o',bars:[8,32]}]},
 /* a wild fight: the theme turned minor and told to run */
 battle:{bpm:148,beats:4,vol:.7,ch:'Bm Bm G A Bm Bm G F# Em A D G Em G F# F#7 Bm A G F# Bm A G F#',parts:[
  {i:'horn',v:.085,pan:-.15,w:.3,bars:[0,16],n:'D5:1.5 E5:.5 F#5:2 | F#5:1 E5:.5 D5 C#5:1 D5 | B4:3 D5:1 | C#5:2 E5 | D5:1.5 E5:.5 F#5:2 | B5:2 A5:1 F#5 | G5:2 F#5:1 D5 | F#5:4 | G5:1.5 F#5:.5 E5:2 | C#5:1 E5 A5:2 | A5:2 F#5:1 D5 | B4:3 D5:1 | G5:1.5 F#5:.5 E5:2 | B5:2 G5 | A#5:2 F#5 | F#5:3 -:1'},
  {i:'flute',v:.05,pan:.2,w:.35,bars:[8,16],n:'E5:4 | A5:4 | F#5:4 | G5:4 | B5:4 | D6:4 | C#6:4 | A#5:4'},
  {i:'cel',v:.07,pan:.25,w:.4,bars:[16,24],n:'F#6:.5 D6 B5 D6 F#6 D6 B5 F#5 | E6 C#6 A5 C#6 E6 C#6 A5 E5 | D6 B5 G5 B5 D6 B5 G5 D5 | C#6 A#5 F#5 A#5 C#6:2 | F#6:.5 D6 B5 D6 F#6 D6 B5 F#5 | E6 C#6 A5 C#6 E6 C#6 A5 E5 | D6 B5 G5 B5 D6 B5 G5 D5 | C#6 A#5 F#5 A#5 F#6:2'},
  {i:'spic',v:.07,pan:-.3,w:.2,arp:'0 2 3 2 4 3 2 3',at:55},{i:'spic',v:.04,pan:.35,w:.2,arp:'3 . 4 3 . 4 3 4',at:62,bars:[8,24]},
  {i:'str',v:.022,pan:.1,w:.4,pad:60},{i:'bass',v:.12,w:.05,bass:'1 . 1 1 . 1 1 .'},
  {i:'taiko',v:.24,w:.25,hit:'x..x..x. x..x..xo'},{i:'rim',v:.09,pan:.2,w:.15,hit:'..x...x.',bars:[0,16]},{i:'shk',v:.045,pan:-.35,w:.1,hit:'xoxoxoxo'},
  {i:'swell',v:.05,w:.2,hit:'x',bars:[7,8]},{i:'swell',v:.05,w:.2,hit:'x',bars:[23,24]}]},
 /* Wardens, sub-bosses and hounds: slower steps, more people singing */
 boss:{bpm:132,beats:4,vol:.75,ch:'Em Em C B Em D C B Am Em C G Am C B B7',parts:[
  {i:'horn',v:.1,w:.35,n:'E4:2 G4:1 F#4 | B4:4 | C5:2 G4 | B4:3 F#4:1 | E4:2 G4:1 B4 | D5:2 A4 | C5:2 G4:1 E4 | F#4:4 | A4:1 C5 E5:2 | B4:2 G4 | C5:1 D5 E5:2 | D5:2 B4 | C5:2 E5:1 A4 | E5:2 C5 | D#5:2 F#5 | B4:3 -:1'},
  {i:'choir',v:.045,pan:.15,w:.6,pad:67},{i:'str',v:.032,pan:-.2,w:.4,pad:55},
  {i:'spic',v:.075,pan:-.3,w:.2,arp:'0 0 2 0 3 0 2 1',at:52},{i:'spic',v:.045,pan:.3,w:.2,arp:'3 2 3 4 3 2 3 4',at:64,bars:[8,16]},
  {i:'bass',v:.13,w:.05,bass:'1 . . 1 1 . 1 .'},{i:'taiko',v:.3,w:.3,hit:'x..xx.x. x..xx.xx'},{i:'boom',v:.16,w:.3,hit:'x',bars:[0,1]},{i:'boom',v:.16,w:.3,hit:'x',bars:[8,9]},
  {i:'bell',v:.03,pan:.3,w:.6,n:'E5:8 | C5:8 | E5:8 | C5:8 | A4:8 | C5:8 | A4:8 | B4:8',long:1},{i:'shk',v:.04,pan:-.3,w:.1,hit:'..x...x.'},{i:'swell',v:.06,w:.2,hit:'x',bars:[7,8]},{i:'swell',v:.06,w:.2,hit:'x',bars:[15,16]}]},
 /* ---- the opening, a short loop for each part of the story, all at one pulse so they can melt into each other ---- */
 title:{bpm:66,beats:3,vol:.75,ch:'Dadd9 Gmaj7 Dadd9 Gmaj7 Bm7 Gmaj7 Asus4 A',parts:[
  {i:'cel',v:.14,pan:.15,w:.7,n:'F#5:2 G5:.5 A5 | F#5:2 D5:1 | F#5:2 G5:.5 A5 | B5:3 | F#5:1 A5 D6 | B5:2 F#5:1 | E5:3 | -:3'},
  {i:'choir',v:.035,pan:-.2,w:.8,pad:62},{i:'str',v:.026,pan:.2,w:.6,pad:55},{i:'harp',v:.05,pan:-.3,w:.6,arp:'0 1 2 3 4 .',at:50},{i:'bass',v:.06,w:.2,bass:'1'}]},
 sky:{bpm:66,beats:3,vol:.7,ch:'Dmaj7 Gmaj7 Dmaj7 Gmaj7 Bm7 Em7 Gmaj7 A',parts:[
  {i:'cel',v:.08,pan:.4,w:.9,n:'-:1 A6:1 F#6 | -:2 D6:1 | -:1 F#6 C#6 | -:2 B6:1 | -:1 D6 A6 | -:2 G6:1 | -:1 F#6 D6 | -:2 E6:1'},
  {i:'cel',v:.045,pan:-.5,w:.9,n:'D6:1 -:2 | B5:1 -:2 | F#6:1 -:2 | D6:1 -:2 | F#6:1 -:2 | E6:1 -:2 | B5:1 -:2 | C#6:1 -:2'},
  {i:'choir',v:.032,w:.9,pad:62},{i:'str',v:.02,pan:.2,w:.7,pad:69},{i:'drone',v:.02,w:.3,n:'D3:24',long:1}]},
 hounds:{bpm:66,beats:3,vol:.9,ch:'D A/C# Bm G D/F# G A A7',parts:[
  {i:'flute',v:.1,pan:-.15,w:.6,n:'F#5:2 G5:.5 A5 | E5:2 C#5:1 | D5:2 F#5:1 | B4:3 | A4:1 D5 F#5 | G5:2 B5:1 | A5:3 | -:3'},
  {i:'horn',v:.05,pan:.2,w:.6,n:'A4:3 | A4:3 | F#4:3 | G4:1 A4 B4 | D5:3 | D5:3 | C#5:2 E5:1 | C#5:3'},
  {i:'str',v:.04,w:.6,pad:57},{i:'harp',v:.07,pan:-.3,w:.5,arp:'0 1 2 3 4 3',at:50},{i:'bass',v:.09,w:.1,bass:'1'},{i:'choir',v:.025,pan:.2,w:.8,pad:66}]},
 flocks:{bpm:66,beats:3,vol:.85,ch:'G A F#m Bm G A D D7',parts:[
  {i:'cel',v:.16,pan:.15,w:.6,n:'B5:1 D6 G6 | F#6:1 E6 C#6 | C#6:1 F#6 A6 | F#6:2 D6:1 | G6:1 F#6 D6 | E6:2 C#6:1 | D6:3 | A5:1 C6 D6'},
  {i:'harp',v:.075,pan:-.3,w:.5,arp:'0 1 2 3 4 5 4 3 2 1 2 1',at:52},{i:'str',v:.035,pan:.2,w:.6,pad:59},{i:'flute',v:.05,pan:-.1,w:.6,n:'G5:3 | A5:3 | A5:3 | B5:3 | B5:3 | A5:3 | F#5:3 | F#5:3'},{i:'bass',v:.09,w:.1,bass:'1 . 1'},{i:'shk',v:.02,pan:.4,w:.3,hit:'o.xo.x'}]},
 gloam:{bpm:66,beats:3,vol:.9,ch:'Dm Dm Bb Bb Gm Gm Dm A',parts:[
  {i:'drone',v:.075,w:.4,n:'D2:24',long:1},{i:'choir',v:.05,w:.9,pad:50},{i:'str',v:.03,pan:.3,w:.6,pad:46},
  {i:'cel',v:.06,pan:-.3,w:.9,n:'A5:2 F5:1 | D5:3 | F5:2 D5:1 | Bb4:3 | G5:2 D5:1 | Bb4:3 | A4:2 D5:1 | C#5:3'},
  {i:'taiko',v:.2,w:.6,hit:'x.o...'},{i:'bell',v:.03,pan:.4,w:.9,n:'D5:6 | Bb4:6 | G4:6 | A4:6',long:1}]},
 falling:{bpm:66,beats:3,vol:1,ch:'D A/C# Bm G D/F# G A A',parts:[
  {i:'horn',v:.085,pan:-.2,w:.5,n:'F#5:2 G5:.5 A5 | E5:2 C#5:1 | D5:2 F#5:1 | B4:2 D5:1 | F#5:2 A5:1 | B5:2 G5:1 | A5:3 | E5:3'},
  {i:'str',v:.055,w:.5,pad:62},{i:'choir',v:.04,pan:.2,w:.8,pad:67},{i:'harp',v:.09,pan:-.3,w:.4,arp:'0 1 2 3 4 5 6 5 4 3 2 1',at:50},{i:'cel',v:.05,pan:.4,w:.6,arp:'5 4 3 5 4 3',at:62},
  {i:'bass',v:.12,w:.1,bass:'1 . 1'},{i:'taiko',v:.2,w:.4,hit:'x...oo'},{i:'shk',v:.03,pan:.3,w:.2,hit:'x.ox.o'}]},
 gate:{bpm:66,beats:3,vol:.95,ch:'Bm Bm G G Em Em F#sus4 F#',parts:[
  {i:'str',v:.055,w:.6,pad:54},{i:'spic',v:.055,pan:-.3,w:.4,arp:'0 1 2 1 2 3 2 3 2 1 2 1',at:52},{i:'choir',v:.045,pan:.2,w:.9,pad:62},
  {i:'horn',v:.07,w:.6,n:'B4:2 C#5:.5 D5 | F#5:3 | D5:2 B4:1 | G4:3 | E4:1 G4 B4 | E5:3 | C#5:2 F#5:1 | C#5:3'},{i:'taiko',v:.24,w:.5,hit:'x..o.o'},{i:'drone',v:.035,w:.4,n:'B2:18 F#2:6',long:1}]},
 landing:{bpm:66,beats:3,vol:1,ch:'G A F#m Bm Em G A A7',parts:[
  {i:'horn',v:.075,pan:-.2,w:.5,n:'B4:1 D5 G5 | F#5:2 E5:1 | C#5:1 F#5 A5 | F#5:3 | E5:1 G5 B5 | B5:2 G5:1 | E5:3 | C#5:3'},
  {i:'harp',v:.09,pan:-.3,w:.4,arp:'0 2 1 3 2 4 3 5 4 3 2 1',at:52},{i:'spic',v:.05,pan:.3,w:.3,arp:'0 1 2 0 1 2 0 1 2 0 1 2',at:59},{i:'str',v:.045,w:.5,pad:60},{i:'bass',v:.12,w:.1,bass:'1 . 1'},{i:'taiko',v:.24,w:.4,hit:'x.ox.o'},{i:'cel',v:.05,pan:.4,w:.6,arp:'5 3 4',at:64}]},
 key:{bpm:66,beats:3,vol:.85,ch:'Bm F#m G D Em Bm G A',parts:[
  {i:'flute',v:.09,pan:-.1,w:.7,n:'D5:2 C#5:.5 B4 | A4:2 C#5:1 | B4:2 D5:1 | F#5:3 | G5:2 F#5:.5 E5 | D5:2 F#5:1 | B4:3 | C#5:3'},
  {i:'str',v:.05,w:.6,pad:57},{i:'harp',v:.065,pan:-.3,w:.5,arp:'0 1 2 3 2 1',at:50},{i:'bell',v:.035,pan:.3,w:.9,n:'B4:6 | G4:6 | E4:6 | G4:6',long:1},{i:'choir',v:.03,pan:.2,w:.9,pad:66},{i:'bass',v:.08,w:.1,bass:'1'}]},
 /* the ending: the whole theme at last, with everybody playing, and then what is left of it on a music box */
 ending:{bpm:80,beats:3,vol:1.15,ch:CH_A,parts:[
  {i:'horn',v:.1,pan:-.15,w:.5,n:THEME_A},{i:'flute',v:.05,pan:.2,w:.5,n:THEME_A},{i:'horn',v:.05,pan:.25,w:.5,pad:57},
  {i:'choir',v:.06,pan:.1,w:.9,pad:67},{i:'str',v:.055,pan:-.2,w:.5,pad:62},{i:'harp',v:.08,pan:-.3,w:.4,arp:'0 1 2 3 4 5 6 5 4 3 2 1',at:50},
  {i:'spic',v:.06,pan:.3,w:.3,arp:'0 2 1 2 0 2 1 2 0 2 1 2',at:59},{i:'cel',v:.045,pan:.4,w:.6,arp:'5 4 3 5 4 3',at:62,bars:[8,16]},
  {i:'bass',v:.13,w:.1,bass:'1 . 1'},{i:'taiko',v:.3,w:.4,hit:'x..x.x x.ox.x'},{i:'boom',v:.2,w:.4,hit:'x',bars:[0,1]},{i:'boom',v:.2,w:.4,hit:'x',bars:[8,9]},
  {i:'bell',v:.04,pan:.3,w:.8,n:'D5:6 | B4:6 | D5:6 | A4:6 | D5:6 | B4:6 | D5:6 | B4:3 A4:3',long:1},{i:'swell',v:.06,w:.2,hit:'x',bars:[7,8]},{i:'swell',v:.06,w:.2,hit:'x',bars:[15,16]}]},
 after:{bpm:58,beats:3,vol:.5,ch:'D A/C# Bm G D/F# Em7 A A7',parts:[
  {i:'cel',v:.15,pan:.1,w:.8,n:'F#5:2 G5:.5 A5 | E5:2 C#5:1 | D5:2 F#5:1 | B4:3 | A4:1 D5 F#5 | G5:2 F#5:1 | E5:3 | -:3'},{i:'str',v:.014,pan:-.2,w:.8,pad:57},{i:'harp',v:.03,pan:-.3,w:.7,arp:'0 . 2 . 3 .',at:50}]},
 /* Silas has a tune, and it is not a dignified one */
 silas:{bpm:104,beats:4,vol:.75,ch:'G Em Am D G Em Am,D G',parts:[
  {i:'pizz',v:.13,pan:-.15,w:.3,n:'B4:.5 D5 -:.5 B4 G4:1 -:1 | G4:.5 B4 -:.5 G4 E4:1 -:1 | A4:.5 C5 -:.5 E5 C5:1 A4:1 | F#4:.5 A4 -:.5 C5 A4:1 -:1 | B4:.5 D5 -:.5 B4 G5:1 -:1 | E5:.5 D5 B4 G4 E4:1 -:1 | A4:.5 C5 E5:1 D5:.5 C5 A4 F#4 | G4:1 -:1 G4:.5 -:1.5'},
  {i:'pizz',v:.1,pan:.25,w:.25,arp:'. 1 . 2 . 1 . 2',at:55},{i:'bass',v:.1,w:.08,bass:'1 . . . 1 . . .'},{i:'flute',v:.03,pan:.2,w:.5,n:'-:4 | -:2 B5:.5 G5 -:1 | -:4 | -:2 A5:.5 F#5 -:1 | -:4 | -:2 G5:.5 E5 -:1 | -:4 | -:2 G5:.5 D5 -:1'},{i:'rim',v:.045,pan:.35,w:.2,hit:'..o...o.'},{i:'shk',v:.016,pan:-.3,w:.1,hit:'x.o.x.o.'}]}
};
const melody=s=>{let L=1,at=0;const out=[];for(const w of s.split(/\s+/)){if(w==='|'||!w)continue;const [k,l]=w.split(':');if(l)L=+l;out.push({k:k==='-'?null:noteNo(k),at,d:L});at+=L}return out};
/* chords as [{at, d, c}] in beats */
const chordsOf=T=>T.ch.split(' ').flatMap((b,i)=>b.split(',').map((s,j,a)=>({at:(i+j/a.length)*T.beats,d:T.beats/a.length,c:chordOf(s)})));
const chordAt=(cs,at)=>cs.find(c=>at>=c.at-1e-6&&at<c.at+c.d-1e-6)||cs[0];
const nearPitch=(pc,to)=>to+((pc-to)%12+18)%12-6;
/* every note of a track: {i, part, k (midi), at, d (beats), v} */
function scoreOf(T){const cs=chordsOf(T),bars=T.ch.split(' ').length,out=[];
  T.parts.forEach((p,pi)=>{const [b0,b1]=p.bars||[0,bars],push=(k,at,d,v=1)=>out.push({part:pi,k,at,d,v});
    if(p.n)melody(p.n).forEach(m=>{if(m.k!==null)push(m.k,b0*T.beats+m.at,m.d)});
    else if(p.pad){let last=null;for(const c of cs){if(c.at<b0*T.beats-1e-6||c.at>=b1*T.beats-1e-6)continue;
      const v=c.c.q.map((q,j)=>{const pc=(c.c.r+q)%12;return nearPitch(pc,last?last[Math.min(j,last.length-1)]:p.pad+(j-1)*4)});
      last=v.map((x,j)=>nearPitch(x%12,p.pad+(j-1)*4));[...new Set(last)].forEach(k=>push(k,c.at,c.d))}}
    else for(let b=b0;b<b1;b++){const pat=p.arp||p.bass?(p.arp||p.bass).split(' '):[...p.hit.split(' ')[(b-b0)%p.hit.split(' ').length]],st=T.beats/pat.length;
      pat.forEach((x,j)=>{if(x==='.')return;const at=b*T.beats+j*st;if(p.hit)return push(0,at,p.i==='swell'?T.beats:st,x==='o'?.45:1);const c=chordAt(cs,at).c;
        if(p.bass){let d=st;for(let q=j+1;q<pat.length&&pat[q]==='.';q++)d+=st;push(nearPitch(c.b,40),at,Math.min(d,T.beats))}
        else{const n=+x,base=nearPitch(c.r,p.at),q=c.q.slice(0,3);push(base+q[n%3]%12+12*Math.floor(n/3),at,st,j%2?.8:1)}})}});
  return {notes:out.sort((a,b)=>a.at-b.at),len:bars*T.beats}}

/* Record a track: a stereo loop, evened to the same loudness as the others. */
const MUS_RATE=32000,MUS_TAIL=3.2,MUS_KEEP=5,musTape=new Map();
function musRender(id){const had=musTape.get(id);if(had){musTape.delete(id);musTape.set(id,had);return had}
  const T=MUSIC[id],{notes,len}=scoreOf(T),bt=60/T.bpm,L=len*bt,Off=window.OfflineAudioContext||window.webkitOfflineAudioContext,n=Math.round(L*MUS_RATE);
  /* the players are split into a few groups, recorded side by side and mixed afterwards, which shortens the wait for the long tracks */
  const G=Math.min(3,T.parts.length),record=g=>{const a=new Off(2,n+MUS_TAIL*MUS_RATE|0,MUS_RATE),room=audioRoom(a,a.destination),mine=notes.filter(x=>x.part%G===g);
    const buses=T.parts.map((p,j)=>{if(j%G!==g)return null;const b=audioBus(a,room,a.destination,1,p.w||.2);if(!p.pan||!a.createStereoPanner)return b;const q=a.createGain(),s=a.createStereoPanner();s.pan.value=p.pan;q.connect(s).connect(b);return q});
    const put=x=>{const p=T.parts[x.part];/* a hair of looseness, so it breathes */const h=p.hit?0:Math.random()*.012;INST[p.i](a,buses[x.part],midi(x.k),x.at*bt+.002+h,x.d*bt,p.v*x.v*(p.hit||p.pad?1:.92+Math.random()*.16))};
    /* notes are handed over a second at a time: a phone slows to a crawl if it has to carry the whole piece at once */
    let i=0;const feed=to=>{while(i<mine.length&&mine[i].at*bt<to)put(mine[i++])};
    if(a.suspend)try{for(let s=1;s<L;s++)a.suspend(s).then(()=>{feed(s+1.1);a.resume()});feed(1.1)}catch(e){feed(1e9)}else feed(1e9);
    return a.startRendering()};
  const p=Promise.all(Array.from({length:G},(_,g)=>record(g))).then(B=>{const o=(AC||new Off(2,1,MUS_RATE)).createBuffer(2,n,MUS_RATE);let sum=0,pk=0;
    for(let c=0;c<2;c++){const d=o.getChannelData(c);for(const b of B){const s=b.getChannelData(c);for(let i=0;i<n;i++)d[i]+=s[i];for(let i=n;i<s.length;i++)d[i-n]+=s[i]}for(let i=0;i<n;i+=7){sum+=d[i]*d[i];const x=Math.abs(d[i]);if(x>pk)pk=x}}
    const g=Math.min(.075*(T.vol||1)/Math.sqrt(sum/(2*n/7)),.7/pk);for(let c=0;c<2;c++){const d=o.getChannelData(c);for(let i=0;i<n;i++)d[i]*=g}return o});
  p.catch(()=>musTape.delete(id));musTape.set(id,p);if(musTape.size>MUS_KEEP)musTape.delete(musTape.keys().next().value);return p}

/* playMusic(id) fades to a track, or to silence with null. It remembers what should be playing, so turning Music on picks it up. */
let musWant=null,musNow=null,musTurn=0;
const musOn=()=>!!(S&&S.sound&&S.music);
function musStop(f){if(!musNow)return;const {g,s}=musNow,t=AC.currentTime;g.gain.cancelScheduledValues(t);g.gain.setTargetAtTime(0,t,f/3);s.stop(t+f*2);musNow=null}
async function playMusic(id,fade=1.2){musWant=id;const turn=++musTurn;if(!id||!musOn()){musStop(fade);return}if(musNow&&musNow.id===id)return;const a=ac();if(!a)return;
  try{const b=await musRender(id);if(turn!==musTurn||!musOn())return;musStop(fade);
    const s=a.createBufferSource(),g=a.createGain(),t=a.currentTime;s.buffer=b;s.loop=true;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(1,t+Math.max(.05,fade*.8));s.connect(g).connect(musBus);s.start();s.onended=()=>g.disconnect();musNow={id,s,g}}catch(e){}}
/* a track that will be wanted soon */
const musSoon=id=>{if(id&&musOn()&&(window.OfflineAudioContext||window.webkitOfflineAudioContext))musRender(id).catch(()=>{})};
const setMusic=()=>playMusic(musWant||'home');
