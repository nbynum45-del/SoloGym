import { useState, useEffect, useRef } from "react";

// ─── RPG ─────────────────────────────────────────────────────────────────────
const RANKS=["E","D","C","B","A","S","National"];
const RC={E:"#9CA3AF",D:"#34D399",C:"#60A5FA",B:"#A78BFA",A:"#F472B6",S:"#FBBF24",National:"#FF4D4D"};
const RANK_THR=[0,500,1200,2500,4500,7500,12000];
const XP_EX=45,XP_WO=250,XP_DAILY=150,LVL_XP=500;
const SC={STR:"#60A5FA",VIT:"#34D399",AGI:"#F472B6",END:"#FBBF24"};
function getRank(xp){let r=0;for(let i=RANK_THR.length-1;i>=0;i--){if(xp>=RANK_THR[i]){r=i;break;}}return RANKS[r];}
function getLevel(xp){return Math.floor(xp/LVL_XP)+1;}
function getLvPct(xp){return ((xp%LVL_XP)/LVL_XP)*100;}
function getNextXP(xp){return LVL_XP-(xp%LVL_XP);}
function pad(n){return String(n).padStart(2,"0");}
function fmtTime(s){return `${pad(Math.floor(s/60))}:${pad(s%60)}`;}
const WDAYS=["SUN","MON","TUE","WED","THU","FRI","SAT"];
function todayStr(){return new Date().toDateString();}
function questGroup(name){
  const n=name.toLowerCase();
  if(n.includes("push"))return "Push";
  if(n.includes("pull"))return "Pull";
  if(n.includes("leg"))return "Legs";
  return "Other";
}

// ─── Skills ───────────────────────────────────────────────────────────────────
const SKILLS=[
  {name:"Iron Body",       stat:"STR",threshold:20,icon:"⚔️", desc:"Your strikes land with unnatural force."},
  {name:"Monarch's Might", stat:"STR",threshold:40,icon:"👑", desc:"The strength of a shadow sovereign flows through you."},
  {name:"Shadow Step",     stat:"AGI",threshold:20,icon:"💨", desc:"You move faster than the eye can follow."},
  {name:"Flash",           stat:"AGI",threshold:40,icon:"⚡", desc:"A blur. Gone before they could react."},
  {name:"Enduring Spirit", stat:"VIT",threshold:20,icon:"🛡️", desc:"Pain is a language you no longer speak."},
  {name:"Indomitable Will",stat:"VIT",threshold:40,icon:"💎", desc:"You cannot be broken. You will not stop."},
  {name:"Steelborn",       stat:"END",threshold:20,icon:"🔩", desc:"Fatigue is a distant memory."},
  {name:"Absolute Defense",stat:"END",threshold:40,icon:"🏰", desc:"Nothing gets through. Nothing ever will."},
];

// ─── Daily Quests ─────────────────────────────────────────────────────────────
const DAILY_QUESTS=[
  {name:"Dawn Training",    desc:"Complete 100 push-ups (any form, any rest)",   icon:"💪",xp:XP_DAILY},
  {name:"Endurance Run",    desc:"Walk or run 3km",                              icon:"🏃",xp:XP_DAILY},
  {name:"Iron Core",        desc:"Hold a plank for 5 total minutes",             icon:"🧱",xp:XP_DAILY},
  {name:"Leg Conditioning", desc:"200 bodyweight squats throughout the day",     icon:"🦵",xp:XP_DAILY},
  {name:"Mobility Work",    desc:"15 minutes of stretching or yoga",             icon:"🧘",xp:100},
  {name:"Shadow Steps",     desc:"Reach 10,000 steps today",                    icon:"👣",xp:200},
  {name:"Hydration Quest",  desc:"Drink 3L of water today",                     icon:"💧",xp:100},
];
function getDailyQuest(){
  const d=new Date(),start=new Date(d.getFullYear(),0,0);
  return DAILY_QUESTS[Math.floor((d-start)/86400000)%DAILY_QUESTS.length];
}

// ─── Shadow Army ──────────────────────────────────────────────────────────────
const SHADOW_NAMES=["Igris","Tusk","Iron","Tank","Beru","Greed","Kaiser","Jima","Fang King","Archon","Void","Dusk","Crimson","Frost","Phantom","Elder","Wraith","Shade","Revenant","Sovereign"];
const SHADOW_ICONS=["⚔️","🗡️","🛡️","🏹","👁️","⛓️","💀","🌑","🔮","🩸","🦇","🌑","⚡","🩻","🗿"];
function shadowName(i){return SHADOW_NAMES[i%SHADOW_NAMES.length];}
function shadowIcon(i){return SHADOW_ICONS[i%SHADOW_ICONS.length];}

// ─── User exercises ───────────────────────────────────────────────────────────
const USER_EXERCISES=[
  {name:"Smith Machine Incline Press",group:"Push",inc:2.5, label:"stack",stat:"STR",hint:"Weight on the Smith machine"},
  {name:"Machine Chest Press",        group:"Push",inc:2.5, label:"stack",stat:"STR",hint:"Stack weight on the machine"},
  {name:"Machine Shoulder Press",     group:"Push",inc:2.5, label:"stack",stat:"STR",hint:"Stack weight on the machine"},
  {name:"Lateral Shoulder Raise",     group:"Push",inc:1.25,label:"each", stat:"AGI",hint:"Weight per dumbbell"},
  {name:"Tricep Pulldown",            group:"Push",inc:1.25,label:"stack",stat:"STR",hint:"Cable stack weight"},
  {name:"Lat Pulldown",               group:"Pull",inc:2.5, label:"stack",stat:"STR",hint:"Stack weight"},
  {name:"Lat Pulldown Narrow Grip",   group:"Pull",inc:2.5, label:"stack",stat:"STR",hint:"Stack weight"},
  {name:"Seated Row",                 group:"Pull",inc:2.5, label:"stack",stat:"STR",hint:"Cable stack weight"},
  {name:"Bicep Curl EZ Bar",          group:"Pull",inc:1.25,label:"bar",  stat:"AGI",hint:"Total bar + plates weight"},
  {name:"Hammer Curls",               group:"Pull",inc:1.25,label:"each", stat:"AGI",hint:"Weight per dumbbell"},
  {name:"Leg Press",                  group:"Legs",inc:5,   label:"plates",stat:"END",hint:"Total plate weight"},
  {name:"Seated Machine Leg Curl",    group:"Legs",inc:2.5, label:"stack",stat:"AGI",hint:"Stack weight"},
  {name:"Leg Extensions",            group:"Legs",inc:2.5, label:"stack",stat:"AGI",hint:"Stack weight"},
];
const EXTRA_POOL={
  Push:["Barbell Bench Press","Dumbbell Bench Press","Incline Dumbbell Press","Decline Bench Press","Cable Fly","Dumbbell Fly","Pec Deck","Weighted Dips","Overhead Press","Dumbbell Shoulder Press","Arnold Press","Lateral Raises","Cable Lateral Raise","Front Raises","Tricep Pushdown","Overhead Tricep Extension","Skull Crushers","Close Grip Bench Press"],
  Pull:["Pull-Ups","Chin-Ups","Barbell Row","Dumbbell Row","Chest-Supported Row","T-Bar Row","Straight Arm Pulldown","Face Pulls","Rear Delt Fly","Shrugs","Dumbbell Curl","Barbell Curl","EZ Bar Curl","Incline Dumbbell Curl","Preacher Curl","Cable Curl","Reverse Curl"],
  Legs:["Barbell Squat","Front Squat","Hack Squat","Bulgarian Split Squat","Single Leg Press","Walking Lunges","Step Ups","Romanian Deadlift","Sumo Deadlift","Hip Thrust","Glute Bridge","Leg Curl","Seated Leg Curl","Leg Extension","Standing Calf Raises","Seated Calf Raises"],
};
const POOL={
  Push:[...USER_EXERCISES.filter(e=>e.group==="Push").map(e=>e.name),...EXTRA_POOL.Push],
  Pull:[...USER_EXERCISES.filter(e=>e.group==="Pull").map(e=>e.name),...EXTRA_POOL.Pull],
  Legs:[...USER_EXERCISES.filter(e=>e.group==="Legs").map(e=>e.name),"Stairmaster",...EXTRA_POOL.Legs],
};
const EX_STAT={
  ...Object.fromEntries(USER_EXERCISES.map(e=>[e.name,e.stat])),
  Stairmaster:"VIT",
  "Barbell Bench Press":"STR","Dumbbell Bench Press":"STR","Incline Dumbbell Press":"STR","Decline Bench Press":"STR","Cable Fly":"STR","Dumbbell Fly":"STR","Pec Deck":"STR","Weighted Dips":"STR","Overhead Press":"STR","Dumbbell Shoulder Press":"STR","Arnold Press":"STR","Lateral Raises":"AGI","Cable Lateral Raise":"AGI","Front Raises":"AGI","Tricep Pushdown":"STR","Overhead Tricep Extension":"STR","Skull Crushers":"STR","Close Grip Bench Press":"STR",
  "Pull-Ups":"STR","Chin-Ups":"STR","Barbell Row":"STR","Dumbbell Row":"STR","Chest-Supported Row":"STR","T-Bar Row":"STR","Straight Arm Pulldown":"STR","Face Pulls":"VIT","Rear Delt Fly":"VIT","Shrugs":"STR","Dumbbell Curl":"AGI","Barbell Curl":"AGI","EZ Bar Curl":"AGI","Incline Dumbbell Curl":"AGI","Preacher Curl":"AGI","Cable Curl":"AGI","Reverse Curl":"AGI",
  "Barbell Squat":"STR","Front Squat":"STR","Hack Squat":"STR","Bulgarian Split Squat":"STR","Single Leg Press":"END","Walking Lunges":"AGI","Step Ups":"AGI","Romanian Deadlift":"STR","Sumo Deadlift":"STR","Hip Thrust":"STR","Glute Bridge":"VIT","Leg Curl":"AGI","Seated Leg Curl":"AGI","Leg Extension":"AGI","Standing Calf Raises":"VIT","Seated Calf Raises":"VIT","Hammer Curl":"AGI",
};

function calcWeight(exName,uw,week,isHyper,unit){
  if(!uw||exName==="Stairmaster")return null;
  const base=parseFloat(uw[exName]);
  if(!base)return null;
  const meta=USER_EXERCISES.find(e=>e.name===exName);
  const inc=meta?meta.inc:2.5,label=meta?meta.label:"",u=unit==="lbs"?"lbs":"kg";
  const scaled=isHyper?Math.round(base*.72/2.5)*2.5:base;
  const final=scaled+(week-1)*inc;
  return {display:`${final}${u}`,label,next:`→ ${final+inc}${u} wk${week+1}`};
}

