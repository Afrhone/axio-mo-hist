
const STAGE = document.getElementById('stage');
const META = document.getElementById('meta');
const INSPECTOR = document.getElementById('inspector');
const PROMOTION = document.getElementById('promotionPanel');
const rendererSel = document.getElementById('renderer');
document.getElementById('reloadBtn').addEventListener('click', load);
rendererSel.addEventListener('change', load);

const palette = {
  data:'#7dd3fc', agents:'#34d399', graph:'#c084fc', ui:'#f59e0b', trust:'#f87171', infra:'#94a3b8', human:'#60a5fa', 'human-ai':'#22c55e', bridge:'#fbbf24'
};

async function load() {
  const graph = await fetch('../data/project.graph.json').then(r => r.json());
  META.textContent = JSON.stringify(graph.meta, null, 2);
  renderPromotion(graph.nodes);
  if (rendererSel.value === 'svg') renderSVG(graph);
  else if (rendererSel.value === 'canvas') renderCanvas(graph);
  else renderWebGL(graph);
}

function nodeColor(n){ return palette[n.group] || '#e2e8f0'; }
function norm(n, w, h){ return { x: n.x * w, y: n.y * h }; }
function renderPromotion(nodes){
  PROMOTION.innerHTML = '';
  [...nodes].sort((a,b)=>(b.promotion_score||0)-(a.promotion_score||0)).slice(0,5).forEach(n=>{
    const el = document.createElement('div');
    el.className = 'card';
    el.innerHTML = `<strong>${n.label}</strong><div class="small">group=${n.group} trust=${n.trust ?? '-'} promotion=${n.promotion_score ?? '-'}</div>`;
    PROMOTION.appendChild(el);
  });
}

function inspect(node){ INSPECTOR.textContent = JSON.stringify(node, null, 2); }

function renderSVG(graph){
  STAGE.innerHTML='';
  const w = STAGE.clientWidth || 900, h = STAGE.clientHeight || 700;
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
  svg.style.background = '#0b1020';
  const lookup = Object.fromEntries(graph.nodes.map(n=>[n.id,n]));
  graph.edges.forEach(e=>{
    const a = norm(lookup[e.source], w, h), b = norm(lookup[e.target], w, h);
    const line = document.createElementNS(ns,'line');
    line.setAttribute('x1', a.x); line.setAttribute('y1', a.y); line.setAttribute('x2', b.x); line.setAttribute('y2', b.y);
    line.setAttribute('stroke', '#42516f'); line.setAttribute('stroke-width', 1 + (e.weight || 1));
    svg.appendChild(line);
  });
  graph.nodes.forEach(n=>{
    const p = norm(n, w, h);
    const g = document.createElementNS(ns, 'g');
    const c = document.createElementNS(ns, 'circle');
    c.setAttribute('cx', p.x); c.setAttribute('cy', p.y); c.setAttribute('r', n.size || 12); c.setAttribute('fill', nodeColor(n));
    c.style.cursor='pointer'; c.addEventListener('click', ()=>inspect(n));
    const t = document.createElementNS(ns, 'text');
    t.setAttribute('x', p.x + (n.size || 12) + 6); t.setAttribute('y', p.y + 4); t.setAttribute('fill', '#e8edf7'); t.setAttribute('font-size', '12');
    t.textContent = n.label;
    g.appendChild(c); g.appendChild(t); svg.appendChild(g);
  });
  STAGE.appendChild(svg);
}

function renderCanvas(graph){
  STAGE.innerHTML='';
  const canvas = document.createElement('canvas');
  canvas.width = STAGE.clientWidth || 900; canvas.height = STAGE.clientHeight || 700;
  STAGE.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  const lookup = Object.fromEntries(graph.nodes.map(n=>[n.id,n]));
  const draw = ()=>{
    ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.fillStyle = '#0b1020'; ctx.fillRect(0,0,canvas.width,canvas.height);
    graph.edges.forEach(e=>{
      const a = norm(lookup[e.source], canvas.width, canvas.height), b = norm(lookup[e.target], canvas.width, canvas.height);
      ctx.strokeStyle = '#42516f'; ctx.lineWidth = 1 + (e.weight || 1); ctx.beginPath(); ctx.moveTo(a.x,a.y); ctx.lineTo(b.x,b.y); ctx.stroke();
    });
    graph.nodes.forEach(n=>{
      const p = norm(n, canvas.width, canvas.height);
      ctx.fillStyle = nodeColor(n); ctx.beginPath(); ctx.arc(p.x,p.y,n.size||12,0,Math.PI*2); ctx.fill();
      ctx.fillStyle = '#e8edf7'; ctx.font = '12px sans-serif'; ctx.fillText(n.label, p.x+(n.size||12)+6, p.y+4);
    });
  };
  canvas.addEventListener('click', ev=>{
    const rect = canvas.getBoundingClientRect(), x = ev.clientX-rect.left, y = ev.clientY-rect.top;
    for (const n of graph.nodes){ const p = norm(n, canvas.width, canvas.height); if (Math.hypot(x-p.x,y-p.y) <= (n.size||12)) { inspect(n); break; } }
  });
  draw();
}

function renderWebGL(graph){
  STAGE.innerHTML='';
  const canvas = document.createElement('canvas');
  canvas.width = STAGE.clientWidth || 900; canvas.height = STAGE.clientHeight || 700;
  STAGE.appendChild(canvas);
  const gl = canvas.getContext('webgl');
  if (!gl) { STAGE.innerHTML = '<pre>WebGL non disponible</pre>'; return; }
  const vs = `attribute vec2 a_pos; attribute float a_size; attribute vec3 a_color; varying vec3 v_color; void main(){ gl_Position=vec4(a_pos,0.0,1.0); gl_PointSize=a_size; v_color=a_color; }`;
  const fs = `precision mediump float; varying vec3 v_color; void main(){ vec2 c=gl_PointCoord-vec2(0.5); if(dot(c,c)>0.25) discard; gl_FragColor=vec4(v_color,1.0); }`;
  const compile = (type,src)=>{ const s=gl.createShader(type); gl.shaderSource(s,src); gl.compileShader(s); return s; };
  const program = gl.createProgram(); gl.attachShader(program, compile(gl.VERTEX_SHADER,vs)); gl.attachShader(program, compile(gl.FRAGMENT_SHADER,fs)); gl.linkProgram(program); gl.useProgram(program);
  const pos = [], col = [], sizes = [];
  graph.nodes.forEach(n=>{
    pos.push(n.x*2-1, 1-(n.y*2));
    const hex = (nodeColor(n)).replace('#','');
    col.push(parseInt(hex.slice(0,2),16)/255, parseInt(hex.slice(2,4),16)/255, parseInt(hex.slice(4,6),16)/255);
    sizes.push((n.size||12)*1.4);
  });
  bind('a_pos', new Float32Array(pos), 2); bind('a_color', new Float32Array(col), 3); bind('a_size', new Float32Array(sizes), 1);
  gl.clearColor(0.043,0.063,0.125,1); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.POINTS, 0, graph.nodes.length);
  canvas.addEventListener('click', ev=>{ inspect({renderer:'webgl', note:'Use SVG/Canvas for direct hit-testing', x:ev.offsetX, y:ev.offsetY}); });
  function bind(name, data, size){ const loc=gl.getAttribLocation(program,name); const buf=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,buf); gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc,size,gl.FLOAT,false,0,0); }
}

load();
