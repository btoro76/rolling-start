// Golden State 0–400 m defining scene. Standalone artwork and scenery only.
// Geometry uses world metres, Y up; no track, camera, timing or collision edits.
const tau=2*Math.PI;
const clamp=x=>Math.min(1,Math.max(0,x));
const ease=x=>clamp(x)**2*(3-2*clamp(x));
const bell=(x,size)=>Math.exp(-((x/size)**2));
// A shared landscape domain. The near verge and the triangulated outer
// terrain must use the same art coordinates, weights and intertidal tint.
export const coastX=x=>-548-175*bell(x+720,250)-102*bell(x+270,150)
  -225*bell(x+1300,380)+42*Math.sin(x*.009)+19*Math.sin(x*.027+.5)+8*Math.sin(x*.064)
  +78*bell(x-400,210)-20*bell(x-560,85);
export const meadowWeight=(x,z)=>ease((x+150)/170)*ease((850-x)/170)*ease((150-z)/145)*ease((z+810)/140);
// Whole hillside groups, not random points on a uniformly tan slope. Each
// elliptical drift has an asymmetric warped contour. The same mask controls
// the planted groups and the broad soil/brush colour on the ground.
const driftBands=[
  [409,-252,69,33,-.42,.89],[431,-304,83,29,-.51,.97],
  [479,-350,73,33,-.49,1],[511,-401,94,34,-.55,1],
  [570,-451,88,30,-.43,.96],[633,-431,67,36,.25,.89],
  [644,-493,70,37,-.59,.86],[391,-390,52,47,.64,.79],
  [273,-329,45,38,-.41,.83],[226,-379,69,38,.51,.94],
  [154,-390,66,31,-.6,.87],[259,-444,89,34,.17,.96],
  [184,-463,63,29,-.22,.91],[316,-210,48,23,.62,.7],
  [210,-205,56,30,-.40,.73],[162,-263,44,35,.29,.79],
  [368,-191,58,37,-.54,.95],[411,-214,78,32,-.39,1],
  [469,-247,83,38,-.23,1],[497,-282,90,29,-.45,.97],
  [546,-316,91,40,.33,.99],[592,-356,67,33,-.55,.91],
  [424,-334,65,37,.46,.97],[326,-362,42,28,-.3,.95],
  [238,-317,70,39,.41,1],[215,-346,67,33,-.6,.96],
  [282,-375,57,31,-.7,.95],[204,-422,64,37,.2,.92],
];
export function chaparralDensity(x,z){
  let v=0;
  for(const [cx,cz,rx,rz,a,ch] of driftBands){
    const dx=x-cx,dz=z-cz,c=Math.cos(a),ss=Math.sin(a);
    const u=(dx*c+dz*ss)/rx,w=(-dx*ss+dz*c)/rz;
    if(Math.abs(u)>1.7||Math.abs(w)>1.7)continue;
    const boundary=u*u+w*w+(Math.sin(x*.14+z*.09)+Math.sin(x*.061-z*.117))*.25;
    v=Math.max(v,ch*ease((1.19-boundary)/.82));
  }
  return clamp(v*(.91+.12*Math.sin(x*.063-z*.035)));
}
export const macroWeight=(x,z)=>ease((x-80)/95)*ease((790-x)/100)*ease((-z-70)/105)*ease((z+595)/88);
// Atlas layout: four independently illustrated shrubs above two bunchgrasses
// and two flowering patches. Alpha-tested geometry has an inset gutter.
export function atlasRect(index){
  const col=index%4,row=Math.floor(index/4),g=.012;
  return [(col+g)/4,(1-row+g)/2,(col+1-g)/4,(2-row-g)/2];
}


// Smooth, deterministic value-noise field in world units. Rotated detail
// maps and domain warp separate material appearance from repeating UV cells.
const landscapeNoise=`
  float landscapeHash(vec2 p){
    vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);
  }
  float landscapeNoise(vec2 p){
    vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);
    return mix(mix(landscapeHash(i),landscapeHash(i+vec2(1.0,0.0)),f.x),mix(landscapeHash(i+vec2(0.0,1.0)),landscapeHash(i+vec2(1.0)),f.x),f.y);
  }
  vec2 landscapeWarp(vec2 p){return vec2(landscapeNoise(p),landscapeNoise(p+vec2(27.2,19.7)));}
`;

// Keep the synchronous canvas fallback for the headless geometry tests. In the
// browser the original, authored raster is loaded from this circuit's asset set.
export function coat(texture,filename){
  texture.name='Golden Coast: '+filename;
  // Three's Texture.clone() shares a Source. Isolate it before attaching
  // artwork or a coastal texture would silently recolor the rest of the lap.
  if(texture.source){texture.source=new texture.source.constructor(texture.source.data);texture.needsUpdate=true;}
  if(typeof Image!=='undefined'){
    const artwork=new Image();
    artwork.onload=()=>{
      // The authored image may differ in size from the synchronous test
      // canvas. Release the uploaded placeholder allocation before changing
      // image dimensions; do not issue subimage updates into the old storage.
      texture.dispose?.();
      texture.source=new texture.source.constructor(artwork);
      texture.needsUpdate=true;
    };
    artwork.onerror=()=>console.error('Golden Coast artwork failed to load:',filename);
    artwork.src=new URL('./assets/golden-coast/'+filename,import.meta.url).href;
  }
  return texture;
}