// ─── Quests ───────────────────────────────────────────────────────────────────
const INIT_QUESTS=[
  {id:1,name:"Push — Strength",   rank:"D",tag:"Chest · Shoulders · Triceps",hyper:false,exercises:[
    {name:"Smith Machine Incline Press",sets:4,reps:"6–8",  rest:120,stat:"STR"},
    {name:"Machine Chest Press",        sets:3,reps:"8–10", rest:90, stat:"STR"},
    {name:"Machine Shoulder Press",     sets:3,reps:"8–10", rest:90, stat:"STR"},
    {name:"Lateral Shoulder Raise",     sets:3,reps:"12–15",rest:60, stat:"AGI"},
    {name:"Tricep Pulldown",            sets:3,reps:"10–12",rest:60, stat:"STR"},
  ]},
  {id:2,name:"Push — Hypertrophy",rank:"A",tag:"High Volume · Chest · Shoulders · Triceps",hyper:true,exercises:[
    {name:"Machine Chest Press",        sets:4,reps:"10–12",rest:90, stat:"STR"},
    {name:"Smith Machine Incline Press",sets:4,reps:"12–15",rest:75, stat:"STR"},
    {name:"Machine Shoulder Press",     sets:3,reps:"10–12",rest:75, stat:"STR"},
    {name:"Lateral Shoulder Raise",     sets:4,reps:"15–20",rest:45, stat:"AGI"},
    {name:"Tricep Pulldown",            sets:4,reps:"12–15",rest:60, stat:"STR"},
  ]},
  {id:3,name:"Pull — Strength",   rank:"D",tag:"Back · Biceps",hyper:false,exercises:[
    {name:"Lat Pulldown",               sets:4,reps:"6–8",  rest:120,stat:"STR"},
    {name:"Lat Pulldown Narrow Grip",   sets:3,reps:"8–10", rest:90, stat:"STR"},
    {name:"Seated Row",                 sets:4,reps:"6–8",  rest:120,stat:"STR"},
    {name:"Bicep Curl EZ Bar",          sets:3,reps:"10–12",rest:60, stat:"AGI"},
    {name:"Hammer Curls",               sets:3,reps:"10–12",rest:60, stat:"AGI"},
  ]},
  {id:4,name:"Pull — Hypertrophy",rank:"A",tag:"High Volume · Back · Biceps",hyper:true,exercises:[
    {name:"Lat Pulldown",               sets:4,reps:"10–15",rest:75, stat:"STR"},
    {name:"Lat Pulldown Narrow Grip",   sets:4,reps:"12–15",rest:60, stat:"STR"},
    {name:"Seated Row",                 sets:4,reps:"10–15",rest:75, stat:"STR"},
    {name:"Bicep Curl EZ Bar",          sets:4,reps:"12–15",rest:60, stat:"AGI"},
    {name:"Hammer Curls",               sets:3,reps:"12–15",rest:45, stat:"AGI"},
  ]},
  {id:5,name:"Legs — Strength",   rank:"D",tag:"Quads · Hamstrings · Cardio",hyper:false,exercises:[
    {name:"Leg Press",                  sets:4,reps:"8–10", rest:120,stat:"END"},
    {name:"Seated Machine Leg Curl",    sets:3,reps:"10–12",rest:90, stat:"AGI"},
    {name:"Leg Extensions",            sets:3,reps:"10–12",rest:75, stat:"AGI"},
    {name:"Stairmaster",               sets:1,reps:"20 min",rest:0,  stat:"VIT"},
  ]},
  {id:6,name:"Legs — Hypertrophy",rank:"S",tag:"High Volume · Quads · Hamstrings · Cardio",hyper:true,exercises:[
    {name:"Leg Press",                  sets:5,reps:"12–15",rest:90, stat:"END"},
    {name:"Seated Machine Leg Curl",    sets:4,reps:"12–15",rest:75, stat:"AGI"},
    {name:"Leg Extensions",            sets:4,reps:"15–20",rest:60, stat:"AGI"},
    {name:"Stairmaster",               sets:1,reps:"25 min",rest:0,  stat:"VIT"},
  ]},
];

const NAV=[{id:"status",label:"Status",icon:"⚡"},{id:"quests",label:"Quests",icon:"⚔️"},{id:"log",label:"Log",icon:"📜"},{id:"recovery",label:"Recovery",icon:"🔮"}];
const PRESETS=[{label:"30s",val:30},{label:"45s",val:45},{label:"60s",val:60},{label:"90s",val:90},{label:"2m",val:120},{label:"3m",val:180}];

