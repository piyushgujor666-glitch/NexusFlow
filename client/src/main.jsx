import React,{useCallback,useEffect,useMemo,useState} from 'react';
import{createRoot}from'react-dom/client';
import {ReactFlow,Background,Controls,MiniMap,addEdge,useNodesState,useEdgesState,Handle,Position} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import{io}from'socket.io-client';
import{LineChart,Line,XAxis,YAxis,Tooltip,ResponsiveContainer}from'recharts';
import './style.css';
import { serializeFlow, parseFlow } from './flow-json.js';
import { mergeAlerts } from './alert-feed.js';
import { resolveApiBaseUrl } from './api-url.js';
import { checkApiHealth } from './api-health.js';
import { mergeTelemetryPoints } from './telemetry-feed.js';
import { createTelemetryBuffer } from './telemetry-buffer.js';
const API=resolveApiBaseUrl(import.meta.env.VITE_API_URL,import.meta.env.DEV);
function Node({data,type}){return <div className={'node '+type}>{type!=='source'&&<Handle type="target" position={Position.Left}/>}<b>{data.label||type}</b><small>{type==='source'?data.sensor:type==='average'?'Window: '+data.window:type==='threshold'?data.operator+' '+data.limit:data.message}</small>{type!=='alert'&&<Handle type="source" position={Position.Right}/>}</div>}
const nodeTypes={source:p=><Node {...p} type="source"/>,average:p=><Node {...p} type="average"/>,threshold:p=><Node {...p} type="threshold"/>,alert:p=><Node {...p} type="alert"/>};
function App(){
 const[nodes,setNodes,onNodesChange]=useNodesState([]),[edges,setEdges,onEdgesChange]=useEdgesState([]),[points,setPoints]=useState([]),[socketStatus,setSocketStatus]=useState('Connecting'),[alerts,setAlerts]=useState([]),[alertError,setAlertError]=useState(''),[status,setStatus]=useState('Loading'),[sim,setSim]=useState(false),[message,setMessage]=useState('');
 const chartData=useMemo(()=>points.slice(-35).map((p,i)=>({index:i,value:p.value})),[points]);
 const onConnect=useCallback(conn=>setEdges(e=>addEdge({...conn,animated:true},e)),[setEdges]);
 useEffect(()=>{
  const healthRequest=new AbortController();
  let healthCheckInFlight=false;
  const refreshHealth=async()=>{
   if(healthCheckInFlight||healthRequest.signal.aborted)return;
   healthCheckInFlight=true;
   try{
    const healthy=await checkApiHealth(API,fetch,healthRequest.signal);
    if(!healthRequest.signal.aborted)setStatus(healthy?'Connected':'API offline');
   }finally{
    healthCheckInFlight=false;
   }
  };
  refreshHealth();
  const healthTimer=window.setInterval(refreshHealth,15000);
  fetch(API+'/api/flow',{signal:healthRequest.signal}).then(r=>{if(!r.ok)throw Error('Graph unavailable');return r.json()}).then(({graph})=>{
   if(!graph||!Array.isArray(graph.nodes)||!Array.isArray(graph.edges))throw Error('Invalid graph response');
   if(!healthRequest.signal.aborted){setNodes(graph.nodes);setEdges(graph.edges)}
  }).catch(()=>{if(!healthRequest.signal.aborted)setMessage('Unable to load the saved rule graph. Check API status and server logs.')});
  fetch(API+'/api/telemetry/recent',{signal:healthRequest.signal}).then(r=>{if(!r.ok)throw Error('Telemetry unavailable');return r.json()}).then(data=>{if(Array.isArray(data)&&!healthRequest.signal.aborted)setPoints(old=>mergeTelemetryPoints(old,data))}).catch(()=>{});
  const alertRequest=new AbortController();
  fetch(API+'/api/alerts',{signal:alertRequest.signal}).then(r=>{if(!r.ok)throw Error('Alerts unavailable');return r.json()}).then(data=>{
   if(!Array.isArray(data))throw Error('Invalid alerts response');
   if(!alertRequest.signal.aborted){setAlerts(old=>mergeAlerts(old,data));setAlertError('')}
  }).catch(()=>{if(!alertRequest.signal.aborted)setAlertError('Unable to load recent alerts. Live alerts may still appear.')});
  const socket=io(API||window.location.origin,{
   reconnection:true,
   reconnectionAttempts:Infinity,
   reconnectionDelay:1000,
   reconnectionDelayMax:10000,
   timeout:10000
  });
  const onSocketConnect=()=>setSocketStatus('Connected');
  const onSocketDisconnect=reason=>{
   setSocketStatus('Reconnecting');
   if(reason==='io server disconnect')socket.connect();
  };
  const onSocketConnectError=()=>setSocketStatus('Reconnecting');
  const onReconnectAttempt=()=>setSocketStatus('Reconnecting');
  const onReconnect=()=>setSocketStatus('Connected');
  const onReconnectFailed=()=>setSocketStatus('Offline');
  socket.on('connect',onSocketConnect);
  socket.on('disconnect',onSocketDisconnect);
  socket.on('connect_error',onSocketConnectError);
  socket.io.on('reconnect_attempt',onReconnectAttempt);
  socket.io.on('reconnect',onReconnect);
  socket.io.on('reconnect_error',onSocketConnectError);
  socket.io.on('reconnect_failed',onReconnectFailed);
  const telemetryBuffer=createTelemetryBuffer(batch=>setPoints(old=>mergeTelemetryPoints(old,batch)));
  const onTelemetry=payload=>telemetryBuffer.push(payload);
  socket.on('telemetry',onTelemetry);
  socket.on('alert',a=>setAlerts(old=>mergeAlerts(old,[a])));
  return()=>{
   healthRequest.abort();
   window.clearInterval(healthTimer);
   alertRequest.abort();
   telemetryBuffer.dispose();
   socket.off('telemetry',onTelemetry);
   socket.off('connect',onSocketConnect);
   socket.off('disconnect',onSocketDisconnect);
   socket.off('connect_error',onSocketConnectError);
   socket.io.off('reconnect_attempt',onReconnectAttempt);
   socket.io.off('reconnect',onReconnect);
   socket.io.off('reconnect_error',onSocketConnectError);
   socket.io.off('reconnect_failed',onReconnectFailed);
   socket.disconnect();
  };
 },[setNodes,setEdges]);
 function exportGraph() {
  try {
   const json=serializeFlow(nodes,edges);
   const blob=new Blob([json],{type:'application/json'});
   const url=URL.createObjectURL(blob);
   const link=document.createElement('a');link.href=url;link.download='nexusflow-graph.json';link.click();
   setTimeout(()=>URL.revokeObjectURL(url),1000);
   setMessage('Exported graph JSON ('+nodes.length+' nodes, '+edges.length+' connections)');
  }catch(error){setMessage('Export failed: '+error.message)}
 }
 async function importGraph(event){
  const file=event.target.files?.[0];event.target.value='';
  if(!file)return;
  try{
   if(file.size>100000)throw Error('File exceeds 100 KB limit');
   const next=parseFlow(await file.text());
   setNodes(next.nodes);setEdges(next.edges);
   setMessage('Imported '+next.nodes.length+' nodes. Click Deploy graph to validate on the server.');
  }catch(error){setMessage('Import failed: '+error.message)}
 }
 async function save(){try{const res=await fetch(API+'/api/flow',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({graph:{nodes,edges}})});const data=await res.json();if(!res.ok)throw Error(data.error);setMessage('Deployed '+data.nodeCount+' nodes and '+data.pathCount+' rule paths')}catch(e){setMessage(e.message)}}
 async function simulate(){try{const res=await fetch(API+'/api/simulation/'+(sim?'stop':'start'),{method:'POST'});if(!res.ok)throw Error('Simulator request failed');setSim(!sim)}catch(e){setMessage(e.message)}}
 function add(type){const id=type+'-'+Date.now();const data={source:{label:'Sensor',sensor:'turbine-1'},average:{label:'Moving Average',window:5},threshold:{label:'Threshold',operator:'>',limit:80},alert:{label:'Alert',message:'Anomaly detected'}}[type];setNodes(old=>[...old,{id,type,position:{x:100+old.length*110,y:100+old.length*55},data}])}
 function editNode(id){const node=nodes.find(n=>n.id===id);if(!node)return;const key={source:'sensor',average:'window',threshold:'limit',alert:'message'}[node.type];const value=window.prompt('Set '+key,node.data[key]);if(value===null)return;setNodes(old=>old.map(n=>n.id===id?{...n,data:{...n.data,[key]:['window','limit'].includes(key)?Number(value):value}}:n))}
 return <main><header><div className="logo"><strong>◈ NEXUSFLOW</strong><span> / MID Review Console</span></div><span className={'pill '+(status==='Connected'?'online':status==='API offline'?'offline':'checking')} role="status" aria-live="polite">● {status}</span></header><section className="hero"><div><p className="eyebrow">INFOTACT SOLUTIONS · ADVANCED MERN</p><h1>Visual IoT Rule Engine</h1><p>Design live sensor pipelines, evaluate custom rules, and monitor IoT data in real time.</p></div><div className="actions"><button onClick={simulate}>{sim?'■ Stop simulator':'▶ Start simulator'}</button><button className="primary" onClick={save}>Deploy graph</button></div></section><section className="stats"><article><span>Graph nodes</span><b>{nodes.length}</b></article><article><span>Connections</span><b>{edges.length}</b></article><article><span>Live readings</span><b>{points.length}</b></article><article><span>Recent alerts</span><b>{alerts.length}</b></article></section><div className="workspace"><section className="panel canvas"><div className="panelhead"><div><h2>Rule builder</h2><p>Drag nodes, connect handles, double-click to edit values</p></div><div className="tools"><button onClick={exportGraph}>↓ Export JSON</button><label className="importbutton">↑ Import JSON<input type="file" accept=".json,application/json" onChange={importGraph} hidden/></label>{['source','average','threshold','alert'].map(t=><button key={t} onClick={()=>add(t)}>+ {t}</button>)}</div></div><div className="flow"><ReactFlow nodes={nodes} edges={edges} nodeTypes={nodeTypes} onNodesChange={onNodesChange} onEdgesChange={onEdgesChange} onConnect={onConnect} onNodeDoubleClick={(_,n)=>editNode(n.id)} fitView><Background color="#dbe8f5"/><Controls/><MiniMap/></ReactFlow></div>{message&&<div className="notice">{message}</div>}</section><section className="panel telemetry"><div className="panelhead"><div><h2>Live telemetry</h2><p>Turbine sensor feed · <span className={'socket-status '+(socketStatus==='Connected'?'online':socketStatus==='Offline'?'offline':'pending')} role="status" aria-live="polite">{socketStatus}</span></p></div></div><div className="chart"><ResponsiveContainer width="100%" height="100%"><LineChart data={chartData}><XAxis dataKey="index"/><YAxis domain={['auto','auto']}/><Tooltip/><Line type="monotone" dataKey="value" stroke="#0891b2" strokeWidth={3} dot={false} isAnimationActive={false}/></LineChart></ResponsiveContainer></div><h3>Triggered alerts</h3>{alertError&&<p role="status">{alertError}</p>}<div className="alerts">{alerts.length?alerts.slice(0,8).map((a,i)=><div key={a.id||a._id||i}>⚠ {a.message||'Threshold triggered'} <small>{new Date(a.at).toLocaleTimeString()}</small></div>):<p>No alerts yet. Start the simulator and wait for an anomaly.</p>}</div></section></div><footer>MongoDB Time-Series · Express · React Flow · RxJS · Socket.IO</footer></main>
}
createRoot(document.getElementById('root')).render(<App/>);
