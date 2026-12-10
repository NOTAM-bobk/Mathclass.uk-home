import{_ as e,w as t}from"./vendor-D71FA9ib.js";import{Co as n,Eo as r,Eu as i,Ic as a,Jt as o,Kc as s,Lu as c,Ma as l,Qt as u,Yt as d,Zo as f,_o as p,bo as m,ci as h,cu as g,du as _,el as ee,fi as te,fs as v,go as y,hu as ne,is as re,kc as ie,ko as ae,ku as b,li as oe,lt as se,mo as x,mu as ce,oi as le,pu as S,qt as ue,ut as de,uu as C,vo as w,wo as T,xo as fe,yo as pe}from"./index-Dqhk25Ub.js";import{D as me,E as he,G as ge,d as _e,k as ve}from"./PlayerPalette-CwgTdJS7.js";import{bn as ye,n as be,qt as xe,r as Se}from"./gl-Cm8KhZAK.js";import{t as Ce}from"./RenderSettings---WCNnLV.js";import{t as we}from"./GameView-BFnnpNM6.js";import{t as Te}from"./countries-BwkZSJ0T.js";import{A as Ee,B as E,C as D,D as De,E as Oe,F as ke,G as Ae,H as je,I as O,J as k,K as Me,L as A,M as Ne,N as Pe,O as Fe,P as j,R as Ie,S as M,T as Le,U as N,V as Re,W as ze,X as Be,Y as P,Z as Ve,b as F,d as He,g as Ue,i as We,j as I,k as Ge,l as Ke,p as qe,q as Je,r as Ye,s as L,u as Xe,w as Ze,x as Qe,z as $e}from"./ScenariosApi-DYsP30fH.js";import{t as et}from"./WebGLFrameBuilder-D_qOlvbS.js";import{n as R}from"./WorkerClient-C6ItYzJ6.js";import{n as tt,t as nt}from"./ReplayCamera-BXIK_5CQ.js";import{mapGameStart as rt,scenarioGameStart as it}from"./ScenarioStart-TjulLbFP.js";var z=ue(class extends o{constructor(e){if(super(e),e.type!==d.PROPERTY&&e.type!==d.ATTRIBUTE&&e.type!==d.BOOLEAN_ATTRIBUTE)throw Error("The `live` directive is not allowed on child or event bindings");if(!se(e))throw Error("`live` bindings can only contain a single expression")}render(e){return e}update(e,[t]){if(t===T||t===n)return t;let r=e.element,i=e.name;if(e.type===d.PROPERTY){if(t===r[i])return T}else if(e.type===d.BOOLEAN_ATTRIBUTE){if(!!t===r.hasAttribute(i))return T}else if(e.type===d.ATTRIBUTE&&r.getAttribute(i)===t+``)return T;return de(e),t}});function B(e,t,{terrain:n=!0}={}){if(n){let n=[];e.terrain.forEach((e,t)=>{e!==0&&n.push(t)}),V(n,n.map(t=>e.terrain[t]),t),t({type:`end_terrain_edit`})}let r=e.nations.map(()=>[]);e.owners.forEach((e,t)=>{e!==0&&r[e-1].push(t)}),e.nations.forEach((e,n)=>{t({type:`add_nation`,id:e.id,name:e.name,flag:e.flag}),t({type:`set_nation`,id:e.id,troops:e.troops,gold:e.gold,playable:e.playable}),r[n].length>0&&t({type:`set_owner`,tiles:r[n],owner:e.id})});for(let n of e.structures)t({type:`place_structure`,unit:n.type,tile:n.tile,nation:n.nation,level:n.level});for(let n of e.warships)t({type:`place_warship`,tile:n.tile,nation:n.nation});for(let n of e.alliances)t({type:`add_alliance`,nations:n})}function V(e,t,n,r=k){for(let i=0;i<e.length;i+=r)n({type:`set_terrain`,tiles:e.slice(i,i+r),terrain:t.slice(i,i+r)})}var at=M.partial().extend({type:e(`set_map_nation`),id:t()}),ot=class{constructor(e,t,n=k){this.doc=e,this.send=t,this.terrainBatch=n,this.undoStack=[],this.redoStack=[],this.open=[],this.openTerrain=!1,this.revision=0}apply(e){this.run(e),this.redoStack=[]}commit(){this.open.length>0&&this.undoStack.push(this.closeStep())}canUndo(){return this.open.length>0||this.undoStack.length>0}canRedo(){return this.redoStack.length>0}undo(){this.commit();let e=this.undoStack.pop();e!==void 0&&this.redoStack.push(this.applyStep(e))}redo(){let e=this.redoStack.pop();e!==void 0&&this.undoStack.push(this.applyStep(e))}applyStep(e){for(let t of e)this.run(t);return this.closeStep()}run(e){this.open.push(this.applyEdit(e)),this.revision++,e.type===`set_terrain`&&(this.openTerrain=!0)}closeStep(){this.openTerrain&&this.send({type:`end_terrain_edit`});let e=this.open.reverse().flat();return this.open=[],this.openTerrain=!1,e}applyEdit(e){let t=this.doc;switch(e.type){case`add_nation`:{let n=Le.parse(e.nation),r=e.index??t.nations.length;if(t.nations.some(e=>e.id===n.id))throw Error(`nation ${n.id} already exists`);if(t.nations.length>=400)throw Error(`a scenario has at most 400 nations`);if(r<0||r>t.nations.length)throw Error(`no place ${r} in the nation list`);t.nations.splice(r,0,n);let i=t.owners;for(let e=0;e<i.length;e++)i[e]>r&&i[e]++;return this.send({type:`add_nation`,id:n.id,name:n.name,flag:n.flag}),this.send({type:`set_nation`,id:n.id,troops:n.troops,gold:n.gold,playable:n.playable}),[{type:`remove_nation`,id:n.id}]}case`remove_nation`:{let n=E(t,e.id),r=n+1,i=[],a=t.owners;for(let e=0;e<a.length;e++)a[e]===r?(i.push(e),a[e]=0):a[e]>r&&a[e]--;let o=t.structures.filter(t=>t.nation===e.id);t.structures=t.structures.filter(t=>t.nation!==e.id);let s=this.removeWarships(t=>t.nation===e.id),c=t.alliances.filter(t=>t.includes(e.id));t.alliances=t.alliances.filter(t=>!t.includes(e.id));let[l]=t.nations.splice(n,1);return this.send({type:`remove_nation`,id:e.id}),[{type:`add_nation`,nation:l,index:n},...i.length>0?[{type:`set_owner`,tiles:i,owner:e.id}]:[],...o.map(e=>({type:`place_structure`,structure:e})),...s,...c.map(e=>({type:`add_alliance`,nations:e}))]}case`set_nation`:{let{type:n,id:r,...i}=P.parse(e),a=t.nations[E(t,r)],o=Object.keys(i).filter(e=>i[e]!==void 0),s=Object.fromEntries(o.map(e=>[e,i[e]])),c=Object.fromEntries(o.map(e=>[e,a[e]]));return Object.assign(a,s),this.send({type:n,id:r,...s}),[{type:n,id:r,...c}]}case`add_map_nation`:{let n=M.parse(e.nation),r=e.index??t.mapNations.length;if(t.mapNations.some(e=>e.id===n.id))throw Error(`map nation ${n.id} already exists`);if(t.mapNations.length>=400)throw Error(`a map has at most 400 nations`);if(r<0||r>t.mapNations.length)throw Error(`no place ${r} in the map's nation list`);return n.spawn!==null&&Pe(t.terrain,n.spawn),t.mapNations.splice(r,0,n),[{type:`remove_map_nation`,id:n.id}]}case`remove_map_nation`:{let n=H(t,e.id),[r]=t.mapNations.splice(n,1);return[{type:`add_map_nation`,nation:r,index:n}]}case`set_map_nation`:{let n=t.mapNations[H(t,e.id)],{type:r,id:i,...a}=at.parse(e);a.spawn!==void 0&&a.spawn!==null&&Pe(t.terrain,a.spawn);let o=Object.keys(a).filter(e=>a[e]!==void 0),s=Object.fromEntries(o.map(e=>[e,n[e]]));return Object.assign(n,Object.fromEntries(o.map(e=>[e,a[e]]))),[{type:r,id:i,...s}]}case`set_owner`:{let n=e.owner===null?0:E(t,e.owner)+1;for(let r of e.tiles)if(j(t,r),n!==0&&!O(t.terrain[r]))throw Error(`tile ${r} can't be owned`);let r=new Map;for(let i of e.tiles){let e=t.owners[i];e!==n&&(r.has(e)||r.set(e,[]),r.get(e).push(i),t.owners[i]=n)}let i=this.removeStructures(e=>t.owners[e.tile]!==E(t,e.nation)+1);return this.send({type:`set_owner`,tiles:e.tiles,owner:e.owner}),[...this.ownerEdits(r),...i]}case`place_structure`:{let n=Oe.parse(e.structure);Ge(t,n);let{type:r,...i}=n;return this.send({type:`place_structure`,unit:r,...i}),[{type:`remove_structure`,tile:n.tile}]}case`add_alliance`:{let n=Fe(t,...e.nations);return this.send({type:`add_alliance`,nations:n}),[{type:`remove_alliance`,nations:n}]}case`remove_alliance`:{let n=I(t,...e.nations);if(n===-1)throw Error(`${e.nations.join(` and `)} are not allies`);let[r]=t.alliances.splice(n,1);return this.send({type:`remove_alliance`,nations:r}),[{type:`add_alliance`,nations:r}]}case`set_config`:{let n=D.parse(e.config),r=t.config;t.config=n;let i=n.disabledUnits??[],a=t.structures.filter(e=>i.includes(e.type));t.structures=t.structures.filter(e=>!i.includes(e.type));let o=Je(n)?[]:t.warships;o.length>0&&(t.warships=[]);let s=Ne(n)?[]:t.alliances;s.length>0&&(t.alliances=[]);for(let e of a)this.send({type:`remove_structure`,tile:e.tile});for(let e of o)this.send({type:`remove_warship`,tile:e.tile});for(let e of s)this.send({type:`remove_alliance`,nations:e});return[{type:`set_config`,config:r},...a.map(e=>({type:`place_structure`,structure:e})),...o.map(e=>({type:`place_warship`,warship:e})),...s.map(e=>({type:`add_alliance`,nations:e}))]}case`remove_structure`:{j(t,e.tile);let n=Ae(t,e.tile);if(n===void 0)throw Error(`tile ${e.tile} has no structure`);return t.structures=t.structures.filter(e=>e!==n),this.send({type:`remove_structure`,tile:e.tile}),[{type:`place_structure`,structure:n}]}case`place_warship`:{let n=De.parse(e.warship);return Ee(t,n),this.send({type:`place_warship`,...n}),[{type:`remove_warship`,tile:n.tile}]}case`remove_warship`:{j(t,e.tile);let n=Me(t,e.tile);if(n===void 0)throw Error(`tile ${e.tile} has no warship`);return t.warships=t.warships.filter(e=>e!==n),this.send({type:`remove_warship`,tile:e.tile}),[{type:`place_warship`,warship:n}]}case`set_terrain`:{if(e.tiles.length!==e.terrain.length)throw Error(`${e.tiles.length} tiles but ${e.terrain.length} terrain values`);let n=new Map;e.tiles.forEach((r,i)=>{if(j(t,r),!ke(e.terrain[i]))throw Error(`${e.terrain[i]} is not an authored terrain`);n.set(r,e.terrain[i])});let r=[...n.keys()],i=r.map(e=>t.terrain[e]),a=new Map,o=new Set;for(let[e,r]of n){if(U(t.terrain[e])===U(r))continue;o.add(e);let n=t.owners[e];n!==0&&(a.has(n)||a.set(n,[]),a.get(n).push(e),t.owners[e]=0)}let s=[...this.removeStructures(e=>o.has(e.tile)),...this.removeWarships(e=>o.has(e.tile)),...this.clearSpawns(e=>o.has(e))],c=[];for(let e=0;e<r.length;e+=this.terrainBatch){let a=r.slice(e,e+this.terrainBatch);for(let e of a)t.terrain[e]=n.get(e);let o=this.removeStructures(e=>e.type===b.Port&&!Ie(t,e.tile));for(let e of o)s.push(e);c.unshift({type:`set_terrain`,tiles:a,terrain:i.slice(e,e+this.terrainBatch)})}return V(r,[...n.values()],this.send,this.terrainBatch),[...c,...this.ownerEdits(a),...s]}}}removeStructures(e){let t=this.doc.structures.filter(e);return this.doc.structures=this.doc.structures.filter(t=>!e(t)),t.map(e=>({type:`place_structure`,structure:e}))}removeWarships(e){let t=this.doc.warships.filter(e);return this.doc.warships=this.doc.warships.filter(t=>!e(t)),t.map(e=>({type:`place_warship`,warship:e}))}clearSpawns(e){return this.doc.mapNations.flatMap(t=>{if(t.spawn===null||!e(t.spawn))return[];let n=t.spawn;return t.spawn=null,[{type:`set_map_nation`,id:t.id,spawn:n}]})}ownerEdits(e){return[...e].map(([e,t])=>({type:`set_owner`,tiles:t,owner:e===0?null:this.doc.nations[e-1].id}))}};function H(e,t){let n=e.mapNations.findIndex(e=>e.id===t);if(n===-1)throw Error(`no map nation ${t}`);return n}function U(e){return e===0?`water`:e===159?`impassable`:`land`}var st=32;function W(){return{gameID:`SCENARIO`,lobbyCreatedAt:0,config:{gameMap:C,gameMapSize:S.Normal,gameMode:ce.FFA,gameType:ne.Singleplayer,difficulty:_.Medium,nations:`disabled`,bots:0,donateGold:!1,donateTroops:!1,infiniteGold:!1,infiniteTroops:!1,instantBuild:!1,randomSpawn:!1},players:[]}}function G(e,t){let n=(e,t)=>({width:e,height:t,num_land_tiles:0});return{id:`Scenario`,name:`Scenario`,translation_key:`map.scenario`,categories:[`fictional`],nations:[],map:n(e,t),map4x:n(e/2,t/2),map16x:n(e/4,t/4)}}function ct(e,t){let n=(e,t)=>new Uint8Array(e*t).fill(st);return{map:C,mapSize:S.Normal,manifest:G(e,t),mapBin:n(e,t),map4xBin:n(e/2,t/2)}}function lt(e,t){let{width:n,height:r}=t.manifest.map;if(!A(n,r))throw Error(`a ${n}x${r} map can't be a scenario`);let i=N(e,n,r);t.mapBin.forEach((e,t)=>{i.terrain[t]=Be(e)});let a=G(n,r);return a.map.num_land_tiles=t.manifest.map.num_land_tiles,a.map4x.num_land_tiles=t.manifest.map4x.num_land_tiles,{doc:i,files:{map:C,mapSize:S.Normal,manifest:a,mapBin:t.mapBin,map4xBin:t.map4xBin}}}async function ut(e,t,n){let r=await t(n??ct(e.width,e.height));return B(e,r,{terrain:n===void 0}),r}function dt(e){return e&128?(e&31)==31?2:1:0}var K=Uint8Array.from({length:256},(e,t)=>dt(t));K.map(e=>1<<e);function ft(e,t,n,r){let i=Math.max(1,Math.floor(t/2)),a=Math.max(1,Math.floor(n/2)),o=new Uint8Array(i*a*4);for(let s=0;s<a;s++){let a=Math.min(2*s,n-1)*t;for(let n=0;n<i;n++){let c=a+Math.min(2*n,t-1),l=e[c],u=K[l];if(u===2)continue;let d=(l&64)!=0,f,p,m,h=255;if(u===0)if(h=0,d)[f,p,m]=[100,143,255];else{let e=Math.min(l&31,10);[f,p,m]=[71-e,133-e,181-e]}else{let e=r?r[c]:2*(l&31);d?[f,p,m]=[204,203,158]:e<20?[f,p,m]=[190,220-e,138]:e<40?[f,p,m]=[200+e,183+e,138+e]:f=p=m=230+(e>>2)}let g=(s*i+n)*4;o[g]=f,o[g+1]=p,o[g+2]=m,o[g+3]=h}}return{rgba:o,width:i,height:a}}function pt(e,t,n){let r=new Uint8Array(t*n),i=new Uint8Array(t*n),{pix:a}=e,o=null;if(e.kind===`nrgba8`){o=new Uint8Array(256*256);for(let e=0;e<256;e++)for(let t=0;t<256;t++)o[e*256+t]=Math.floor(t*257*e/255)>>8}let s=e.kind===`rgba64`?8:0;for(let c=0;c<n;c++){let n=c*e.width*4,l=c*t;for(let e=0;e<t;e++,n+=4,l++){let e=a[n+3]>>s,t=a[n]>>s,c=a[n+1]>>s,u=a[n+2]>>s;if(o!==null){let n=e*256;t=o[n+t],c=o[n+c],u=o[n+u]}if(e<20||u===106)continue;if(t===0&&c===0&&u===0){r[l]=159;continue}let d=Math.min(200,Math.max(140,u))-140;i[l]=d,r[l]=128|d+1>>1}}return{terrain:r,elevation:i}}function mt(e,t){let n=e=>Math.min(F,e-e%4),r={width:n(e),height:n(t)};return r.width<100||r.height<100?null:r}function ht(e,t,n,r){let i=N(e,t,n);return i.terrain.set(pt({kind:`nrgba8`,width:t,height:n,pix:r},t,n).terrain),i}function gt(e,t,n){let r=new OffscreenCanvas(t,n).getContext(`2d`,{willReadFrequently:!0});if(r===null)throw Error(`no 2d canvas`);r.drawImage(e,0,0);let{data:i}=r.getImageData(0,0,t,n);return new Uint8Array(i.buffer,i.byteOffset,i.length)}function _t(e){return createImageBitmap(e,{colorSpaceConversion:`none`,premultiplyAlpha:`none`})}async function q(e,t,{scenario:n,gitCommit:r,kinds:i=[`scenario`],startEngine:a=St,renderThumbnail:o=Tt}){let s=structuredClone(e);if(i.includes(`map`)&&!J(s.meta.name))throw Error(`"${s.meta.name}" can't be a map's name`);if(i.length>1&&!vt(s))throw Error(`the map's nations aren't the scenario's`);let c=await t({type:`export_terrain`});if(c===void 0)throw Error(`export_terrain wrote no files`);let l=null;if(i.includes(`scenario`)){let e=await a(xt(s),Ct(c));try{let t=[];B(s,n=>t.push(e.command(n)),{terrain:!1}),t.push(e.command({type:`finalize`})),await Promise.all(t),l=await e.snapshot(r)}finally{e.close()}}return Ue({header:{scenario:n,engineCommit:r,nations:i.includes(`scenario`)?s.nations.map(({id:e,name:t,flag:n,playable:r})=>({id:e,name:t,flag:n,playable:r})):yt(s).map(({id:e,name:t,flag:n})=>({id:e,name:t,flag:n,playable:!1})),kinds:i},files:i.includes(`map`)?{...c,manifest:bt(s,c.manifest)}:c,snapshot:l,thumbnail:await o(c)})}function J(e){return Ve.shape.name.safeParse(e).success}function vt(e){return e.mapNations.length===e.nations.length&&e.mapNations.every((t,n)=>t.name===e.nations[n].name&&t.flag===e.nations[n].flag)}function yt(e){return e.mapNations.flatMap(e=>e.spawn===null?[]:[{...e,spawn:e.spawn}])}function bt(e,t){return{...t,name:e.meta.name,nations:yt(e).map(t=>({name:t.name,coordinates:[t.spawn%e.width,Math.floor(t.spawn/e.width)],...t.flag===null?{}:{flag:t.flag}}))}}function xt(e){let t=W();return{...t,config:{...t.config,...e.config}}}async function St(e,t){let n=new R(e,void 0,void 0,t);return await n.initialize(),{command:e=>n.editorCommand(e),snapshot:e=>n.snapshot(e),close:()=>n.cleanup()}}function Ct(e){return{...e,mapBin:e.mapBin?.slice(),map4xBin:e.map4xBin?.slice(),map16xBin:e.map16xBin?.slice()}}function wt(e){let{width:t,height:n}=e.manifest.map4x,{rgba:r}=ft(e.map4xBin,t,n);return new Uint8ClampedArray(r.buffer)}async function Tt(e){let t=wt(e),n=Math.max(1,Math.floor(e.manifest.map4x.width/2)),r=new OffscreenCanvas(n,t.length/4/n);r.getContext(`2d`).putImageData(new ImageData(t,n,r.height),0,0);let i=await r.convertToBlob({type:`image/webp`,quality:.45});if(i.type!==`image/webp`)throw Error(`this browser can't encode a webp thumbnail`);return new Uint8Array(await i.arrayBuffer())}function Et(e,t,n,r,i,a,o){let s=[],c=new Set,l=Math.abs(n-e),u=-Math.abs(r-t),d=e<n?1:-1,f=t<r?1:-1,p=l+u,m=e,h=t;for(;Dt(s,c,m,h,i,a,o),!(m===n&&h===r);){let e=2*p;e>=u&&(p+=u,m+=d),e<=l&&(p+=l,h+=f)}return s}function Dt(e,t,n,r,i,a,o){let s=i*i+i,c=Math.max(0,n-i),l=Math.min(a-1,n+i),u=Math.max(0,r-i),d=Math.min(o-1,r+i);for(let i=u;i<=d;i++){let o=i-r;for(let r=c;r<=l;r++){let c=r-n;if(c*c+o*o>s)continue;let l=i*a+r;if(t!==null){if(t.has(l))continue;t.add(l)}e.push(l)}}}var Ot=class{constructor(e,t,n,r){this.editor=e,this.radius=t,this.changes=n,this.edit=r,this.last=null,this.pending=new Set,this.changed=!1}moveTo(e,t){let{width:n,height:r}=this.editor.doc,i=this.last??{x:e,y:t},a=Et(i.x,i.y,e,t,this.radius,n,r);for(let e of a)this.changes(e)&&this.pending.add(e);this.last={x:e,y:t}}flush(){if(this.pending.size===0)return;let e=[...this.pending];this.pending.clear(),this.editor.apply(this.edit(e)),this.changed=!0}end(){return this.flush(),this.editor.commit(),this.changed}},kt=class extends Ot{constructor(e,t,n){let{doc:r}=e;super(e,n,e=>r.terrain[e]!==t,e=>({type:`set_terrain`,tiles:e,terrain:e.map(()=>t)}))}},At=class extends Ot{constructor(e,t,n){let{doc:r}=e;super(e,n,e=>{let n=r.owners[e];return t===null?n!==0:O(r.terrain[e])&&(n===0||r.nations[n-1].id!==t)},e=>({type:`set_owner`,tiles:e,owner:t}))}};function jt(e,t,n,r,i,a){let o=Mt(e,t,a);if(o!==null)return o;if(e.config.disabledUnits?.includes(n))return`disabled`;if(n===b.Warship)return i===null?`no_nation`:e.terrain[t]===0?e.warships.length>=1e3?`too_many`:{type:`place_warship`,warship:{nation:i,tile:t}}:`land`;let s=e.owners[t];return s===0?`unowned`:n===b.Port&&!Ie(e,t)?`no_shore`:{type:`place_structure`,structure:{type:n,tile:t,nation:e.nations[s-1].id,level:n===b.DefensePost?1:r}}}function Mt(e,t,n){let r=t%e.width,i=Math.floor(t/e.width),a=null,o=n*n,s=t=>{let n=t%e.width-r,a=Math.floor(t/e.width)-i,s=n*n+a*a;return s>o?!1:(o=s,!0)};for(let t of e.structures)s(t.tile)&&(a={type:`remove_structure`,tile:t.tile});for(let t of e.warships)s(t.tile)&&(a={type:`remove_warship`,tile:t.tile});return a}var Nt=1e6,Pt=128;async function Ft(e,t,n=Lt){return e.publish({scenarioId:t.id,title:It(t.name),description:t.description.trim()===``?v(`scenario_editor.workshop_description`):t.description,previewPng:await n(t.thumbnail,Nt),changeNote:v(`scenario_editor.version`,{version:t.version})})}function It(e){let t=new TextEncoder,n=e.trim()||v(`scenario_editor.untitled`);for(;t.encode(n).length>Pt;)n=Array.from(n).slice(0,-1).join(``);return n}async function Lt(e,t){let n=await createImageBitmap(new Blob([e],{type:`image/webp`}));try{let{width:e,height:r}=n;for(;;){let i=new OffscreenCanvas(e,r);i.getContext(`2d`).drawImage(n,0,0,e,r);let a=await i.convertToBlob({type:`image/png`}),o=new Uint8Array(await a.arrayBuffer());if(o.length<=t||e===1&&r===1)return o;let s=Math.sqrt(t/o.length)*.9;e=Math.max(1,Math.floor(e*s)),r=Math.max(1,Math.floor(r*s))}}finally{n.close()}}var Rt=1.0015,zt=50,Bt=8,Y={terrain:[`terrain`,`spawn`],scenario:[`territory`,`units`]};function Vt(e,t){return Y[t].includes(e)?e:e===`spawn`?`territory`:e===`territory`?`spawn`:Y[t][0]}function Ht(e){return e.mapNations.map(({id:e,name:t,spawn:n})=>({id:e,name:t,tile:n}))}var Ut=[`territory`,`borderStamp`,`name`,`structure`,`unit`,`bar`],Wt=10,Gt=100,Kt={terrain:`scenario_editor.tool_terrain`,territory:`scenario_editor.tool_nations`,units:`scenario_editor.tool_units`,spawn:`scenario_editor.tool_nations`},qt={[b.City]:`unit_type.city`,[b.DefensePost]:`unit_type.defense_post`,[b.SAMLauncher]:`unit_type.sam_launcher`,[b.MissileSilo]:`unit_type.missile_silo`,[b.Port]:`unit_type.port`,[b.Factory]:`unit_type.factory`,[b.Warship]:`unit_type.warship`},Jt={disabled:`scenario_editor.unit_disabled`,unowned:`scenario_editor.structure_unowned`,no_shore:`scenario_editor.structure_no_shore`,no_nation:`scenario_editor.warship_no_nation`,land:`scenario_editor.warship_land`,too_many:`scenario_editor.warship_too_many`},Yt=[[b.City,`unit_type.city`],[b.DefensePost,`unit_type.defense_post`],[b.Port,`unit_type.port`],[b.Warship,`unit_type.warship`],[b.TransportShip,`unit_type.boat`],[b.MissileSilo,`unit_type.missile_silo`],[b.SAMLauncher,`unit_type.sam_launcher`],[b.AtomBomb,`unit_type.atom_bomb`],[b.HydrogenBomb,`unit_type.hydrogen_bomb`],[b.MIRV,`unit_type.mirv`],[b.Factory,`unit_type.factory`]],Xt=5,X=Te.filter(e=>e.code!==`xx`&&e.restricted!==!0),Zt={unauthorized:`scenario_editor.error_unauthorized`,entitlement:`scenario_editor.error_entitlement`,limit:`scenario_editor.error_limit`,conflict:`scenario_editor.error_conflict`,rejected:`scenario_editor.error_rejected`,name_not_allowed:`scenario_editor.error_name_not_allowed`,description_not_allowed:`scenario_editor.error_description_not_allowed`,nation_not_allowed:`scenario_editor.error_nation_not_allowed`,map_name_not_allowed:`scenario_editor.error_map_name_not_allowed`,unpublished:`scenario_editor.error_unpublished`,not_found:`scenario_editor.draft_not_found`,request_failed:`scenario_editor.error_request_failed`};function Z(e){return v(Zt[e])}var Q=1e3;function Qt(e){return{...e,mapBin:e.mapBin?.slice(),map4xBin:e.map4xBin?.slice()}}var $=class extends fe{constructor(...e){super(...e),this.draftId=null,this.status=`start`,this.error=``,this.drafts=[],this.listError=``,this.localDrafts=[],this.moving=null,this.name=``,this.width=Q,this.height=Q,this.stockMap=``,this.stockSize=null,this.doc=null,this.tab=`terrain`,this.tool=`terrain`,this.terrainKind=`land`,this.elevation=0,this.brushRadius=2,this.unitType=b.City,this.structureLevel=1,this.unitProblem=null,this.spawnProblem=!1,this.mapNationId=null,this.placingSpawn=!1,this.nationId=null,this.playMenu=!1,this.settingsOpen=!1,this.settingsRemoved=null,this.starting=!1,this.publishing=!1,this.publishedVersion=null,this.alsoWorkshop=!0,this.publishScenario=!0,this.publishMap=!1,this.publishDialog=!1,this.publishedToWorkshop=!1,this.editor=null,this.sessionDoc=null,this.saver=null,this.session=null,this.camera=null,this.gestures=null,this.stroke=null,this.pendingClick=null,this.hover=null,this.spawnList=null,this.spawnsPlacedAt=null,this.hudBus=new l,this.abort=new AbortController}createRenderRoot(){return this}connectedCallback(){super.connectedCallback(),window.addEventListener(`keydown`,e=>this.onKey(e),{signal:this.abort.signal}),window.addEventListener(`beforeunload`,e=>{this.saver?.pending()&&e.preventDefault()},{signal:this.abort.signal}),this.draftId===null?this.listDrafts():this.openDraft(this.draftId)}disconnectedCallback(){super.disconnectedCallback(),this.abort.abort(),this.saver?.flush(),this.endSession()}updated(){this.spawnsPlacedAt=null}async listDrafts(){let[e,t]=await Promise.all([L(),qe.list().catch(e=>(console.error(`scenario editor: listing local drafts failed:`,e),[]))]);typeof e==`string`?(this.drafts=[],this.listError=Z(e)):(this.drafts=e,this.listError=``),this.localDrafts=t}async moveDraft(e){if(this.moving===null){this.moving=e;try{let t=await Xe(e);typeof t==`string`&&x(Z(t))}catch(e){console.error(`scenario editor: moving the draft failed:`,e),x(v(`scenario_editor.move_failed`))}finally{this.moving=null}await this.listDrafts()}}async openDraft(e){this.status=`loading`;try{let t=await Ke(e);if(this.abort.signal.aborted)return;if(typeof t==`string`){this.fail(Z(t));return}let n=t??await this.blankDraft(e);if(this.abort.signal.aborted)return;if(typeof n==`string`){this.fail(Z(n));return}this.setDraft(e);let r=this.startSession(n);t===null&&this.saveDraft(),await r}catch(e){console.error(`scenario editor: opening the draft failed:`,e),this.fail(v(`scenario_editor.open_failed`))}}async blankDraft(e){let t=await L();if(typeof t==`string`)return t;let n=t.find(t=>t.id===e);if(n===void 0)return`not_found`;let r=N(n.name,Q,Q);return{...r,meta:{...r.meta,description:n.description}}}async createBlank(){if(!A(this.width,this.height)||!this.draftNameOk())return;let e=N(this.draftName(),this.width,this.height);await this.create(async()=>({doc:e}))}async createFromStock(){let e=c.find(e=>e.type===this.stockMap);e===void 0||!this.draftNameOk()||await this.create(async()=>lt(this.draftName(),await oe(h,e.type,S.Normal)))}async create(e){this.status=`loading`;try{let{doc:t,files:n}=await e(),r=await We(t.meta);if(this.abort.signal.aborted)return;if(typeof r==`string`){this.fail(Z(r));return}this.setDraft(r.id);let i=this.startSession(t,n);this.saveDraft(),await i}catch(e){console.error(`scenario editor: creating the draft failed:`,e),this.fail(v(`scenario_editor.create_failed`))}}draftName(){let e=v(`scenario_editor.untitled`);return this.name.trim()||(J(e)?e:`Untitled scenario`)}draftNameOk(){return this.name.trim()===``||J(this.name.trim())}setDraft(e){this.draftId=e,this.saver=new Ye(e,()=>this.editor?.doc??this.sessionDoc,()=>this.requestUpdate()),history.replaceState(history.state,``,window.location.pathname+window.location.search+u(e))}fail(e){this.endSession(),this.error=e,this.status=`error`}async pickStockMap(e){this.stockMap=e,this.stockSize=null;let t=c.find(t=>t.type===e);if(t!==void 0)try{let{width:n,height:r}=(await le(t.type)).map;this.stockMap===e&&(this.stockSize={width:n,height:r})}catch(e){console.error(`scenario editor: loading the map's manifest failed:`,e)}}async resize(){let e=this.doc,t=this.draftId;if(!(e===null||t===null||this.starting)&&A(this.width,this.height)&&!(this.width===e.width&&this.height===e.height)){this.endStroke(),this.status=`loading`;try{let t=ze(e,this.width,this.height),n=this.startSession(t);this.saveDraft(),await n}catch(e){console.error(`scenario editor: resizing failed:`,e),this.fail(v(`scenario_editor.open_failed`))}}}async createFromHeightmap(e){let t=e.files?.[0];if(e.value=``,t===void 0||this.status!==`start`||!this.draftNameOk())return;let n=this.draftName(),r,i=null;try{i=await _t(t);let e=mt(i.width,i.height);if(e===null){x(v(`scenario_editor.import_heightmap_too_small`,{width:i.width,height:i.height,min:100}));return}let{width:a,height:o}=e;r=ht(n,a,o,gt(i,a,o))}catch(e){console.error(`scenario editor: reading the heightmap failed:`,e),x(v(`scenario_editor.import_heightmap_failed`));return}finally{i?.close()}this.status!==`start`||this.abort.signal.aborted||await this.create(async()=>({doc:r}))}async createFromFile(e){let t=e.files?.[0];if(e.value=``,t===void 0||this.status!==`start`||!this.draftNameOk())return;let n=this.draftName(),r;try{r=Ze.parse(JSON.parse(await t.text()))}catch(e){console.error(`scenario editor: reading the scenario file failed:`,e),x(v(`scenario_editor.import_file_failed`));return}this.status!==`start`||this.abort.signal.aborted||(J(r.meta.name)||(r={...r,meta:{...r.meta,name:n}}),await this.create(async()=>({doc:r})))}undoOrRedo(e){let t=this.editor;t===null||this.status!==`ready`||this.starting||this.stroke===null&&((e?!t.canRedo():!t.canUndo())||(e?t.redo():t.undo(),this.settingsRemoved=null,this.saveDraft(),this.requestUpdate()))}saveDraft(){this.saver?.changed()}selectedNation(){return this.doc?.nations.find(e=>e.id===this.nationId)??null}applyEdit(e){let t=this.editor;t===null||this.status!==`ready`||this.starting||(this.endStroke(),this.settingsRemoved=null,t.apply(e),t.commit(),this.saveDraft(),this.requestUpdate())}selectedMapNation(){return this.doc?.mapNations.find(e=>e.id===this.mapNationId)??null}placingNation(){return this.placingSpawn?this.selectedMapNation():null}pickMapNation(e){e!==this.mapNationId&&(this.placingSpawn=!1),this.mapNationId=e,this.spawnProblem=!1}setMapNation(e,t){if(Object.keys(t).every(n=>t[n]===e[n])||!M.safeParse({...e,...t}).success){this.requestUpdate();return}this.applyEdit({type:`set_map_nation`,id:e.id,...t})}addNation(){let e=this.doc;if(e===null||e.nations.length>=400)return;let t=je(e,e=>v(`scenario_editor.new_nation_name`,{n:e}));this.applyEdit({type:`add_nation`,nation:t}),this.nationId=t.id}setNation(e,t){let n={type:`set_nation`,id:e.id,...t};if(Object.keys(t).every(n=>t[n]===e[n])||!P.safeParse(n).success){this.requestUpdate();return}this.applyEdit(n)}onKey(e){if(this.publishDialog&&e.key===`Escape`){this.publishDialog=!1;return}if(this.placingSpawn&&e.key===`Escape`){this.placingSpawn=!1,this.spawnProblem=!1;return}let t=e.target;if(t instanceof HTMLInputElement&&(t.type===`text`||t.type===`number`))return;let n=t instanceof HTMLInputElement||t instanceof HTMLSelectElement;if(!e.metaKey&&(e.key===`[`||e.key===`]`)){if(n)return;this.setBrushRadius(this.brushRadius+(e.key===`]`?1:-1));return}if(!(e.ctrlKey||e.metaKey)||e.altKey)return;let r=e.key.toLowerCase();if(r===`z`)this.undoOrRedo(e.shiftKey);else if(r===`y`)this.undoOrRedo(!0);else return;e.preventDefault()}onPlay(){if(this.tab===`terrain`){this.playMap();return}let e=this.doc?.nations.filter(e=>e.playable)??[];e.length===1?this.playScenario(e[0].id):this.playMenu=!this.playMenu,this.playMenu&&(this.settingsOpen=!1)}setTab(e){e!==this.tab&&(this.endStroke(),this.pendingClick=null,this.tab=e,this.tool=Vt(this.tool,e),this.unitProblem=null,this.spawnProblem=!1,this.placingSpawn=!1,e===`terrain`&&(this.settingsOpen=!1,this.playMenu=!1),this.showScenarioPasses())}showScenarioPasses(){let e=this.session?.passes;if(e!=null)for(let t of Ut)e.live[t]=this.tab===`scenario`&&e.shown[t]}currentSpawnMarkers(e){let t=this.spawnList;if(t?.editor===e&&t.revision===e.revision)return t.markers;let n=Ht(e.doc);return this.spawnList={editor:e,revision:e.revision,markers:n},n}toggleSettings(){this.settingsOpen=!this.settingsOpen,this.settingsRemoved=null,this.settingsOpen&&(this.playMenu=!1)}setSetting(e,t){let n=this.doc;if(n===null)return;let r={...n.config,[e]:t};if(t===void 0&&delete r[e],JSON.stringify(t)===JSON.stringify(n.config[e])||!D.safeParse(r).success){this.requestUpdate();return}let i=this.counts(n);this.applyEdit({type:`set_config`,config:r});let a=this.counts(n),o={structures:i.structures-a.structures,warships:i.warships-a.warships,alliances:i.alliances-a.alliances};this.settingsRemoved=Object.values(o).some(e=>e>0)?o:null}counts(e){return{structures:e.structures.length,warships:e.warships.length,alliances:e.alliances.length}}playScenario(e){this.testPlay([`scenario`],(t,n,r)=>it(t,e,r))}playMap(){let e=this.doc;if(!(e===null||this.status!==`ready`||this.starting)){if(!J(e.meta.name)){x(v(`scenario_editor.play_map_name_invalid`));return}if(this.endStroke(),!e.terrain.some(O)){x(v(`scenario_editor.play_map_no_land`));return}this.testPlay([`map`],rt)}}async testPlay(e,t){let n=this.editor,r=this.session?.worker??null,i=this.draftId,a=this.saver;if(!(n===null||r===null||i===null||a===null)&&!(this.status!==`ready`||this.starting)){this.endStroke(),this.playMenu=!1,this.starting=!0;try{let o=await a.flush();if(o!==null){x(Z(o));return}let s=await q(n.doc,e=>r.editorCommand(e),{scenario:{id:i,version:0},gitCommit:ee.gitCommit(),kinds:e}),c=document.querySelector(`username-input`),l=c?.resolvedName()??ae(),d=new ie().anonymizeToggle()?null:c?.getClanTag()??null,f=await t(s,i,{username:l.name,clanTag:d});if(this.abort.signal.aborted)return;re(u(i)),this.dispatchEvent(new CustomEvent(`join-lobby`,{detail:f,bubbles:!0,composed:!0,cancelable:!0}))}catch(e){console.error(`scenario editor: test play failed:`,e),x(v(`scenario_editor.play_failed`))}finally{this.starting=!1}}}async publish(){let e=this.editor,t=this.session?.worker??null,n=this.draftId,r=this.saver;if(e===null||t===null||n===null||r===null||this.status!==`ready`||this.starting)return;let i=[...this.publishScenario?[`scenario`]:[],...this.publishMap?[`map`]:[]];if(i.length===0)return;if(this.publishMap&&!J(e.doc.meta.name)){x(v(`scenario_editor.map_name_invalid`));return}let o=e.doc.mapNations.find(e=>e.spawn===null);if(this.publishMap&&o!==void 0){x(v(`scenario_editor.map_nation_no_spawn`,{name:o.name}));return}if(i.length>1&&!vt(e.doc)){x(v(`scenario_editor.map_nations_mismatch`));return}this.publishDialog=!1,this.endStroke(),this.playMenu=!1,this.starting=!0,this.publishing=!0;let s=this.alsoWorkshop?a():null;try{let a=await r.flush();if(a!==null){x(Z(a));return}let o=await L();if(typeof o==`string`){x(Z(o));return}let c=o.find(e=>e.id===n);if(c===void 0){x(Z(`not_found`));return}let l=(c.latestVersion??0)+1,{meta:u}=e.doc,d=new Uint8Array,f=await He(n,await q(e.doc,e=>t.editorCommand(e),{scenario:{id:n,version:l},gitCommit:ee.gitCommit(),kinds:i,renderThumbnail:async e=>d=await Tt(e)}));if(this.abort.signal.aborted)return;if(typeof f==`string`){x(Z(f));return}this.publishedVersion=f.version,this.publishedToWorkshop=!1,s!==null&&await this.publishWorkshop(s,{id:n,name:u.name,description:u.description,version:f.version,thumbnail:d})}catch(e){console.error(`scenario editor: publishing failed:`,e),x(v(`scenario_editor.publish_failed`))}finally{this.starting=!1,this.publishing=!1}}async publishWorkshop(e,t){try{let n=await Ft(e,t);if(this.abort.signal.aborted)return;if(!n.ok)throw Error(n.error);this.publishedToWorkshop=!0,n.legalAgreementRequired&&(e.open(n.itemId).catch(()=>{}),x(v(`scenario_editor.workshop_agreement`)))}catch(e){if(console.error(`scenario editor: Workshop publishing failed:`,e),this.abort.signal.aborted)return;x(v(`scenario_editor.workshop_failed`))}}async startSession(e,t){this.endSession(),this.status=`loading`,this.sessionDoc=e,this.doc=null,this.editor=null,this.width=e.width,this.height=e.height;let n={abort:new AbortController,worker:null,view:null,canvas:null,rafId:null,passes:null};this.session=n;let{signal:r}=n.abort;if(await Promise.all([Se(),this.updateComplete]),r.aborted)return;let i=new ie,a=W(),o=new ye(a.config,!1),s=null,c=null,l=this.querySelector(`player-info-overlay`),u=await ut(e,async e=>{let t=await te(Qt(e));if(r.aborted)throw new DOMException(`closed`,`AbortError`);let u=new R(a,void 0,void 0,e);if(n.worker=u,await u.initialize(),r.aborted)throw u.cleanup(),new DOMException(`closed`,`AbortError`);let d=new we(u,o,t,void 0,``,null,a.gameID,[]);return s=d,c=this.createView(n,t.gameMap,d,o,i),u.start(e=>{if(`errMsg`in e){console.error(`scenario editor: engine error:`,e.errMsg);return}d.update(e),c?.update(d),l?.tick()}),e=>{u.editorCommand(e).catch(t=>{console.error(`scenario editor: command failed:`,e.type,t)})}},t).catch(e=>{if(r.aborted)return null;throw e});u===null||r.aborted||(this.editor=new ot(e,u),this.settingsRemoved=null,this.doc=e,this.status=`ready`,l!==null&&s!==null&&(l.game=s,l.eventBus=this.hudBus,l.transform=this.transform(n.canvas),l.init()))}createView(e,t,n,r,i){let a=t.width(),o=t.height(),s=document.createElement(`canvas`);s.className=`absolute inset-0 w-full h-full`,this.querySelector(`#scenario-editor-canvas`).replaceChildren(s),e.canvas=s;let c=Ce();_e(c,i.graphicsOverrides());let l=null,u;try{u=new be(s,{mapWidth:a,mapHeight:o,unitTypes:[...ge],players:[],maxPlayers:1024},()=>{let e=new Uint8Array(a*o);for(let n=0;n<e.length;n++)e[n]=t.terrainByte(n);return e},new Float32Array(4096*2*4),r,c,e=>(l=e,0),()=>{l=null})}catch(e){throw e instanceof me&&ve(e.glStatus),e}e.view=u,e.passes={live:c.passEnabled,shown:{...c.passEnabled}},this.showScenarioPasses();let d=new et(u);u.onContextRestored=()=>d.restoreContext(n);let f=new tt(a,o);f.fit(s.clientWidth,s.clientHeight),this.camera=f,this.gestures=new nt(f);let p=null,m=t=>{f.step(p===null?0:t-p),p=t,u.setCameraState(f.x,f.y,f.zoom*he());let n=l;l=null,n?.(t),e.rafId=requestAnimationFrame(m),this.stroke?.confirmed&&this.stroke.brush.flush(),this.placeBrushPreview(s),this.placeSpawnMarkers(s)};return e.rafId=requestAnimationFrame(m),d}transform(e){return{screenToWorldCoordinates:(t,n)=>{let r=e.getBoundingClientRect(),i=this.camera.worldAt(t-r.left,n-r.top,r.width,r.height);return new g(Math.floor(i.x),Math.floor(i.y))}}}endSession(){let e=this.session;e!==null&&(this.session=null,e.abort.abort(),e.rafId!==null&&cancelAnimationFrame(e.rafId),e.view?.dispose(),e.canvas?.remove(),e.worker?.cleanup(),this.stroke=null,this.pendingClick=null,this.camera=null,this.gestures=null,this.hudBus=new l)}onPointerDown(e){let t=e.currentTarget;t.setPointerCapture(e.pointerId);let n=t.getBoundingClientRect(),r=e.clientX-n.left,i=e.clientY-n.top,a=this.stroke;if(a!==null)a.confirmed?this.endStroke():this.stroke=null,this.gestures?.down(a.pointerId,a.x,a.y);else if(this.tool===`units`||this.tool===`spawn`)this.pendingClick=e.button===0&&this.gestures?.active===!1?{pointerId:e.pointerId,x:r,y:i}:null;else if(e.button===0&&this.gestures?.active===!1&&this.startStroke(e.pointerId,e.pointerType!==`touch`,r,i,n))return;this.gestures?.down(e.pointerId,r,i)}startStroke(e,t,n,r,i){let a=this.editor;if(a===null||this.status!==`ready`||this.starting)return!1;this.settingsRemoved=null;let o=this.terrainKind===`water`?0:this.terrainKind===`land`?$e(this.elevation):159,s=this.tool===`terrain`?new kt(a,o,this.brushRadius):new At(a,this.selectedNation()?.id??null,this.brushRadius);return this.stroke={pointerId:e,brush:s,x:n,y:r,startX:n,startY:r,confirmed:t},this.paint(n,r,i),!0}paint(e,t,n){let r=this.stroke,i=this.camera;if(r===null||i===null)return;r.x=e,r.y=t;let a=i.worldAt(e,t,n.width,n.height);r.brush.moveTo(Math.floor(a.x),Math.floor(a.y))}endStroke(){let e=this.stroke;e!==null&&(this.stroke=null,e.brush.end()&&this.saveDraft(),this.requestUpdate())}onPointerMove(e){let t=e.currentTarget.getBoundingClientRect();this.hover={x:e.clientX-t.left,y:e.clientY-t.top};let n=this.pendingClick;n?.pointerId===e.pointerId&&Math.hypot(this.hover.x-n.x,this.hover.y-n.y)>Bt&&(this.pendingClick=null);let r=this.stroke;if(r?.pointerId===e.pointerId){if(e.buttons&1){let{x:e,y:n}=this.hover;Math.hypot(e-r.startX,n-r.startY)>Bt&&(r.confirmed=!0),this.paint(e,n,t);return}this.endStroke(),this.gestures?.down(e.pointerId,this.hover.x,this.hover.y)}let i=this.gestures;this.status===`ready`&&i?.active===!1&&this.hudBus.emit(new xe(e.clientX,e.clientY)),i?.move(e.pointerId,e.clientX-t.left,e.clientY-t.top,t.width,t.height)}onPointerCancel(e){this.pendingClick=null,this.stroke?.pointerId===e.pointerId&&!this.stroke.confirmed&&(this.stroke=null),this.onPointerUp(e)}onPointerUp(e){if(this.stroke?.pointerId===e.pointerId&&this.endStroke(),this.pendingClick?.pointerId===e.pointerId){this.pendingClick=null;let t=e.currentTarget.getBoundingClientRect(),n=e.clientX-t.left,r=e.clientY-t.top;if(this.tool===`units`)this.clickUnit(n,r,t);else if(this.placingNation()!==null)this.placeSpawn(n,r,t);else{let e=this.markerAt(n,r,t);e!==null&&this.pickMapNation(e)}}this.gestures?.up(e.pointerId),e.pointerType!==`mouse`&&(this.hover=null)}clickUnit(e,t,n){let r=this.doc,i=this.camera;if(r===null||i===null)return;let a=i.worldAt(e,t,n.width,n.height),o=Math.floor(a.x),s=Math.floor(a.y);if(o<0||s<0||o>=r.width||s>=r.height)return;let c=jt(r,s*r.width+o,this.placedType(r),this.structureLevel,this.selectedNation()?.id??null,Wt/i.zoom);if(typeof c==`string`){this.unitProblem=c;return}this.unitProblem=null,this.applyEdit(c)}tileAt(e,t,n){let r=this.doc,i=this.camera;if(r===null||i===null)return null;let a=i.worldAt(e,t,n.width,n.height),o=Math.floor(a.x),s=Math.floor(a.y);return o<0||s<0||o>=r.width||s>=r.height?null:s*r.width+o}markerAt(e,t,n){let r=this.doc,i=this.camera;if(r===null||i===null)return null;let a=Math.max(Wt,Math.max(12,i.zoom)/2),o=null,s=a;for(let a of r.mapNations){if(a.spawn===null)continue;let c=(a.spawn%r.width+.5-i.x)*i.zoom+n.width/2,l=(Math.floor(a.spawn/r.width)+.5-i.y)*i.zoom+n.height/2,u=Math.hypot(e-c,t-l);(u<s||u===s&&(o===null||o!==this.mapNationId))&&(s=u,o=a.id)}return o}addMapNation(){let e=this.doc;if(e===null||e.mapNations.length>=400)return;let t=Re(e,e=>v(`scenario_editor.new_nation_name`,{n:e}));this.applyEdit({type:`add_map_nation`,nation:t}),this.pickMapNation(t.id)}placeSpawn(e,t,n){let r=this.doc,i=this.placingNation(),a=this.tileAt(e,t,n);r===null||i===null||a===null||(this.spawnProblem=!O(r.terrain[a]),!this.spawnProblem&&(this.placingSpawn=!1,i.spawn!==a&&this.applyEdit({type:`set_map_nation`,id:i.id,spawn:a})))}setBrushRadius(e){this.brushRadius=Math.max(0,Math.min(zt,e))}placeBrushPreview(e){let t=this.brushPreview,n=this.camera,r=this.hover;if(t===null)return;if(r===null||n===null){t.style.display=`none`;return}let i=e.clientWidth,a=e.clientHeight,o=n.worldAt(r.x,r.y,i,a),s=(Math.floor(o.x)+.5-n.x)*n.zoom+i/2,c=(Math.floor(o.y)+.5-n.y)*n.zoom+a/2,l=(2*(this.stroke?.brush.radius??(this.tool===`units`||this.tool===`spawn`?0:this.brushRadius))+1)*n.zoom;t.style.display=`block`,t.style.left=`${s-l/2}px`,t.style.top=`${c-l/2}px`,t.style.width=`${l}px`,t.style.height=`${l}px`}placeSpawnMarkers(e){let t=this.spawnLayer,n=this.camera,r=this.doc;if(t===null||n===null||r===null)return;let i=e.clientWidth,a=e.clientHeight,o=this.editor?.revision,s=this.placingNation(),c=s!==null&&this.hover!==null?{id:s.id,...this.hover}:null,l=c===null?``:`${c.id} ${c.x} ${c.y}`,u=`${o} ${n.x} ${n.y} ${n.zoom} ${i} ${a} ${l}`;if(u===this.spawnsPlacedAt)return;this.spawnsPlacedAt=u;let d=new Map(r.mapNations.map(e=>[e.id,e.spawn]));t.style.setProperty(`--spawn-size`,`${Math.max(12,n.zoom)}px`);for(let e of t.children){let t=e.dataset.spawnMarker;if(c?.id===t){e.hidden=!d.has(t),e.style.transform=`translate(${c.x}px, ${c.y}px)`;continue}let o=e.dataset.tile===``?null:Number(e.dataset.tile);if(e.hidden=o===null||d.get(t)!==o,o===null)continue;let s=o%r.width+.5,l=Math.floor(o/r.width)+.5;e.style.transform=`translate(${(s-n.x)*n.zoom+i/2}px, ${(l-n.y)*n.zoom+a/2}px)`}}onWheel(e){e.preventDefault();let t=e.currentTarget.getBoundingClientRect();this.camera?.zoomAt(e.clientX-t.left,e.clientY-t.top,Rt**+-e.deltaY,t.width,t.height)}render(){return r`
      <!-- Below the game's modals (z-[9999] and up), like the replay viewer. -->
      <div class="fixed inset-0 z-[9000] bg-black text-white">
        <div id="scenario-editor-canvas" class="absolute inset-0"></div>
        <div
          class="absolute inset-0 touch-none cursor-crosshair"
          @pointerdown=${this.onPointerDown}
          @pointermove=${this.onPointerMove}
          @pointerup=${this.onPointerUp}
          @pointercancel=${this.onPointerCancel}
          @pointerleave=${()=>this.hover=null}
          @wheel=${this.onWheel}
          @contextmenu=${e=>{e.preventDefault()}}
        ></div>
        ${this.status===`ready`?r`
                <!-- The frame loop places it (placeBrushPreview). -->
                <div
                  id="scenario-editor-brush"
                  class="pointer-events-none absolute hidden rounded-full border border-white/80 shadow-[0_0_0_1px_rgba(0,0,0,0.6)]"
                ></div>
                ${this.tab===`terrain`?this.renderSpawnMarkers():n}
              `:n}
        <!-- Its offset puts the hover card below the bar. The Terrain tab
             hides the territory and units it describes. -->
        <player-info-overlay
          class=${this.tab===`terrain`?`hidden`:``}
          style="--game-health-offset: 3.5rem"
        ></player-info-overlay>
        ${this.status===`ready`?this.renderBar():n}
        ${this.status===`ready`?this.renderTools():n}
        ${this.status===`ready`&&this.publishDialog?this.renderPublishDialog():n}
        ${this.status===`start`?this.renderStart():n}
        ${this.status===`loading`?this.renderPanel(r`<p>${v(`scenario_editor.loading`)}</p>`):n}
        ${this.status===`error`?this.renderPanel(r`
                <p class="mb-4">${this.error}</p>
                <a class="underline" href=${f()}>
                  ${v(`scenario_editor.exit`)}
                </a>
              `):n}
      </div>
    `}renderSpawnMarkers(){let e=this.selectedMapNation()?.id;return r`
      <div
        id="scenario-editor-spawns"
        class="pointer-events-none absolute inset-0 overflow-hidden"
      >
        ${this.currentSpawnMarkers(this.editor).map(t=>{let n=t.id===e,i=n?`border-yellow-300`:`border-white`,a=n?`bg-yellow-300/50`:`bg-white/40`;return r`<div
            class="absolute top-0 left-0 ${n?`z-10`:``}"
            data-spawn-marker=${t.id}
            data-tile=${t.tile??``}
          >
            <div
              class="absolute size-[var(--spawn-size)] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 shadow-[0_0_0_1px_rgba(0,0,0,0.6)] ${i} ${a}"
            ></div>
            <span
              class="absolute top-[calc(var(--spawn-size)/2_+_2px)] -translate-x-1/2 whitespace-nowrap text-xs [text-shadow:0_0_3px_black] ${n?`font-semibold text-yellow-300`:`text-white`}"
              >${t.name}</span
            >
          </div>`})}
      </div>
    `}renderPanel(e){return r`
      <div class="absolute inset-0 flex items-center justify-center p-4">
        <div
          class="w-full max-w-lg max-h-full overflow-y-auto rounded-lg bg-zinc-900 p-6 shadow-xl"
        >
          ${e}
        </div>
      </div>
    `}sizeInputs(){let e=A(this.width,this.height);return r`
      <label class="flex items-center gap-1">
        ${v(`scenario_editor.width`)}
        <input
          type="number"
          step="4"
          class="w-24 rounded bg-zinc-800 px-2 py-1 text-white"
          .value=${String(this.width)}
          @input=${e=>this.width=Number(e.target.value)}
        />
      </label>
      <label class="flex items-center gap-1">
        ${v(`scenario_editor.height`)}
        <input
          type="number"
          step="4"
          class="w-24 rounded bg-zinc-800 px-2 py-1 text-white"
          .value=${String(this.height)}
          @input=${e=>this.height=Number(e.target.value)}
        />
      </label>
      ${e?n:r`<p class="w-full text-sm text-red-400">
              ${v(`scenario_editor.size_rule`,{max:F.toLocaleString()})}
            </p>`}
    `}renderStart(){let e=`rounded bg-blue-600 px-3 py-1 hover:bg-blue-500 disabled:opacity-50`,t=this.stockSize,i=t!==null&&A(t.width,t.height),a=this.draftNameOk(),o=`${e} ${a?`cursor-pointer`:`pointer-events-none opacity-50`}`,s=c.filter(e=>e.hidden!==!0).map(e=>({type:e.type,name:v(e.translationKey)})).sort((e,t)=>e.name.localeCompare(t.name));return this.renderPanel(r`
      <h1 class="mb-4 text-2xl font-bold">
        ${v(`scenario_editor.title`)}
      </h1>
      ${this.listError===``?n:r`<p class="mb-4 text-sm text-red-400">${this.listError}</p>`}
      ${this.drafts.length>0?r`
              <h2 class="mb-2 font-semibold">
                ${v(`scenario_editor.drafts`)}
              </h2>
              <ul class="mb-4 flex flex-col gap-1">
                ${this.drafts.map(e=>r`
                    <li>
                      <button
                        class="w-full rounded bg-zinc-800 px-3 py-2 text-left hover:bg-zinc-700"
                        @click=${()=>void this.openDraft(e.id)}
                      >
                        ${e.name}
                        <span class="text-sm text-zinc-400">
                          ${e.latestVersion===null?v(`scenario_editor.unpublished`):v(`scenario_editor.version`,{version:e.latestVersion})}
                        </span>
                      </button>
                    </li>
                  `)}
              </ul>
            `:n}
      ${this.localDrafts.length>0?r`
              <h2 class="mb-1 font-semibold">
                ${v(`scenario_editor.local_drafts`)}
              </h2>
              <p class="mb-2 text-sm text-zinc-400">
                ${v(`scenario_editor.local_drafts_hint`)}
              </p>
              <ul class="mb-4 flex flex-col gap-1">
                ${this.localDrafts.map(t=>r`
                    <li
                      class="flex items-center gap-2 rounded bg-zinc-800 px-3 py-2"
                    >
                      <span class="min-w-0 flex-1 truncate">${t.name}</span>
                      <button
                        class=${e}
                        ?disabled=${this.moving!==null}
                        @click=${()=>void this.moveDraft(t.id)}
                      >
                        ${v(this.moving===t.id?`scenario_editor.moving`:`scenario_editor.move_to_account`)}
                      </button>
                    </li>
                  `)}
              </ul>
            `:n}
      <h2 class="mb-2 font-semibold">
        ${v(`scenario_editor.new_scenario`)}
      </h2>
      <label class="mb-3 flex flex-col gap-1">
        ${v(`scenario_editor.name`)}
        <input
          class="rounded bg-zinc-800 px-2 py-1 text-white"
          maxlength="29"
          .value=${this.name}
          @input=${e=>this.name=e.target.value}
        />
        ${a?n:r`<span class="text-sm text-red-400" data-name-invalid>
                ${v(`scenario_editor.name_invalid`)}
              </span>`}
      </label>
      <div class="mb-2 flex flex-wrap items-center gap-3">
        ${this.sizeInputs()}
        <button
          class=${e}
          ?disabled=${!a||!A(this.width,this.height)}
          @click=${()=>void this.createBlank()}
        >
          ${v(`scenario_editor.create_blank`)}
        </button>
      </div>
      <div class="mt-4 flex flex-wrap items-center gap-3">
        <select
          class="rounded bg-zinc-800 px-2 py-1 text-white"
          .value=${this.stockMap}
          @change=${e=>void this.pickStockMap(e.target.value)}
        >
          <option value="">
            ${v(`scenario_editor.pick_stock_map`)}
          </option>
          ${s.map(e=>r`<option value=${e.type}>${e.name}</option>`)}
        </select>
        <button
          class=${e}
          ?disabled=${!a||!i}
          @click=${()=>void this.createFromStock()}
        >
          ${v(`scenario_editor.create_from_stock`)}
        </button>
        ${t===null?n:r`<p class="w-full text-sm ${i?``:`text-red-400`}">
                ${v(i?`scenario_editor.stock_size`:`scenario_editor.stock_too_large`,{width:t.width,height:t.height,max:F.toLocaleString()})}
              </p>`}
      </div>
      <div class="mt-4 flex flex-wrap items-center gap-3">
        <label class=${o}>
          ${v(`scenario_editor.create_from_heightmap`)}
          <input
            type="file"
            accept="image/png"
            class="hidden"
            ?disabled=${!a}
            @change=${e=>void this.createFromHeightmap(e.target)}
          />
        </label>
        <p class="w-full text-sm text-zinc-400">
          ${v(`scenario_editor.heightmap_hint`,{min:100,max:F.toLocaleString()})}
        </p>
      </div>
      <div class="mt-4 flex flex-wrap items-center gap-3">
        <label class=${o}>
          ${v(`scenario_editor.import_file`)}
          <input
            type="file"
            accept=".json,application/json"
            class="hidden"
            ?disabled=${!a}
            @change=${e=>void this.createFromFile(e.target)}
          />
        </label>
        <p class="w-full text-sm text-zinc-400">
          ${v(`scenario_editor.import_file_hint`)}
        </p>
      </div>
    `)}renderBar(){let e=this.doc,t=`rounded bg-zinc-700 px-3 py-1 hover:bg-zinc-600 disabled:opacity-50`,i=(e,t,n)=>r`<button
        class="flex-1 border-b-4 border-transparent px-4 text-base font-semibold text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100 aria-selected:border-blue-500 aria-selected:bg-zinc-800 aria-selected:text-white"
        role="tab"
        aria-selected=${this.tab===e}
        title=${v(n)}
        data-tab=${e}
        @click=${()=>this.setTab(e)}
      >
        ${v(t)}
      </button>`;return r`
      <div
        class="absolute top-0 left-0 right-0 flex min-h-12 flex-wrap items-center gap-3 bg-zinc-900/90 px-4"
      >
        <span class="font-semibold">${e.meta.name}</span>
        <div class="flex max-w-xl flex-1 self-stretch" role="tablist">
          ${i(`terrain`,`scenario_editor.tab_terrain`,`scenario_editor.tab_terrain_hint`)}
          ${i(`scenario`,`scenario_editor.tab_scenario`,`scenario_editor.tab_scenario_hint`)}
        </div>
        ${this.renderSaveState()}
        ${this.tab===`scenario`?r`<button
                class=${t}
                aria-expanded=${this.settingsOpen}
                @click=${()=>this.toggleSettings()}
              >
                ${v(`scenario_editor.settings`)}
              </button>`:n}
        <button
          class=${t}
          aria-expanded=${this.playMenu}
          ?disabled=${this.starting}
          @click=${()=>this.onPlay()}
        >
          ${v(this.starting&&!this.publishing?`scenario_editor.starting`:`scenario_editor.play`)}
        </button>
        ${this.publishedVersion===null?n:r`<span class="text-sm text-green-400">
                ${v(this.publishedToWorkshop?`scenario_editor.published_workshop`:`scenario_editor.published`,{version:this.publishedVersion})}
              </span>`}
        <button
          class=${t}
          aria-haspopup="dialog"
          ?disabled=${this.starting}
          @click=${()=>this.openPublishDialog()}
        >
          ${v(this.publishing?`scenario_editor.publishing`:`scenario_editor.publish`)}
        </button>
        <a class=${t} href=${f()}>
          ${v(`scenario_editor.exit`)}
        </a>
      </div>
      ${this.playMenu?this.renderPlayMenu():n}
      ${this.settingsOpen?this.renderSettings():n}
    `}renderSaveState(){let e=this.saver;if(e===null)return n;let t=e.error;return t===null?r`<span class="ml-auto text-sm text-zinc-400">
      ${v(e.pending()?`scenario_editor.saving`:`scenario_editor.saved`)}
    </span>`:r`
        <span class="ml-auto text-sm text-red-400">
          ${v(`scenario_editor.save_failed`,{error:Z(t)})}
        </span>
        <button
          class="rounded bg-zinc-700 px-3 py-1 hover:bg-zinc-600"
          @click=${()=>void e.flush()}
        >
          ${v(`scenario_editor.retry`)}
        </button>
      `}openPublishDialog(){this.endStroke(),this.playMenu=!1,this.settingsOpen=!1,this.publishDialog=!0}renderPublishDialog(){let e=(e,t,n,i)=>r`
      <label class="flex items-start gap-2">
        <input
          type="checkbox"
          class="mt-1"
          .checked=${z(e)}
          @change=${e=>t(e.target.checked)}
        />
        <span>
          <span class="font-semibold">${v(n)}</span>
          <span class="block text-zinc-400">${v(i)}</span>
        </span>
      </label>
    `;return r`
      <div
        class="absolute inset-0 z-10 flex items-center justify-center bg-black/60"
        @click=${e=>{e.target===e.currentTarget&&(this.publishDialog=!1)}}
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="scenario-editor-publish-title"
          class="flex w-96 max-w-[calc(100%-2rem)] flex-col gap-3 rounded-lg bg-zinc-900 p-4 text-sm"
        >
          <h2
            id="scenario-editor-publish-title"
            class="text-base font-semibold"
          >
            ${v(`scenario_editor.publish_as`)}
          </h2>
          ${e(this.publishScenario,e=>this.publishScenario=e,`scenario_editor.publish_scenario`,`scenario_editor.publish_scenario_hint`)}
          ${e(this.publishMap,e=>this.publishMap=e,`scenario_editor.publish_map`,`scenario_editor.publish_map_hint`)}
          ${a()===null?n:r`<label class="flex items-center gap-2">
                  <input
                    type="checkbox"
                    .checked=${z(this.alsoWorkshop)}
                    @change=${e=>this.alsoWorkshop=e.target.checked}
                  />
                  ${v(`scenario_editor.publish_workshop`)}
                </label>`}
          <div class="flex justify-end gap-2">
            <button
              class=${`rounded bg-zinc-700 px-3 py-1 hover:bg-zinc-600 disabled:opacity-50`}
              @click=${()=>this.publishDialog=!1}
            >
              ${v(`common.cancel`)}
            </button>
            <button
              class="rounded bg-blue-600 px-3 py-1 hover:bg-blue-500 disabled:opacity-50"
              ?disabled=${this.starting||!this.publishScenario&&!this.publishMap}
              @click=${()=>void this.publish()}
            >
              ${v(`scenario_editor.publish`)}
            </button>
          </div>
        </div>
      </div>
    `}renderPlayMenu(){let e=this.doc.nations.filter(e=>e.playable),t=`rounded bg-zinc-700 px-2 py-1 hover:bg-zinc-600 disabled:opacity-50`;return r`
      <div
        class="absolute top-14 left-1/2 flex max-h-[calc(100%-4.5rem)] w-64 -translate-x-1/2 flex-col gap-2 overflow-y-auto rounded-lg bg-zinc-900/90 p-3 text-sm"
      >
        ${e.length===0?r`<p>${v(`scenario_editor.play_no_playable`)}</p>`:r`
                <h2 class="font-semibold">
                  ${v(`scenario_editor.play_as`)}
                </h2>
                <ul class="flex flex-col gap-1">
                  ${e.map(e=>r`<li>
                        <button
                          class="${t} w-full truncate text-left"
                          @click=${()=>this.playScenario(e.id)}
                        >
                          ${e.name}
                        </button>
                      </li>`)}
                </ul>
              `}
        <button class=${t} @click=${()=>this.playMenu=!1}>
          ${v(`common.cancel`)}
        </button>
      </div>
    `}renderSettings(){let e=this.doc.config,t=`rounded bg-zinc-800 px-2 py-1 text-white`,i=e=>e.target,a=(t,n)=>r`<label class="flex items-center gap-2">
        <input
          type="checkbox"
          .checked=${z(e[t])}
          @change=${e=>this.setSetting(t,i(e).checked)}
        />
        ${v(n)}
      </label>`,o=e.disabledUnits??[],c=e.doomsdayClock?.enabled===!0,l=e.overtime?.enabled===!0;return r`
      <!-- Inert while a test play starts, as the tools panel is. Above
           the tools panel, which it overlaps on a narrow screen. -->
      <div
        class="absolute top-14 left-1/2 z-10 flex max-h-[calc(100%-4.5rem)] w-72 -translate-x-1/2 flex-col gap-2 overflow-y-auto rounded-lg bg-zinc-900/90 p-3 text-sm ${this.starting?`opacity-50`:``}"
        ?inert=${this.starting}
      >
        <h2 class="font-semibold">
          ${v(`scenario_editor.settings`)}
        </h2>
        ${this.settingsRemoved===null?n:r`<p class="text-amber-300" role="status">
                ${v(`scenario_editor.settings_removed`,this.settingsRemoved)}
              </p>`}
        <label class="flex flex-col gap-1">
          ${v(`difficulty.difficulty`)}
          <select
            class=${t}
            @change=${e=>this.setSetting(`difficulty`,e.target.value)}
          >
            ${Object.values(_).map(t=>r`<option value=${t} .selected=${t===e.difficulty}>
                  ${v(`difficulty.${t.toLowerCase()}`)}
                </option>`)}
          </select>
        </label>
        ${a(`instantBuild`,`game_settings.instant_build`)}
        ${a(`infiniteGold`,`game_settings.infinite_gold`)}
        ${a(`infiniteTroops`,`game_settings.infinite_troops`)}
        ${a(`donateGold`,`host_modal.donate_gold`)}
        ${a(`donateTroops`,`host_modal.donate_troops`)}
        <label class="flex items-center gap-2">
          <input
            type="checkbox"
            .checked=${z(e.waterNukes===!0)}
            @change=${e=>this.setSetting(`waterNukes`,i(e).checked||void 0)}
          />
          ${v(`game_settings.water_nukes`)}
        </label>
        <div class="flex items-center gap-2">
          <label class="flex flex-1 items-center gap-2">
            <input
              type="checkbox"
              .checked=${z(c)}
              @change=${e=>this.setSetting(`doomsdayClock`,i(e).checked?{enabled:!0,speed:`normal`}:void 0)}
            />
            ${v(`game_settings.doomsday_clock`)}
          </label>
          ${c?r`<select
                  class=${t}
                  @change=${e=>this.setSetting(`doomsdayClock`,{enabled:!0,speed:e.target.value})}
                >
                  ${s.map(t=>r`<option
                        value=${t}
                        .selected=${t===(e.doomsdayClock?.speed??`normal`)}
                      >
                        ${v(`doomsday_clock_speed.${t}`)}
                      </option>`)}
                </select>`:n}
        </div>
        ${this.numberSetting(`game_settings.max_timer`,e.maxTimerValue??void 0,{min:1,max:120,step:`1`,start:30},e=>this.setSetting(`maxTimerValue`,e))}
        ${this.numberSetting(`game_settings.gold_multiplier`,e.goldMultiplier??void 0,{min:.1,max:1e3,step:`any`,start:2},e=>this.setSetting(`goldMultiplier`,e))}
        ${this.numberSetting(`game_settings.custom_alliances`,e.customAllianceDuration??void 0,{min:0,max:15,step:`1`,start:Xt},e=>this.setSetting(`customAllianceDuration`,e))}
        ${e.customAllianceDuration===0?r`<p class="text-zinc-400">
                ${v(`public_game_modifier.disable_alliances`)}
              </p>`:n}
        ${this.numberSetting(`game_settings.overtime`,l?e.overtime?.startMinutes:void 0,{min:1,max:120,step:`1`,start:30},e=>this.setSetting(`overtime`,e===void 0?void 0:{enabled:!0,startMinutes:e}),l)}
        <div class="flex flex-col gap-1 border-t border-zinc-700 pt-2">
          ${v(`game_settings.disable_units`)}
          ${Yt.map(([e,t])=>r`<label class="flex items-center gap-2">
                <input
                  type="checkbox"
                  .checked=${z(o.includes(e))}
                  @change=${t=>{let n=o.filter(t=>t!==e);i(t).checked&&n.push(e),this.setSetting(`disabledUnits`,n.length>0?n:void 0)}}
                />
                ${v(t)}
              </label>`)}
        </div>
      </div>
    `}numberSetting(e,t,n,i,a=t!==void 0){return r`
      <div class="flex items-center gap-2">
        <label class="flex flex-1 items-center gap-2">
          <input
            type="checkbox"
            .checked=${z(a)}
            @change=${e=>i(e.target.checked?n.start:void 0)}
          />
          ${v(e)}
        </label>
        <input
          type="number"
          min=${n.min}
          max=${n.max}
          step=${n.step}
          class="w-20 rounded bg-zinc-800 px-2 py-1 text-white disabled:opacity-50"
          aria-label=${v(e)}
          ?disabled=${!a}
          .value=${z(a?String(t??n.start):``)}
          @change=${e=>i(e.target.valueAsNumber)}
        />
      </div>
    `}renderTools(){let e=this.editor,t=`rounded px-2 py-1 disabled:opacity-50 aria-pressed:bg-blue-600 bg-zinc-700 hover:bg-zinc-600 aria-pressed:hover:bg-blue-500`,i=(e,n,i,a)=>r`<button
        class="${t} flex-1"
        aria-pressed=${e===n}
        @click=${a}
      >
        ${v(i)}
      </button>`,a=e=>r`<button
        class="flex-1 border-b-2 border-transparent px-2 py-1 font-semibold text-zinc-400 hover:text-zinc-100 aria-pressed:border-blue-500 aria-pressed:text-white"
        aria-pressed=${e===this.tool}
        @click=${()=>{this.tool=e,this.placingSpawn=!1}}
      >
        ${v(Kt[e])}
      </button>`,o=(e,t)=>i(e,this.terrainKind,t,()=>this.terrainKind=e);return r`
      <!-- Inert while a test play starts, whose export reads the document:
           applyEdit ignores edits then, and an input mustn't show one. -->
      <div
        class="absolute top-14 right-2 flex max-h-[calc(100%-4.5rem)] w-64 flex-col gap-2 overflow-y-auto rounded-lg bg-zinc-900/90 p-3 text-sm ${this.starting?`opacity-50`:``}"
        ?inert=${this.starting}
      >
        <div class="flex border-b border-zinc-700">
          ${Y[this.tab].map(a)}
        </div>
        <div class="flex gap-1">
          <button
            class="${t} flex-1"
            ?disabled=${!e.canUndo()}
            @click=${()=>this.undoOrRedo(!1)}
          >
            ${v(`scenario_editor.undo`)}
          </button>
          <button
            class="${t} flex-1"
            ?disabled=${!e.canRedo()}
            @click=${()=>this.undoOrRedo(!0)}
          >
            ${v(`scenario_editor.redo`)}
          </button>
        </div>
        ${this.tool===`terrain`?r`
                <div class="flex gap-1">
                  ${o(`water`,`scenario_editor.water`)}
                  ${o(`land`,`scenario_editor.land`)}
                  ${o(`impassable`,`scenario_editor.impassable`)}
                </div>
                ${this.terrainKind===`land`?r`<label class="flex flex-col gap-1">
                        ${v(`scenario_editor.elevation`,{value:this.elevation})}
                        <input
                          type="range"
                          min="0"
                          max=${30}
                          .value=${String(this.elevation)}
                          @input=${e=>this.elevation=Number(e.target.value)}
                        />
                      </label>`:n}
                ${this.renderBrushSize()} ${this.renderMapSize()}
              `:n}
        ${this.tool===`spawn`?this.renderMapNations():n}
        ${this.tool===`territory`?r`${this.renderBrushSize()} ${this.renderNations()}`:n}
        ${this.tool===`units`?this.renderUnitTool():n}
      </div>
    `}renderBrushSize(){return r`
      <label
        class="flex flex-col gap-1"
        title=${v(`scenario_editor.brush_size_keys`)}
      >
        ${v(`scenario_editor.brush_size`,{value:this.brushRadius})}
        <input
          type="range"
          min="0"
          max=${zt}
          .value=${String(this.brushRadius)}
          @input=${e=>this.setBrushRadius(Number(e.target.value))}
        />
      </label>
    `}renderMapSize(){let e=this.doc;return r`
      <div
        class="flex flex-wrap items-center gap-2 border-t border-zinc-700 pt-2"
      >
        ${this.sizeInputs()}
        <button
          class="rounded bg-zinc-700 px-2 py-1 hover:bg-zinc-600 disabled:opacity-50"
          ?disabled=${!A(this.width,this.height)||this.width===e.width&&this.height===e.height}
          @click=${()=>void this.resize()}
        >
          ${v(`scenario_editor.resize`)}
        </button>
      </div>
    `}unitTypes(e){let t=e.config.disabledUnits??[];return[...i.types,b.Warship].filter(e=>!t.includes(e))}placedType(e){let t=this.unitTypes(e);return t.includes(this.unitType)?this.unitType:t[0]??this.unitType}renderUnitTool(){let e=this.doc,t=this.unitTypes(e),i=this.placedType(e),a=i===b.Warship,o=!a&&i!==b.DefensePost,s=this.selectedNation();return r`
      <label class="flex flex-col gap-1">
        ${v(`scenario_editor.unit_type`)}
        <select
          class="rounded bg-zinc-800 px-2 py-1 text-white"
          @change=${e=>{this.unitType=e.target.value,this.unitProblem=null}}
        >
          ${t.map(e=>r`<option value=${e} .selected=${e===i}>
                ${v(qt[e])}
              </option>`)}
        </select>
      </label>
      ${a?r`<label class="flex flex-col gap-1">
              ${v(`scenario_editor.warship_nation`)}
              <select
                class="rounded bg-zinc-800 px-2 py-1 text-white"
                @change=${e=>{this.nationId=e.target.value||null,this.unitProblem=null}}
              >
                <option value="" .selected=${s===null}>
                  ${v(`scenario_editor.no_nation`)}
                </option>
                ${e.nations.map(e=>r`<option value=${e.id} .selected=${e.id===s?.id}>
                      ${e.name}
                    </option>`)}
              </select>
            </label>`:r`<label
              class="flex flex-col gap-1 ${o?``:`opacity-50`}"
            >
              ${v(`scenario_editor.structure_level`)}
              <input
                type="number"
                min="1"
                max=${Gt}
                step="1"
                class="rounded bg-zinc-800 px-2 py-1 text-white"
                ?disabled=${!o}
                .value=${z(String(o?this.structureLevel:1))}
                @change=${e=>{let t=e.target.valueAsNumber;Number.isInteger(t)&&(this.structureLevel=Math.max(1,Math.min(Gt,t))),this.requestUpdate()}}
              />
            </label>`}
      <p class="text-zinc-400">
        ${v(a?`scenario_editor.warship_hint`:`scenario_editor.structure_hint`)}
      </p>
      ${this.unitProblem===null?n:r`<p class="text-red-400">
              ${v(Jt[this.unitProblem],{max:Qe})}
            </p>`}
    `}renderNations(){let e=this.doc,t=this.selectedNation(),i=`rounded px-2 py-1 disabled:opacity-50 aria-pressed:bg-blue-600 bg-zinc-700 hover:bg-zinc-600 aria-pressed:hover:bg-blue-500`,a=(e,n)=>r`<li>
        <button
          class="${i} w-full truncate text-left"
          aria-pressed=${(t?.id??null)===e}
          @click=${()=>{this.nationId=e,this.spawnProblem=!1}}
        >
          ${n}
        </button>
      </li>`;return r`
      <div
        class="flex items-center justify-between gap-2 border-t border-zinc-700 pt-2"
      >
        <h2 class="font-semibold">
          ${v(`scenario_editor.nations`,{count:e.nations.length,max:400})}
        </h2>
        <button
          class=${i}
          ?disabled=${e.nations.length>=400}
          @click=${()=>this.addNation()}
        >
          ${v(`scenario_editor.add_nation`)}
        </button>
      </div>
      <ul class="flex max-h-60 shrink-0 flex-col gap-1 overflow-y-auto">
        ${a(null,v(`scenario_editor.nobody`))}
        ${e.nations.map(e=>a(e.id,e.name))}
      </ul>
      ${t===null?n:this.renderNation(t)}
    `}renderMapNations(){let e=this.doc,t=this.selectedMapNation(),i=`rounded px-2 py-1 disabled:opacity-50 aria-pressed:bg-blue-600 bg-zinc-700 hover:bg-zinc-600 aria-pressed:hover:bg-blue-500`;return r`
      <p class="text-zinc-400">
        ${v(`scenario_editor.spawn_add_hint`)}
      </p>
      ${this.spawnProblem?r`<p class="text-red-400">
              ${v(`scenario_editor.spawn_land`)}
            </p>`:n}
      <div
        class="flex items-center justify-between gap-2 border-t border-zinc-700 pt-2"
      >
        <h2 class="font-semibold">
          ${v(`scenario_editor.nations`,{count:e.mapNations.length,max:400})}
        </h2>
        <button
          class=${i}
          ?disabled=${e.mapNations.length>=400}
          @click=${()=>this.addMapNation()}
        >
          ${v(`scenario_editor.add_nation`)}
        </button>
      </div>
      ${e.mapNations.length===0?r`<p class="text-zinc-400">
              ${v(`scenario_editor.map_nations_empty`)}
            </p>`:r`<ul
              class="flex max-h-60 shrink-0 flex-col gap-1 overflow-y-auto"
            >
              ${e.mapNations.map(e=>r`<li>
                    <button
                      class="${i} w-full truncate text-left"
                      aria-pressed=${t?.id===e.id}
                      @click=${()=>this.pickMapNation(e.id)}
                    >
                      ${e.name}
                    </button>
                  </li>`)}
            </ul>`}
      ${t===null?n:this.renderMapNation(t)}
    `}renderMapNation(e){let t=this.doc;return r`
      <div class="flex flex-col gap-2 border-t border-zinc-700 pt-2">
        ${this.renderNameAndFlag(e,t=>this.setMapNation(e,t))}
        ${e.spawn===null?r`<p class="text-amber-300">
                ${v(`scenario_editor.spawn_none`)}
              </p>`:r`<p>
                ${v(`scenario_editor.spawn_at`,{x:e.spawn%t.width,y:Math.floor(e.spawn/t.width)})}
              </p>`}
        <button
          class="rounded bg-zinc-700 px-2 py-1 hover:bg-zinc-600 aria-pressed:bg-blue-600 aria-pressed:hover:bg-blue-500"
          aria-pressed=${this.placingSpawn}
          @click=${()=>{this.placingSpawn=!this.placingSpawn,this.spawnProblem=!1}}
        >
          ${v(`scenario_editor.spawn_set`)}
        </button>
        ${this.placingSpawn?r`<p class="text-zinc-400">
                ${v(`scenario_editor.spawn_set_hint`)}
              </p>`:n}
        <button
          class="rounded bg-red-700 px-2 py-1 hover:bg-red-600"
          @click=${()=>this.applyEdit({type:`remove_map_nation`,id:e.id})}
        >
          ${v(`scenario_editor.remove_nation`)}
        </button>
      </div>
    `}renderNameAndFlag(e,t){let n=`rounded bg-zinc-800 px-2 py-1 text-white`,i=e.flag===null||X.some(t=>t.code===e.flag)?X:[{code:e.flag,name:e.flag},...X];return r`
      <label class="flex flex-col gap-1">
        ${v(`scenario_editor.name`)}
        <input
          class=${n}
          maxlength="64"
          .value=${z(e.name)}
          @change=${e=>t({name:e.target.value.trim()})}
        />
      </label>
      <label class="flex flex-col gap-1">
        ${v(`scenario_editor.flag`)}
        <select
          class=${n}
          @change=${e=>t({flag:e.target.value||null})}
        >
          <option value="" .selected=${e.flag===null}>
            ${v(`scenario_editor.no_flag`)}
          </option>
          ${i.map(t=>r`<option value=${t.code} .selected=${t.code===e.flag}>
                ${t.name}
              </option>`)}
        </select>
      </label>
    `}renderNation(e){return r`
      <div class="flex flex-col gap-2 border-t border-zinc-700 pt-2">
        ${this.renderNameAndFlag(e,t=>this.setNation(e,t))}
        ${this.renderScenarioFields(e)} ${this.renderAllies(e)}
        <button
          class="rounded bg-red-700 px-2 py-1 hover:bg-red-600"
          @click=${()=>this.applyEdit({type:`remove_nation`,id:e.id})}
        >
          ${v(`scenario_editor.remove_nation`)}
        </button>
      </div>
    `}renderScenarioFields(e){let t=`rounded bg-zinc-800 px-2 py-1 text-white`,n=e=>e.target;return r`
      <label class="flex flex-col gap-1">
        ${v(`scenario_editor.troops`)}
        <input
          type="number"
          min="0"
          step="1"
          class=${t}
          .value=${z(String(e.troops))}
          @change=${t=>this.setNation(e,{troops:n(t).valueAsNumber})}
        />
      </label>
      <label class="flex flex-col gap-1">
        ${v(`scenario_editor.gold`)}
        <input
          type="number"
          min="0"
          step="1"
          class=${t}
          .value=${z(String(e.gold))}
          @change=${t=>this.setNation(e,{gold:n(t).valueAsNumber})}
        />
      </label>
      <label
        class="flex items-center gap-2"
        title=${v(`scenario_editor.playable_hint`)}
      >
        <input
          type="checkbox"
          .checked=${z(e.playable)}
          @change=${t=>this.setNation(e,{playable:n(t).checked})}
        />
        ${v(`scenario_editor.playable`)}
      </label>
    `}renderAllies(e){let t=this.doc,i=t.nations.filter(t=>t.id!==e.id);return i.length===0||!Ne(t.config)?n:r`
      <div
        class="flex flex-col gap-1"
        title=${v(`scenario_editor.allies_hint`)}
      >
        ${v(`scenario_editor.allies`)}
        <ul class="flex max-h-40 flex-col gap-1 overflow-y-auto">
          ${i.map(n=>{let i=I(t,e.id,n.id)!==-1;return r`<li>
              <label class="flex items-center gap-2">
                <input
                  type="checkbox"
                  .checked=${z(i)}
                  @change=${()=>this.applyEdit({type:i?`remove_alliance`:`add_alliance`,nations:[e.id,n.id]})}
                />
                <span class="truncate">${n.name}</span>
              </label>
            </li>`})}
        </ul>
      </div>
    `}};y([pe({type:String})],$.prototype,`draftId`,void 0),y([w()],$.prototype,`status`,void 0),y([w()],$.prototype,`error`,void 0),y([w()],$.prototype,`drafts`,void 0),y([w()],$.prototype,`listError`,void 0),y([w()],$.prototype,`localDrafts`,void 0),y([w()],$.prototype,`moving`,void 0),y([w()],$.prototype,`name`,void 0),y([w()],$.prototype,`width`,void 0),y([w()],$.prototype,`height`,void 0),y([w()],$.prototype,`stockMap`,void 0),y([w()],$.prototype,`stockSize`,void 0),y([w()],$.prototype,`doc`,void 0),y([w()],$.prototype,`tab`,void 0),y([w()],$.prototype,`tool`,void 0),y([w()],$.prototype,`terrainKind`,void 0),y([w()],$.prototype,`elevation`,void 0),y([w()],$.prototype,`brushRadius`,void 0),y([w()],$.prototype,`unitType`,void 0),y([w()],$.prototype,`structureLevel`,void 0),y([w()],$.prototype,`unitProblem`,void 0),y([w()],$.prototype,`spawnProblem`,void 0),y([w()],$.prototype,`mapNationId`,void 0),y([w()],$.prototype,`placingSpawn`,void 0),y([w()],$.prototype,`nationId`,void 0),y([w()],$.prototype,`playMenu`,void 0),y([w()],$.prototype,`settingsOpen`,void 0),y([w()],$.prototype,`settingsRemoved`,void 0),y([w()],$.prototype,`starting`,void 0),y([w()],$.prototype,`publishing`,void 0),y([w()],$.prototype,`publishedVersion`,void 0),y([w()],$.prototype,`alsoWorkshop`,void 0),y([w()],$.prototype,`publishScenario`,void 0),y([w()],$.prototype,`publishMap`,void 0),y([w()],$.prototype,`publishDialog`,void 0),y([w()],$.prototype,`publishedToWorkshop`,void 0),y([p(`#scenario-editor-brush`)],$.prototype,`brushPreview`,void 0),y([p(`#scenario-editor-spawns`)],$.prototype,`spawnLayer`,void 0),$=y([m(`scenario-editor`)],$);export{$ as ScenarioEditor,Y as TAB_TOOLS,Ht as spawnMarkers,Vt as toolOnTab};