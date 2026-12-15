import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const query = `query {
  user(login: "shenruyang123456") {
    login createdAt
    repositories(privacy: PUBLIC, ownerAffiliations: OWNER) { totalCount }
    contributionsCollection {
      contributionCalendar {
        totalContributions
        weeks { contributionDays { date contributionCount } }
      }
    }
  }
}`;
const result = process.argv[2] ? readFileSync(process.argv[2], 'utf8') :
  execFileSync('gh', ['api','graphql','-f','query=' + query], {encoding:'utf8'});
const {data,errors} = JSON.parse(result);
if (errors) throw Error(JSON.stringify(errors));
const user = data.user;
const {totalContributions, weeks} = user.contributionsCollection.contributionCalendar;
const days = weeks.flatMap(w => w.contributionDays);
const today = days.at(-1).date;
const joined = user.createdAt.slice(0,10);
const [y,m,d] = today.split('-').map(Number);
const [jy,jm,jd] = joined.split('-').map(Number);
const months = (y-jy)*12 + m-jm - (d < jd ? 1 : 0);
const elapsed = d-jd + (d < jd ? new Date(Date.UTC(y,m-1,0)).getUTCDate() : 0);
const uptime = `${Math.floor(months/12)}y ${months%12}m ${elapsed}d`;

