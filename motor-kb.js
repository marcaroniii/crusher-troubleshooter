// Motor, starter and VFD knowledge: symptoms, causes, checks, guided questions.
// Three-phase induction motors on across-the-line starters, soft starters and VFDs.
window.KB = {
 tool:"Motor / starter / VFD", id:"mt", calNoun:"motor",
 report:"MOTOR / STARTER / VFD TROUBLESHOOTING REPORT",
 sitePh:"Plant and area", unitPh:"Motor or MCC bucket tag", stateLabel:"Motor right now",
 states:[["running","Running"],["stopped","Stopped"],["tripped","Tripped / faulted"]],
 readingsHint:"From your meter, clamp meter and megger. Leave blank what you didn't measure. Imbalance is worked out for you.",
 footnote:"General motor, starter and drive troubleshooting, not a manufacturer's manual. Lock out, try out and test for absence of voltage before you touch anything; wear the arc-flash PPE the bucket calls for. Drive DC bus capacitors stay charged after power-off: wait and verify.",
 calTitle:"Calibrate for this motor", calNamePh:"e.g. Conveyor 4 drive",
 calIntro:"Take these off the motor nameplate and the starter or drive. Results then judge your readings against this motor instead of typical values. Saved on this phone; make one per motor you look after.",
 route:"problem",

 SYM:{
  volt_low:["Line voltage low","meter"],
  volt_imbalance:["Line voltage unbalanced between phases (over 2%)","meter"],
  current_high:["Motor current above nameplate × service factor","meter"],
  current_imbalance:["Motor current unbalanced between phases (over 10%)","meter"],
  current_zero_phase:["One phase carrying no current","meter"],
  megger_low:["Low insulation resistance to ground (megger)","meter"],
  winding_imbalance:["Winding resistance differs between phases","meter"],
  motor_hot:["Motor running hot","meter"],

  wont_start_no_sound:["Nothing happens on start, no click","start"],
  control_power_none:["No control power, pilot lights out","start"],
  contactor_chatter:["Contactor chatters or drops out","start"],
  hums_no_turn:["Motor hums but won't turn","start"],
  starts_then_stops:["Starts, then stops by itself","start"],
  load_jammed:["Shaft stiff or jammed by hand","start"],

  breaker_trips_instant:["Breaker trips instantly on start","trip"],
  breaker_trips_later:["Breaker trips after running a while","trip"],
  ol_trips_start:["Overload trips during start","trip"],
  ol_trips_running:["Overload trips while running","trip"],

  vfd_fault_oc:["Drive fault: overcurrent","vfd"],
  vfd_fault_ov:["Drive fault: overvoltage / DC bus high","vfd"],
  vfd_fault_uv:["Drive fault: undervoltage / DC bus low","vfd"],
  vfd_fault_gf:["Drive fault: ground fault","vfd"],
  vfd_fault_ot:["Drive fault: drive overtemperature","vfd"],
  vfd_fault_ol:["Drive fault: motor overload","vfd"],
  vfd_ph_loss:["Drive fault: input phase loss","vfd"],
  vfd_fault_comm:["Drive fault: comms / network loss","vfd"],
  vfd_no_run:["Drive ready, no fault, but won't run","vfd"],
  accel_trip:["Faults while starting or speeding up","vfd"],
  decel_trip:["Faults while stopping or slowing down","vfd"],
  vfd_fan:["Drive fan stopped or heatsink packed with dust","vfd"],

  motor_noisy_bearing:["Bearing noise or rumble","run"],
  vibration:["Vibration","run"],
  smell_burnt:["Burnt smell or discoloured leads","run"],
  runs_slow:["Slow, won't come up to speed","run"],
  wrong_direction:["Running backwards","run"],

  recent_work:["Recent work on it (rewire, motor or drive swap, parameters)","site"],
  wet_dusty:["Wet, washdown or dusty location","site"],
 },
 GROUPS:{meter:"From your meter",start:"On start",trip:"Trips",vfd:"Drive (VFD)",run:"While running",site:"On site"},

 CAUSES:[
  {k:"no_ctrl_power",n:"No control power (control transformer, fuse, supply)",s:{control_power_none:4,wont_start_no_sound:2},a:{},
   c:["Control transformer primary and secondary fuses","120 V at the control terminal strip","Disconnect on, and the bucket's own breaker closed"]},
  {k:"ctrl_open",n:"Control circuit open (stop, E-stop, interlock, overload contact)",s:{wont_start_no_sound:3,starts_then_stops:1},a:{control_power_none:2},
   c:["Overload relay tripped or its NC contact open? Reset it","E-stops, pull cords and stop buttons all released","Interlocks and permissives (zero-speed, guard, downstream equipment)","Voltage across the coil when start is pressed"]},
  {k:"coil",n:"Contactor coil open or wrong coil voltage",s:{wont_start_no_sound:2,contactor_chatter:1},a:{control_power_none:2},
   c:["Coil voltage present but contactor doesn't pull in: coil open","Coil rating matches control voltage","Mechanically stuck contactor"]},
  {k:"ctrl_volts",n:"Low control voltage",s:{contactor_chatter:3,volt_low:1},a:{},
   c:["Control voltage while starting (dips under inrush)","Control transformer tap and VA rating","Loose control wiring, long runs of small wire"]},
  {k:"seal_in",n:"Seal-in contact or a permissive dropping out",s:{starts_then_stops:3},a:{},
   c:["Holding (seal-in) auxiliary contact on the contactor","Permissive that opens once running (zero-speed switch, flow, level, belt misalignment)","Run signal from the PLC: check its output, but leave the PLC logic to controls"]},
  {k:"single_phase",n:"Single phasing (one phase lost)",s:{current_zero_phase:4,hums_no_turn:3,ol_trips_running:1,motor_hot:1,vfd_ph_loss:1},a:{},
   c:["Fuses on all three phases","Contactor tips burnt or one pole not closing","Loose or burnt lug at the breaker, contactor, overload or motor","Voltage on all three phases at the motor leads"]},
  {k:"jammed",n:"Driven load jammed or too stiff",s:{load_jammed:4,hums_no_turn:2,ol_trips_start:2,accel_trip:1,vfd_fault_oc:1,breaker_trips_later:1},a:{},
   c:["Locked out: does the shaft turn by hand, coupled and uncoupled?","Plugged conveyor, auger, elevator leg or chute","Seized bearing in the driven equipment or gearbox"]},
  {k:"ground",n:"Winding or lead shorted to ground",s:{megger_low:4,breaker_trips_instant:3,vfd_fault_gf:3,smell_burnt:1,wet_dusty:1},a:{},
   c:["Megger each phase to ground at the bucket, motor leads disconnected","Megger again at the motor junction box to split cable from motor","Moisture or product in the junction box and conduit","Motor heater working if it has one"]},
  {k:"cable",n:"Cable fault between bucket and motor",s:{megger_low:2,breaker_trips_instant:2,vfd_fault_gf:2,current_zero_phase:1},a:{},
   c:["Megger the cable alone, both ends lifted","Conduit full of water, damaged tray or flex","Connections in junction boxes and disconnects along the run"]},
  {k:"turns",n:"Shorted turns in the motor winding",s:{winding_imbalance:4,current_imbalance:2,motor_hot:1,smell_burnt:2,breaker_trips_instant:1},a:{volt_imbalance:2},
   c:["Winding resistance phase to phase (low-ohm meter), compare","Smell and colour of the windings","Surge test if a shop is available: likely rewind or replace"]},
  {k:"overload",n:"Motor overloaded by the process",s:{current_high:4,ol_trips_running:3,motor_hot:2,vfd_fault_ol:3,breaker_trips_later:1},a:{current_imbalance:1},
   c:["Amps on all three phases against nameplate FLA × SF","Process load: product build-up, choked feed, wrong belt or sheave","Belt tension and alignment","Driven equipment bearings and gearbox"]},
  {k:"ol_set",n:"Overload or breaker set wrong for this motor",s:{ol_trips_running:2,ol_trips_start:2,breaker_trips_later:1,recent_work:1},a:{current_high:3,current_imbalance:1},
   c:["Overload dial or heaters against nameplate FLA (and SF)","Trip class 10 vs 20 for a long, heavy start","Breaker or MCP setting suits the motor's inrush"]},
  {k:"volt_unbal",n:"Supply voltage unbalanced",s:{volt_imbalance:4,current_imbalance:2,motor_hot:1},a:{current_zero_phase:2},
   c:["Voltage L1-L2, L2-L3, L3-L1 at the bucket and at the main","Loose connection upstream (one phase dropping under load)","Single-phase loads stacked on one phase; ask the utility if it's at the service"]},
  {k:"volt_low",n:"Supply voltage low",s:{volt_low:4,runs_slow:1,ol_trips_running:1,vfd_fault_uv:2,contactor_chatter:1},a:{},
   c:["Voltage at the bucket with the motor running and stopped","Voltage drop on a long or undersized feeder","Transformer taps; big motors starting nearby"]},
  {k:"loose",n:"Loose or burnt connection",s:{current_imbalance:2,smell_burnt:2,contactor_chatter:1,starts_then_stops:1,breaker_trips_later:1},a:{},
   c:["Infrared scan of the bucket under load","Torque lugs at breaker, contactor, overload and motor","Pitted contactor tips, discoloured terminals"]},
  {k:"bearing",n:"Motor bearing failing",s:{motor_noisy_bearing:4,vibration:2,motor_hot:1,current_high:1},a:{},
   c:["Listen with a stethoscope or screwdriver at each end","Grease: overgreased is as bad as dry; check the schedule","On a VFD, fluted bearings from shaft currents (grounding ring?)","Coupling alignment"]},
  {k:"align",n:"Misalignment, coupling or soft foot",s:{vibration:3},a:{motor_noisy_bearing:1},
   c:["Coupling condition and alignment","Soft foot and loose hold-down bolts","Sheave alignment and belt condition"]},
  {k:"cooling",n:"Motor cooling blocked",s:{motor_hot:3,wet_dusty:2},a:{current_high:2},
   c:["Fan cover and fins packed with dust (grain dust especially)","Fan broken or missing","On a VFD, long running at low speed on a self-cooled motor"]},
  {k:"rotation",n:"Phase rotation wrong",s:{wrong_direction:4,recent_work:2},a:{},
   c:["Swap any two motor leads (on a VFD, swap at the drive output or reverse in parameters)","Check rotation before coupling to equipment that can be damaged"]},
  {k:"decel",n:"Decel too fast or overhauling load (regeneration)",s:{vfd_fault_ov:3,decel_trip:3},a:{},
   c:["Decel time in the drive parameters: lengthen it","Overhauling load (lowering, high inertia fan): needs a braking resistor or regen","Bus regulator / overvoltage control enabled","Line voltage high (check incoming)"]},
  {k:"uv",n:"Drive supply dipping (undervoltage)",s:{vfd_fault_uv:3,volt_low:2,vfd_ph_loss:2},a:{},
   c:["Input fuses or breaker on all three phases","Line dips when other big loads start","Loose input connections, input contactor tips"]},
  {k:"phloss",n:"Drive input phase loss",s:{vfd_ph_loss:4,vfd_fault_uv:1},a:{},
   c:["Input fuses: one blown?","Voltage on all three input phases at the drive","Input contactor or disconnect pole open"]},
  {k:"accel_oc",n:"Accel too fast or drive tuned wrong",s:{vfd_fault_oc:3,accel_trip:3,recent_work:1},a:{vfd_fault_gf:2,megger_low:2},
   c:["Accel time: lengthen it","Torque boost / start settings not excessive","Motor nameplate data entered in the drive; run an autotune","Load jammed? Turn the shaft by hand"]},
  {k:"output_short",n:"Short or ground on the drive output",s:{vfd_fault_gf:3,vfd_fault_oc:2,megger_low:3},a:{accel_trip:1},
   c:["Disconnect the motor leads at the drive and megger motor and cable: never megger through the drive","Output cable length and reflected wave (output reactor or filter?)","Moisture in the motor or junction box"]},
  {k:"drive_hot",n:"Drive overheating",s:{vfd_fault_ot:4,vfd_fan:3,wet_dusty:1},a:{},
   c:["Drive cooling fan turning","Heatsink fins blocked with dust: clean them","Enclosure fans and filters, ambient temperature in the room","Carrier frequency set high (more heat)"]},
  {k:"motor_ol_vfd",n:"Drive's motor overload set wrong or motor data wrong",s:{vfd_fault_ol:3,recent_work:2},a:{current_high:2},
   c:["Motor FLA entered in the drive matches the nameplate","Motor overload class / thermal model settings","Running at low speed under load on a self-cooled motor"]},
  {k:"comms",n:"Drive network or comms lost",s:{vfd_fault_comm:4},a:{},
   c:["Network cable and connector at the drive","Comms card status lights","Comms loss action and timeout in parameters","If the PLC or network side is down, call controls"]},
  {k:"no_run",n:"Drive not getting a run command or enable",s:{vfd_no_run:4},a:{},
   c:["Enable / Safe Torque Off input made (often a jumper or safety relay)","Start and speed source: local / remote / hand-auto setting","Speed reference above zero (and minimum speed)","Run input actually arriving at the drive terminal"]},
 ],

 READS:[
  {k:"v12",n:"Voltage L1–L2",u:"V"},{k:"v23",n:"Voltage L2–L3",u:"V"},{k:"v31",n:"Voltage L3–L1",u:"V"},
  {k:"i1",n:"Current L1",u:"A"},{k:"i2",n:"Current L2",u:"A"},{k:"i3",n:"Current L3",u:"A"},
  {k:"meg",n:"Megger, lowest phase to ground",u:"MΩ"},
  {k:"wimb",n:"Winding resistance imbalance",u:"%"},
  {k:"mtemp",n:"Motor frame temperature",u:"°C"},
 ],
 DEF_SET:{volts:600,fla:28,sf:1.15,meg_min:2,temp_max:90},
 CAL:[
  ["volts","Nominal supply voltage","V","Motor nameplate voltage, or the bucket's system voltage (600, 480, 208)"],
  ["fla","Full-load amps (FLA)","A","Motor nameplate"],
  ["sf","Service factor","×","Motor nameplate (SF), often 1.15 or 1.0"],
  ["meg_min","Minimum acceptable megger reading","MΩ","Your site's standard; 2 MΩ is a common floor for 600 V motors"],
  ["temp_max","Hot frame temperature","°C","Depends on insulation class and ambient; 90 °C on the frame is a common 'too hot' line"],
 ],
 limits:SET=>({v12:[0.9*SET.volts,1.1*SET.volts],v23:[0.9*SET.volts,1.1*SET.volts],v31:[0.9*SET.volts,1.1*SET.volts],
   i1:[-Infinity,SET.fla*SET.sf],i2:[-Infinity,SET.fla*SET.sf],i3:[-Infinity,SET.fla*SET.sf],
   meg:[SET.meg_min,Infinity],wimb:[-Infinity,5],mtemp:[-Infinity,SET.temp_max]}),
 derived(h){
  const SET=h.SET, num=h.num, s=new Set();
  const unbal = a => { const m=a.reduce((x,y)=>x+y,0)/a.length; return m>0 ? Math.max(...a.map(v=>Math.abs(v-m)))/m*100 : 0; };
  const V=["v12","v23","v31"].map(num).filter(v=>v!=null), I=["i1","i2","i3"].map(num).filter(v=>v!=null);
  if(V.length){ const m=V.reduce((x,y)=>x+y,0)/V.length; if(m<0.9*SET.volts) s.add("volt_low"); if(V.length>=2 && unbal(V)>2) s.add("volt_imbalance"); }
  if(I.length){
    if(Math.max(...I)>SET.fla*SET.sf) s.add("current_high");
    const live=I.filter(v=>v>1);
    if(I.length===3 && live.length===2 && Math.min(...I)<0.1*Math.min(...live)) s.add("current_zero_phase");
    else if(I.length>=2 && live.length>=2 && unbal(I)>10) s.add("current_imbalance");
  }
  const g=num("meg"); if(g!=null && g<SET.meg_min) s.add("megger_low");
  const w=num("wimb"); if(w!=null && w>5) s.add("winding_imbalance");
  const t=num("mtemp"); if(t!=null && t>SET.temp_max) s.add("motor_hot");
  return s;
 },

 guided(h){
  const A=h.A, DK=h.DK;
  const starter = () => h.has("kind",["Starter (contactor + overload)","Soft starter"]);
  const vfd = () => h.has("kind",["VFD"]);
  const Q = {
   kind:{t:"What's running the motor?",o:[A("Starter (contactor + overload)"),A("Soft starter"),A("VFD"),DK]},
   problem:{t:"What's it doing?",h:"Pick all that fit.",multi:true,o:[A("Won't start",[],{go:"nostart"}),A("Trips a breaker or overload",[],{go:"trips"}),A("Drive shows a fault",[],{go:"vfd"}),A("Runs, but something's wrong",[],{go:"running"}),A("Not sure",[],{go:"all"})]},
   press:{t:"When you hit start",o:[A("Nothing at all, no click",["wont_start_no_sound"]),A("Contactor clicks or chatters",["contactor_chatter"]),A("Motor hums but won't turn",["hums_no_turn"]),A("Starts, then stops by itself",["starts_then_stops"]),A("Drive says ready but won't run",["vfd_no_run"]),DK]},
   ctrl:{t:"Control power and pilot lights",show:()=>!vfd(),o:[A("On"),A("Off, no control power",["control_power_none"]),DK]},
   trip:{t:"What trips?",o:[A("Breaker, instantly on start",["breaker_trips_instant"]),A("Breaker, after it runs a while",["breaker_trips_later"]),A("Overload, during start",["ol_trips_start"]),A("Overload, while running",["ol_trips_running"]),DK]},
   fault:{t:"Fault on the drive display",h:"Names vary by brand; pick the closest.",o:[A("Overcurrent",["vfd_fault_oc"]),A("Overvoltage / DC bus high",["vfd_fault_ov"]),A("Undervoltage / DC bus low",["vfd_fault_uv"]),A("Ground fault",["vfd_fault_gf"]),A("Drive overtemp / heatsink",["vfd_fault_ot"]),A("Motor overload",["vfd_fault_ol"]),A("Input phase loss",["vfd_ph_loss"]),A("Comms / network loss",["vfd_fault_comm"]),A("No fault, won't run",["vfd_no_run"]),DK]},
   fwhen:{t:"When does it fault?",show:()=>!h.has("fault",["Comms / network loss","No fault, won't run","Input phase loss"]),o:[A("Starting or speeding up",["accel_trip"]),A("Stopping or slowing down",["decel_trip"]),A("At steady speed"),A("Right at power-up"),DK]},
   fan:{t:"Drive cooling fan and heatsink",show:()=>h.has("fault",["Drive overtemp / heatsink"]),o:[A("Fan stopped or heatsink packed with dust",["vfd_fan"]),A("Fan running, heatsink clean"),DK]},
   run:{t:"What do you notice?",h:"Pick all that fit.",multi:true,o:[A("Too hot to touch",["motor_hot"]),A("Bearing noise or rumble",["motor_noisy_bearing"]),A("Vibration",["vibration"]),A("Burnt smell or discoloured leads",["smell_burnt"]),A("Slow, won't come up to speed",["runs_slow"]),A("Running backwards",["wrong_direction"])]},
   shaft:{t:"Locked out, turn the shaft by hand",o:[A("Turns freely"),A("Stiff or jammed",["load_jammed"]),A("Didn't check",[],{dk:true})]},
   recent:{t:"Any recent work on it?",h:"Rewired, motor or drive swapped, parameters changed",o:[A("Yes",["recent_work"]),A("No"),DK]},
   env:{t:"Wet, washdown or dusty spot?",o:[A("Yes",["wet_dusty"]),A("No"),DK]},
   mv:{t:"Line voltage at the bucket",hf:()=>`${h.on()} nominal ${h.SET.volts} V, low below ${Math.round(0.9*h.SET.volts)} V`,o:[A("Normal"),A("Low",["volt_low"]),A("Unbalanced between phases",["volt_imbalance"]),A("Didn't measure",[],{dk:true})]},
   mi:{t:"Motor current (clamp meter)",hf:()=>`${h.on()} FLA ${h.SET.fla} A × SF ${h.SET.sf} = ${Math.round(h.SET.fla*h.SET.sf*10)/10} A max`,o:[A("Normal"),A("High",["current_high"]),A("Unbalanced",["current_imbalance"]),A("One phase zero",["current_zero_phase"]),A("Didn't measure",[],{dk:true})]},
   mg:{t:"Megger, phase to ground",hf:()=>`${h.on()} good above ${h.SET.meg_min} MΩ`,o:[A("Good"),A("Low",["megger_low"]),A("Didn't megger",[],{dk:true})]},
  };
  const PAGES = {
   start:{t:"Let's start",q:["kind","problem"]},
   nostart:{t:"Won't start",q:["press","ctrl"]},
   trips:{t:"What's tripping",q:["trip"]},
   vfd:{t:"The drive",q:["fault","fwhen","fan"],show:()=>!starter()},
   running:{t:"While it runs",q:["run"]},
   load:{t:"The load and the spot",q:["shaft","recent","env"]},
   meter:{t:"If you've got a meter on it",q:["mv","mi","mg"]},
  };
  const ORDER = {nostart:["nostart","load","meter"],trips:["trips","load","meter"],vfd:["vfd","load","meter"],running:["running","meter","load"],
   all:["nostart","trips","vfd","running","load","meter"]};
  return {Q,PAGES,ORDER};
 },
};