// Preserve the baseline meadow beyond this sector. A continuous world-space
// blend and three differently oriented fine-scale samples remove the ugly
// patchwork seams visible when an authored texture is mapped once per 27m tile.
export function meadowMaterial(T,map,art,sage,macro,opts={}){
  const material=new T.Lit({map,...opts});
  material.onBeforeCompile=shader=>{
    shader.uniforms.coastalGrass={value:art};
    shader.uniforms.coastalSage={value:sage};
    shader.uniforms.coastalMacro={value:macro};
    shader.vertexShader=shader.vertexShader.replace('#include <common>',`#include <common>
      attribute vec2 coastalUV;
      attribute float coastalWeight;
      attribute float coastalShore;
      attribute vec2 coastalDetailField;
      attribute vec2 foothillField;
      varying vec2 vFoothillField;
      varying vec2 vCoastalUV;
      varying float vCoastalWeight;
      varying float vCoastalShore;
      varying vec2 vCoastalDetailField;`).replace('#include <begin_vertex>',`#include <begin_vertex>
      vCoastalUV = coastalUV;
      vCoastalWeight = coastalWeight;
      vCoastalShore = coastalShore;
      vCoastalDetailField = coastalDetailField;
      vFoothillField = foothillField;`);
    shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
      uniform sampler2D coastalGrass;
      uniform sampler2D coastalSage;
      uniform sampler2D coastalMacro;
      varying vec2 vFoothillField;
      varying vec2 vCoastalUV;
      varying float vCoastalWeight;
      varying float vCoastalShore;
      varying vec2 vCoastalDetailField;
      ${landscapeNoise}`).replace('#include <color_fragment>',`#include <color_fragment>
        // Mix the complete original albedo, not the texture multiplied by
        // incompatible vertex colours. Both land meshes converge to exactly
        // the same world-space material in the defining region.
        float weight=clamp(vCoastalWeight,0.0,1.0);
        if(weight>.001){
          vec2 p=vCoastalUV;
          vec2 warped=p+9.0*(landscapeWarp(p*.031)-.5);
          float coarse=landscapeNoise(p*.014+vec2(11.6,9.1));
          float growth=landscapeNoise((p+15.0*landscapeWarp(p*.019))*.048);
          float fine=landscapeNoise(p*.15+vec2(19.1,3.2));
          float coverage=smoothstep(.32,.72,coarse*.67+growth*.33);
          vec3 a=texture2D(coastalGrass,warped/5.2).rgb;
          vec3 b=texture2D(coastalGrass,mat2(.741,-.671,.671,.741)*warped/8.1+vec2(.27,.17)).rgb;
          vec3 dry=mix(a,b,.32+.35*fine)*vec3(1.58,1.51,1.10);
          float dryLum=dot(dry,vec3(.299,.587,.114));
          dry=max(vec3(.0),mix(vec3(dryLum),dry,1.19));
          vec3 c=texture2D(coastalSage,mat2(.899,-.438,.438,.899)*warped/6.2).rgb;
          vec3 d=texture2D(coastalSage,mat2(.281,-.960,.960,.281)*warped/9.3+vec2(.73,.22)).rgb;
          vec3 sage=mix(c,d,.35+.3*growth)*vec3(1.37,1.54,1.08);
          vec3 cover=mix(dry,sage,coverage*.69)*mix(.88,1.16,coarse*.64+fine*.36);
          // Macro imagery covers whole swathes (45m rather than 5m fine grass
          // cells). Ground below dense shrub banks shares their dark silvery
          // green tone so shrubs read as continuous vegetation, not dots.
          float mask=clamp(vCoastalDetailField.x,0.0,1.0);
          float brush=clamp(vCoastalDetailField.y,0.0,1.0);
          if(mask>.005){
            vec2 macroUV=(p+8.0*(landscapeWarp(p*.017)-.5))/46.0;
            vec3 first=texture2D(coastalMacro,macroUV).rgb;
            vec3 second=texture2D(coastalMacro,mat2(.86,-.51,.51,.86)*macroUV*.69+vec2(.31,.19)).rgb;
            vec3 broad=mix(first,second,.24+.45*growth)*vec3(1.22,1.20,1.14);
            vec3 sward=mix(broad*.80+dry*.20,broad*.65+sage*.35,brush);
            vec3 colour=mix(vec3(1.10,1.00,.89),vec3(.52,.77,.48),brush);
            // Macro ground paint drives the colour; fine detail reinforces
            // it at the near verge without destroying the middle-distance form.
            cover=mix(cover,sward*colour,mask*.84);
          }

          // A low intertidal strip shows subdued damp mineral/earth; the
          // gold and olive vegetation gradually take over farther inland.
          vec3 shore=mix(cover*vec3(.67,.75,.76),cover*vec3(1.10,1.11,1.08),smoothstep(4.0,24.0,vCoastalShore));
          cover=mix(shore,cover,smoothstep(13.0,42.0,vCoastalShore));
          diffuseColor.rgb=mix(diffuseColor.rgb,cover,weight);
        }
        // Inland pilot: inexpensive macro terrain paint under the same brush
        // associations that place vegetation. No extra noise/texture samples
        // occur on the protected coastal raster at exactly zero weight.
        float inland=clamp(vFoothillField.x,0.0,1.0);
        if(inland>.001){
          vec2 p=vCoastalUV;
          float brush=clamp(vFoothillField.y,0.0,1.0);
          vec3 macro=texture2D(coastalMacro,p/61.0).rgb;
          vec3 fine=texture2D(coastalSage,mat2(.84,-.54,.54,.84)*p/8.8).rgb;
          vec3 grass=mix(macro*vec3(1.40,1.29,1.03),diffuseColor.rgb,.46);
          vec3 sage=mix(macro*vec3(.63,.94,.46),fine*vec3(.76,.88,.55),.52);
          vec3 terrain=mix(grass,sage,brush*.90);
          diffuseColor.rgb=mix(diffuseColor.rgb,terrain,inland*.86);
        }`);
  };
  material.customProgramCacheKey=()=> 'Golden-coast-scene-field-rev8-foothill-pilot';
  return material;
}

// Three unrelated wave scales and directions, gentle domain-warping rather
// than one repeated tile, and broad reflections riding on the vertex depths.
export function oceanMaterial(T,map){
  const material=new T.Basic({map,vertexColors:true}),time={value:0};
  material.onBeforeCompile=shader=>{
    shader.uniforms.goldenSeaTime=time;
    shader.vertexShader=shader.vertexShader.replace('#include <common>',`#include <common>
      varying vec2 vGoldenSea;`).replace('#include <begin_vertex>',`#include <begin_vertex>
      vGoldenSea=position.xz;`);
    shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
      varying vec2 vGoldenSea;
      uniform float goldenSeaTime;
      ${landscapeNoise}`).replace('#include <map_fragment>',`
      #ifdef USE_MAP
        vec2 p=vGoldenSea;
        vec2 q=p+43.0*(landscapeWarp(p*.011+vec2(9.0,16.0))-.5);
        float weather=landscapeNoise(p*.0061+vec2(6.4,21.2));
        float gust=landscapeNoise(p*.021+vec2(15.3,1.4));
        vec3 a=texture2D(map,mat2(.987,-.161,.161,.987)*q/vec2(51.7,36.3)+vec2(goldenSeaTime*.007,0.0)).rgb;
        vec3 b=texture2D(map,mat2(.653,-.758,.758,.653)*q/vec2(83.3,63.8)+vec2(-goldenSeaTime*.004,.61)).rgb;
        vec3 c=texture2D(map,mat2(.916,.401,-.401,.916)*q/vec2(133.1,91.0)+vec2(.29,goldenSeaTime*.003)).rgb;
        vec3 swell=mix(a,b,.27+.41*gust);
        vec3 waves=clamp((mix(swell,c,.17+.21*weather)-vec3(.72))*1.29+vec3(.72),vec3(.45),vec3(1.1));
        diffuseColor.rgb*=waves*mix(.90,1.08,weather);
      #endif`).replace('#include <color_fragment>',`#include <color_fragment>
        #ifdef USE_MAP
          // Broken specular reflection along the sunward bay, not a single
          // rectangular pale patch. Wave slopes determine individual glints.
          float ray=exp(-pow((vGoldenSea.x-355.0)/278.0,2.0)-pow((vGoldenSea.y+860.0)/430.0,2.0));
          float glint=ray*smoothstep(.82,.98,(a.r*.65+b.r*.35))*smoothstep(.34,.86,gust)*.23;
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.79,.91,.94),glint);
        #endif`);
  };
  material.customProgramCacheKey=()=> 'Golden-nonperiodic-ocean-v5';
  material.userData.advanceSea=dt=>{time.value=(time.value+Math.max(0,dt))%7200;};
  return material;
}