// ─── CSS ─────────────────────────────────────────────────────────────────────
const css=`
@import url('https://fonts.googleapis.com/css2?family=Rajdhani:wght@400;500;600;700&family=Orbitron:wght@700;900&family=Share+Tech+Mono&display=swap');
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}
body{font-family:'Rajdhani',sans-serif;background:#07070F;color:#E8EEFF;-webkit-font-smoothing:antialiased;}
.app{max-width:430px;min-height:100dvh;margin:0 auto;display:flex;flex-direction:column;background:#07070F;position:relative;overflow:hidden;}
.app::before{content:'';position:fixed;inset:0;max-width:430px;left:50%;transform:translateX(-50%);background-image:linear-gradient(rgba(61,139,255,.04) 1px,transparent 1px),linear-gradient(90deg,rgba(61,139,255,.04) 1px,transparent 1px);background-size:40px 40px;pointer-events:none;z-index:0;}
.stars{position:fixed;inset:0;max-width:430px;left:50%;transform:translateX(-50%);pointer-events:none;z-index:0;overflow:hidden;}
.star{position:absolute;width:2px;height:2px;background:#3D8BFF;border-radius:50%;animation:twinkle var(--dur,3s) ease-in-out infinite var(--delay,0s);opacity:0;}
@keyframes twinkle{0%,100%{opacity:0;}50%{opacity:var(--op,.6);}}
.hdr{position:relative;z-index:10;padding:48px 20px 14px;border-bottom:1px solid rgba(61,139,255,.2);background:linear-gradient(180deg,rgba(7,7,15,.97) 0%,rgba(7,7,15,.85) 100%);backdrop-filter:blur(8px);}
.sys-badge{display:inline-flex;align-items:center;gap:6px;background:rgba(61,139,255,.1);border:1px solid rgba(61,139,255,.5);border-radius:4px;padding:3px 10px;font-family:'Share Tech Mono',monospace;font-size:10px;color:#3D8BFF;letter-spacing:.12em;text-transform:uppercase;margin-bottom:8px;animation:pb 2s ease-in-out infinite;}
@keyframes pb{0%,100%{border-color:rgba(61,139,255,.3);}50%{border-color:rgba(61,139,255,.9);}}
.sys-badge::before{content:'';width:6px;height:6px;background:#3D8BFF;border-radius:50%;animation:blink 1.5s ease-in-out infinite;}
@keyframes blink{0%,100%{opacity:1;}50%{opacity:.2;}}
.hdr-title{font-family:'Orbitron',sans-serif;font-size:19px;font-weight:700;letter-spacing:.06em;text-shadow:0 0 20px rgba(61,139,255,.5);}
.hdr-title .ac{color:#3D8BFF;}
.scroll{flex:1;overflow-y:auto;padding:14px 14px 100px;position:relative;z-index:10;scrollbar-width:none;}
.scroll::-webkit-scrollbar{display:none;}
.nav{position:fixed;bottom:0;left:50%;transform:translateX(-50%);width:100%;max-width:430px;background:rgba(7,7,15,.97);backdrop-filter:blur(16px);border-top:1px solid rgba(61,139,255,.2);display:flex;padding:10px 0 20px;z-index:100;}
.nav::before{content:'';position:absolute;top:0;left:0;right:0;height:1px;background:linear-gradient(90deg,transparent,#3D8BFF,transparent);animation:nl 3s ease-in-out infinite;}
@keyframes nl{0%,100%{opacity:.3;}50%{opacity:1;}}
.nav-btn{flex:1;display:flex;flex-direction:column;align-items:center;gap:3px;background:none;border:none;cursor:pointer;padding:6px 0;}
.nav-icon{font-size:18px;}
.nav-lbl{font-size:9px;letter-spacing:.1em;font-weight:600;color:#4A5070;font-family:'Rajdhani',sans-serif;text-transform:uppercase;}
.nav-btn.active .nav-lbl{color:#3D8BFF;text-shadow:0 0 8px rgba(61,139,255,.6);}
.ndot{width:3px;height:3px;background:#3D8BFF;border-radius:50%;box-shadow:0 0 6px #3D8BFF;margin:0 auto;}
.panel{background:rgba(13,13,26,.88);border:1px solid rgba(61,139,255,.2);border-radius:4px;margin-bottom:10px;position:relative;backdrop-filter:blur(8px);}
.panel::before{content:'';position:absolute;top:-1px;left:-1px;width:10px;height:10px;border-top:2px solid #3D8BFF;border-left:2px solid #3D8BFF;pointer-events:none;}
.panel::after{content:'';position:absolute;bottom:-1px;right:-1px;width:10px;height:10px;border-bottom:2px solid #3D8BFF;border-right:2px solid #3D8BFF;pointer-events:none;}
.pi{padding:14px 16px;}
.ptitle{font-family:'Share Tech Mono',monospace;font-size:10px;letter-spacing:.14em;text-transform:uppercase;color:#3D8BFF;margin-bottom:12px;display:flex;align-items:center;gap:8px;}
.ptitle::after{content:'';flex:1;height:1px;background:linear-gradient(90deg,rgba(61,139,255,.3),transparent);}
.rbadge{display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;border-radius:3px;font-family:'Orbitron',sans-serif;font-size:12px;font-weight:900;border:1px solid currentColor;flex-shrink:0;}
.xpbg{background:rgba(255,255,255,.05);border-radius:2px;height:6px;overflow:hidden;}
.xpfill{height:100%;border-radius:2px;background:linear-gradient(90deg,#3D8BFF,#60EFFF);box-shadow:0 0 8px rgba(61,139,255,.5);transition:width .6s cubic-bezier(.4,0,.2,1);}
.sbg{background:rgba(255,255,255,.05);border-radius:2px;height:4px;overflow:hidden;}
.sfill{height:100%;border-radius:2px;transition:width .8s cubic-bezier(.4,0,.2,1);}
/* Exercise rows */
.exrow{display:flex;align-items:flex-start;gap:8px;padding:8px 0;border-bottom:1px solid rgba(255,255,255,.04);cursor:pointer;}
.exrow:last-child{border-bottom:none;}
.excheck{width:22px;height:22px;border-radius:3px;border:1px solid #4A5070;background:transparent;flex-shrink:0;display:flex;align-items:center;justify-content:center;font-size:11px;font-family:'Orbitron',sans-serif;font-weight:900;margin-top:2px;transition:all .2s;}
.excheck.done{background:#3D8BFF;border-color:#3D8BFF;box-shadow:0 0 10px rgba(61,139,255,.5);color:white;}
.exname{font-size:14px;font-weight:600;line-height:1.2;transition:color .2s;}
.exname.done{color:#4A5070;text-decoration:line-through;}
.exdetail{font-size:11px;color:#4A5070;font-family:'Share Tech Mono',monospace;margin-top:1px;}
.exw{font-family:'Share Tech Mono',monospace;font-size:12px;color:#3D8BFF;font-weight:600;white-space:nowrap;text-align:right;}
.exwn{font-family:'Share Tech Mono',monospace;font-size:9px;color:#4A5070;margin-top:1px;text-align:right;}
.exwlbl{font-family:'Share Tech Mono',monospace;font-size:8px;color:#4A5070;text-align:right;}
.stat-pill{font-family:'Share Tech Mono',monospace;font-size:9px;padding:2px 5px;border-radius:3px;border:1px solid;letter-spacing:.06em;flex-shrink:0;margin-top:3px;}
.tbtn{font-size:13px;background:none;border:none;cursor:pointer;opacity:.4;transition:opacity .15s;padding:2px;flex-shrink:0;margin-top:3px;}
.tbtn:hover{opacity:1;}
.rmbtn{width:20px;height:20px;border-radius:50%;background:rgba(255,77,109,.15);border:1px solid rgba(255,77,109,.4);color:#FF4D6D;font-size:12px;cursor:pointer;display:flex;align-items:center;justify-content:center;flex-shrink:0;margin-top:3px;transition:all .15s;}
.rmbtn:hover{background:rgba(255,77,109,.3);border-color:#FF4D6D;}
/* Set tracker */
.set-section{padding:6px 0 4px;border-top:1px solid rgba(61,139,255,.1);margin-top:4px;}
.set-row{display:flex;align-items:center;gap:6px;padding:4px 0;}
.set-num{font-family:'Share Tech Mono',monospace;font-size:9px;color:#4A5070;width:34px;letter-spacing:.06em;flex-shrink:0;}
.sinp{width:56px;background:rgba(7,7,15,.8);border:1px solid rgba(61,139,255,.2);border-radius:3px;padding:5px 6px;font-family:'Share Tech Mono',monospace;font-size:13px;color:#E8EEFF;outline:none;text-align:center;transition:border-color .15s;}
.sinp:focus{border-color:#3D8BFF;}
.rinp{width:42px;background:rgba(7,7,15,.8);border:1px solid rgba(61,139,255,.2);border-radius:3px;padding:5px 4px;font-family:'Share Tech Mono',monospace;font-size:12px;color:#E8EEFF;outline:none;text-align:center;}
.rinp:focus{border-color:#3D8BFF;}
.sx{font-family:'Share Tech Mono',monospace;font-size:11px;color:#4A5070;}
.sdone{width:26px;height:26px;border-radius:3px;border:1px solid #4A5070;background:transparent;cursor:pointer;display:flex;align-items:center;justify-content:center;font-size:11px;font-family:'Orbitron',sans-serif;font-weight:900;transition:all .2s;color:#4A5070;flex-shrink:0;}
.sdone.done{background:#3D8BFF;border-color:#3D8BFF;color:white;box-shadow:0 0 8px rgba(61,139,255,.5);}
.sdone.pr{background:#F5A623;border-color:#F5A623;color:#07070F;box-shadow:0 0 10px rgba(245,166,35,.6);}
.pr-star{font-size:9px;color:#F5A623;font-family:'Share Tech Mono',monospace;letter-spacing:.04em;margin-left:2px;flex-shrink:0;}
/* Quest cards */
.qcard{background:rgba(13,13,26,.88);border:1px solid rgba(61,139,255,.2);border-radius:4px;padding:14px;margin-bottom:10px;position:relative;transition:all .2s;overflow:visible;}
.qcard:not(.editing):hover{transform:translateY(-2px);}
.qcard.active-q{background:rgba(61,139,255,.07);}
.qname{font-family:'Orbitron',sans-serif;font-size:13px;font-weight:700;letter-spacing:.04em;}
.qtag{font-size:11px;color:#4A5070;margin-top:2px;font-family:'Share Tech Mono',monospace;}
.qex{display:flex;justify-content:space-between;align-items:center;font-size:12px;font-family:'Share Tech Mono',monospace;padding:4px 0;border-bottom:1px solid rgba(255,255,255,.03);}
.qex:last-child{border-bottom:none;}
.qex-w{color:#3D8BFF;font-size:11px;}
.qex-s{color:#4A5070;}
/* Buttons */
.btn{background:linear-gradient(135deg,#3D8BFF,#1a5fd6);color:white;border:none;border-radius:3px;padding:10px 18px;font-family:'Rajdhani',sans-serif;font-size:13px;font-weight:700;cursor:pointer;letter-spacing:.1em;text-transform:uppercase;transition:all .15s;box-shadow:0 0 12px rgba(61,139,255,.3);}
.btn:hover{opacity:.9;box-shadow:0 0 20px rgba(61,139,255,.5);transform:translateY(-1px);}
.btn:active{transform:translateY(0);}
.btn:disabled{opacity:.3;cursor:not-allowed;transform:none;}
.btn-g{background:transparent;color:#3D8BFF;border:1px solid rgba(61,139,255,.5);border-radius:3px;padding:8px 14px;font-family:'Rajdhani',sans-serif;font-size:12px;font-weight:600;cursor:pointer;letter-spacing:.08em;text-transform:uppercase;transition:all .15s;}
.btn-g:hover{background:rgba(61,139,255,.1);}
.btn-sm{padding:6px 10px;font-size:11px;}
/* Notif */
.overlay{position:fixed;inset:0;background:rgba(0,0,0,.85);z-index:999;backdrop-filter:blur(4px);}
.notif{position:fixed;top:50%;left:50%;transform:translate(-50%,-50%) scale(.8);width:306px;background:rgba(7,7,15,.99);border:1px solid #3D8BFF;border-radius:4px;z-index:1000;padding:24px 20px;text-align:center;box-shadow:0 0 60px rgba(61,139,255,.4);opacity:0;animation:ni .4s cubic-bezier(.34,1.56,.64,1) forwards;}
@keyframes ni{to{opacity:1;transform:translate(-50%,-50%) scale(1);}}
.n-lbl{font-family:'Share Tech Mono',monospace;font-size:10px;letter-spacing:.2em;color:#3D8BFF;margin-bottom:12px;text-transform:uppercase;}
.n-title{font-family:'Orbitron',sans-serif;font-size:17px;font-weight:900;margin-bottom:8px;line-height:1.2;}
.n-desc{font-size:13px;color:#4A5070;margin-bottom:14px;line-height:1.6;font-family:'Share Tech Mono',monospace;white-space:pre-line;}
.n-rew{background:rgba(61,139,255,.08);border:1px solid rgba(61,139,255,.3);border-radius:3px;padding:8px;margin-bottom:16px;font-family:'Share Tech Mono',monospace;font-size:12px;color:#3D8BFF;}
/* Week row */
.wrow{display:flex;align-items:center;justify-content:space-between;background:rgba(13,13,26,.88);border:1px solid rgba(61,139,255,.2);border-radius:4px;padding:10px 14px;margin-bottom:10px;}
.wbtn{background:rgba(61,139,255,.1);border:1px solid rgba(61,139,255,.4);border-radius:3px;color:#3D8BFF;font-family:'Orbitron',sans-serif;font-weight:700;font-size:16px;width:30px;height:30px;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:all .15s;}
.wbtn:hover{background:rgba(61,139,255,.25);}
.wbtn:disabled{opacity:.25;cursor:not-allowed;}
/* Daily quest */
.dq{background:rgba(13,13,26,.88);border:1px solid rgba(245,166,35,.35);border-radius:4px;padding:14px 16px;margin-bottom:10px;position:relative;}
.dq::before{content:'';position:absolute;top:-1px;left:-1px;width:10px;height:10px;border-top:2px solid #F5A623;border-left:2px solid #F5A623;}
.dq::after{content:'';position:absolute;bottom:-1px;right:-1px;width:10px;height:10px;border-bottom:2px solid #F5A623;border-right:2px solid #F5A623;}
.dq.done-dq{opacity:.55;}
.dq-title{font-family:'Share Tech Mono',monospace;font-size:10px;letter-spacing:.14em;text-transform:uppercase;color:#F5A623;margin-bottom:10px;display:flex;align-items:center;gap:8px;}
.dq-title::after{content:'';flex:1;height:1px;background:linear-gradient(90deg,rgba(245,166,35,.3),transparent);}
/* Skills */
.skill-chip{display:inline-flex;align-items:center;gap:5px;background:rgba(61,139,255,.08);border:1px solid rgba(61,139,255,.25);border-radius:100px;padding:4px 10px;font-family:'Share Tech Mono',monospace;font-size:10px;color:#3D8BFF;margin:3px 3px 0 0;cursor:pointer;transition:all .15s;}
.skill-chip:hover{background:rgba(61,139,255,.15);border-color:rgba(61,139,255,.5);}
.skill-locked{background:rgba(255,255,255,.02);border-color:rgba(255,255,255,.07);color:#4A5070;}
.skill-locked:hover{background:rgba(255,255,255,.04);border-color:rgba(255,255,255,.12);}
/* Shadow army */
.shadow-scroll{display:flex;gap:8px;overflow-x:auto;padding-bottom:6px;scrollbar-width:none;}
.shadow-scroll::-webkit-scrollbar{display:none;}
.shadow-card{flex-shrink:0;width:80px;background:rgba(13,13,26,.9);border:1px solid rgba(61,139,255,.2);border-radius:4px;padding:10px 6px;text-align:center;position:relative;}
.shadow-card::before{content:'';position:absolute;top:-1px;left:-1px;width:6px;height:6px;border-top:1px solid #3D8BFF;border-left:1px solid #3D8BFF;}
/* Volume bars */
.vol-bg{background:rgba(255,255,255,.05);border-radius:2px;height:8px;overflow:hidden;flex:1;}
.vol-fill{height:100%;border-radius:2px;transition:width .8s cubic-bezier(.4,0,.2,1);}
/* PR rows */
.pr-row{display:flex;justify-content:space-between;align-items:center;padding:7px 0;border-bottom:1px solid rgba(255,255,255,.04);}
.pr-row:last-child{border-bottom:none;}
/* Toasts */
.toast{position:fixed;right:16px;background:rgba(61,139,255,.12);border:1px solid rgba(61,139,255,.6);border-radius:4px;padding:7px 12px;font-family:'Share Tech Mono',monospace;font-size:12px;color:#3D8BFF;z-index:200;animation:ta 2.5s ease-in-out forwards;pointer-events:none;}
.toast-pr{background:rgba(245,166,35,.12);border-color:rgba(245,166,35,.6);color:#F5A623;}
@keyframes ta{0%{opacity:0;transform:translateX(20px);}12%{opacity:1;transform:translateX(0);}78%{opacity:1;}100%{opacity:0;}}
/* Flash */
.lflash{position:fixed;inset:0;background:rgba(61,139,255,.18);z-index:998;animation:fo .7s ease-out forwards;pointer-events:none;}
@keyframes fo{to{opacity:0;}}
/* Streak */
.streak-badge{display:inline-flex;align-items:center;gap:4px;background:rgba(245,166,35,.1);border:1px solid rgba(245,166,35,.35);border-radius:100px;padding:2px 10px;font-family:'Share Tech Mono',monospace;font-size:11px;color:#F5A623;}
/* Stat rows */
.srow{display:flex;align-items:center;gap:8px;margin-bottom:8px;}
.slbl{font-family:'Share Tech Mono',monospace;font-size:10px;letter-spacing:.08em;width:28px;flex-shrink:0;}
.sval{font-family:'Orbitron',sans-serif;font-size:11px;font-weight:700;width:30px;text-align:right;flex-shrink:0;}
/* Setup */
.setup{position:fixed;inset:0;background:#07070F;z-index:500;overflow-y:auto;display:flex;flex-direction:column;max-width:430px;left:50%;transform:translateX(-50%);}
.sinner{padding:52px 20px 48px;flex:1;}
.s-group{font-family:'Share Tech Mono',monospace;font-size:9px;letter-spacing:.18em;color:#3D8BFF;text-transform:uppercase;padding:14px 0 8px;border-bottom:1px solid rgba(61,139,255,.15);margin-bottom:10px;}
.s-row{display:flex;align-items:center;gap:10px;margin-bottom:10px;}
.s-exname{flex:1;min-width:0;}
.s-exname-text{font-size:14px;font-weight:600;color:#E8EEFF;line-height:1.2;}
.s-exname-hint{font-family:'Share Tech Mono',monospace;font-size:10px;color:#4A5070;margin-top:2px;}
.s-input-wrap{display:flex;align-items:center;gap:4px;flex-shrink:0;}
.setupinput{width:72px;background:rgba(13,13,26,.9);border:1px solid rgba(61,139,255,.3);border-radius:4px;padding:9px 10px;font-family:'Share Tech Mono',monospace;font-size:15px;color:#E8EEFF;outline:none;text-align:center;transition:border-color .15s;}
.setupinput:focus{border-color:#3D8BFF;}
.s-unit-badge{font-family:'Share Tech Mono',monospace;font-size:10px;color:#4A5070;min-width:32px;}
.s-unit-row{display:flex;gap:8px;margin-bottom:24px;}
.s-unit{flex:1;padding:10px;background:rgba(13,13,26,.9);border:1px solid rgba(61,139,255,.3);border-radius:4px;font-family:'Orbitron',sans-serif;font-size:13px;font-weight:700;color:#4A5070;cursor:pointer;transition:all .15s;letter-spacing:.08em;}
.s-unit.sel{border-color:#3D8BFF;color:#3D8BFF;background:rgba(61,139,255,.1);}
/* Add exercise sheet */
.sheet{position:fixed;bottom:0;left:50%;transform:translateX(-50%);width:100%;max-width:430px;background:#0D0D1A;border-top:1px solid #3D8BFF;border-radius:16px 16px 0 0;z-index:600;padding:20px 18px 40px;max-height:85vh;display:flex;flex-direction:column;box-shadow:0 -20px 60px rgba(61,139,255,.2);animation:su .3s ease-out;}
@keyframes su{from{transform:translateX(-50%) translateY(100%);}to{transform:translateX(-50%) translateY(0);}}
.sheet-handle{width:36px;height:4px;background:rgba(61,139,255,.4);border-radius:2px;margin:0 auto 16px;}
.ssearch{width:100%;background:rgba(7,7,15,.9);border:1px solid rgba(61,139,255,.3);border-radius:4px;padding:10px 14px;font-family:'Share Tech Mono',monospace;font-size:14px;color:#E8EEFF;outline:none;margin-bottom:14px;}
.ssearch:focus{border-color:#3D8BFF;}
.sheet-list{flex:1;overflow-y:auto;scrollbar-width:none;}
.sheet-list::-webkit-scrollbar{display:none;}
.cat-lbl{font-family:'Share Tech Mono',monospace;font-size:9px;color:#3D8BFF;letter-spacing:.14em;text-transform:uppercase;padding:8px 0 4px;}
.ex-opt{display:flex;align-items:center;justify-content:space-between;padding:10px 12px;border-radius:4px;cursor:pointer;transition:background .15s;border:1px solid transparent;margin-bottom:3px;}
.ex-opt:hover{background:rgba(61,139,255,.08);border-color:rgba(61,139,255,.2);}
.ex-opt.sel-opt{background:rgba(61,139,255,.15);border-color:rgba(61,139,255,.5);}
.ex-opt-stat{font-family:'Share Tech Mono',monospace;font-size:10px;padding:2px 6px;border-radius:3px;border:1px solid;}
.add-form{background:rgba(7,7,15,.8);border:1px solid rgba(61,139,255,.3);border-radius:4px;padding:14px;margin-top:10px;}
.form-row{display:flex;gap:8px;margin-bottom:10px;}
.form-field{flex:1;}
.flbl{font-family:'Share Tech Mono',monospace;font-size:9px;color:#3D8BFF;letter-spacing:.1em;text-transform:uppercase;margin-bottom:4px;}
.finput{width:100%;background:rgba(13,13,26,.9);border:1px solid rgba(61,139,255,.25);border-radius:3px;padding:8px 10px;font-family:'Share Tech Mono',monospace;font-size:14px;color:#E8EEFF;outline:none;text-align:center;}
.finput:focus{border-color:#3D8BFF;}
/* Timer */
.twrap{position:relative;width:220px;height:220px;margin:0 auto 20px;}
.twrap svg{transform:rotate(-90deg);}
.toverlay{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;flex-direction:column;}
.tbig{font-family:'Orbitron',sans-serif;font-size:44px;font-weight:700;text-shadow:0 0 20px rgba(61,139,255,.5);line-height:1;}
.tsub{font-family:'Share Tech Mono',monospace;font-size:10px;letter-spacing:.14em;text-transform:uppercase;margin-top:6px;}
.tpreset{background:rgba(13,13,26,.8);border:1px solid rgba(61,139,255,.2);border-radius:3px;padding:6px 14px;font-family:'Share Tech Mono',monospace;font-size:11px;cursor:pointer;color:#4A5070;transition:all .15s;}
.tpreset:hover,.tpreset.sel{border-color:#3D8BFF;color:#3D8BFF;background:rgba(61,139,255,.1);}
/* Log items */
.logitem{background:rgba(13,13,26,.88);border:1px solid rgba(61,139,255,.2);border-radius:4px;padding:14px 16px;margin-bottom:8px;position:relative;}
.logitem::before{content:'';position:absolute;top:-1px;left:-1px;width:8px;height:8px;border-top:2px solid #3D8BFF;border-left:2px solid #3D8BFF;}
.ldate{font-family:'Share Tech Mono',monospace;font-size:10px;color:#4A5070;letter-spacing:.1em;text-transform:uppercase;margin-bottom:4px;}
.lname{font-family:'Orbitron',sans-serif;font-size:14px;font-weight:700;margin-bottom:8px;letter-spacing:.04em;}
.lstats{display:flex;gap:12px;font-family:'Share Tech Mono',monospace;font-size:11px;color:#4A5070;}
.lstats strong{color:#3D8BFF;}
.empty{text-align:center;padding:40px 20px;}
.ei{font-size:36px;margin-bottom:10px;opacity:.3;}
.et{font-family:'Share Tech Mono',monospace;font-size:12px;color:#4A5070;letter-spacing:.06em;}
`;

