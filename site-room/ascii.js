// The room drawn with letters ("Agent" view). The scene is rendered small, 4 × 4 dots per letter, and a filter picks the letter for each cell:
// by how bright it is (RAMP, from less to more ink) or, if there is an edge, by its direction (EDGE), so you can recognise the objects.
import * as THREE from "three";
const RAMP = " .,:;~+=ijtfLC0OQ8%#&@", EDGE = "|/-\\", ALL = RAMP + EDGE;

export function ascii(renderer, small) {
  const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 }), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), scene = new THREE.Scene(), cv = document.createElement("canvas"), glyphs = new THREE.CanvasTexture(cv);
  glyphs.minFilter = glyphs.magFilter = THREE.NearestFilter; glyphs.generateMipmaps = false; glyphs.flipY = false;
  // two passes: the first picks letter and colour once per cell (cells: colour + letter number in the alpha); the second just draws them
  const cells = new THREE.WebGLRenderTarget(1, 1, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false });
  const u = { map: { value: rt.texture }, cells: { value: cells.texture }, glyphs: { value: glyphs }, cell: { value: new THREE.Vector2(6, 11) }, grid: { value: new THREE.Vector2(1, 1) }, view: { value: new THREE.Vector2(1, 1) }, turn: { value: 0 }, time: { value: 0 } };
  const pass = fragmentShader => new THREE.ShaderMaterial({ uniforms: u, blending: THREE.NoBlending, depthTest: false, depthWrite: false, vertexShader: "void main(){gl_Position=vec4(position.xy,0.,1.);}", fragmentShader });
  const choose = pass(`
    uniform sampler2D map;uniform vec2 cell,grid;
    vec3 at(vec2 c){vec2 t=.25/grid,p=(c+.5)/grid;return pow(max((texture2D(map,p-t).rgb+texture2D(map,p+t*vec2(1.,-1.)).rgb+texture2D(map,p+t*vec2(-1.,1.)).rgb+texture2D(map,p+t).rgb)*.25,0.),vec3(1./2.2));}
    float L(vec2 c){return dot(at(c),vec3(.30,.55,.15));}
    void main(){
      vec2 c=floor(gl_FragCoord.xy);vec3 col=at(c);float l=dot(col,vec3(.30,.55,.15)),n=${RAMP.length}.;
      float a=L(c+vec2(-1.,1.)),b=L(c+vec2(0.,1.)),d=L(c+vec2(1.,1.)),e=L(c+vec2(-1.,0.)),f=L(c+vec2(1.,0.)),g=L(c+vec2(-1.,-1.)),i=L(c+vec2(0.,-1.)),j=L(c+vec2(1.,-1.));
      vec2 G=vec2(d+2.*f+j-a-2.*e-g,a+2.*b+d-g-2.*i-j)*vec2(cell.y/cell.x*.55,1.);
      float q=floor(min(clamp(pow(l,.80)*1.12,0.,1.)*n,n-1.));
      if(length(G)/(l+.22)>1.05){float t=mod(floor(fract(atan(G.y,G.x)/3.14159265+1.)*4.+.5),4.);q=n+(t==1.?3.:t==3.?1.:t);}      // edge: the stroke that follows its direction
      gl_FragColor=vec4(min(col,1.),q/255.);
    }`);
  const draw = pass(`
    uniform sampler2D cells,glyphs;uniform vec2 cell,grid,view;uniform float turn,time;
    float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*43.);}
    void main(){
      vec2 px=vec2(gl_FragCoord.x,view.y-gl_FragCoord.y),id=floor(px/cell),in1=floor(px-id*cell);
      float k=smoothstep(0.,.25,turn*1.5-.5*h(id+3.)-id.y/grid.y*.75);if(k<=0.)discard;      // letters fall from top to bottom, each at its own pace
      vec4 s=texture2D(cells,(vec2(id.x,grid.y-1.-id.y)+.5)/grid);vec3 col=s.rgb;float n=${RAMP.length}.,q=floor(s.a*255.+.5),v=clamp(pow(dot(col,vec3(.30,.55,.15)),.80)*1.12,0.,1.);if(q>=n)v=min(1.,v+.18);
      if(k<1.)q=floor(h(id+floor(time*24.+turn*40.))*n);                         // while changing, random letters
      float ink=texture2D(glyphs,(vec2(q*cell.x,0.)+in1+.5)/vec2(cell.x*${ALL.length}.,cell.y)).r;
      vec3 hue=col/max(max(col.r,max(col.g,col.b)),.02),tint=mix(vec3(1.),hue,.92)*mix(.30,1.06,smoothstep(0.,.75,v));
      gl_FragColor=vec4(mix(vec3(.039,.027,.022)+col*.10,tint,ink),1.);
    }`);
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), draw); quad.frustumCulled = false; scene.add(quad);

  let full = [1, 1];                                                     // the last row and column of letters can go slightly outside the window
  function size() {
    const dpr = renderer.getPixelRatio(), w = renderer.domElement.width, h = renderer.domElement.height, cw = Math.max(4, Math.round((small() || dpr > 1.4 ? 5 : 6) * dpr)), ch = Math.round(cw * 1.72), cols = Math.ceil(w / cw), rows = Math.ceil(h / ch);
    cv.width = cw * ALL.length; cv.height = ch; const x = cv.getContext("2d"); x.fillStyle = "#000"; x.fillRect(0, 0, cv.width, ch); x.fillStyle = "#fff"; x.textAlign = "center"; x.textBaseline = "alphabetic"; x.font = `500 ${cw * 1.62}px "IBM Plex Mono",Menlo,monospace`;
    [...ALL].forEach((c, i) => { x.save(); x.beginPath(); x.rect(i * cw, 0, cw, ch); x.clip(); x.fillText(c, (i + .5) * cw, ch * .76); x.restore(); });
    glyphs.dispose(); glyphs.needsUpdate = true; u.cell.value.set(cw, ch); u.grid.value.set(cols, rows); u.view.value.set(w, h); rt.setSize(cols * 4, rows * 4); cells.setSize(cols, rows); full = [cols * cw / w, rows * ch / h];
  }
  document.fonts?.load('500 16px "IBM Plex Mono"').then(size, () => {});
  const run = (material, target) => { quad.material = material; renderer.setRenderTarget(target); renderer.render(scene, cam); };
  return {
    size, warm: () => { for (const m of [choose, draw]) { quad.material = m; renderer.compile(scene, cam); } },
    draw(room, eye, turn, time) {                                        // turn: 0 hidden, 1 all letters; in between, on top of the room already drawn
      const v = eye.view, was = v && { ...v }; if (v) eye.setViewOffset(v.fullWidth, v.fullHeight, v.offsetX, v.offsetY, v.width * full[0], v.height * full[1]);
      renderer.setRenderTarget(rt); renderer.render(room, eye); if (was) eye.setViewOffset(was.fullWidth, was.fullHeight, was.offsetX, was.offsetY, was.width, was.height);
      u.turn.value = turn; u.time.value = time; run(choose, cells); renderer.autoClear = turn >= 1; run(draw, null); renderer.autoClear = true;
    },
  };
}
