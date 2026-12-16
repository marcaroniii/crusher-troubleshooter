// Crusher knowledge: symptoms, causes, checks, guided questions.
// Edit here to add Dad's war stories; app.js does the rest.
window.KB = {
 tool:"Crusher", id:"ct", calNoun:"crusher",
 report:"CRUSHER TROUBLESHOOTING REPORT",
 sitePh:"Pit or customer", unitPh:"Crusher number", stateLabel:"Crusher drive right now",
 states:[["running","Running"],["stopped","Stopped"],["tripped","Tripped"]],
 readingsHint:"From the monitor screen or a gauge. Leave blank what you don't know. Trend matters as much as the number.",
 footnote:"Diagnosis rules are general cone-crusher experience, not a manufacturer's manual. Lock out before working on anything.",
 calTitle:"Calibrate for this crusher", calNamePh:"e.g. Pit 3 cone",
 calIntro:"Read these off the monitor's setup screens and the motor nameplate. Results then match this crusher instead of typical ranges. Saved on this phone; make one per crusher you work on.",
 route:"area",
 SYM:{
  lube_pres_zero:["Lube pressure at or near zero","readings"],
  lube_pres_low:["Lube pressure below normal","readings"],
  lube_pres_high:["Lube pressure above normal","readings"],
  lube_pres_fast_drop:["Lube pressure dropped fast (seconds)","readings"],
  lube_pres_slow_drop:["Lube pressure drifting down (minutes to days)","readings"],
  lube_temp_high:["Lube oil temperature high","readings"],
  lube_temp_low:["Lube oil temperature low (cold)","readings"],
  lube_temp_rising:["Lube oil temperature climbing","readings"],
  tramp_spike:["Tramp release pressure spiked","readings"],
  tramp_low:["Tramp release pressure low","readings"],
  tramp_falling:["Tramp release pressure bleeding down","readings"],
  lock_low:["Thread lock pressure low","readings"],
  lock_falling:["Thread lock pressure bleeding down","readings"],
  hyd_temp_high:["Hydraulic oil temperature high","readings"],
  amps_high:["Drive amps above full load","readings"],
  amps_idle:["Drive amps near no-load while running","readings"],
  amps_imbalance:["Motor 1 and motor 2 amps differ","readings"],
  sensor_fault:["Monitor shows a sensor FAULT","monitor"],
  reading_dead:["One reading stuck at zero or full scale, others look fine","monitor"],
  comms_lost:["Monitor shows comms error / all readings frozen","monitor"],
  no_alarm:["Something is wrong but the monitor isn't alarming","monitor"],
  horn_repeat:["Horn keeps coming back after acknowledge","monitor"],
  oil_milky:["Oil milky or foamy in the tank","eyes"],
  oil_dark:["Oil dark, smells burnt, or metal on the magnetic plug","eyes"],
  pump_noise:["Lube pump noisy or cavitating","eyes"],
  bowl_moving:["Bowl / adjustment ring moving or setting drifting","eyes"],
  oil_leak:["Visible oil leak","eyes"],
  fan_stopped:["Cooler fan not turning","eyes"],
},
 GROUPS:{readings:"From your readings",monitor:"On the monitor",eyes:"Eyes, ears and nose"},
 CAUSES:[
 {k:"lube_pump_fail",n:"Lube pump or pump motor failed",s:{lube_pres_zero:3,lube_pres_fast_drop:2,lube_pres_low:1,pump_noise:1},a:{sensor_fault:2,reading_dead:1},
  c:["Lube pump motor running? Starter, overload, breaker","Coupling sheared between pump and motor","Tank level and suction strainer"]},
 {k:"filter",n:"Lube filter plugging",s:{lube_pres_slow_drop:3,lube_pres_low:1,oil_dark:1},a:{lube_pres_zero:2,lube_temp_high:1},
  c:["Filter differential indicator or bypass flag","Hours on the element","Contamination in the oil, bearing wear"]},
 {k:"low_level",n:"Low lube tank level or air in suction",s:{lube_pres_low:2,lube_pres_slow_drop:1,lube_temp_rising:1,pump_noise:2,oil_leak:1,oil_milky:1},a:{lube_pres_zero:1},
  c:["Tank sight glass","Leaks at the head, return line, seals","Foam in the tank: suction fittings sucking air"]},
 {k:"relief",n:"Lube relief valve set low or stuck open",s:{lube_pres_low:2},a:{lube_pres_zero:2,lube_pres_slow_drop:1,lube_pres_fast_drop:2,lube_temp_high:1,lube_temp_low:1},
  c:["Relief valve setting against spec","Relief returning oil to tank with the crusher stopped","Pressure gauge at the pump matches the monitor"]},
 {k:"water",n:"Water or wrong grade in the lube oil",s:{oil_milky:3,lube_pres_low:1},a:{},
  c:["Sample the oil: water, viscosity","Cooler core leaking (water-cooled units)","Breather and tank seals, wash-down water"]},
 {k:"bearing",n:"Bearing or bushing wear inside the crusher",s:{oil_dark:3,lube_temp_high:1,lube_temp_rising:1},a:{lube_temp_low:2},
  c:["Magnetic plug and filter for metal","Oil analysis for bronze / steel","Temperature rise with load but cooler working"]},
 {k:"cooler",n:"Lube cooler not cooling (fan, fouled core, thermostat)",s:{lube_temp_high:3,lube_temp_rising:2,fan_stopped:3,lube_pres_low:1},a:{lube_temp_low:3},
  c:["Cooler fan motor running, belt or coupling OK","Core plugged with dust","Thermostatic bypass valve stuck open"]},
 {k:"cold",n:"Cold oil (cold start, heater off)",s:{lube_temp_low:3,lube_pres_high:2},a:{lube_temp_high:3},
  c:["Tank heater working and on","Run pre-lube longer before starting","Oil grade right for the season"]},
 {k:"tramp",n:"Tramp iron / uncrushable through the chamber",s:{tramp_spike:4},a:{},
  c:["Tramp magnet or metal detector upstream","Liners for damage","Frequent events: setting and feed"]},
 {k:"tramp_leak",n:"Tramp release circuit leaking (accumulator, cylinders)",s:{tramp_falling:3,tramp_low:2,oil_leak:1},a:{tramp_spike:1},
  c:["Accumulator pre-charge","Cylinder seals and hoses","Pump re-pressurising too often"]},
 {k:"lock_leak",n:"Thread lock / clamp pressure leaking",s:{lock_falling:3,lock_low:2,bowl_moving:3,oil_leak:1},a:{},
  c:["Clamp cylinder seals","Check valve holding pressure","Stop crushing if the bowl can rotate"]},
 {k:"overload",n:"Overloaded / choke fed / setting too tight",s:{amps_high:3,lube_temp_rising:1,tramp_spike:1},a:{amps_idle:3},
  c:["Feed rate and gradation","Closed side setting","Packing from wet or sticky feed"]},
 {k:"no_feed",n:"No feed in the chamber",s:{amps_idle:3,no_alarm:1},a:{amps_high:3},
  c:["Feeder and conveyor upstream","Bridged hopper","Alarms are disabled below the minimum-amps threshold"]},
 {k:"belt",n:"Belt slip or motor fault on one drive",s:{amps_imbalance:3},a:{},
  c:["V-belt tension and wear on the low motor","Motor current per phase","CT on that motor"]},
 {k:"hyd_hot",n:"Hydraulic oil overheating",s:{hyd_temp_high:3},a:{},
  c:["Hydraulic pump running nonstop (internal leak)","Relief valve bypassing","Hydraulic cooler"]},
 {k:"sensor",n:"Sensor or wiring fault, not the process",s:{sensor_fault:3,reading_dead:2},a:{comms_lost:2},
  c:["Transmitter loop power and wiring at the bus converter","Swap the transmitter with a known good one","Readings that make no physical sense together"]},
 {k:"comms",n:"Bus converter communications lost",s:{comms_lost:4},a:{},
  c:["RS-485 wiring between monitor and bus converter, termination","Bus converter power","Converter at slave address 1, 19200 8N1"]},
 {k:"suppressed",n:"Alarms suppressed by the load threshold or delays",s:{no_alarm:3,amps_idle:1},a:{},
  c:["Motor amps above the minimum-amps setting? Alarms hold off 5 min after dropping below","Alarm on-delays set too long","Sensor's alarm limits and hysteresis in setup"]},
 {k:"chatter",n:"Alarm chattering at its limit",s:{horn_repeat:3},a:{},
  c:["Value sitting right at a limit: hysteresis too small","Acknowledge input wiring (%I1)","Noisy signal: shield and grounding"]},
],
 READS:[
 {k:"lube_pres",n:"Lube oil pressure",u:"psi",tr:true},
 {k:"lube_temp",n:"Lube oil temperature",u:"°C",tr:true},
 {k:"tramp_pres",n:"Tramp release pressure",u:"psi",tr:true,spike:true},
 {k:"lock_pres",n:"Thread lock pressure",u:"psi",tr:true},
 {k:"hyd_temp",n:"Hydraulic oil temperature",u:"°C"},
 {k:"m1",n:"Drive motor 1 current",u:"A"},
 {k:"m2",n:"Drive motor 2 current",u:"A"},
],
 TRENDS:[["","Trend?"],["steady","Steady"],["rising","Rising"],["slow","Falling slowly"],["fast","Dropped fast"],["spike","Spiked"]],
 DEF_SET:{pres_min:12,pres_zero:2,pres_max:45,temp_min:5,temp_max:60,tramp_min:1200,tramp_spike:2000,lock_min:1700,hyd_max:65,fla:180,min_amps:72},
 CAL:[
 ["pres_min","Lube pressure: low limit","psi","System setup screen: minimum lube oil pressure (what drops System OK)"],
 ["pres_max","Lube pressure: high limit","psi","Lube pressure sensor's high alarm setpoint, or the relief valve setting"],
 ["temp_min","Lube oil temperature: minimum","°C","System setup screen: minimum lube oil temperature"],
 ["temp_max","Lube oil temperature: high limit","°C","Lube temperature sensor's high alarm setpoint"],
 ["tramp_min","Tramp release pressure: low limit","psi","Tramp pressure sensor's low alarm setpoint"],
 ["tramp_spike","Tramp release pressure: high limit","psi","Tramp pressure sensor's high alarm setpoint"],
 ["lock_min","Thread lock pressure: low limit","psi","Thread lock sensor's low alarm setpoint"],
 ["hyd_max","Hydraulic oil temperature: high limit","°C","Hydraulic temperature sensor's high alarm setpoint"],
 ["fla","Drive motor full-load amps","A","Motor nameplate (FLA)"],
 ["min_amps","Minimum amps for alarms","A","System setup screen: motor 1 minimum amps. Below this the monitor holds alarms off (5 min delay)"],
 ["pres_zero","Lube pressure counted as zero","psi","Leave at 2 unless the sensor reads with an offset"],
],
 limits:SET=>({lube_pres:[SET.pres_min,SET.pres_max],lube_temp:[SET.temp_min,SET.temp_max],tramp_pres:[SET.tramp_min,SET.tramp_spike],lock_pres:[SET.lock_min,Infinity],hyd_temp:[-Infinity,SET.hyd_max],m1:[-Infinity,1.05*SET.fla],m2:[-Infinity,1.05*SET.fla]}),
 derived(h){
  const S=h.S, SET=h.SET, num=h.num, s=new Set(), p=num("lube_pres"), t=num("lube_temp"), tr=num("tramp_pres"), lk=num("lock_pres"), hy=num("hyd_temp"), m1=num("m1"), m2=num("m2"), T=S.trends, run=S.state==="running";
  if(p!=null){ if(p<SET.pres_zero) s.add("lube_pres_zero"); if(p<SET.pres_min) s.add("lube_pres_low"); if(p>SET.pres_max) s.add("lube_pres_high"); }
  if(T.lube_pres==="fast") s.add("lube_pres_fast_drop");
  if(T.lube_pres==="slow") s.add("lube_pres_slow_drop");
  if(t!=null){ if(t>SET.temp_max) s.add("lube_temp_high"); if(t<SET.temp_min) s.add("lube_temp_low"); }
  if(T.lube_temp==="rising") s.add("lube_temp_rising");
  if(tr!=null){ if(tr>SET.tramp_spike) s.add("tramp_spike"); if(tr<SET.tramp_min) s.add("tramp_low"); }
  if(T.tramp_pres==="spike") s.add("tramp_spike");
  if(T.tramp_pres==="slow"||T.tramp_pres==="fast") s.add("tramp_falling");
  if(lk!=null && lk<SET.lock_min) s.add("lock_low");
  if(T.lock_pres==="slow"||T.lock_pres==="fast") s.add("lock_falling");
  if(hy!=null && hy>SET.hyd_max) s.add("hyd_temp_high");
  if(m1!=null){ if(m1>1.05*SET.fla) s.add("amps_high"); if(run && m1>1 && m1<SET.min_amps) s.add("amps_idle"); }
  if(m1!=null && m2!=null && m1>10 && m2>1 && Math.abs(m1-m2)/Math.max(m1,m2)>0.15) s.add("amps_imbalance");
  return s;
 },
 guided(h){
  const A=h.A, DK=h.DK;
  const Q = {
  drive:{t:"Is the crusher drive running?",o:[A("Running",[],{state:"running"}),A("Stopped",[],{state:"stopped"}),A("Tripped",[],{state:"tripped"})]},
  area:{t:"Where does the trouble seem to be?",h:"Pick all that fit.",multi:true,o:[A("Lube oil",[],{go:"lube"}),A("Hydraulics (tramp or clamp)",[],{go:"hyd"}),A("Motor or load",[],{go:"motor"}),A("Monitor or alarms",[],{go:"mon"}),A("Not sure",[],{go:"all"})]},
  lp:{t:"Lube oil pressure on the monitor",hf:()=>`${h.rng()} ${h.SET.pres_min}–${h.SET.pres_max} psi`,o:[A("Zero",["lube_pres_zero","lube_pres_low"]),A("Low",["lube_pres_low"]),A("Normal"),A("High",["lube_pres_high"]),DK]},
  lpc:{t:"How did it get there?",show:()=>h.has("lp",["Zero","Low"]),o:[A("Dropped fast (seconds)",["lube_pres_fast_drop"]),A("Drifted down over time",["lube_pres_slow_drop"]),A("Been like this a while"),DK]},
  lt:{t:"Lube oil temperature",hf:()=>`${h.ACTIVE?"On "+h.ACTIVE+": cold":"Typical: cold"} below ${h.SET.temp_min} °C, hot above ${h.SET.temp_max} °C`,o:[A("Cold",["lube_temp_low"]),A("Normal"),A("Hot",["lube_temp_high"]),DK]},
  ltc:{t:"Is the temperature climbing?",o:[A("Yes, climbing",["lube_temp_rising"]),A("No, steady"),DK]},
  fan:{t:"Is the lube cooler fan turning?",show:()=>h.has("lt",["Hot"])||h.has("ltc",["Yes, climbing"]),o:[A("Yes"),A("No",["fan_stopped"]),DK]},
  tank:{t:"Look at the lube tank and pump",h:"Pick all that you see.",multi:true,o:[A("Oil milky or foamy",["oil_milky"]),A("Oil dark, burnt smell, or metal on the magnet",["oil_dark"]),A("Level low or a leak",["oil_leak"]),A("Pump noisy or cavitating",["pump_noise"]),A("All looks normal",[],{none:true})]},
  tr:{t:"Tramp release pressure",hf:()=>`${h.rng()} ${h.SET.tramp_min}–${h.SET.tramp_spike} psi`,o:[A("Spiked",["tramp_spike"]),A("Bleeding down",["tramp_falling"]),A("Low",["tramp_low"]),A("Normal"),DK]},
  cl:{t:"Thread lock / clamp",hf:()=>`${h.ACTIVE?"On "+h.ACTIVE+": low":"Typical: low"} below ${h.SET.lock_min} psi`,o:[A("Pressure bleeding down",["lock_falling"]),A("Pressure low",["lock_low"]),A("Bowl moving or setting drifting",["bowl_moving"]),A("Normal"),DK]},
  ht:{t:"Hydraulic oil temperature",hf:()=>`${h.ACTIVE?"On "+h.ACTIVE+": hot":"Typical: hot"} above ${h.SET.hyd_max} °C`,o:[A("Hot",["hyd_temp_high"]),A("Normal"),DK]},
  hl:{t:"Any visible oil leak on the hydraulics?",o:[A("Yes",["oil_leak"]),A("No"),DK]},
  amps:{t:"Drive motor amps",hf:()=>`Full load ${h.SET.fla} A · alarms only active above ${h.SET.min_amps} A${h.ACTIVE?"":" (typical)"}`,o:[A("Above full load",["amps_high"]),A("Near idle while running",["amps_idle"]),A("Motor 1 and 2 don't match",["amps_imbalance"]),A("Normal"),DK]},
  mon:{t:"What is the monitor doing?",h:"Pick all that fit.",multi:true,o:[A("A sensor shows FAULT",["sensor_fault"]),A("One reading stuck at zero or full",["reading_dead"]),A("Comms error, readings frozen",["comms_lost"]),A("Not alarming when it should",["no_alarm"]),A("Horn keeps coming back",["horn_repeat"]),A("Nothing odd",[],{none:true})]},
};
  const PAGES = {
  start:{t:"Let's start",q:["drive","area"]},
  lube1:{t:"Lube pressure",q:["lp","lpc"]},
  lube2:{t:"Lube oil temperature",q:["lt","ltc","fan"]},
  lube3:{t:"At the tank",q:["tank"]},
  hyd1:{t:"Hydraulics",q:["tr","cl"]},
  hyd2:{t:"Hydraulic oil",q:["ht","hl"]},
  motor:{t:"Motor and load",q:["amps"]},
  mon:{t:"The monitor",q:["mon"]},
};
  const ORDER = {lube:["lube1","lube2","lube3"],hyd:["hyd1","hyd2"],motor:["motor"],mon:["mon"],all:["mon","lube1","lube2","motor","hyd1","lube3","hyd2"]};
  return {Q,PAGES,ORDER};
 },
};