// ─── Helpers ──────────────────────────────────────────────────────────────────
function Stars(){
  const d=useRef(Array.from({length:24},()=>({top:Math.random()*100,left:Math.random()*100,dur:2+Math.random()*4,delay:Math.random()*4,op:.2+Math.random()*.55}))).current;
  return <div className="stars">{d.map((s,i)=><div key={i} className="star" style={{top:`${s.top}%`,left:`${s.left}%`,'--dur':`${s.dur}s`,'--delay':`${-s.delay}s`,'--op':s.op}}/>)}</div>;
}

function Notif({n,close}){
  if(!n)return null;
  return <><div className="overlay" onClick={close}/>
    <div className="notif">
      <div className="n-lbl">◈ System Notification ◈</div>
      <div className="n-title" style={{color:n.color||"#E8EEFF"}}>{n.title}</div>
      <div className="n-desc">{n.desc}</div>
      {n.reward&&<div className="n-rew">+ {n.reward}</div>}
      <button className="btn" style={{width:"100%"}} onClick={close}>[ CONFIRM ]</button>
    </div></>;
}

// ─── Setup ────────────────────────────────────────────────────────────────────
function Setup({onDone,existing}){
  const [unit,setUnit]=useState(existing?.unit||"kg");
  const [weights,setWeights]=useState(()=>{
    const init={};USER_EXERCISES.forEach(e=>{init[e.name]=existing?.weights?.[e.name]??"";});return init;
  });
  const groups=["Push","Pull","Legs"];
  const byGroup=g=>USER_EXERCISES.filter(e=>e.group===g);
  const ok=USER_EXERCISES.every(e=>weights[e.name]!=="");
  function submit(){const p={};USER_EXERCISES.forEach(e=>{p[e.name]=parseFloat(weights[e.name])||0;});onDone(p,unit);}
  return (
    <div className="setup"><div className="sinner">
      <div className="sys-badge" style={{marginBottom:20}}>System Calibration</div>
      <div style={{fontFamily:"Orbitron,sans-serif",fontSize:22,fontWeight:900,marginBottom:6}}>Hunter <span style={{color:"#3D8BFF"}}>Registration</span></div>
      <div style={{fontFamily:"Share Tech Mono,monospace",fontSize:12,color:"#4A5070",marginBottom:24,lineHeight:1.6}}>Enter your current working weight for each exercise. The System tracks your progression week by week.</div>
      <div style={{marginBottom:20}}>
        <div style={{fontFamily:"Share Tech Mono,monospace",fontSize:10,color:"#3D8BFF",letterSpacing:".12em",textTransform:"uppercase",marginBottom:8}}>Unit Preference</div>
        <div className="s-unit-row">
          <button className={`s-unit ${unit==="kg"?"sel":""}`} onClick={()=>setUnit("kg")}>KG</button>
          <button className={`s-unit ${unit==="lbs"?"sel":""}`} onClick={()=>setUnit("lbs")}>LBS</button>
        </div>
      </div>
      {groups.map(g=>(
        <div key={g}>
          <div className="s-group">— {g} Day —</div>
          {byGroup(g).map(ex=>(
            <div key={ex.name} className="s-row">
              <div className="s-exname"><div className="s-exname-text">{ex.name}</div><div className="s-exname-hint">{ex.hint}</div></div>
              <div className="s-input-wrap">
                <input className="setupinput" type="number" min="0" placeholder="—" value={weights[ex.name]} onChange={e=>setWeights(w=>({...w,[ex.name]:e.target.value}))}/>
                <span className="s-unit-badge">{unit}<br/><span style={{fontSize:8}}>{ex.label}</span></span>
              </div>
            </div>
          ))}
          {g==="Legs"&&<div style={{display:"flex",alignItems:"center",gap:10,padding:"8px 0",opacity:.45}}>
            <span>🏃</span><span style={{fontFamily:"Share Tech Mono,monospace",fontSize:11,color:"#4A5070"}}>Stairmaster — cardio, no weight tracked</span>
          </div>}
        </div>
      ))}
      <div style={{marginTop:24}}>
        <button className="btn" style={{width:"100%",padding:14,fontSize:15}} onClick={submit} disabled={!ok}>◈ ENTER THE SYSTEM ◈</button>
        {!ok&&<div style={{textAlign:"center",fontFamily:"Share Tech Mono,monospace",fontSize:10,color:"#4A5070",marginTop:8}}>Fill all weights to continue</div>}
      </div>
    </div></div>
  );
}

