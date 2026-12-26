// Build-time import of the supplied browser game's static map data.
import {createLevelWorld} from '../js/adventure/worlds.js';
import {LEVELS} from '../js/adventure/content.js';
import {writeFileSync} from 'node:fs';

const maps = LEVELS.map(({title, location, par, flies, serve, regrow, outro}, index) => {
  const w = createLevelWorld(index);
  const shops = w.buildings;
  if (shops.length === 1) {
    shops.unshift({id:'tea',x:66,y:58,width:225,height:127});
    shops.push({id:'workshop',x:768,y:63,width:235,height:116});
  }
  shops.forEach((s,i) => {
    s.kind = 'shop';
    s.name = ['Nori’s Tea House','Memory House','Orlo’s Workshop'][i];
  });
  const blocks = [...shops, ...w.props.filter(p=>p.id!=='worktable-base'),
      ...w.obstacles.filter(p=>p.id.startsWith('river-')).map(p=>({...p,kind:'water'}))];
  const points = [
    ...w.lanterns.map(p=>({...p,kind:'lamp'})),
    ...w.interactables.map((p,i)=>({...p,slot:i})).filter(p=>['rune','signal','heartlight','firefly'].includes(p.kind)),
    ...shops.map((p,i)=>({kind:'shop', name:p.name,x:p.x+p.width/2,y:p.y+p.height+17,slot:i})),
    {...w.depot, kind:'stall', name:'Your stall'}
  ].map(({kind,name,x,y,rune,slot})=>({kind,name,x,y,slot:rune??slot??0}));
  return {title,location,par,flies,serve:serve||0,regrow:regrow||12,outro,
    blocks:blocks.map(({kind,x,y,width,height,name})=>({kind,x,y,width,height,name})),points};
});
writeFileSync(new URL('./src/main/resources/village.json',import.meta.url),JSON.stringify(maps,null,2)+'\n');