// Surf material receives individual wave-run envelopes, so each crest dies
// away at its own end and is modulated by swash/wave turbulence in world units.
export function surfMaterial(T,map,opacity){
  const material=new T.Basic({map,transparent:true,depthWrite:false,side:T.double,opacity});
  material.onBeforeCompile=shader=>{
    shader.vertexShader=shader.vertexShader.replace('#include <common>',`#include <common>
      attribute float foamWeight;
      varying float vFoamWeight;
      varying vec2 vFoamWorld;`).replace('#include <begin_vertex>',`#include <begin_vertex>
      vFoamWeight=foamWeight;vFoamWorld=position.xz;`);
    shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
      varying float vFoamWeight;
      varying vec2 vFoamWorld;
      ${landscapeNoise}`).replace('#include <map_fragment>',`
      #ifdef USE_MAP
        vec4 crest=texture2D(map,vMapUv);
        vec4 detail=texture2D(map,vec2(vMapUv.x*.57+.39,vMapUv.y));
        float drift=landscapeNoise(vFoamWorld*.093);
        float torn=mix(.63,1.0,smoothstep(.22,.78,landscapeNoise(vFoamWorld*.038+vec2(12.0,3.3))));
        diffuseColor.rgb*=mix(crest.rgb,detail.rgb,.25+.35*drift);
        diffuseColor.a*=clamp(pow(max(0.0,mix(crest.a,detail.a,.30)),.69)*vFoamWeight*torn*1.68,0.0,1.0);
      #endif`);
  };
  material.customProgramCacheKey=()=> 'Golden-local-wave-runs-v5';
  return material;
}

// Preserve the local bedding orientation but vary the scale and offset of
// the weathering map across each large rock exposure. This suppresses the
// same fracture motif marching along every ledge and offshore stack.
function rockMaterial(T,map,strata,color){
  const material=new T.Lit({map,color,side:T.double,emissive:0x675d49,emissiveIntensity:.19});
  material.onBeforeCompile=shader=>{
    shader.uniforms.coastalStrata={value:strata};
    shader.vertexShader=shader.vertexShader.replace('#include <common>',`#include <common>
      varying vec3 vCoastalRock;`).replace('#include <begin_vertex>',`#include <begin_vertex>
      vCoastalRock=position;`);
    shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
      varying vec3 vCoastalRock;
      uniform sampler2D coastalStrata;
      ${landscapeNoise}`).replace('#include <map_fragment>',`
      #ifdef USE_MAP
        vec2 p=vCoastalRock.xz;
        vec2 shift=.35*(landscapeWarp(p*.083+vCoastalRock.y*.03)-.5);
        float weather=landscapeNoise(p*.037+vec2(9.3,12.8));
        vec3 a=texture2D(map,vMapUv+shift).rgb;
        vec3 b=texture2D(map,vMapUv*vec2(.72,1.27)+shift*1.65+vec2(.37,.17)).rgb;
        vec3 bedding=texture2D(coastalStrata,vMapUv*vec2(.83,1.39)+shift*.91+vec2(.53,.23)).rgb;
        vec3 stone=mix(mix(a,b,.22+.48*weather),bedding,.21+.25*weather);
        // The material itself has mineral variation; broaden the weathered
        // exposure and dampen the lowest offshore strata, not every rock.
        stone*=mix(vec3(.91,.94,.99),vec3(1.18,1.13,1.04),weather)*mix(.82,1.0,smoothstep(.1,4.0,vCoastalRock.y));
        diffuseColor.rgb*=stone;
      #endif`);
  };
  material.customProgramCacheKey=()=> 'Golden-randomized-rock-weathering-v5b';
  return material;
}