// ─── Set Tracker ──────────────────────────────────────────────────────────────
function SetTracker({ex, defaultWeight, onAllDone, prs, onPR}){
  const defReps=ex.reps.includes("–")?ex.reps.split("–")[0]:ex.reps.replace(/\D/g,"");
  const [sets,setSets]=useState(()=>Array.from({length:ex.sets},()=>({weight:defaultWeight||"",reps:defReps,done:false,isPR:false})));

  const allDone=sets.every(s=>s.done);
  useEffect(()=>{if(allDone)onAllDone();},[allDone]);

  function updateSet(i,field,val){setSets(s=>s.map((x,j)=>j===i?{...x,[field]:val}:x));}

  function toggleSet(i){
    setSets(s=>{
      const ns=s.map((x,j)=>j===i?{...x,done:!x.done}:x);
      if(!s[i].done){
        const w=parseFloat(ns[i].weight);
        const curPR=prs[ex.name]?.weight||0;
        if(w&&w>curPR){ns[i].isPR=true;onPR(ex.name,w);}
      }
      return ns;
    });
  }

  if(ex.name==="Stairmaster"||ex.reps.includes("min")){
    return (
      <div className="set-section">
        <button className="btn" style={{width:"100%",padding:10,fontSize:12}} onClick={()=>{setSets(s=>s.map(x=>({...x,done:true})));onAllDone();}}>
          MARK COMPLETE
        </button>
      </div>
    );
  }

  return (
    <div className="set-section" onClick={e=>e.stopPropagation()}>
      {sets.map((s,i)=>(
        <div key={i} className="set-row">
          <span className="set-num">SET {i+1}</span>
          <input className="sinp" type="number" min="0" value={s.weight} onChange={e=>updateSet(i,"weight",e.target.value)} onClick={e=>e.stopPropagation()}/>
          <span className="sx">×</span>
          <input className="rinp" value={s.reps} onChange={e=>updateSet(i,"reps",e.target.value)} onClick={e=>e.stopPropagation()}/>
          <button className={`sdone ${s.done?(s.isPR?"pr":"done"):""}`} onClick={()=>toggleSet(i)}>
            {s.done?(s.isPR?"★":"✓"):""}
          </button>
          {s.isPR&&<span className="pr-star">NEW PR</span>}
        </div>
      ))}
    </div>
  );
}

// ─── Daily Quest Panel ────────────────────────────────────────────────────────
function DailyQuestPanel({daily,onComplete}){
  const dq=getDailyQuest();
  const isDone=daily.date===todayStr()&&daily.done;
  return (
    <div className={`dq ${isDone?"done-dq":""}`}>
      <div className="dq-title">Daily Quest</div>
      <div style={{display:"flex",alignItems:"flex-start",gap:12}}>
        <div style={{fontSize:28,flexShrink:0}}>{dq.icon}</div>
        <div style={{flex:1}}>
          <div style={{fontFamily:"Orbitron,sans-serif",fontSize:14,fontWeight:700,marginBottom:4,color:"#F5A623"}}>{dq.name}</div>
          <div style={{fontFamily:"Share Tech Mono,monospace",fontSize:11,color:"#4A5070",lineHeight:1.5,marginBottom:10}}>{dq.desc}</div>
          {isDone
            ? <div style={{fontFamily:"Share Tech Mono,monospace",fontSize:11,color:"#F5A623",letterSpacing:".06em"}}>✓ QUEST COMPLETE · +{dq.xp} XP</div>
            : <button className="btn" style={{fontSize:11,padding:"7px 14px",background:"linear-gradient(135deg,#F5A623,#d4880e)",boxShadow:"0 0 12px rgba(245,166,35,.3)"}} onClick={onComplete}>
                COMPLETE (+{dq.xp} XP)
              </button>
          }
        </div>
      </div>
    </div>
  );
}

// ─── Skills Panel ─────────────────────────────────────────────────────────────
function SkillsPanel({stats,unlocked}){
  const [tip,setTip]=useState(null);
  return (
    <div className="panel"><div className="pi">
      <div className="ptitle">Skills</div>
      <div style={{display:"flex",flexWrap:"wrap",gap:0}}>
        {SKILLS.map(sk=>{
          const isUnlocked=unlocked.includes(sk.name);
          return (
            <div key={sk.name} className={`skill-chip ${isUnlocked?"":"skill-locked"}`}
              onClick={()=>setTip(tip===sk.name?null:sk.name)}>
              <span>{sk.icon}</span>
              <span>{sk.name}</span>
              {!isUnlocked&&<span style={{marginLeft:2,fontSize:9,color:"#4A5070"}}>{sk.stat}{sk.threshold}</span>}
            </div>
          );
        })}
      </div>
      {tip&&(()=>{
        const sk=SKILLS.find(s=>s.name===tip);
        const isUnlocked=unlocked.includes(sk.name);
        return <div style={{marginTop:10,background:"rgba(7,7,15,.6)",border:"1px solid rgba(61,139,255,.2)",borderRadius:4,padding:"10px 12px"}}>
          <div style={{fontFamily:"Orbitron,sans-serif",fontSize:12,fontWeight:700,marginBottom:4,color:isUnlocked?"#3D8BFF":"#4A5070"}}>{sk.icon} {sk.name}</div>
          <div style={{fontFamily:"Share Tech Mono,monospace",fontSize:11,color:"#4A5070",lineHeight:1.5}}>{isUnlocked?sk.desc:`Requires ${sk.stat} ${sk.threshold} · Currently ${stats[sk.stat]}`}</div>
        </div>;
      })()}
    </div></div>
  );
}