const ink='#10151d', white='#ebeff4', peach='#ffad7c', sky='#9ccaff', mint='#83dfc5', lilac='#cbb5ff';
const type='ui-monospace, SFMono-Regular, Menlo, Consolas, Liberation Mono, monospace';
mkdirSync('assets', {recursive:true});
function svg(file,w,h,title,body){
  writeFileSync('assets/'+file+'.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="${type}">
<title>${title}</title>
<rect width="100%" height="100%" rx="14" fill="${ink}"/>
${body}
</svg>\n`);
}
function text(x,y,str,color=white,size=20,extra=''){
  return `<text x="${x}" y="${y}" fill="${color}" font-size="${size}" ${extra}>${str}</text>`;
}
function line(x,x2,y,dotted=false){
  return `<path d="M${x} ${y}H${x2}" stroke="${dotted?'#637184':'#455364'}" stroke-width="${dotted?2.6:1.6}" stroke-dasharray="${dotted?'0.1 10':'8 5'}" stroke-linecap="round"/>`;
}
const portrait = readFileSync('portrait.txt','utf8').trimEnd().split(/\r?\n/);
const ramp = ' .:-=+*oxOX8%#@';
function ascii(){
  return portrait.map((s,i)=>{
    const runs = s.match(/(.)\1*/g) || [];
    let col=0;
    return '<text y="'+(i*9.1+10)+'">' + runs.map(run=>{
      const x=col*6.1;
      col+=run.length;
      if(run[0]===' ')return '';
      const l = Math.round(42 + 213*(ramp.indexOf(run[0])/14)**.84);
      return `<tspan x="${+x.toFixed(1)}" fill="rgb(${l},${l},${l})" textLength="${(run.length*6.1).toFixed(1)}" lengthAdjust="spacingAndGlyphs">${run}</tspan>`;
    }).join('') + '</text>';
  }).join('\n');
}
const portraitText = ascii();
function profile(mobile){
  const w=mobile?558:960, h=mobile?863:482;
  const right=504;
  const row=(y,k,v,color,numeric=false)=>[
    text(0,y,'.','#67768a'),text(22,y,k+':',color),
    line(22+13*(k.length+1)+10,right-v.length*12.8-10,y-3,true),
    text(right,y,v,numeric?sky:white,20.5,'text-anchor="end"')
  ].join('');
  const section=(y,str,color)=>text(0,y,'- '+str,color,21,'font-weight="bold"')+line(42+str.length*13,right,y-6);
  const info=[
    text(0,0,'INE_1',peach,26,'font-weight="bold"'),
    text(79,0,'@github',white,26,'font-weight="bold"'),line(210,right,-8),
    row(37,'Login',user.login,peach),
    row(66,'Joined',joined,peach),
    row(95,'Uptime',uptime,peach),
    section(143,'Workspace',mint),
    row(177,'Code','Python, JS, C++, Rust',mint),
    row(206,'Builds','Music tools, heatmaps',mint),
    row(235,'Offline','RC aircraft, history',mint),
    section(283,'GitHub Stats',sky),
    row(317,'Public repos',user.repositories.totalCount.toString(),sky,true),
    row(346,'Contributions (1y)',totalContributions.toLocaleString('en-US'),sky,true),
    text(0,403,'❯',peach,24),text(25,402,'ls',mint,21),text(64,402,'~/projects',white,21),
    '<rect class="cursor" x="202" y="385" width="11" height="21" fill="'+peach+'"/>',
    ['#526278','#fc8e81',peach,'#f5d592',mint,sky,lilac,'#e2e7f2'].map((c,i)=>`<rect x="${right-168+i*21}" y="385" width="21" height="21" fill="${c}"/>`).join('')
  ].join('\n');
  svg(mobile?'mobile':'profile',w,h,'INE_1 · '+user.login+' on GitHub',`
<style>@media (prefers-reduced-motion:no-preference){.cursor{animation:blink 1.25s step-end infinite}@keyframes blink{50%{opacity:0}}}</style>
<g font-size="10.9" font-weight="bold" transform="${mobile?'translate(119 9) scale(.85)':'translate(22 18)'}">
${portraitText}
</g>
<g transform="translate(${w-right-28} ${h-435})">
${info}
</g>`);
}
profile(false);
profile(true);

// Project shortcuts, drawn on a 16px icon grid.
const blocks = [2,6,9,10,11,12,14,15];
const heatmap = Array.from({length:16},(_,i)=>`<rect x="${i%4*4}" y="${Math.floor(i/4)*4}" width="3" height="3" opacity="${blocks.includes(i)?1:0.3}"/>`).join('');
const record = '<circle cx="8" cy="8" r="7" fill="none" stroke="currentColor" stroke-width="1.35"/><circle cx="8" cy="8" r="2.35"/><path stroke="currentColor" stroke-width="1.2" fill="none" d="M3.5 8A4.5 4.5 0 0 1 8 3.5M12.5 8A4.5 4.5 0 0 1 8 12.5"/>';
const plug = '<path d="M3 2h2v4H3zM10 2h2v4h-2zM1 6h13v2h-1v3h-2v2H9v3H6v-3H4v-2H2V8H1z"/>';
for(const [file,name,icon,color] of [['heatmap','Heatmap',heatmap,peach],['player','KuGou Play',record,sky],['mcp','Kugo MCP',plug,mint]]){
  const pos=(300-name.length*14.4-49)/2;
  svg(file,300,62,name,`<g transform="translate(${pos} 16) scale(1.85)" color="${color}" fill="${color}">${icon}</g>
${text(pos+46,39,name,white,24,'font-weight="bold"')}
<path d="M11 60H289" stroke="${color}" stroke-width="4"/>`);
}

const cal = [];
const pitch=908/weeks.length;
const peak=Math.max(1,...days.map(day=>day.contributionCount));
let previousMonth;
weeks.forEach((week,i)=>{
  const x=27+i*pitch;
  const date=new Date(week.contributionDays[0].date);
  const month=date.toLocaleString('en-US',{month:'short',timeZone:'UTC'});
  if (month!==previousMonth && i<weeks.length-2 && (i>0||date.getUTCDate()<15))
    cal.push(text(x.toFixed(1),70,month,'#97aabd',15));
  previousMonth=month;
  for(const day of week.contributionDays){
    const y=83+new Date(day.date).getUTCDay()*17;
    const count=day.contributionCount;
    const fill=count?[ '#5d9e96','#77d2bd','#a2e3d2','#e0fff5' ][Math.ceil(4*count/peak)-1]:'#242e3b';
    cal.push(`<rect x="${x.toFixed(1)}" y="${y}" width="13.6" height="13.6" rx="2.5" fill="${fill}"/>`);
  }
});
const sprite = [
 '           ww         ',
 '          www         ',
 '         woow         ',
 '        woow          ',
 ' oo    wooow    bbb   ',
 ' ooooowoooowwwbbbbbo  ',
 '  wwwwwwwwwwwwwwwwwwo ',
 '   ooooooooowooooooo  ',
 '        wooow         ',
 '         woow         ',
 '          www         ',
 '           ww         '
];
const plane=sprite.map((r,y)=>[...r].map((p,x)=>p===' '?'':`<rect x="${x*2}" y="${y*2}" width="2" height="2" fill="${{w:'#fff1d7',o:'#ff915d',b:sky}[p]}"/>`).join('')).join('');
svg('flights',960,224,'Contributions in the last year',`
${text(27,36,totalContributions.toLocaleString('en-US')+' contributions in the last year',white,19)}
${text(932,36,today,'#97aabd',16,'text-anchor="end"')}
${cal.join('\n')}
<style>
.fly{transform:translate(505px,121px)}
@media (prefers-reduced-motion:no-preference){
  .fly{animation:pass 24s linear -13s infinite}
  @keyframes pass{
   0%{transform:translate(-50px,145px)}
   30%{transform:translate(300px,95px)}
   64%{transform:translate(696px,150px)}
   100%{transform:translate(1115px,98px)}
  }
}
</style>
<g class="fly">
<path d="M-128 13H-6" stroke="${peach}" stroke-dasharray="6 10" stroke-width="2.5"/>
<g shape-rendering="crispEdges">${plane}</g>
</g>`);
