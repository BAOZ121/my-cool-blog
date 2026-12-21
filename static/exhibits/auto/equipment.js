'use strict';

function createEquipmentOverlay({redraw,inspect}) {
  const get = id => document.getElementById(id);
  const toggle = get('equipmentToggle'), labels = get('equipmentLabels');
  const list = get('equipmentList'), lines = get('equipmentLines');
  const back = get('backToShop'), info = get('equipmentPin');
  const shop = labels.closest('.camera-pane');
  const svg = name => document.createElementNS('http://www.w3.org/2000/svg', name);
  let visible = false, automatic = true, currentStation = -1;
  let controls = [], lastLayout = '', lastFocus = -1, lastActive = -1;

  function show(value) {
    visible = value;
    const title = visible ? 'Hide labels' : 'Show labels';
    toggle.setAttribute('aria-pressed', String(visible));
    toggle.querySelector('span').textContent = title;
    toggle.title = title;
    lastLayout = '';
    redraw();
  }
  toggle.onclick = () => {
    // A manual choice survives pauses, restarts and transitions between stations.
    automatic = false;
    show(!visible);
  };
  back.onclick = event => {
    const index = lastFocus;
    inspect(-1);
    if (!event.detail) (visible ? controls[index]?.button : toggle)?.focus({preventScroll:true});
  };

  function setStation(station) {
    currentStation = station;
    lastLayout = ''; lastActive = -1; lastFocus = -1;
    list.replaceChildren(); lines.replaceChildren();
    controls = workshopStations[station].items.map((item,index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = item.name;
      button.title = 'Inspect ' + item.name;
      button.onclick = event => {
        inspect(index);
        if (!event.detail) back.focus({preventScroll:true});
      };
      list.append(button);
      const group = svg('g'), outline = svg('path'), leader = svg('path'), point = svg('circle');
      group.append(outline, leader, point);
      lines.append(group);
      return {index,button,group,outline,leader,point};
    });
  }

  // Place the upper and lower callouts in projection order. Leave enough room
  // for the remaining buttons before clamping each one to its preferred x.
  function arrange(row, above, width, height) {
    row.sort((a,b)=>a.home.x-b.home.x);
    const pad = width < 500 ? 5 : 12;
    let remaining = row.reduce((sum,c)=>sum+c.button.offsetWidth,0);
    const gap = Math.min(width*.035,(width-2*pad-remaining)/Math.max(1,row.length-1));
    let cursor = pad;
    row.forEach((c,i)=>{
      const w=c.button.offsetWidth, h=c.button.offsetHeight;
      const left = Math.round(Math.max(cursor,Math.min(c.home.x-w/2,width-pad-remaining-gap*(row.length-1-i))));
      const top = above ? pad : height-pad-h;
      c.button.style.transform = 'translate('+left+'px,'+top+'px)';
      c.start = [left+w/2,above?top+h:top];
      remaining -= w;
      cursor = left+w+gap;
    });
  }

  function project(station,step,focus,width,height,points,homes) {
    if (station !== currentStation) return;
    const mini = !shop.classList.contains('is-main');
    const selected = focus >= 0;
    const active = selected ? focus : equipmentInfo[station].active[step];
    back.hidden = !selected || mini;
    info.hidden = back.hidden || !visible;
    labels.hidden = !visible || (selected && !mini);
    if (selected && lastFocus !== focus) {
      info.querySelector('strong').textContent = workshopStations[station].items[focus].name;
      info.querySelector('span').textContent = equipmentInfo[station].notes[focus];
    }
    if (focus !== lastFocus) lastLayout = '';
    lastFocus = focus;
    if (labels.hidden) return;
    if (lastActive !== active) {
      controls.forEach(c=>{
        c.button.classList.toggle('current',c.index === active);
        c.group.classList.toggle('current',c.index === active);
      });
      lastActive = active;
    }
    // Stable labels use each machine's nominal position. Only the endpoints
    // follow the animated tools, keeping the buttons easy to click during playback.
    const key = [width,height,mini,mini?active:'',...homes.map(p=>Math.round(p.x)+','+Math.round(p.y))].join('/');
    if (key !== lastLayout) {
      lastLayout = key;
      controls.forEach(c=>{
        c.home = homes[c.index];
        c.button.hidden = mini && c.index !== active;
        c.group.style.display = c.button.hidden ? 'none' : '';
        c.point.setAttribute('r', mini?3:4);
        c.path = '';
      });
      const order = controls.filter(c=>!c.button.hidden).sort((a,b)=>a.home.y-b.home.y);
      const split = mini ? Number(order[0].home.y < height/2) : Math.ceil(order.length/2);
      arrange(order.slice(0,split),true,width,height);
      arrange(order.slice(split),false,width,height);
    }
    for (const c of controls) {
      if (c.button.hidden) continue;
      const {x,y} = points[c.index];
      const [sx,sy] = c.start;
      const path = 'M'+sx+' '+sy+' L'+x.toFixed(1)+' '+y.toFixed(1);
      if (c.path === path) continue;
      c.path = path;
      c.outline.setAttribute('d',path); c.leader.setAttribute('d',path);
      c.point.setAttribute('cx',x); c.point.setAttribute('cy',y);
    }
  }
  return {setStation,project,onPlay(){ if (automatic && !visible) show(true); }};
}