export function coastalDetail({T,t,mesh,canvas,vec,coastX,heightAt,nearest,rockMap,strataMap,surfaceHeight,vergeHeight,botanicalMap,bluffMap,macroMap}){
  const {Geometry,Attribute,Lit,Basic,Color}=T;
  const rng=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  // A generic mesh accumulator with a material-specific UV layout. Double-
  // sided transparent elements are separate meshes, not opaque solid boxes.
  function forms(){
    const xyz=[],uv=[],ids=[];
    const v=(x,y,z,u=0,w=0)=>{const i=xyz.length/3;xyz.push(x,y,z);uv.push(u,w);return i;};
    const tri=(a,b,c)=>ids.push(a,b,c);
    const quad=(a,b,c,d)=>{tri(a,b,c);tri(a,c,d);};
    const geometry=()=>{const g=new Geometry();g.setAttribute('position',new Attribute(xyz,3));g.setAttribute('uv',new Attribute(uv,2));g.setIndex(ids);g.computeVertexNormals();return g;};
    return {v,tri,quad,geometry};
  }
  function rockIsland(x,z,w,h,d,seed){
    // Weather-carved sea stack with taper, shelf/ridge profiles and asymmetry.
    // A submerged foot anchors each stack; the sea-facing face is striated.
    const b=forms(),r=rng(seed),n=29,levels=[[-3,1.13],[1,1],[h*.21,.98],[h*.32,.84],[h*.53,.86],[h*.67,.70],[h*.80,.58],[h,.31]],rings=[];
    const bias=(r()-.5)*w*.45;
    for(let i=0;i<levels.length;i++){
      const [y,k]=levels[i],ring=[];
      for(let j=0;j<=n;j++){
        const a=j/n*tau,f=i/(levels.length-1),fracture=.075*Math.tanh(1.6*Math.sin(a*5.3+seed)),irregular=1+.18*Math.sin(a*3+seed)+.13*Math.cos(a*5+seed*.2)+fracture+.065*Math.cos(a*8+seed*.2+i*.5);
        const rise=(i===0?0:h*(.075*Math.sin(a*3.2+seed+i)+.055*Math.cos(a*6.3+i*.6)+.10*Math.cos(a+seed*.4)*f));
        ring.push(b.v(x+bias*f+w*k*irregular*Math.cos(a),y+rise,z+d*k*irregular*Math.sin(a)+d*.11*f*Math.sin(a*2+seed),j/n*w/7.5,(y+rise)/7.2));
      }rings.push(ring);
    }
    for(let i=1;i<rings.length;i++)for(let j=0;j<n;j++)b.quad(rings[i-1][j],rings[i-1][j+1],rings[i][j+1],rings[i][j]);
    for(let j=1;j<n;j++)b.tri(rings.at(-1)[0],rings.at(-1)[j],rings.at(-1)[j+1]);
    const obj=mesh(b.geometry(),rockMaterial(T,rockMap,strataMap,0xddcbb0));obj.name='Weathered offshore sea stack';obj.castShadow=true;
  }
  // Actual coast rock face: jagged headland profiles of variable elevation. A
  // low saddle between masses keeps the open sailing view as the driver turns.
  const face=forms(),xs=[];
  for(let x=115;x<=735;x+=3.4){
    const fade=Math.min(1,(x-115)/45,(735-x)/45);
    const z=coastX(x),headland=Math.exp(-(((x-138)/55)**2))+.53*Math.exp(-(((x-630)/85)**2)),
      tall=fade*(4.2+7.1*headland+1.35*Math.sin(x*.069)+1.15*Math.cos(x*.117));
    // Top fans back into the existing headland, not a rectangular wall on top.
    const topZ=z+18+4*Math.sin(x*.049),top=Math.max(1.4,Math.min(heightAt(x,topZ)+.25,tall));
    const fault=2.3*Math.sin(x*.071)+1.25*Math.cos(x*.171),p=[[-2.1,z-2.8],[1.1,z-2+1.15*Math.sin(x*.13)],[top*.31+fault*.23,z+2.4+1.65*Math.cos(x*.073)],[top*.69+fault*.38,z+3.9+1.15*Math.sin(x*.092)],[top,topZ],[heightAt(x,z+29)+.12,z+29]];
    xs.push(p.map(([y,cz],j)=>face.v(x+(j>0?.8*Math.sin(x*.153+j):0),y,cz,x/26,j<4?y/15:(y+(j-3)*3)/15)));
  }
  for(let j=1;j<xs.length;j++)for(let i=1;i<xs[j].length;i++)face.quad(xs[j-1][i-1],xs[j][i-1],xs[j][i],xs[j-1][i]);
  const bluff=mesh(face.geometry(),rockMaterial(T,rockMap,strataMap,0xd8c5a5));bluff.name='Eroded coastal rock ledges';bluff.castShadow=true;
  // Varied distant natural stacks, intentionally separated from sailing lanes.
  for(const [x,z,w,h,d,seed] of [[-58,-613,31,22,15,81],[-24,-628,23,13,11,37],[-86,-590,19,11,10,44],[605,-596,28,15,18,19],[629,-604,32,22,22,21],[654,-620,23,14,15,35],[678,-625,15,7,12,55]]){
    if(z<coastX(x)-d-8)rockIsland(x,z,w,h,d,seed);
  }

  // ONE attached, eroded headland exposure. The shape is a terrain patch
  // with a sloping turf-backed ridge and fractured, steep outer face, rather
  // than independent elliptical rocks or stacked discs. Its footprint tapers
  // underground at every edge. Position/UV/fold strata are explicitly authored
  // in the local u/v plane; faults break the apparent horizontal bedding.
  const headland=forms(),tufts=[],marks=[],N=93,M=47;
  // The old distant outcrop was an ornament on the skyline. Project this
  // connected riven face much closer, along the right outer shoulder, where
  // its real relief occupies the middle-distance racing view. The ridge axes
  // follow the eastern hill rather than looking like a front-facing slab.
  const cx=458,cz=-302,ux=.62,uz=.7846,vx=-.7846,vz=.62,halfLength=90;
  const cliffProfile=[[-1,0],[-.81,.18],[-.63,.64],[-.39,.91],[-.18,1],[.07,.98],
    [.24,.92],[.295,.87],[.34,.68],[.39,.65],[.435,.42],[.49,.38],[.57,.28],[.64,.23],[.76,.11],[1,0]];

  function interpolate(profile,x){
    for(let k=1;k<profile.length;k++)if(x<=profile[k][0]){
      const [a,b]=profile[k-1],[c,d]=profile[k];
      return b+(d-b)*clamp((x-a)/(c-a));
    }
    return profile.at(-1)[1];
  }
  function cliffCoordinates(u,v){
    const q=halfLength*u,edge=ease((1-Math.abs(u))*3.7),ridge=23.8+11.3*bell((u+.37),.37)+9.1*bell((u-.39),.26)+2.7*Math.sin(u*8.8+.6);
    const fractured=.072*Math.sin(u*20.6)+.028*Math.cos(u*43.3)+.049*Math.sin(u*10.57);
    const cut=.22*bell(u+.17,.092)+.17*bell(u-.48,.064)+.085*bell(u+.69,.035);
    const p=Math.max(-1,Math.min(1,v+fractured*Math.sin((v+1)*Math.PI/2)));
    const width=35*(1+.15*Math.cos(u*4.7)+.13*Math.sin(u*11.2));
    let d=v*width+edge*(3.1*Math.sin(u*7.3)+2.8*Math.cos(u*13.2));
    // Faults in the exposed face fold the silhouette and open dark recesses.
    const fluted=(1.28*Math.sin(u*37.1+v*2.9)+.82*Math.cos(u*57.3-v*4.2))*.9;
    d+=fluted*edge*Math.sin(Math.PI*(v+1)/2);
    const x=cx+q*ux+d*vx,z=cz+q*uz+d*vz,base=surfaceHeight(x,z);
    const relief=edge*Math.max(0,interpolate(cliffProfile,p)-cut*ease((p+.4)/.62))*ridge;
    const chipped=(Math.sin(u*61.7+v*12.7)*.67+Math.sin(u*26.8-v*31.1)*.38)*edge*Math.sin(Math.PI*(v+1)/2);
    return {x,z,y:base-.27+relief+chipped,base,p,edge,relief};
  }
  for(let j=0;j<=M;j++){
    const v=-1+2*j/M,row=[];
    for(let i=0;i<=N;i++){
      const u=-1+2*i/N,q=cliffCoordinates(u,v);
      // V is rock bedding height, not the parametric grid row: exposed
      // surfaces stretch naturally as layers dip and fissures bend.
      const idx=headland.v(q.x,q.y,q.z,(halfLength*u+2.4*Math.sin(v*5.2))/17,(q.y+2.1*Math.sin(u*8.7))/12);
      const cap=ease((.16-q.p)/.24);
      const foot=ease((q.p-.56)/.35);
      const fracture=ease((.2-q.relief)/1.6);
      const seams=ease((Math.sin(u*22.3+v*4.2)-.55)/.38)*ease((.40-q.p)/.22)*.47;
      tufts.push(clamp(Math.max(cap,foot,1-q.edge,fracture,seams)));
      const shadow=(1-.33*bell(u+.17,.082)-.26*bell(u-.48,.065)-.10*bell(u+.69,.035));
      marks.push(shadow,shadow*.99,shadow*.97);
      row.push(idx);
    }
    if(j>0)for(let i=1;i<=N;i++){
      const base=(j-1)*(N+1)+i;
      // Alternate triangular diagonals so a visible mesh seam is not repeated.
      if((i+j)%2===0)headland.quad(base-1,base,base+N+1,base+N);
      else{headland.tri(base-1,base,base+N);headland.tri(base,base+N+1,base+N);}
    }
  }
  const cliff=headland.geometry();cliff.setAttribute('bluffTurf',new Attribute(tufts,1));cliff.setAttribute('color',new Attribute(marks,3));
  const bluffMat=new Lit({map:bluffMap,vertexColors:true,color:0xffffff,side:T.double});
  bluffMat.onBeforeCompile=shader=>{
    shader.uniforms.bluffMeadow={value:macroMap};
    shader.uniforms.weatheredBluff={value:rockMap};
    shader.vertexShader=shader.vertexShader.replace('#include <common>',`#include <common>
      attribute float bluffTurf;
      varying float vBluffTurf;
      varying vec2 vBluffWorld;`).replace('#include <begin_vertex>',`#include <begin_vertex>
      vBluffTurf=bluffTurf;
      vBluffWorld=position.xz;`);
    shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
      varying float vBluffTurf;
      varying vec2 vBluffWorld;
      uniform sampler2D bluffMeadow;
      uniform sampler2D weatheredBluff;`).replace('#include <map_fragment>',`
      #ifdef USE_MAP
        vec3 warm=texture2D(map,vMapUv).rgb;
        vec3 aged=texture2D(weatheredBluff,vMapUv*.76+vec2(.17,.41)).rgb;
        vec3 stone=mix(warm,aged,.40);
        stone=mix(stone,vec3(dot(stone,vec3(.299,.587,.114))),.20)*vec3(.96,1.03,1.06);
        vec3 turf=texture2D(bluffMeadow,vBluffWorld/46.).rgb*vec3(.99,1.12,.88);
        diffuseColor.rgb*=mix(stone,turf,smoothstep(.12,.95,vBluffTurf));
      #endif`);
  };
  bluffMat.customProgramCacheKey=()=> 'Golden-mid-slope-eroded-bluff-turf-rev7b';
  const headlandMesh=mesh(cliff,bluffMat);headlandMesh.name='Coastal hill sandstone outcrop';headlandMesh.castShadow=true;

  // Continuous, low coastal vegetation drifts. Ground masks above correlate
  // to where these genuinely different illustrated species occur. The near
  // shoulder and distant terrain use their actual visible surface heights.
  const rr=rng(9919),thickets=[forms(),forms(),forms(),forms()];
  // Exact planting on the new deformed, triangulated cliff. Find the
  // triangle in (x,z) and interpolate both y and painted turf coverage. This
  // prevents oversize shrub cards drifting above a broad ledge or an eroded face.
  const cp=cliff.attributes.position,ct=cliff.attributes.bluffTurf,idx=cliff.index.array;
  function cliffSurface(x,z){
    const dx=x-cx,dz=z-cz,u=(dx*ux+dz*uz)/halfLength,v=dx*vx+dz*vz;
    if(Math.abs(u)>1.002||Math.abs(v)>53)return null;
    const i=Math.max(0,Math.min(N-1,Math.floor((u+1)*N/2)));
    for(let j=0;j<M;j++)for(let k=0;k<2;k++){
      // Geometry emits exactly 2 tris for each quad, regardless of diagonal.
      const base=(j*N+i)*6+k*3,a=idx[base],b=idx[base+1],c=idx[base+2];
      const ax=cp.getX(a),az=cp.getZ(a),bx=cp.getX(b),bz=cp.getZ(b),cx=cp.getX(c),cz=cp.getZ(c);
      const den=(bz-cz)*(ax-cx)+(cx-bx)*(az-cz);
      if(Math.abs(den)<1e-6)continue;
      const f=((bz-cz)*(x-cx)+(cx-bx)*(z-cz))/den,g=((cz-az)*(x-cx)+(ax-cx)*(z-cz))/den,h=1-f-g;
      if(Math.min(f,g,h)<-.001)continue;
      return {y:f*cp.getY(a)+g*cp.getY(b)+h*cp.getY(c),turf:f*ct.getX(a)+g*ct.getX(b)+h*ct.getX(c)};
    }
    return null;
  }
  function plantHeight(x,z,q){
    let h=surfaceHeight(x,z);
    if(q.d<66.5)h=Math.max(h,q.r.pos.y+q.r.right.y*t.wallOffset*q.side+
       vergeHeight(q.r.s,q.side,q.d));
    const ch=cliffSurface(x,z);
    if(ch&&ch.y>h){
      if(ch.turf<.57)return null;
      h=ch.y;
    }
    return h;
  }
  function foliageCard(batch,x,y,z,half,height,index,rot,tilt){
    const [u,v,U,V]=atlasRect(index),a=Math.cos(rot)*half,b=Math.sin(rot)*half;
    const c=-Math.sin(rot)*tilt,d=Math.cos(rot)*tilt;
    batch.quad(batch.v(x-a,y-.24,z-b,u,v),batch.v(x+a,y-.24,z+b,U,v),
      batch.v(x+a+c,y+height,z+b+d,U,V),batch.v(x-a+c,y+height,z-b+d,u,V));
  }
  // Gridded blue-jitter cells avoid a random stack of sprites. Patch masks
  // give broad natural streams; sparse meadows are deliberately preserved.
  for(let px=104;px<746;px+=4.55)for(let pz=-558;pz<-125;pz+=4.55){
    const x=px+(rr()-.5)*4.55,z=pz+(rr()-.5)*4.55,density=chaparralDensity(x,z);
    if(rr()>1.03*density+.045||macroWeight(x,z)<.23||z<coastX(x)+15)continue;
    const q=nearest(x,z),d=q.d;
    const minimum=q.side<0&&q.r.s>252&&q.r.s<430?11.5:17.5;
    if(q.r.s>432||d<minimum||d>325)continue;
    const h=plantHeight(x,z,q);
    if(h===null||h<2.4)continue;
    // Do not conceal the main bluff face; crest plants and adjacent apron
    // are an intentional connected cap. Exposed face is visible between swaths.
    const near=d<68,kind=Math.floor(rr()*4),grass=rr()<(.20+.20*(1-density));
    const ix=grass?4+Math.floor(rr()*2):kind;
    const size=(near?.91:1.55)+Math.pow(rr(),.73)*(near?2.90:4.02);
    const half=size*(grass?.80:1.22),height=size*(grass?.49:.86);
    const angle=rr()*tau,bi=(x>370?1:0)+(z<-360?2:0),batch=thickets[bi];
    foliageCard(batch,x,h,z,half,height,ix,angle,half*.12);
    foliageCard(batch,x,h,z,half*.91,height*(.93+rr()*.18),grass?ix:(ix+1+Math.floor(rr()*3))%4,angle+1.22,-half*.12);
    if(rr()<.40&&!grass)foliageCard(batch,x,h,z,half*.77,height*.76,(ix+2)%4,angle+2.41,half*.18);
  }
  // Inner bend (nominal 335m) lacks the near-to-middle layered fields.
  // Build shaped native-grass/poppy bands in a local track-side coordinate
  // patch, rather than a row along the rails. No objects enter the clearance.
  for(const [s,off,longRadius,wideRadius,poppyRatio] of [[266,19,24,9,.37],[309,22,28,12,.54],[337,12,22,7,.42],[361,30,26,10,.30],[385,18,20,11,.48]]){
    for(let j=0;j<145;j++){
      const angle=rr()*tau,radius=Math.sqrt(rr()),ss=s+Math.cos(angle)*radius*longRadius,
        d=off+Math.sin(angle)*radius*wideRadius+2.5*Math.sin(ss*.053);
      if(ss<234||ss>425||d<6.3||d>49)continue;
      const r=t.sampleAt(ss),right=vec(r.right.x,0,r.right.z).normalize();
      const p=r.pos.clone().addScaledVector(r.right,-t.wallOffset).addScaledVector(right,-d);
      const q=nearest(p.x,p.z);
      if(q.d<5.4||q.r.s>432||q.side>0)continue;
      const y=plantHeight(p.x,p.z,q);if(y===null||y<2.2)continue;
      const isPoppy=rr()<poppyRatio,ix=(isPoppy?6:4)+Math.floor(rr()*2),scale=.52+Math.pow(rr(),1.2)*1.44;
      const a=rr()*tau,half=scale*(isPoppy?.76:.65),height=scale*(isPoppy?.97:.86),batch=thickets[p.z<-360?2:0];
      foliageCard(batch,p.x,y,p.z,half,height,ix,a,half*.12);
      foliageCard(batch,p.x,y,p.z,half*.9,height*(.87+rr()*.16),ix,a+1.31,-half*.11);
    }
  }
  const scrubMat=new Lit({map:botanicalMap,color:0xe4efd5,alphaTest:.31,side:T.double});
  for(const batch of thickets){
    const geometry=batch.geometry();
    if(!geometry.attributes.position.count)continue;
    const scrub=mesh(geometry,scrubMat);scrub.name='Golden coastal chaparral drifts';scrub.castShadow=true;
  }

  // Sail cloth: visible broad panels, natural off-white color, stitched seams
  // and a contrasting narrow edge. Combined with curved three-dimensional
  // surface this looks like canvas under wind, not a white triangle billboard.
  const sailMap=canvas(512,768,(g,w,h)=>{
    let p=g.createLinearGradient(0,0,w,0);
    for(const [a,c] of [[0,'#a8b5b5'],[.045,'#e6e1cc'],[.24,'#fffbed'],[.62,'#f4f0db'],[.93,'#dedbcc'],[1,'#c3c7bd']])p.addColorStop(a,c);
    g.fillStyle=p;g.fillRect(0,0,w,h);
    const r=rng(9713);for(let i=0;i<5000;i++){
      const x=r()*w,y=r()*h;g.fillStyle=i%2?'#756e5312':'#ffffff29';g.fillRect(x,y,1+r()*5,.8+r()*1.8);
    }
    for(let y=62;y<h;y+=146){g.fillStyle='#b0ab9259';g.fillRect(0,y,w,1.5);g.fillStyle='#fffdf2ad';g.fillRect(0,y+2,w,1);}
    g.fillStyle='#637d905e';g.fillRect(0,0,7,h);g.fillStyle='#b5b09b8e';g.fillRect(w-6,0,6,h);
  });
  const hullMap=canvas(512,192,(g,w,h)=>{
    const p=g.createLinearGradient(0,0,0,h);p.addColorStop(0,'#f6fafa');p.addColorStop(.14,'#ffffff');p.addColorStop(.20,'#b5d1e7');p.addColorStop(.24,'#ffffff');p.addColorStop(.51,'#dde8ee');p.addColorStop(.56,'#345673');p.addColorStop(.69,'#24465f');p.addColorStop(1,'#385169');g.fillStyle=p;g.fillRect(0,0,w,h);
  });
  const wake=canvas(256,256,(g,w,h)=>{
    const r=rng(911),p=g.createLinearGradient(0,0,0,h);
    p.addColorStop(0,'#effffffa');p.addColorStop(.25,'#eaffffe9');p.addColorStop(.62,'#d9faff9e');p.addColorStop(1,'#d8f9ff00');
    g.strokeStyle=p;
    for(let j=0;j<240;j++){const y=r()*h,x=w/2+(r()-.5)*(8+y*.8);g.lineWidth=1+r()*3;g.beginPath();g.moveTo(x,y);g.lineTo(x+(x-w/2)*.1+r()*7,y+3+r()*15);g.stroke();}
    // Continuous tapering V from the stern; small broken foam streaks flank it.
    for(const side of [-1,1]){g.lineWidth=6;g.beginPath();g.moveTo(w/2,0);for(let y=0;y<=h;y+=7)g.lineTo(w/2+side*(7+y*.36+Math.sin(y*.09)*2.4),y);g.stroke();}
  });
  const crest=canvas(72,256,(g,w,h)=>{
    // Feathered bright foam cross-section and ragged, discontinuous crest.
    // Streak texels taper both along the wake and across its edges.
    const rand=rng(3739);
    for(let j=0;j<1850;j++){
      const y=rand()*h,x=w/2+(rand()-.5)*w*.77,d=1-Math.abs(x-w/2)/(w*.5),end=Math.min(1,y/18,(h-y)/43);
      const strength=Math.max(0,d)*Math.max(0,end),alpha=Math.round((.47+.5*rand())*strength*255).toString(16).padStart(2,'0');
      g.fillStyle='#efffff'+alpha;g.beginPath();g.ellipse(x,y,.9+rand()*4.5,1+rand()*7,rand()*.25,0,tau);g.fill();
    }
  });
  const fleet=[
    // x, z, size, heading, hull color, sail variation. Boats occupy distinct
    // depths and directions in the bay; genuine water underlies every hull.
    [12,-684,1.03,1.52,0xc6e0f3,0xffffff],
    [139,-629,.96,.91,0xffffff,0xffffff],
    [223,-608,1.04,-1.33,0x96caee,0xffffff],
    [367,-555,.90,1.45,0xcce2e9,0xfffdfa],
    [501,-660,.82,-1.67,0xf3f6fc,0xf4ffff],
    [542,-551,1.03,.99,0xe8c3af,0xfff7ed]
  ];
  const rigs=[];
  for(let i=0;i<fleet.length;i++){
    const [x,z,scale,yaw,hullTint,sailTint]=fleet[i];
    if(z>coastX(x)-30)continue;
    const hull=forms(),deck=forms(),cabin=forms(),canvasSail=forms(),rig=forms(),wash=forms(),bowWash=forms(),crestRibbons=forms();
    const make=(xx,yy,zz)=>[xx*scale,yy*scale,zz*scale];
    const put=(b,a,u=0,v=0)=>b.v(...make(...a),u,v);
    // Classic displacement racing hull: sharp raised bow, rounded flanks,
    // curved chine below the striped waterline and a transom with real depth.
    const sections=[[-11.2,.15,2.74],[-9.8,.80,2.40],[-7,1.80,2.11],[-2,2.55,1.98],[3,2.68,1.94],[7,2.32,2.08],[10,1.72,2.24]];
    const hullRings=[];
    for(let j=0;j<sections.length;j++){
      const [zz,w,y]=sections[j],r=[];
      for(let k=0;k<=12;k++){
        const a=k*Math.PI/12; // port-to-starboard along round underwater section
        r.push(put(hull,[w*Math.cos(a),y-(3.22+.4*w)*Math.sin(a),zz],j/(sections.length-1),k/12));
      }hullRings.push(r);
    }
    for(let j=1;j<hullRings.length;j++)for(let k=1;k<13;k++)hull.quad(hullRings[j-1][k-1],hullRings[j][k-1],hullRings[j][k],hullRings[j-1][k]);
    for(let j=1;j<sections.length;j++){
      const [z0,w0,y0]=sections[j-1],[z1,w1,y1]=sections[j];
      deck.quad(put(deck,[-w0,y0,z0],0,z0/5),put(deck,[w0,y0,z0],1,z0/5),put(deck,[w1,y1,z1],1,z1/5),put(deck,[-w1,y1,z1],0,z1/5));
    }
    // Low raised cabin with tapered ends/roof, dark inset cockpit and windows.
    const box=(b,cx,cy,cz,w,h,d,slant=.0)=>{
      const vv=[[-w,-h,-d],[w,-h,-d],[w,-h,d],[-w,-h,d],[-w+slant,h,-d+slant],[w-slant,h,-d+slant],[w-slant,h,d-slant],[-w+slant,h,d-slant]].map(a=>put(b,[cx+a[0],cy+a[1],cz+a[2]]));
      for(const c of [[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7],[4,5,6,7]])b.quad(...c.map(k=>vv[k]));
    };
    box(cabin,0,2.55,1.7,1.35,.48,3.15,.24);
    box(rig,0,3.03,2.5,1.12,.21,1.25,.16);
    const tube=(b,a,c,radius)=>{
      const A=vec(...a),B=vec(...c),axis=B.clone().sub(A).normalize(),u=axis.clone().cross(Math.abs(axis.y)>.85?vec(0,0,1):vec(0,1,0)).normalize(),v=axis.clone().cross(u),rings=[];
      for(const P of [A,B]){const q=[];for(let k=0;k<=8;k++){const ang=tau*k/8,pt=P.clone().addScaledVector(u,radius*Math.cos(ang)).addScaledVector(v,radius*Math.sin(ang));q.push(put(b,pt.toArray()));}rings.push(q);}
      for(let j=0;j<8;j++)b.quad(rings[0][j],rings[0][j+1],rings[1][j+1],rings[1][j]);
    };
    const mastZ=-2.2,head=26.8+((i%3)-1)*1.3;
    tube(rig,[0,1,mastZ],[0,head+1.8,mastZ],.13);
    tube(rig,[0,3.7,mastZ],[.35,3.7,8.8],.12);
    tube(rig,[0,head,mastZ],[0,1.75,-11.1],.036);
    for(const sx of [-1,1])tube(rig,[0,head-2,mastZ],[sx*2.3,1.12,-1.2],.04);
    function sail(y0,y1,zAt,widthAt,billow,edge){
      const rows=[];
      for(let j=0;j<=18;j++){
        const q=j/18,y=y0+(y1-y0)*q,w=widthAt(q),r=[];
        for(let k=0;k<=12;k++){
          const u=k/12,z=zAt(q)+edge*u*w,xx=billow*Math.sin(Math.PI*u)*Math.pow(1-q,.65)+.10*u;
          r.push(put(canvasSail,[xx,y+Math.sin(u*Math.PI)*.27*(1-q),z],u,q));
        }rows.push(r);
      }
      for(let j=1;j<rows.length;j++)for(let k=1;k<rows[j].length;k++)canvasSail.quad(rows[j-1][k-1],rows[j-1][k],rows[j][k],rows[j][k-1]);
    }
    sail(3.8,head,q=>mastZ, q=>11.25*Math.pow(1-q,.76)+.05,2.1,1);
    sail(3.25,head*.79,q=>mastZ,q=>8.5*Math.pow(1-q,.96)+.04,1.28,-1);
    // Boat wake is attached to the hull direction. UVs follow its widening V.
    const stern=10.4;
    for(let j=0;j<17;j++){
      const f=j/16,a=stern-1.8+f*65,w=3.5+f*18,yy=(.30-j*.002)/scale;
      const v0=put(wash,[-w,yy,a],0,1-f),v1=put(wash,[w,yy,a],1,1-f);
      if(j)wash.quad(v0-2,v0-1,v1,v0);
    }
    // The broken bow wash crosses the waterline and continues along the hull
    // flanks. A visible bright water contact stops the suspended cutout look.
    for(const sign of [-1,1])for(let j=0;j<=18;j++){
      const f=j/18,zz=-12.25+f*27,w=.85+1.4*f+2.6*Math.sin(Math.PI*f*.78),outer=w+1.6+1.1*f,yy=.21/scale;
      const a=put(bowWash,[sign*w,yy,zz],.35,1-f),b=put(bowWash,[sign*outer,yy,zz],.67,1-f);
      if(j)bowWash.quad(a-2,b-2,b,a);
    }
    // Small but readable foam ridges. Projected from a nearly grazing race
    // camera the paper-thin alpha wash alone disappears into the sea texture.
    // These low wave crests use a feathered ragged raster, vary in width and
    // break apart at the ends instead of making straight white vector lines.
    for(const sign of [-1,1])for(let k=0;k<3;k++){
      const start=k===0?-11:10.3+k*3.8,len=k===0?31:48-k*5,steps=24;
      for(let j=0;j<=steps;j++){
        const f=j/steps,zz=start+f*len;
        const x=sign*(k===0?(.85+Math.min(3.2,f*16)+f*3.8):3+k*1.5+f*(12+k*2))+.28*Math.sin(f*27+i+k),
          w=(.38+.85*Math.sin(Math.PI*f))*(1-.53*f),h=(.45+.13*Math.sin(f*31+k))/scale;
        const a=put(crestRibbons,[x-w,h,zz],0,1-f),b=put(crestRibbons,[x+w,h,zz],1,1-f);
        if(j)crestRibbons.quad(a-2,b-2,b,a);
      }
    }
    const parts=[];
    function part(geometry,material,name){const obj=mesh(geometry.geometry(),material);obj.name=name;parts.push(obj);}
    part(hull,new Lit({map:hullMap,color:hullTint,side:T.double}),'Curved sailing yacht hull');
    part(deck,new Lit({color:0xb39973,side:T.double}),'Yacht teak deck');
    part(cabin,new Lit({color:0xf0eddd,side:T.double}),'Sailing yacht deck cabin');
    part(rig,new Lit({color:0x435363,side:T.double}),'Yacht mast and standing rigging');
    // Material is intentionally light-toned, diffuse cloth rather than a bright
    // emissive sign; double sided panel geometry is shaded and curved.
    part(canvasSail,new Lit({map:sailMap,color:sailTint,emissive:0x3b382d,emissiveIntensity:.5,side:T.double}),'Bowed mainsail and jib');
    part(bowWash,new Basic({map:wake,transparent:true,depthWrite:false,side:T.double,opacity:1}),'Bow ripple and foamy waterline');
    part(wash,new Basic({map:wake,transparent:true,depthWrite:false,side:T.double,opacity:1}),'Tapered sailing wake');
    part(crestRibbons,new Basic({map:crest,transparent:true,depthWrite:false,side:T.double,opacity:1}),'Breaking foam wake crests');
    rigs.push({x,z,yaw,i,parts});
  }
  const base=t.updateScenery;let time=0;
  t.updateScenery=(dt=0)=>{
    base(dt);time+=Math.min(.1,Math.max(0,dt));
    for(const {x,z,yaw,i,parts} of rigs){
      // Small sailing movement and gentle bob. All parts and wakes retain their
      // shared transform; actual boat motion is distinguishable from parallax.
      const dx=Math.sin(yaw)*(-time*.38),dz=Math.cos(yaw)*(-time*.38);
      for(let j=0;j<parts.length;j++){const p=parts[j];p.position.set(x+dx,j>=parts.length-3?0:.09*Math.sin(time*.7+i),z+dz);p.rotation.y=yaw+.02*Math.sin(time*.45+i);}
    }
  };
  t.updateScenery(0);
}