// ─── Status Tab ───────────────────────────────────────────────────────────────
function StatusTab({xp,stats,unlockedSkills,activeQuest,setActiveQuest,setCompletedQuests,addXP,setLogs,setSetLogs,prs,setPRs,expandedEx,setExpandedEx,xpAwarded,setXPAwarded,setTab,setTimerDur,setNotifQ,lf,setLF,uw,week,setWeek,unit,onEditW,streak,daily,onDailyComplete}){
  const lv=getLevel(xp),rank=getRank(xp),rankColor=RC[rank];
  const exs=activeQuest?.exercises||[];
  const exDone=i=>setLogs[i]?.every(s=>s.done)??false;
  const allDone=exs.length>0&&exs.every((_,i)=>exDone(i));
  const doneCount=exs.filter((_,i)=>exDone(i)).length;
  const qpct=exs.length?(doneCount/exs.length)*100:0;

  function handleExDone(i){
    if(!xpAwarded.has(i)){setXPAwarded(new Set([...xpAwarded,i]));addXP(XP_EX,exs[i].stat);}
  }

  function handlePR(name,weight){
    setPRs(p=>({...p,[name]:{weight,date:new Date().toLocaleDateString()}}));
    setNotifQ(q=>[...q,{title:"NEW RECORD",color:"#F5A623",desc:`You lifted more than ever before on ${name}.`,reward:`Personal Record: ${weight}${unit}`}]);
  }

  function finish(){
    const pl=lv; addXP(XP_WO,"VIT");
    const nx=xp+XP_WO,nl=getLevel(nx);
    const d=new Date(),ds=`${WDAYS[d.getDay()]} ${d.getDate()}/${d.getMonth()+1}`;
    const totalSets=exs.reduce((a,e)=>a+e.sets,0);
    const shadowIdx=setCompletedQuests(prev=>{
      const next=[{id:Date.now(),name:activeQuest.name,rank:activeQuest.rank,date:ds,exercises:exs.length,xpGained:XP_WO+exs.length*XP_EX,week,group:questGroup(activeQuest.name),totalSets},...prev];
      return next;
    });
    const sIdx=Date.now()%SHADOW_NAMES.length;
    const sName=shadowName(sIdx),sIcon=shadowIcon(sIdx);
    setActiveQuest(null);setSetLogs([]);setExpandedEx(null);setXPAwarded(new Set());
    // Notify queue
    const notes=[];
    if(nl>pl){
      setLF(true);setTimeout(()=>setLF(false),700);
      notes.push({title:`LEVEL ${nl} ACHIEVED`,color:"#F5A623",desc:`Your power grows, Hunter.\nYou are becoming something greater.`,reward:`All Stats +2 · Rank recalculated`});
    }
    notes.push({title:"QUEST COMPLETE",color:"#3D8BFF",desc:`"${activeQuest.name}" conquered.\nA new shadow has risen.`,reward:`+${XP_WO+exs.length*XP_EX} XP · ${sIcon} ${sName} joins your army`});
    setNotifQ(q=>[...q,...notes]);
  }

  return <div>
    {/* Profile */}
    <div className="panel"><div className="pi">
      <div className="ptitle">Hunter Status</div>
      <div style={{display:"flex",alignItems:"center",gap:14,marginBottom:14}}>
        <div style={{width:52,height:52,borderRadius:4,background:"linear-gradient(135deg,rgba(61,139,255,.15),rgba(155,92,246,.15))",border:`2px solid ${rankColor}`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:22,boxShadow:`0 0 16px ${rankColor}40`}}>👤</div>
        <div style={{flex:1}}>
          <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:4}}>
            <div style={{fontFamily:"Orbitron,sans-serif",fontSize:15,fontWeight:700}}>HUNTER</div>
            {streak.count>0&&<div className="streak-badge">🔥 {streak.count}d</div>}
          </div>
          <div style={{display:"flex",alignItems:"center",gap:8}}>
            <div className="rbadge" style={{color:rankColor,borderColor:rankColor,boxShadow:`0 0 8px ${rankColor}50`,fontSize:11}}>{rank}</div>
            <div style={{fontFamily:"Share Tech Mono,monospace",fontSize:11,color:"#4A5070"}}>LV.{lv} · {xp.toLocaleString()} XP</div>
          </div>
        </div>
        <button className="btn-g btn-sm" onClick={onEditW}>WEIGHTS</button>
      </div>
      <div style={{display:"flex",justifyContent:"space-between",marginBottom:4}}>
        <span style={{fontFamily:"Share Tech Mono,monospace",fontSize:10,color:"#3D8BFF"}}>EXP</span>
        <span style={{fontFamily:"Share Tech Mono,monospace",fontSize:10,color:"#4A5070"}}>{getNextXP(xp)} to next level</span>
      </div>
      <div className="xpbg"><div className="xpfill" style={{width:`${getLvPct(xp)}%`}}/></div>
    </div></div>

    {/* Week selector */}
    <div className="wrow">
      <button className="wbtn" onClick={()=>setWeek(w=>Math.max(1,w-1))} disabled={week<=1}>−</button>
      <div style={{textAlign:"center"}}>
        <div style={{fontFamily:"Orbitron,sans-serif",fontSize:14,fontWeight:700}}>WEEK {week}</div>
        <div style={{fontFamily:"Share Tech Mono,monospace",fontSize:10,color:"#4A5070",marginTop:2}}>Progressive overload active</div>
      </div>
      <button className="wbtn" onClick={()=>setWeek(w=>w+1)}>+</button>
    </div>

    {/* Daily Quest */}
    <DailyQuestPanel daily={daily} onComplete={onDailyComplete}/>

    {/* Attributes */}
    <div className="panel"><div className="pi">
      <div className="ptitle">Attributes</div>
      {Object.keys(stats).map(k=>(
        <div key={k} className="srow">
          <span className="slbl" style={{color:SC[k]}}>{k}</span>
          <div style={{flex:1}}><div className="sbg"><div className="sfill" style={{width:`${Math.min(stats[k],200)/2}%`,background:SC[k],boxShadow:`0 0 6px ${SC[k]}70`}}/></div></div>
          <span className="sval" style={{color:SC[k]}}>{stats[k]}</span>
        </div>
      ))}
    </div></div>

    {/* Skills */}
    <SkillsPanel stats={stats} unlocked={unlockedSkills}/>

    {/* Active quest */}
    {!activeQuest?(
      <div className="panel"><div className="pi">
        <div className="empty"><div className="ei">⚔️</div>
          <div className="et" style={{marginBottom:4}}>NO ACTIVE QUEST</div>
          <div className="et" style={{fontSize:11,marginBottom:20}}>Select a quest from the board, Hunter</div>
          <button className="btn" onClick={()=>setTab("quests")}>QUEST BOARD →</button>
        </div>
      </div></div>
    ):(
      <div className="panel"><div className="pi">
        <div className="ptitle">Active Quest · Week {week}</div>
        <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:10}}>
          <div className="rbadge" style={{color:RC[activeQuest.rank],borderColor:RC[activeQuest.rank],boxShadow:`0 0 8px ${RC[activeQuest.rank]}40`}}>{activeQuest.rank}</div>
          <div style={{flex:1,fontFamily:"Orbitron,sans-serif",fontSize:13,fontWeight:700}}>{activeQuest.name}</div>
          <button className="btn-g btn-sm" onClick={()=>{setActiveQuest(null);setSetLogs([]);setExpandedEx(null);setXPAwarded(new Set());}}>QUIT</button>
        </div>
        <div style={{display:"flex",justifyContent:"space-between",fontFamily:"Share Tech Mono,monospace",fontSize:10,color:"#4A5070",marginBottom:4}}>
          <span>Progress</span><span>{doneCount}/{exs.length}</span>
        </div>
        <div className="xpbg" style={{marginBottom:12}}>
          <div className="xpfill" style={{width:`${qpct}%`,background:"linear-gradient(90deg,#9B5CF6,#3D8BFF)"}}/>
        </div>
        {exs.map((ex,i)=>{
          const done=exDone(i),expanded=expandedEx===i;
          const wt=calcWeight(ex.name,uw,week,activeQuest.hyper,unit);
          return (
            <div key={i}>
              <div className="exrow" onClick={()=>setExpandedEx(expanded?null:i)}>
                <div className={`excheck ${done?"done":""}`}>{done?"✓":""}</div>
                <div style={{flex:1,minWidth:0}}>
                  <div className={`exname ${done?"done":""}`}>{ex.name}</div>
                  <div className="exdetail">{ex.sets}×{ex.reps} {expanded?"▲":"▼"}</div>
                </div>
                {wt&&<div style={{textAlign:"right",flexShrink:0,minWidth:58}}>
                  <div className="exw">{wt.display}</div>
                  {wt.label&&<div className="exwlbl">{wt.label}</div>}
                  <div className="exwn">{wt.next}</div>
                </div>}
                <span className="stat-pill" style={{color:SC[ex.stat],borderColor:`${SC[ex.stat]}40`,background:`${SC[ex.stat]}10`}}>{ex.stat}</span>
                {ex.rest>0&&<button className="tbtn" onClick={e=>{e.stopPropagation();setTimerDur(ex.rest);setTab("recovery");}}>⏱</button>}
              </div>
              {expanded&&setLogs[i]&&(
                <SetTracker ex={ex} defaultWeight={wt?wt.display.replace(/[^0-9.]/g,""):""}
                  onAllDone={()=>handleExDone(i)} prs={prs} onPR={handlePR}/>
              )}
            </div>
          );
        })}
        {allDone&&<div style={{marginTop:12}}><button className="btn" style={{width:"100%"}} onClick={finish}>◈ COMPLETE QUEST ◈</button></div>}
      </div></div>
    )}
  </div>;
}

// ─── Quests Tab ───────────────────────────────────────────────────────────────
function QuestsTab({quests,setQuests,activeQuest,setActiveQuest,setSetLogs,setExpandedEx,setXPAwarded,setChecked,uw,week,unit}){
  const [editId,setEditId]=useState(null);
  const [addTo,setAddTo]=useState(null);
  const [userWeights,setUserWeights]=useState(uw||{});
  function removeEx(qid,idx){setQuests(qs=>qs.map(q=>q.id===qid?{...q,exercises:q.exercises.filter((_,i)=>i!==idx)}:q));}
  function addEx(qid,ex){setQuests(qs=>qs.map(q=>q.id===qid?{...q,exercises:[...q.exercises,ex]}:q));}
  function startQuest(q){
    const logs=q.exercises.map(ex=>Array.from({length:ex.sets},()=>({weight:"",reps:"",done:false,isPR:false})));
    setSetLogs(logs);setActiveQuest(q);setExpandedEx(null);setXPAwarded(new Set());
  }
  return <div>
    {addTo&&<AddExSheet questId={addTo.id} isHyper={addTo.hyper} onAdd={addEx} onClose={()=>setAddTo(null)} uw={userWeights} setUW={setUserWeights}/>}
    <div style={{fontFamily:"Share Tech Mono,monospace",fontSize:11,color:"#4A5070",letterSpacing:".08em",marginBottom:14}}>▶ SELECT YOUR QUEST · WEEK {week}</div>
    {quests.map(q=>{
      const rc=RC[q.rank],isActive=activeQuest?.id===q.id,isEditing=editId===q.id;
      return (
        <div key={q.id} className={`qcard ${isActive?"active-q":""} ${isEditing?"editing":""}`}
          style={{borderColor:isActive?rc:isEditing?"rgba(61,139,255,.5)":"rgba(61,139,255,.2)"}}>
          <div style={{position:"absolute",top:-1,left:-1,width:8,height:8,borderTop:`2px solid ${rc}`,borderLeft:`2px solid ${rc}`}}/>
          <div style={{position:"absolute",bottom:-1,right:-1,width:8,height:8,borderBottom:`2px solid ${rc}`,borderRight:`2px solid ${rc}`}}/>
          <div style={{display:"flex",alignItems:"flex-start",gap:10,marginBottom:10}}>
            <div className="rbadge" style={{color:rc,borderColor:rc,boxShadow:`0 0 8px ${rc}40`}}>{q.rank}</div>
            <div style={{flex:1}}><div className="qname" style={{color:rc}}>{q.name}</div><div className="qtag">{q.tag}</div></div>
            <button className="btn-g btn-sm" style={{borderColor:isEditing?"#FF4D6D":"rgba(61,139,255,.5)",color:isEditing?"#FF4D6D":"#3D8BFF"}} onClick={()=>setEditId(isEditing?null:q.id)}>{isEditing?"DONE":"EDIT"}</button>
          </div>
          <div style={{marginBottom:10}}>
            {q.exercises.map((ex,i)=>{
              const w=calcWeight(ex.name,uw,week,q.hyper,unit);
              return <div key={i} className="qex">
                <span>{ex.name}</span>
                <div style={{display:"flex",gap:8,alignItems:"center"}}>
                  {w&&<span className="qex-w">{w.display}</span>}
                  <span className="qex-s">{ex.sets}×{ex.reps}</span>
                  {isEditing&&<button className="rmbtn" onClick={()=>removeEx(q.id,i)}>×</button>}
                </div>
              </div>;
            })}
          </div>
          {isEditing&&<button className="btn-g" style={{width:"100%",marginBottom:10,fontSize:12}} onClick={()=>setAddTo(q)}>+ ADD EXERCISE</button>}
          {q.hyper&&!isEditing&&<div style={{fontFamily:"Share Tech Mono,monospace",fontSize:9,color:"#F472B6",marginBottom:10}}>◈ HYPERTROPHY · weights auto-scaled ~72% for high-rep range</div>}
          {!isEditing&&<div style={{display:"flex",justifyContent:"flex-end"}}>
            <button className="btn" style={{fontSize:11,padding:"7px 14px",boxShadow:`0 0 12px ${rc}30`}} onClick={()=>startQuest(q)}>
              {isActive?"▸ ACTIVE":"▸ START QUEST"}
            </button>
          </div>}
        </div>
      );
    })}
  </div>;
}

