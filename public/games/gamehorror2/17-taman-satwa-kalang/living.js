"use strict";
// All distances in metres. The park's RNG is reserved for gameplay and saves.
const livingFrame = (() => {
  let initialized = false,
    randomState = 0x17cc3b;
  const random = () =>
    (randomState = (Math.imul(randomState, 1664525) + 1013904223) >>> 0) /
    4294967296;
  const wind = { value: 0 },
    day = { value: 0 },
    rainfall = { value: 0 },
    motion = { value: 1 },
    relief = { value: 1 };
  const layers = [],
    beams = [],
    placards = [];
  let gravel, storm, fall;
  // A single packed surface atlas. Red is aggregate, green is eroded grout,
  // blue is exposed mineral colour. Tile every 6 m rather than per mesh.
  function pavement() {
    const tex = texture(512, 512, (c, size) => {
      const img = c.createImageData(size, size);
      for (let y = 0; y < size; y++)
        for (let x = 0; x < size; x++) {
          const row = y >> 5,
            u = (x + 32 * (row % 2)) % 64,
            v = y % 32;
          let edge = Math.min(u, 64 - u, v, 32 - v);
          const wear = random(),
            delta = Math.sin(x * 0.32 + y * 0.17) * 0.25 + wear * 0.64;
          const idx = 4 * (y * size + x);
          img.data[idx] = random() * 100 + 99;
          img.data[idx + 1] = Math.min(255, Math.max(0, (edge - delta) * 210));
          img.data[idx + 2] =
            119 +
            47 *
              Math.sin(
                (row * 71 + (Math.floor((x + 32 * (row % 2)) / 64) % 8)) *
                  37.37,
              ) +
            wear * 49;
          img.data[idx + 3] = 255;
        }
      c.putImageData(img, 0, 0);
      for (let i = 0; i < 54; i++) {
        c.strokeStyle = i % 3 ? "#1f291f99" : "#572a2280";
        c.lineWidth = random() * 1.3 + 0.35;
        let x = random() * size,
          y = random() * size,
          angle = random() * 6.28;
        c.beginPath();
        c.moveTo(x, y);
        for (let j = 0; j < 14; j++) {
          angle += (random() - 0.5) * 1.46;
          x += Math.cos(angle) * 5;
          y += Math.sin(angle) * 4;
          c.lineTo(x, y);
        }
        c.stroke();
      }
    });
    tex.colorSpace = T.NoColorSpace;
    tex.wrapS = tex.wrapT = T.RepeatWrapping;
    tex.anisotropy = compactGPU ? 1 : 3;
    return tex;
  }
  const charMap = texture(512, 512, () => {});
  charMap.colorSpace = T.NoColorSpace;
  let scarRun,
    scarCount = -1;
  function updateScars() {
    const ids = run?.spentTanks || [];
    if (scarRun === run && ids.length === scarCount) return;
    scarRun = run;
    scarCount = ids.length;
    const c = charMap.image.getContext("2d");
    c.clearRect(0, 0, 512, 512);
    for (const id of ids) {
      const q = pressureWorks.points[id];
      if (!q || q.water) continue;
      const x = q.x + 140,
        z = 512 - (q.z + 320);
      const grad = c.createRadialGradient(x, z, 0, x, z, 7.5);
      grad.addColorStop(0, "#fff");
      grad.addColorStop(0.48, "#ffffffdf");
      grad.addColorStop(1, "#fff0");
      c.fillStyle = grad;
      c.fillRect(x - 8, z - 8, 16, 16);
    }
    charMap.needsUpdate = true;
  }
  function hook(material, tag, apply) {
    const previous = material.onBeforeCompile;
    material.customProgramCacheKey = () => tag;
    material.onBeforeCompile = function (shader, renderer) {
      previous.call(this, shader, renderer);
      Object.assign(shader.uniforms, {
        lvChar: { value: charMap },
        lvTime: wind,
        lvDay: day,
        lvRain: rainfall,
        lvMove: motion,
        lvRelief: relief,
        lvFloor: { value: gravel },
        lvCloud: { value: storm },
      });
      apply(shader);
    };
    material.needsUpdate = true;
  }
  const common =
    "uniform sampler2D lvCloud,lvFloor,lvChar; uniform float lvTime,lvDay,lvRain,lvMove;\n";
  // Perturb the *lighting* normal using the packed aggregate and mortar
  // already sampled for albedo. No second atlas or tangent buffers required.
  function raised(shader, height) {
    shader.fragmentShader="uniform float lvRelief;\n"+shader.fragmentShader.replace(
      "#include <normal_fragment_maps>",
      `
      #include <normal_fragment_maps>
      #if __VERSION__ >= 300
        if(lvRelief>0.){
          float altitude17=${height};
          vec3 a17=dFdx(-vViewPosition), b17=dFdy(-vViewPosition);
          vec3 u17=cross(b17,normal), v17=cross(normal,a17);
          float det17=dot(a17,u17);
          vec3 slope17=(dFdx(altitude17)*u17+dFdy(altitude17)*v17)*sign(det17)/max(1e-9,abs(det17));
          float amount17=1.-smoothstep(4.,16.,vViewPosition.z);
          normal=normalize(normal-amount17*clamp(slope17,vec3(-.31),vec3(.31)));
        }
      #endif`
    );
  }
  // Project the zoo's opaque geometry into an atlas once. Near-contact and
  // raking sunlight occupy separate channels. No extra scene render.
  function shadeAtlas() {
    const n = compactGPU ? 768 : 1536;
    const mask = texture(n, n, (c, w) => {
      c.fillStyle = "black";
      c.fillRect(0, 0, w, w);
      c.setTransform(w / 222, 0, 0, -w / 222, w / 2, w / 2);
      c.globalCompositeOperation = "lighter";
      const matrix = new T.Matrix4();
      for (const group of scenery) {
        if (group.material !== staticLit || !group.isInstancedMesh) continue;
        for (let i = 0; i < group.instanceMatrix.count; i++) {
          group.getMatrixAt(i, matrix);
          const a = matrix.elements,
            x = a[12],
            y = a[13],
            z = a[14],
            h = Math.abs(a[5]),
            dx = Math.abs(a[0]) + Math.abs(a[8]),
            dz = Math.abs(a[2]) + Math.abs(a[10]);
          if (
            Math.abs(x) > 111 ||
            Math.abs(z) > 111 ||
            y < 0 ||
            y > 13 ||
            h < 0.06 ||
            Math.max(dx, dz) > 36
          )
            continue;
          if (y - h * 0.5 < 0.35) {
            c.fillStyle = "#850000";
            c.fillRect(
              x - dx * 0.5 - 0.07,
              z - dz * 0.5 - 0.07,
              dx + 0.14,
              dz + 0.14,
            );
            c.fillStyle = "#300000";
            c.fillRect(
              x - dx * 0.5 - 0.25,
              z - dz * 0.5 - 0.25,
              dx + 0.5,
              dz + 0.5,
            );
          }
          if (h < 0.36 && y < 0.35) continue;
          c.fillStyle = "#008000";
          const top = y + h * 0.5,
            low = y - h * 0.5;
          const l = x - dx * 0.5,
            r = x + dx * 0.5,
            b = z + dz * 0.5,
            t = z - dz * 0.5;
          c.beginPath();
          c.moveTo(l + 0.78 * low, t - 0.5 * low);
          c.lineTo(l + 0.78 * top, t - 0.5 * top);
          c.lineTo(r + 0.78 * top, t - 0.5 * top);
          c.lineTo(r + 0.78 * top, b - 0.5 * top);
          c.lineTo(r + 0.78 * low, b - 0.5 * low);
          c.lineTo(l + 0.78 * low, b - 0.5 * low);
          c.closePath();
          c.fill();
        }
      }
    });
    const canvas = mask.image,
      ctx = canvas.getContext("2d");
    ctx.resetTransform();
    ctx.globalCompositeOperation = "source-over";
    ctx.filter = "blur(1.5px)";
    ctx.drawImage(canvas, 0, 0);
    mask.colorSpace = T.NoColorSpace;
    return mask;
  }
  const reflected = pools.map(() => new T.Vector4());
  const lampColor = pools.map(() => new T.Color());
  function surfaces() {
    const shade = shadeAtlas();
    hook(ground.material, "lv-road", (s) => {
      raised(s, "(stone.r-.54)*.006+stone.g*.008*(.24+curb*.76)");
      s.uniforms.contact17 = { value: shade };
      s.uniforms.reflected17 = { value: reflected };
      s.uniforms.source17 = { value: lampColor };
      s.vertexShader =
        "varying vec3 lvGround;\n" +
        s.vertexShader.replace(
          "#include <begin_vertex>",
          "#include <begin_vertex>\n lvGround=(modelMatrix*vec4(transformed,1.)).xyz;",
        );
      s.fragmentShader =
        common +
        "varying vec3 lvGround; uniform sampler2D contact17; uniform vec4 reflected17[4]; uniform vec3 source17[4];\n" +
        s.fragmentShader.replace(
          "#include <map_fragment>",
          `
        #include <map_fragment>
        vec2 lvP=lvGround.xz;
        vec3 stone=texture2D(lvFloor,lvP/6.).rgb;
        vec2 damp=texture2D(lvCloud,lvP*.078).rg;
        vec2 lane=abs(mod(lvP,40.)-20.);
        float verge=min(lane.x,lane.y);
        float park=step(max(abs(lvP.x),abs(lvP.y)),105.);
        float curb=smoothstep(1.99,2.17,verge)*park;
        float weather=mix(.77,1.31,damp.x);
        vec3 aggregate=mix(vec3(.88,.95,1.06),vec3(1.1,1.,.89),stone.b);
        float pavement=mix(1.,(.44+.56*stone.g)*(.68+.72*stone.b),mix(.36,1.,curb));
        diffuseColor.rgb*=weather*aggregate*pavement*(.63+stone.r*.76);
        // Broken ochre boundary paint, with a gap through intersections.
        float stripe=(1.-smoothstep(.032,.056,abs(verge-1.92)))*step(3.5,max(lane.x,lane.y))*park;
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.31,.195,.063),stripe*smoothstep(.34,.77,damp.y+stone.r*.23));
        float moss=curb*smoothstep(2.3,3.9,verge+damp.y*.5)*smoothstep(.18,.7,damp.x);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.039,.059,.025)*stone.r,moss*.86);
        float lvAsh=texture2D(lvChar,(lvP+vec2(140.,320.))/512.).a;
        diffuseColor.rgb*=mix(vec3(1.),vec3(.24,.14,.11),smoothstep(.15,.8,lvAsh+stone.r*.21));
        // Wind-blown tree shadows stretch onto the paths in daylight.
        float shade=texture2D(lvCloud,lvP*.061+vec2(lvTime*.003,0.)).r;
        diffuseColor.rgb*=mix(1.,.59+.63*smoothstep(.17,.78,shade),lvDay);
      `,
        );
      s.fragmentShader = s.fragmentShader.replace(
        "#include <opaque_fragment>",
        `
        vec2 occlusion17=texture2D(contact17,lvP/222.+.5).rg*park;
        float sunShade=1.-.68*occlusion17.g;
        float contactShadow=1.-.84*occlusion17.r;
        vec3 look=normalize(lvGround-cameraPosition);
        vec2 micro=texture2D(lvFloor,lvP*.92).rb-.5;
        float gloss=smoothstep(.32,.69,damp.x+.14*stone.r);
        vec3 spec17=vec3(0.);
        vec3 ray=reflect(look,normalize(vec3(micro.x*.12,1.,micro.y*.065)));
        for(int i=0;i<4;++i){
          vec3 dv=reflected17[i].xyz-lvGround;
          float dsq=dot(dv,dv);
          float alignment=clamp(dot(ray,normalize(dv)),0.,1.);
          float ripples=pow(alignment,110.)*.74+pow(alignment,19.)*.2;
          spec17+=source17[i]*(reflected17[i].w*ripples/(dsq+6.));
        }
        outgoingLight*=mix(.69,.97,lvDay)*(mix(.91,1.,sunShade)*(1.-lvDay)+sunShade*lvDay);
        outgoingLight+=spec17*(.06+gloss*.58)*(.97-lvDay*.66)*(.5+stone.g*.5);
        float fresnel17=pow(1.-abs(look.y),4.);
        outgoingLight+=vec3(.028,.052,.069)*gloss*fresnel17*lvRain;
        outgoingLight*=contactShadow;
        #include <opaque_fragment>`,
      );
    });
    // A worn keeper path in each terrestrial pen. Reuse the projected park
    // shade and grain textures so the clay catches the same light as the road.
    hook(mud, "lv-pad", s => {
      s.uniforms.contact17 = { value: shade };
      const vary = "varying vec2 paddock17, padWorld17;\n";
      s.vertexShader = vary + s.vertexShader.replace("#include <begin_vertex>", `
        #include <begin_vertex>
        paddock17=position.xy;
        padWorld17=(modelMatrix*vec4(transformed,1.)).xz;
      `);
      s.fragmentShader = common + vary + "uniform sampler2D contact17;\n" +
        s.fragmentShader.replace("#include <map_fragment>", `
          #include <map_fragment>
          vec2 wear17=texture2D(lvCloud,padWorld17*.074).rg;
          vec2 grit17=texture2D(lvFloor,padWorld17*.44).rb;
          vec2 furrow=vec2(abs(paddock17.x+5.),length(paddock17));
          float path17=min(furrow.x,furrow.y-1.36);
          path17=min(path17,length(vec2(max(0.,abs(paddock17.x+2.5)-2.5),abs(paddock17.y))));
          float clay=1.-smoothstep(.92,2.47,path17+(wear17.g-.5)*1.84+grit17.x*.46);
          vec3 soil=mix(vec3(.51,.83,.54),vec3(1.72,1.27,.96),clay);
          float damp17=smoothstep(.33,.71,wear17.r+grit17.y*.17);
          diffuseColor.rgb*=soil*(1.15-.62*damp17)*(.4+grit17.x*1.22);
        `).replace("#include <opaque_fragment>", `
          vec2 cover=texture2D(contact17,padWorld17/222.+.5).rg;
          float horizon=1.-clamp(abs(dot(normalize(vViewPosition),normal)),0.,1.);
          outgoingLight+=vec3(.021,.034,.048)*damp17*horizon*horizon*lvRain;
          outgoingLight*=(1.-cover.r*.69)*(1.-(.12+.59*lvDay)*cover.g);
          #include <opaque_fragment>
        `);
    });
    // Dominant-axis UV projection prevents one giant stretched patch on walls.
    hook(staticLit, "lv-park", (s) => {
      raised(s, "chip.r*.005+brick*chip.g*.009-.003*rust-.004*wear17-.0017*streak");
      const varying =
        "varying vec2 lvWorld; varying vec3 lvRim,lvOther; varying vec3 lvSurface; varying vec2 lvIncline;\n";
      s.vertexShader =
        varying +
        s.vertexShader.replace(
          "#include <begin_vertex>",
          `
        #include <begin_vertex>
        vec3 wp=(instanceMatrix*vec4(position,1.)).xyz;
        vec3 an=abs(normalize(mat3(instanceMatrix)*normal));
        // Distance from both bevels on a box face, in metres. Discard
        // the face-normal component before interpolation.
        vec3 span=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
        lvRim=(vec3(.5)-position)*span+abs(normal)*40.;
        lvOther=vec3(span)-lvRim+abs(normal)*80.;
        vec2 planeUV=an.y>.7?wp.xz:(an.x>an.z?wp.zy:wp.xy);
        lvWorld=wp.xz; lvSurface=vec3(planeUV,wp.y);
        lvIncline=vec2(an.y,max(length(instanceMatrix[0].xyz),length(instanceMatrix[2].xyz)));
      `,
        );
      s.fragmentShader =
        common +
        varying +
        s.fragmentShader.replace(
          "#include <map_fragment>",
          `
        vec2 lvUV=lvSurface.xy;
        vec2 wear=texture2D(lvCloud,lvUV*vec2(.62,.097)).rg;
        vec3 chip=texture2D(lvFloor,lvUV*.29).rgb;
        float scale=smoothstep(1.8,4.,lvIncline.y);
        float upright=1.-smoothstep(.24,.74,lvIncline.x);
        float low=1.-smoothstep(.08,1.3,lvSurface.z+wear.y*.38);
        float stain=smoothstep(.56,.97,wear.x+.21*wear.y);
        vec3 tint=mix(vec3(.76,.92,.65),vec3(.50,.56,.35),stain);
        float brick=scale*upright;
        diffuseColor.rgb*=.70*(.76+.41*chip.r)*(.81+.38*wear.y)*(1.-.36*stain*upright);
        diffuseColor.rgb*=mix(vec3(1.),tint,low*.8);
        diffuseColor.rgb*=mix(1.,(.5+chip.g*.5)*(.72+chip.b*.49),brick);
        vec3 ends=min(lvRim,lvOther);
        float edgeDist=min(min(ends.x,ends.y),ends.z);
        float rim17=(1.-smoothstep(.003,.026,edgeDist))*step(0.,edgeDist);
        float wear17=rim17*smoothstep(.26,.83,chip.r+wear.g*.38);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.31,.29,.24),wear17*.48);
        float rust=smoothstep(.68,1.,wear.r*chip.r+.21*wear.y)*upright;
        float soot=texture2D(lvChar,(lvWorld+vec2(140.,320.))/512.).a;
        diffuseColor.rgb*=mix(vec3(1.),vec3(.19,.11,.08),smoothstep(.05,.68,soot-lvSurface.z*.105+chip.r*.13));
        float runoff=texture2D(lvCloud,lvUV*vec2(1.27,.027)).r;
        float streak=smoothstep(.4,.82,runoff+wear.x*.28)*upright;
        diffuseColor.rgb*=1.-.42*streak;
        diffuseColor.rgb+=rust*vec3(.055,.012,.003)+streak*vec3(.014,.006,.001);
        diffuseColor.rgb*=mix(.42,1.,smoothstep(-.02,.39,lvSurface.z+chip.r*.09));
      `,
        );
      s.fragmentShader=s.fragmentShader.replace(
        "#include <opaque_fragment>",
        `
        float grazing=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);
        float varnish=(.2+.8*lvRain)*(.28+.72*chip.r);
        vec3 polish=vec3(.066,.108,.14)*grazing*grazing;
        // Exposed edge metal and wet enamel catch the moving torch.
        vec3 glintDir=normalize(vViewPosition);
        float gloss17=pow(max(0.,dot(glintDir,normal)),28.)*(.08+.54*wear17+.2*streak);
        outgoingLight+=outgoingLight*gloss17*varnish;
        outgoingLight+=varnish*(polish*(.22+.66*streak)+wear17*(.014+outgoingLight*.36));
        #include <opaque_fragment>`
      );
    });
    hook(foliageMat, "lv-canopy", (s) => {
      s.vertexShader =
        "uniform float lvTime,lvMove;\n" +
        s.vertexShader.replace(
          "#include <begin_vertex>",
          `
        #include <begin_vertex>
        vec3 lvTree=instanceMatrix[3].xyz;
        float gust=sin(lvTime*1.28+lvTree.x*.4+lvTree.z*.36);
        float sway=sin(lvTime*2.8+position.x*4.+lvTree.z);
        transformed.xy+=vec2(.046*gust+.012*sway,.021*sway)*lvMove*(.75+position.y);
      `,
        );
    });
  }
  function waterAndSky(sky) {
    const water = new Set([
      waterFilm,
      frontierState.pool.material,
      frontierState.flood.material,
    ]);
    for (const m of scene.children)
      if (
        m.material?.isMeshPhongMaterial &&
        m.material.shininess === 55 &&
        m.material.color.getHex() === 0x195563
      )
        water.add(m.material);
    for (const m of water)
      hook(m, "lv-water", (s) => {
        if (!s.uniforms.wakes) return;
        s.fragmentShader =
          common +
          s.fragmentShader
            .replace(
              "vec3 wn=normalize",
              `
        // Circular fronts from individual rain impacts. The phase is seeded
        // per tile; at most one live crest per tile keeps the work bounded.
        vec2 loc=p*1.73;
        vec2 seed=texture2D(lvCloud,(floor(loc)+.5)/256.).rg;
        float age=fract(lvTime*1.26+seed.x*6.);
        vec2 dr=fract(loc)-.5-.28*(seed-.5);
        float r=length(dr);
        float wave=cos(99.*(r-age*.35))*(1.-smoothstep(.01,.071,abs(r-age*.35)))*(1.-age);
        wave*=lvRain*step(.45,seed.y);
        slope+=dr/max(r,.01)*wave*.25;
        rings+=max(0.,wave)*.36;
        vec3 wn=normalize`,
            )
            .replace(
              "#include <opaque_fragment>",
              `
          vec2 hu=reflected.xz/(.24+max(0.,reflected.y));
          float horizon=texture2D(lvCloud,hu*.24+lvTime*.0028).r;
          float branches=texture2D(lvCloud,hu*.47).g;
          float canopy=smoothstep(.035,.17,reflected.y-.4*branches);
          vec3 skyMirror=mix(skyTone*.44,vec3(.12,.20,.29)+lvDay*.21,horizon);
          
          // Intersect the reflected ray with the enclosure perimeter. Bars,
          // rails and distant branches are shaded analytically without a mirror pass.
          float reflectedShade=1.;
          if(worldFlow.y>.105 && worldFlow.y<.13 && max(abs(p.x),abs(p.y))<98.){
            vec2 local=mod(p+20.,40.)-20.;
            vec2 dir=reflected.xz;
            vec2 reach=(16.-local*sign(dir))/max(abs(dir),vec2(.002));
            float rayDist=min(reach.x,reach.y);
            vec2 hit=local+dir*rayDist;
            float lateral=reach.x<reach.y?hit.y:hit.x;
            float ht=reflected.y*rayDist+.12;
            float phase=abs(fract(lateral*2.+.5)-.5);
            float rail=min(abs(ht-3.05),abs(ht-.37));
            float picket=1.-smoothstep(.045,.22,phase);
            float grid=max(picket,1.-smoothstep(.07,.18,rail));
            // Tiny reflected bars alternate faster than one pixel at a
            // grazing angle. Average their coverage before this can sparkle.
            #if __VERSION__ >= 300
              float spread=fwidth(lateral)*2.+fwidth(ht);
              grid=mix(grid,.29,smoothstep(.19,1.28,spread));
            #endif
            float hole=step(abs(hit.x+5.),2.)*step(reach.y,reach.x);
            reflectedShade-=.63*grid*(1.-hole)*(1.-smoothstep(3.15,3.5,ht));
            float canopyShade=smoothstep(7.,9.,ht)*smoothstep(.35,.72,texture2D(lvCloud,vec2(lateral,ht)*.094).g);
            reflectedShade*=1.-.59*canopyShade;
          }
          outgoingLight=mix(outgoingLight*(.86-.13*lvDay),skyMirror*(.29+.71*canopy),.25+.48*fresnel)*reflectedShade;
        
          #include <opaque_fragment>`,
            );
      });
    sky.fragmentShader = sky.fragmentShader.replace(
      "col+=bolt*",
      `
      vec2 radial=v.xy-keyDir.xy;
      float spoke=texture2D(noiseMap,radial/max(.003,length(radial))*.63+drift).r;
      col+=lightColor*.145*(1.-smoothstep(.04,.82,r))*spoke*(1.-density*.52);
      // A second, higher stratum of thin cloud strands drifting crosswind.
      float cirrus=texture2D(noiseMap,uv*vec2(.47,2.7)-drift*.61).r;
      col+=lightColor*.074*smoothstep(.54,.91,cirrus)*(.93-density*.8);
      col+=bolt*`,
    );
    sky.needsUpdate = true;
  }
  function shafts() {
    const tex = texture(128, 256, (c, w, h) => {
      const img = c.createImageData(w, h);
      for (let j = 0; j < h; j++)
        for (let i = 0; i < w; i++) {
          const idx = 4 * (w * j + i),
            height = j / h;
          const off = ((2 * i) / w - 1) / (0.09 + 0.91 * height);
          const falloff = Math.max(0, 1 - off * off);
          const stripe =
            0.8 + 0.12 * Math.sin(off * 35) + 0.08 * Math.cos(off * 11);
          const opacity =
            falloff * falloff * Math.pow(1 - height, 1.7) * stripe;
          img.data[idx] = img.data[idx + 1] = img.data[idx + 2] = 255;
          img.data[idx + 3] = opacity * 240;
        }
      c.putImageData(img, 0, 0);
    });
    for (let i = 0; i < 6; i++) {
      const shaft = new T.Mesh(
        plane,
        new T.MeshBasicMaterial({
          map: tex,
          depthWrite: false,
          transparent: true,
          blending: T.AdditiveBlending,
          fog: false,
        }),
      );
      shaft.renderOrder = 2;
      scene.add(shaft);
      beams.push(shaft);
    }
  }
  function beamFrame(t, quality) {
    const max = quality === 0 ? 0 : quality === 1 ? 2 : compactGPU ? 3 : 6;
    for (let i = 0; i < beams.length; i++) {
      const beam = beams[i],
        lamp = lamps[i];
      beam.visible = false;
      if (i >= max || !lamp || lamp.h < 2 || !lamp.aura?.visible) continue;
      const dx = cam.position.x - lamp.x,
        dz = cam.position.z - lamp.z;
      const d = Math.hypot(dx, dz);
      if (d > 26 || d < 0.85) continue;
      beam.visible = true;
      beam.rotation.y = Math.atan2(dx, dz);
      beam.position.set(lamp.x, lamp.h * 0.48, lamp.z);
      beam.scale.set(lamp.h * 1.16, lamp.h, 1);
      beam.material.color.setHex(lamp.color).lerp(hemi.color, 0.27);
      beam.material.opacity =
        (0.27 - 0.16 * day.value) *
        Math.min(1, d - 0.85, (26 - d) / 11) *
        lamp.aura.material.opacity *
        (0.87 + 0.12 * Math.sin(t * 2 + lamp.z));
    }
  }
  function board(b) {
    const tex = texture(384, 196, (c, w, h) => {
      let base = c.createLinearGradient(0, 0, w, h);
      base.addColorStop(0, "#283a35");
      base.addColorStop(1, "#102422");
      c.fillStyle = base;
      c.fillRect(0, 0, w, h);
      const title = "KALANG    /    DIVISION  17";
      c.strokeStyle = "#c1ad7d";
      c.lineWidth = 2;
      c.strokeRect(6, 6, w - 12, h - 12);
      c.fillStyle = "#eec589";
      c.font = "bold 15px monospace";
      c.fillText(title, 22, 30);
      c.fillRect(22, 40, 336, 2);
      c.font = "bold 46px Georgia";
      c.fillStyle = "#eee3bf";
      c.fillText(names[b.id], 20, 94, 253);
      c.font = "bold 16px monospace";
      c.fillStyle = "#cad9b0";
      c.fillText(b.title.toUpperCase(), 24, 118, 240);
      c.fillStyle = "#e8ac57";
      c.font = "bold 44px monospace";
      c.fillText(String(b.id + 1).padStart(2, "0"), 300, 92);
      c.fillStyle = "#ca7c42";
      c.fillRect(19, 137, 346, 37);
      c.fillStyle = "#191712";
      c.font = "bold 18px monospace";
      c.fillText("DO NOT FEED THE ANIMALS", 29, 161);
      for (let i = 0; i < 28; i++)
        if (random() < 0.56) c.fillRect(295 + i * 2.13, 143, 2, 25);
      for (let i = 0; i < 2900; i++) {
        c.fillStyle = random() < 0.6 ? "#13201f55" : "#b19e701f";
        c.fillRect(w * random(), h * random(), 1 + random() * 3, random() * 5);
      }
      for (const x of [13, w - 13])
        for (const y of [13, h - 13]) {
          c.fillStyle = "#685944";
          c.beginPath();
          c.arc(x, y, 4, 0, 7);
          c.fill();
          c.strokeStyle = "#22190d";
          c.beginPath();
          c.moveTo(x - 2, y + 2);
          c.lineTo(x + 2, y - 2);
          c.stroke();
        }
    });
    const material = new T.MeshLambertMaterial({
      map: tex,
      emissive: 0x111608,
      emissiveMap: tex,
    });
    for (const side of [-1, 1]) {
      const plaque = new T.Mesh(plane, material);
      plaque.position.set(b.x - 9.12, 1.64, b.z + 16.33 * side);
      plaque.rotation.y = side < 0 ? pi : 0;
      plaque.rotation.z = (random() - 0.5) * 0.055;
      plaque.scale.set(2.26, 1.16, 1);
      scene.add(plaque);
      placards.push(plaque);
    }
  }
  function overgrowth() {
    // Double-curved leaves with dark undersides, stem shadows and a pale rib.
    // Single geometry shared by all trailing vines.
    const points = [],
      colours = [],
      indices = [];
    function leafBlade(x, y, z, angle, length, width, green) {
      const i = points.length / 3,
        dx = Math.cos(angle),
        dy = Math.sin(angle);
      for (const [u, v, w, g] of [
        [0, 0, 0, 0.34],
        [0.33, -1, 0.04, 0.54],
        [0.42, 0, 0.18, 1.28],
        [0.33, 1, 0.08, 0.7],
        [0.72, -0.68, 0.15, 0.73],
        [0.72, 0.68, 0.22, 1.04],
        [1, 0, 0.06, 0.65],
      ]) {
        points.push(
          x + u * length * dx - v * width * dy,
          y + u * length * dy + v * width * dx,
          z + w * length,
        );
        colours.push(0.098 * g * green, 0.193 * g * green, 0.071 * g * green);
      }
      for (let k of [0, 1, 2, 0, 2, 3, 1, 4, 2, 2, 4, 6, 2, 6, 5, 2, 5, 3])
        indices.push(i + k);
    }
    for (let j = 0; j < 11; j++) {
      const x = j * 0.21 - 1.05;
      const n = 3 + Math.floor(10 * random());
      let sway = random() * 6;
      for (let k = 0; k < n; k++) {
        const h = 0.1 * k,
          xx = x + 0.084 * Math.sin(0.36 * k + sway);
        const side = k % 2 === 0 ? -1 : 1;
        const angle = -1.57 + side * (0.49 + random() * 0.67);
        leafBlade(
          xx,
          -h,
          0.08 * random(),
          angle,
          0.21 + 0.12 * random(),
          0.08 + 0.031 * random(),
          0.46 + 0.54 * random(),
        );
      }
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(points, 3));
    geo.setAttribute("color", new T.Float32BufferAttribute(colours, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    const mat = new T.MeshLambertMaterial({
      vertexColors: true,
      side: T.DoubleSide,
    });
    hook(mat, "lv-ivy", (s) => {
      s.vertexShader =
        "uniform float lvTime,lvMove;\n" +
        s.vertexShader.replace(
          "#include <begin_vertex>",
          `
        #include <begin_vertex>
        float phase=lvTime*1.9+modelMatrix[3].x*.56+position.y;
        transformed.xz+=vec2(.071,.049)*sin(phase)*lvMove*position.y;
      `,
        );
    });
    for (const b of pens.values())
      for (const side of [-1, 1]) {
        for (const [x, y, z] of [
          [-7.37, 4.08, 18.14],
          [8 + random() * 4, 3.26, 16.16],
          [-13.2, 3.22, 16.18],
        ]) {
          const o = new T.Mesh(geo, mat);
          o.position.set(b.x + x, y, b.z + z * side);
          if (side < 0) o.rotation.y = pi;
          o.scale.set(0.72 + random() * 0.63, 0.52 + random() * 0.79, 1);
          scene.add(o);
          layers.push(o);
        }
      }
  }

  // One instanced draw. Reduce-motion turns the fallen leaves into static litter.
  function leafFall() {
    const leafGeo = new T.BufferGeometry();
    // Folded blade and a sun-bleached midrib. Keep a single instanced
    // material and shrink leaves near the eye so they never obscure a clue.
    const xyz=[],tones=[],index=[];
    for(let j=0;j<=5;j++){
      const u=j/5,x=u*1.14-.54,w=.23*Math.sin(u*pi)**.76;
      const h=.045*Math.cos(u*1.5*pi);
      for(let k=-1;k<=1;k++){
        xyz.push(x,h+Math.abs(k)*w*.36,k*w+.056*u*u);
        if(k)tones.push(.74,.63,.51);
        else tones.push(1.45,1.23,1);
      }
      if(j>0)for(let q=0;q<2;q++){
        const a=(j-1)*3+q;
        index.push(a,a+1,a+3,a+1,a+4,a+3);
      }
    }
    leafGeo.setAttribute("position",new T.Float32BufferAttribute(xyz,3));
    leafGeo.setAttribute("color",new T.Float32BufferAttribute(tones,3));
    leafGeo.setIndex(index);
    leafGeo.computeVertexNormals();
    const mat=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true,emissive:0x120f06});
    fall = new T.InstancedMesh(leafGeo, mat, compactGPU ? 125 : 235);
    const model = new T.Object3D(),
      color = new T.Color();
    for (let i = 0; i < fall.instanceMatrix.count; i++) {
      model.position.set(random() * 26, random() * 9, random() * 26);
      model.scale.setScalar(0.08 + random() * 0.15);
      model.rotation.y = random() * pi * 2;
      model.updateMatrix();
      fall.setMatrixAt(i, model.matrix);
      fall.setColorAt(
        i,
        color.setHex([0x776039, 0x714225, 0x737044, 0x4f5933, 0x9a7537][i % 5]),
      );
    }
    hook(mat, "lv-fall", (s) => {
      s.vertexShader =
        "uniform float lvTime,lvMove;\n" +
        s.vertexShader.replace(
          "#include <project_vertex>",
          `
        vec3 origin=instanceMatrix[3].xyz;
        float phase=lvTime*(.76+fract(origin.y))+.53*origin.x;
        float cy=mod(origin.y-.43*lvTime,9.);
        float altitude=max(0.,cy-7.)*lvMove;
        vec2 sway=vec2(sin(phase*1.94),cos(phase*1.35));
        vec2 drift=vec2(.42,.08)*altitude+sway*altitude*.39;
        vec2 offset=mod(origin.xz-cameraPosition.xz+13.,26.)-13.;
        vec3 leafVert=mat3(instanceMatrix)*transformed;
        leafVert.y+=leafVert.z*sin(phase*4.)*min(altitude*4.,1.);
        float fade=(1.-smoothstep(10.,13.,length(offset)))*(1.-smoothstep(1.4,2.,altitude));
        vec3 base=vec3(cameraPosition.x+offset.x+drift.x,.021+altitude,cameraPosition.z+offset.y+drift.y);
        float floorY=step(max(abs(base.x),abs(base.z)),96.)*step(max(abs(mod(base.x+20.,40.)-20.),abs(mod(base.z+20.,40.)-20.)),15.95);
        base.y+=floorY*.111;
        fade*=smoothstep(.72,2.1,distance(cameraPosition,base));
        vec4 mvPosition=modelViewMatrix*vec4(base+leafVert*fade,1.);
        gl_Position=projectionMatrix*mvPosition;
      `,
        );
    });
    fall.frustumCulled = false;
    scene.add(fall);
  }
  // Warm the park in small pieces while the player handles the ticket.
  // Keep one iterator and RNG stream. A cut, a saved game or a capture can
  // finish it synchronously without duplicating boards or material hooks.
  let engraving = null;
  function* engrave(sky) {
    gravel = pavement();
    storm = sky.uniforms.noiseMap.value;
    yield;
    surfaces();
    waterAndSky(sky);
    yield;
    shafts();
    leafFall();
    yield;
    let i = 0;
    for (const pen of pens.values()) {
      board(pen);
      if (++i % 3 === 0) yield;
    }
    overgrowth();
  }
  function prepare(slice) {
    if (initialized) return true;
    if (!engraving) {
      if (config.grade === 0) return true;
      const sky = scene.children.find(
        (o) => o.material?.uniforms?.stormTime && o.material?.uniforms?.keyDir,
      )?.material;
      if (!sky) return true;
      engraving = engrave(sky);
    }
    do {
      if (engraving.next().done) {
        engraving = null;
        initialized = true;
        return true;
      }
    } while (!slice);
    return false;
  }
  function frame(t, menu) {
    const quality = config.grade;
    if (!initialized) {
      prepare(false);
      if (!initialized) return;
    }
    for (let i = 0; i < 4; i++) {
      const l = pools[i];
      reflected[i].set(l.position.x, l.position.y, l.position.z, l.intensity);
      lampColor[i].copy(l.color);
    }
    updateScars();
    relief.value=quality>=2?1:0;
    motion.value = reduce || !quality ? 0 : 1;
    wind.value = motion.value * t;
    day.value = Math.min(1, Math.max(0, (scene.background.r - 0.055) * 4.7));
    rainfall.value = motion.value * Number(rain.visible);
    beamFrame(wind.value, quality);
    fall.visible =
      quality >= 2 &&
      cam.position.y > 0 &&
      !expansionInside(cam.position.x, cam.position.z) &&
      !frontierInside(cam.position.x, cam.position.z);
    const range = quality === 3 ? 31 : quality === 2 ? 23 : 15;
    for (const o of placards)
      o.visible =
        quality > 0 &&
        cam.position.distanceToSquared(o.position) < range * range;
    const ivyRange = quality === 3 ? 29 : compactGPU ? 13 : 19;
    for (const o of layers)
      o.visible =
        quality >= 2 &&
        cam.position.distanceToSquared(o.position) < ivyRange * ivyRange;
  }
  frame.prime = () => prepare(true);
  return frame;
})();