// ─── Add Exercise Sheet ───────────────────────────────────────────────────────
function AddExSheet({questId,isHyper,onAdd,onClose,uw,setUW}){
  const [search,setSearch]=useState("");
  const [sel,setSel]=useState(null);
  const [custom,setCustom]=useState("");
  const [sets,setSets]=useState("3");
  const [reps,setReps]=useState(isHyper?"12–15":"8–10");
  const [rest,setRest]=useState(isHyper?"60":"90");
  const [cw,setCW]=useState("");
  const q=search.toLowerCase();
  const filtered=Object.entries(POOL).map(([cat,exs])=>({cat,exs:exs.filter(e=>e.toLowerCase().includes(q))})).filter(({exs})=>exs.length>0);
  const selName=sel==="__custom__"?custom.trim():sel;
  const needsWeight=selName&&!uw?.[selName]&&selName!=="Stairmaster";
  function submit(){
    if(!selName)return;
    if(needsWeight&&cw)setUW(p=>({...p,[selName]:parseFloat(cw)||0}));
    onAdd(questId,{name:selName,sets:parseInt(sets)||3,reps,rest:parseInt(rest)||60,stat:EX_STAT[selName]||"STR"});
    onClose();
  }
  return <>
    <div className="overlay" onClick={onClose}/>
    <div className="sheet">
      <div className="sheet-handle"/>
      <div style={{fontFamily:"Orbitron,sans-serif",fontSize:15,fontWeight:700,marginBottom:14,color:"#3D8BFF"}}>ADD EXERCISE</div>
      <input className="ssearch" placeholder="Search exercises..." value={search} onChange={e=>setSearch(e.target.value)} autoFocus/>
      <div className="sheet-list">
        {filtered.map(({cat,exs})=>(
          <div key={cat}>
            <div className="cat-lbl">{cat}</div>
            {exs.map(e=>{const s=EX_STAT[e]||"STR";const isUser=USER_EXERCISES.some(u=>u.name===e);
              return <div key={e} className={`ex-opt ${sel===e?"sel-opt":""}`} onClick={()=>setSel(e)}>
                <span style={{fontSize:14,fontWeight:600}}>{e}{isUser&&<span style={{color:"#3D8BFF",fontSize:10,marginLeft:6}}>★</span>}</span>
                <span className="ex-opt-stat" style={{color:SC[s],borderColor:`${SC[s]}50`,background:`${SC[s]}10`}}>{s}</span>
              </div>;
            })}
          </div>
        ))}
        <div><div className="cat-lbl">Custom</div>
          <div className={`ex-opt ${sel==="__custom__"?"sel-opt":""}`} onClick={()=>setSel("__custom__")}>
            <span style={{fontSize:14,fontWeight:600}}>✦ Type a custom exercise...</span>
          </div>
        </div>
      </div>
      {sel&&<div className="add-form">
        {sel==="__custom__"&&<div style={{marginBottom:10}}><div className="flbl">Exercise Name</div><input className="finput" style={{textAlign:"left"}} placeholder="e.g. Cable Crunch" value={custom} onChange={e=>setCustom(e.target.value)}/></div>}
        <div className="form-row">
          <div className="form-field"><div className="flbl">Sets</div><input className="finput" type="number" min="1" value={sets} onChange={e=>setSets(e.target.value)}/></div>
          <div className="form-field"><div className="flbl">Reps</div><input className="finput" value={reps} onChange={e=>setReps(e.target.value)}/></div>
          <div className="form-field"><div className="flbl">Rest (s)</div><input className="finput" type="number" min="0" value={rest} onChange={e=>setRest(e.target.value)}/></div>
        </div>
        {needsWeight&&selName&&<div style={{marginBottom:10}}><div className="flbl">Your Working Weight</div><input className="finput" type="number" min="0" placeholder="e.g. 40" value={cw} onChange={e=>setCW(e.target.value)} style={{textAlign:"left"}}/></div>}
        <button className="btn" style={{width:"100%"}} onClick={submit} disabled={!selName||(sel==="__custom__"&&!custom.trim())}>◈ ADD TO QUEST</button>
      </div>}
    </div>
  </>;
}

// ─── Log Tab ──────────────────────────────────────────────────────────────────
function LogTab({cq,xp,prs,streak}){
  const rank=getRank(xp),lv=getLevel(xp),rc=RC[rank];

  // Weekly volume: last 7 days
  const weekAgo=Date.now()-7*86400000;
  const weeklyQ=cq.filter(q=>q.id>weekAgo);
  const volMax=Math.max(1,...["Push","Pull","Legs"].map(g=>weeklyQ.filter(q=>q.group===g).reduce((a,q)=>a+q.totalSets,0)));
  const volData=["Push","Pull","Legs"].map(g=>({
    g,sets:weeklyQ.filter(q=>q.group===g).reduce((a,q)=>a+q.totalSets,0),
    color:g==="Push"?"#60A5FA":g==="Pull"?"#F472B6":"#34D399",
  }));

  const prEntries=Object.entries(prs);

  return <div>
    {/* Summary */}
    <div className="panel"><div className="pi">
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
        <div><div style={{fontFamily:"Share Tech Mono,monospace",fontSize:10,color:"#4A5070",marginBottom:4}}>QUESTS DONE</div>
          <div style={{fontFamily:"Orbitron,sans-serif",fontSize:28,fontWeight:900,color:rc,textShadow:`0 0 16px ${rc}50`}}>{cq.length}</div></div>
        <div style={{textAlign:"center"}}>
          <div style={{fontFamily:"Share Tech Mono,monospace",fontSize:10,color:"#4A5070",marginBottom:4}}>STREAK</div>
          <div style={{fontFamily:"Orbitron,sans-serif",fontSize:28,fontWeight:900,color:"#F5A623",textShadow:"0 0 16px rgba(245,166,35,.5)"}}>{streak.count}🔥</div>
        </div>
        <div style={{textAlign:"right"}}><div style={{fontFamily:"Share Tech Mono,monospace",fontSize:10,color:"#4A5070",marginBottom:4}}>RANK · LV</div>
          <div style={{fontFamily:"Orbitron,sans-serif",fontSize:28,fontWeight:900,color:rc,textShadow:`0 0 16px ${rc}50`}}>{rank}·{lv}</div></div>
      </div>
    </div></div>

    {/* Weekly Volume */}
    <div className="panel"><div className="pi">
      <div className="ptitle">Weekly Volume</div>
      {volData.map(v=>(
        <div key={v.g} style={{marginBottom:10}}>
          <div style={{display:"flex",justifyContent:"space-between",marginBottom:4}}>
            <span style={{fontFamily:"Share Tech Mono,monospace",fontSize:11,color:"#E8EEFF",fontWeight:600}}>{v.g}</span>
            <span style={{fontFamily:"Share Tech Mono,monospace",fontSize:11,color:v.color}}>{v.sets} sets</span>
          </div>
          <div className="vol-bg"><div className="vol-fill" style={{width:`${(v.sets/volMax)*100}%`,background:v.color,boxShadow:`0 0 6px ${v.color}70`}}/></div>
        </div>
      ))}
      {weeklyQ.length===0&&<div className="et" style={{padding:"8px 0"}}>No quests completed this week</div>}
    </div></div>

    {/* Personal Records */}
    {prEntries.length>0&&<div className="panel"><div className="pi">
      <div className="ptitle">Personal Records</div>
      {prEntries.map(([name,pr])=>(
        <div key={name} className="pr-row">
          <div>
            <div style={{fontSize:13,fontWeight:600}}>{name}</div>
            <div style={{fontFamily:"Share Tech Mono,monospace",fontSize:10,color:"#4A5070",marginTop:1}}>{pr.date}</div>
          </div>
          <div style={{fontFamily:"Orbitron,sans-serif",fontSize:16,fontWeight:700,color:"#F5A623",textShadow:"0 0 8px rgba(245,166,35,.4)"}}>
            ★ {pr.weight}{unit}
          </div>
        </div>
      ))}
    </div></div>}

    {/* Shadow Army */}
    {cq.length>0&&<div className="panel"><div className="pi">
      <div className="ptitle">Shadow Army · {cq.length} Raised</div>
      <div className="shadow-scroll">
        {cq.map((q,i)=>{
          const rc2=RC[q.rank];
          return (
            <div key={q.id} className="shadow-card">
              <div style={{fontSize:22,marginBottom:4}}>{shadowIcon(i)}</div>
              <div style={{fontFamily:"Orbitron,sans-serif",fontSize:10,fontWeight:700,color:"#3D8BFF",marginBottom:4,lineHeight:1.1}}>{shadowName(i)}</div>
              <div className="rbadge" style={{color:rc2,borderColor:rc2,fontSize:9,width:20,height:20,margin:"0 auto 4px"}}>{q.rank}</div>
              <div style={{fontFamily:"Share Tech Mono,monospace",fontSize:8,color:"#4A5070"}}>{q.date}</div>
            </div>
          );
        })}
      </div>
    </div></div>}

    {/* Battle log */}
    {cq.length>0&&<>
      <div style={{fontFamily:"Share Tech Mono,monospace",fontSize:10,color:"#4A5070",letterSpacing:".1em",marginBottom:8}}>— BATTLE LOG —</div>
      {cq.map(q=>{const rc2=RC[q.rank];return <div key={q.id} className="logitem">
        <div className="ldate">{q.date}{q.week?` · WK ${q.week}`:""}</div>
        <div className="lname" style={{color:rc2}}>{q.name}</div>
        <div className="lstats"><span><strong>{q.exercises}</strong> exercises</span><span><strong>{q.totalSets}</strong> sets</span><span><strong>+{q.xpGained}</strong> XP</span><div className="rbadge" style={{color:rc2,borderColor:rc2,fontSize:9,width:20,height:20}}>{q.rank}</div></div>
      </div>;})}
    </>}
    {cq.length===0&&<div className="empty" style={{paddingTop:60}}><div className="ei">📜</div><div className="et" style={{marginBottom:4}}>NO QUESTS COMPLETED</div><div className="et" style={{fontSize:11}}>Your legend has yet to be written</div></div>}
  </div>;
}

// ─── Recovery Tab ─────────────────────────────────────────────────────────────
function RecoveryTab({init}){
  const [dur,setDur]=useState(init||60);
  const [left,setLeft]=useState(init||60);
  const [run,setRun]=useState(false);
  const [done,setDone]=useState(false);
  const ref=useRef();
  useEffect(()=>{if(init){setDur(init);setLeft(init);setRun(true);setDone(false);}},[init]);
  useEffect(()=>{if(run){ref.current=setInterval(()=>setLeft(t=>{if(t<=1){clearInterval(ref.current);setRun(false);setDone(true);return 0;}return t-1;}),1000);}else clearInterval(ref.current);return ()=>clearInterval(ref.current);},[run]);
  function sel(v){setDur(v);setLeft(v);setRun(false);setDone(false);}
  function tog(){if(done){setLeft(dur);setDone(false);setRun(true);}else setRun(r=>!r);}
  const R=88,circ=2*Math.PI*R,dash=circ*(left/dur);
  const stroke=done?"#FF4D6D":run?"#3D8BFF":"#9B5CF6";
  return <div>
    <div style={{fontFamily:"Share Tech Mono,monospace",fontSize:11,color:"#4A5070",letterSpacing:".08em",marginBottom:20}}>▶ RECOVERY PROTOCOL — REST BETWEEN SETS</div>
    <div style={{display:"flex",gap:8,justifyContent:"center",flexWrap:"wrap",marginBottom:20}}>
      {PRESETS.map(p=><button key={p.val} className={`tpreset ${dur===p.val?"sel":""}`} onClick={()=>sel(p.val)}>{p.label}</button>)}
    </div>
    <div className="panel"><div className="pi" style={{display:"flex",flexDirection:"column",alignItems:"center"}}>
      <div className="twrap">
        <svg width="220" height="220" viewBox="0 0 220 220">
          <circle cx="110" cy="110" r={R} fill="none" stroke="rgba(255,255,255,.04)" strokeWidth="10"/>
          <circle cx="110" cy="110" r={R} fill="none" stroke="rgba(61,139,255,.08)" strokeWidth="10"/>
          <circle cx="110" cy="110" r={R} fill="none" stroke={stroke} strokeWidth="10" strokeLinecap="round" strokeDasharray={`${dash} ${circ}`} style={{filter:`drop-shadow(0 0 8px ${stroke})`,transition:"stroke-dasharray .8s linear,stroke .3s"}}/>
        </svg>
        <div className="toverlay">
          <div className="tbig" style={{color:done?"#FF4D6D":"#E8EEFF"}}>{fmtTime(left)}</div>
          <div className="tsub" style={{color:done?"#FF4D6D":run?"#3D8BFF":"#4A5070"}}>{done?"COMPLETE":run?"RECOVERING":"STANDBY"}</div>
        </div>
      </div>
      <div style={{display:"flex",gap:10}}>
        <button className="btn-g" onClick={()=>{setRun(false);setDone(false);setLeft(dur);}}>RESET</button>
        <button className="btn" style={{minWidth:110}} onClick={tog}>{done?"RESTART":run?"PAUSE":"START"}</button>
      </div>
      {done&&<div style={{marginTop:18,fontFamily:"Share Tech Mono,monospace",fontSize:12,color:"#3D8BFF",textAlign:"center"}}>◈ RECOVERY COMPLETE — RESUME TRAINING ◈</div>}
    </div></div>
  </div>;
}

// ─── App ──────────────────────────────────────────────────────────────────────
export default function SoloGym(){
  const [tab,setTab]           = useState("status");
  const [xp,setXP]             = useState(0);
  const [stats,setStats]       = useState({STR:10,VIT:10,AGI:10,END:10});
  const [unlockedSkills,setUS] = useState([]);
  const [quests,setQuests]     = useState(()=>INIT_QUESTS.map(q=>({...q,exercises:[...q.exercises]})));
  const [activeQuest,setAQ]    = useState(null);
  const [completedQuests,setCQ]= useState([]);
  const [setLogs,setSetLogs]   = useState([]);
  const [expandedEx,setExpEx]  = useState(null);
  const [xpAwarded,setXPA]     = useState(new Set());
  const [prs,setPRs]           = useState({});
  const [streak,setStreak]     = useState({count:0,lastDate:""});
  const [daily,setDaily]       = useState({date:"",done:false});
  const [timerDur,setTimerDur] = useState(null);
  const [notifQueue,setNQ]     = useState([]);
  const [notif,setNotif]       = useState(null);
  const [lf,setLF]             = useState(false);
  const [toasts,setToasts]     = useState([]);
  const [week,setWeek]         = useState(1);
  const [userWeights,setUW]    = useState(null);
  const [unit,setUnit]         = useState("kg");
  const [showSetup,setShowSetup]= useState(false);

  // Process notif queue
  useEffect(()=>{
    if(!notif&&notifQueue.length>0){
      setNotif(notifQueue[0]);
      setNQ(q=>q.slice(1));
    }
  },[notif,notifQueue]);

  function closeNotif(){setNotif(null);}

  function addXP(amount,stat){
    setXP(x=>{
      const nx=x+amount;
      const pl=getLevel(x),nl=getLevel(nx);
      if(nl>pl){setLF(true);setTimeout(()=>setLF(false),700);}
      return nx;
    });
    if(stat){
      setStats(s=>{
        const ns={...s,[stat]:s[stat]+1};
        // Check skill unlocks
        SKILLS.forEach(sk=>{
          if(ns[sk.stat]>=sk.threshold&&!unlockedSkills.includes(sk.name)){
            setUS(u=>[...u,sk.name]);
            setNQ(q=>[...q,{title:`SKILL UNLOCKED`,color:"#9B5CF6",desc:`${sk.icon} ${sk.name}\n${sk.desc}`,reward:`New passive ability acquired`}]);
          }
        });
        return ns;
      });
    }
    const id=Date.now()+Math.random();
    setToasts(t=>[...t,{id,amount,stat}]);
    setTimeout(()=>setToasts(t=>t.filter(x=>x.id!==id)),2500);
  }

  // When quest is fully done, update streak
  function handleSetAQ(q){
    setAQ(q);
    if(!q){
      // Check streak when quest completed
      const today=todayStr(),yesterday=new Date(Date.now()-86400000).toDateString();
      setStreak(s=>{
        if(s.lastDate===today)return s;
        if(s.lastDate===yesterday)return {count:s.count+1,lastDate:today};
        return {count:1,lastDate:today};
      });
    }
  }

  function handleDailyComplete(){
    const dq=getDailyQuest();
    setDaily({date:todayStr(),done:true});
    addXP(dq.xp,"VIT");
    setNQ(q=>[...q,{title:"DAILY QUEST COMPLETE",color:"#F5A623",desc:`Discipline rewarded, Hunter.\nThe System is watching your progress.`,reward:`+${dq.xp} XP`}]);
  }

  function handleSetupDone(w,u){setUW(w);setUnit(u);setShowSetup(false);}

  const titles={
    status:<>HUNTER <span className="ac">STATUS</span></>,
    quests:<>QUEST <span className="ac">BOARD</span></>,
    log:<>BATTLE <span className="ac">LOG</span></>,
    recovery:<>RECOVERY <span className="ac">PROTOCOL</span></>,
  };

  return <>
    <style>{css}</style>
    <div className="app">
      <Stars/>
      {lf&&<div className="lflash"/>}

      {/* Toasts */}
      {toasts.map((t,i)=>(
        <div key={t.id} className="toast" style={{top:`${80+i*42}px`}}>+{t.amount} XP{t.stat?` · ${t.stat} ↑`:""}</div>
      ))}

      <Notif n={notif} close={closeNotif}/>
      {(!userWeights&&!showSetup||showSetup)&&<Setup onDone={handleSetupDone} existing={showSetup?{weights:userWeights,unit}:null}/>}

      <div className="hdr">
        <div className="sys-badge">System Online</div>
        <div className="hdr-title">{titles[tab]}</div>
      </div>

      <div className="scroll">
        {tab==="status"&&<StatusTab
          xp={xp} stats={stats} unlockedSkills={unlockedSkills}
          activeQuest={activeQuest} setActiveQuest={handleSetAQ}
          setCompletedQuests={(fn)=>{
            setCQ(prev=>{
              const next=typeof fn==="function"?fn(prev):fn;
              // Update streak when quest added
              const today=todayStr(),yesterday=new Date(Date.now()-86400000).toDateString();
              setStreak(s=>{
                if(s.lastDate===today)return s;
                if(s.lastDate===yesterday)return {count:s.count+1,lastDate:today};
                return {count:1,lastDate:today};
              });
              return next;
            });
          }}
          addXP={addXP}
          setLogs={setLogs} setSetLogs={setSetLogs}
          prs={prs} setPRs={setPRs}
          expandedEx={expandedEx} setExpandedEx={setExpEx}
          xpAwarded={xpAwarded} setXPAwarded={setXPA}
          setTab={setTab} setTimerDur={v=>{setTimerDur(v);setTab("recovery");}}
          setNotifQ={setNQ} lf={lf} setLF={setLF}
          uw={userWeights} week={week} setWeek={setWeek} unit={unit}
          onEditW={()=>setShowSetup(true)}
          streak={streak} daily={daily} onDailyComplete={handleDailyComplete}/>}

        {tab==="quests"&&<QuestsTab
          quests={quests} setQuests={setQuests}
          activeQuest={activeQuest} setActiveQuest={setAQ}
          setSetLogs={setSetLogs} setExpandedEx={setExpEx} setXPAwarded={setXPA}
          setChecked={()=>{}}
          uw={userWeights} week={week} unit={unit}/>}

        {tab==="log"&&<LogTab cq={completedQuests} xp={xp} prs={prs} streak={streak}/>}

        {tab==="recovery"&&<RecoveryTab key={timerDur} init={timerDur}/>}
      </div>

      <nav className="nav">
        {NAV.map(n=><button key={n.id} className={`nav-btn ${tab===n.id?"active":""}`} onClick={()=>setTab(n.id)}>
          <span className="nav-icon">{n.icon}</span>
          <span className="nav-lbl">{n.label}</span>
          {tab===n.id&&<div className="ndot"/>}
        </button>)}
      </nav>
    </div>
  </>;
}
