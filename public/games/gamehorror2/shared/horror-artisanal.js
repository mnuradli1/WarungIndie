/* ============================================================================
   shared/horror-artisanal.js — PSX/2005 Night-Camera Per-Pixel Horror Engine
   - Anatomically grounded height-field chiaroscuro multi-frame ghost portraits
     (kuntilanak, pocong, genderuwo, suster, boneka, shadow, corpse, old_woman)
   - Blazing-fast per-pixel Dual-Cone Flashlight / CCTV NVG / Candle / Headlight
     + Bayer 4x4 ordered dithering + RGB Chromatic Aberration + Dark Adaptation
   - Procedural Indonesian surface bakers (plaster, tile, concrete, wood, road)
   - Procedural relief portraits, articulated faces and sixteen staged encounters
   Zero external dependencies • http:// & file://
   Exposes window.HorrorArtisanal
   ============================================================================ */
(function (global) {
  'use strict';

  var reducedMotion = global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)');
  var BAYER4 = [
    -0.46875,  0.03125, -0.34375,  0.15625,
     0.28125, -0.21875,  0.40625, -0.09375,
    -0.28125,  0.21875, -0.40625,  0.09375,
     0.46875, -0.03125,  0.34375, -0.15625
  ];

  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function smoothstep(e0, e1, x) {
    var t = clamp((x - e0) / (e1 - e0), 0, 1);
    return t * t * (3 - 2 * t);
  }

  function hash2(x, y) {
    var n = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    n = (n ^ (n >>> 13)) * 1274126177;
    return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
  }

  function vnoise(x, y) {
    var ix = Math.floor(x), iy = Math.floor(y);
    var fx = x - ix, fy = y - iy;
    fx = fx * fx * (3 - 2 * fx);
    fy = fy * fy * (3 - 2 * fy);
    return lerp(
      lerp(hash2(ix, iy), hash2(ix + 1, iy), fx),
      lerp(hash2(ix, iy + 1), hash2(ix + 1, iy + 1), fx),
      fy
    );
  }

  function fbm(x, y) {
    return vnoise(x, y) * 0.56 +
      vnoise(x * 2.07 + 13.1, y * 2.07 + 7.4) * 0.29 +
      vnoise(x * 4.3 + 31.7, y * 4.3 + 19.2) * 0.15;
  }

  // --------------------------------------------------------------------------
  // Relief portraits. Sculpt the facial planes in head space once per pose,
  // then light the surface normals with a single off-axis source.
  var portraitCache = Object.create(null);
  // All accessories use head coordinates. This function is also passed to
  // the portrait worker and must not read camera state, time or Math.random.
  function dressActor(c,place,kind,pose,seed) {
    if(kind==='pocong'&&place!==2)return;
    c.lineJoin=c.lineCap='round';
    var pi=Math.PI,i,j,x,y,a,s,t,u,dx,dy;
    var bone='#ddcfab',soot='#120f10',iron='#6b7d7d',gold='#a17a41';
    function bead(x,y,w,h,col,ang){
      c.beginPath();c.ellipse(x,y,w,h,ang||0,0,pi*2);c.fillStyle=col;c.fill();
    }
    function band(x,y,X,Y,base,mid,edge){
      var g=c.createLinearGradient(x,y,X,Y);
      g.addColorStop(0,base);g.addColorStop(.43,mid);g.addColorStop(1,edge);return g;
    }
    function line(color,w,p,fill){
      c.beginPath();c.moveTo(p[0],p[1]);
      for(var n=2;n<p.length;n+=2)c.lineTo(p[n],p[n+1]);
      if(fill){c.closePath();c.fillStyle=fill;c.fill()}
      if(w>0){c.strokeStyle=color;c.lineWidth=w;c.stroke()}
    }
    function wire(color,w,p){
      c.beginPath();c.moveTo(p[0],p[1]);
      for(var n=2;n<p.length;n+=6)c.bezierCurveTo(p[n],p[n+1],p[n+2],p[n+3],p[n+4],p[n+5]);
      c.strokeStyle=color;c.lineWidth=w;c.stroke();
    }
    function rivet(x,y,r){
      bead(x,y,r*1.29,r*.77,soot);bead(x-.007,y-.011,r,r*.54,iron);
      bead(x-.016,y-.022,r*.52,r*.22,bone);
    }
    switch(place){
      // Tattered nightwear and the room key, threaded through one ear.
      case 1:
        for(i=0;i<58;i++){
          x=-.8+i*.027;y=-.27-.12*x*x+.14*x+hash2(i,seed)*.041;
          wire(i%7?'#090809ec':'#362922e0',.018+hash2(47,i)*.025,
            [x*.61+.23,-.816,x+.1,-.67,x-.057,-.39,x,y]);
        }
        wire('#463127',.043,[-.79,-.18,-.98,-.27,-1,-.04,-.93,.08]);
        c.save();c.translate(-.93,.08);c.rotate(.18-pose*.09);
        wire(gold,.034,[.015,0,.13,.04,.078,.123,.006,.125,-.11,.117,-.083,.039,.015,0]);
        line('#5f411e',.017,[0,.106,0,.39,.14,.399,.132,.331,.088,.324,.088,.292,.132,.288,.13,.255,.065,.255,.065,.115],band(-.02,0,.13,0,'#563420','#deaf61','#8b572d'));
        line(bone,.012,[.014,.13,.014,.373]);c.restore();
        // Edge of the pillow pressed into the cheek, uneven ladder stitch.
        for(i=0;i<10;i++){x=.25+i*.058;y=.51*x-.044+Math.sin(x*8)*.019;
          line('#956858a8',.018,[x-.022,y+.013,x+.018,y-.008])}
        break;
      // The shroud is held by the same two colours of frayed service wire
      // that run into the meter box. The strands fan out at the winding.
      case 2:
        if(kind!=='pocong')break;
        for(i=0;i<17;i++){
          a=(i-8)*.049;t=i%3;
          wire(i%4?'#96886172':'#352c2300',.015,[-.07,-.72,a*.58,-.97,a,-.98,a*1.17,-1.02-hash2(i,6)*.12]);
        }
        for(i=0;i<6;i++){
          y=-.855+i*.029;
          wire(i<3?'#0d1519':'#300c0aff',.054,[-.36,y,.01,y+.081,.21,y,.34,y-.023]);
          wire(i<3?'#42575a':'#974622',.013,[-.32,y-.014,.01,y+.064,.17,y,.31,y-.039]);
        }
        s=[.17,-.72,.68,-.673,.99,-.09,1.033,.13,1.07,.35,.916,.529,.791,.409,.54,.17,.92,.07,1.113,.388];
        wire('#140e0eea',.09,s);wire('#8b4129',.044,s);wire('#faae626e',.013,s);
        for(i=0;i<6;i++)wire(i%2?'#a76841':'#ecae65',.011,[1.11,.387,1.19,.42,1.035+i*.041,.49,1.011+i*.053,.52+hash2(2,i)*.07]);
        for(i=0;i<4;i++)wire(i%2?'#ac936577':'#383120ed',.022+i*.008,[-1,-.32+i*.022,-1.39,.3,-.39,.793+i*.021,.62,.588]);
        break;
      // The caller's image is fractured at the same corner as the phone.
      case 3:
        for(i=0;i<6;i++){
          a=pi*i*.33+.16;
          x=.74;y=.212;
          for(j=0;j<5;j++){
            dx=x+(.12+hash2(j,seed)*.05)*Math.cos(a);
            dy=y+.085*Math.sin(a);
            if(Math.abs(dx)>1.23||dx<.19||dy<.002)break;
            line('#040811b8',.022,[x,y,dx,dy]);line('#bde4f2a0',.008,[x,y-.008,dx,dy-.007]);
            if(j===2)line('#bde4f278',.009,[dx,dy,dx+.04,dy-.086,dx+.099,dy-.12]);
            x=dx;y=dy;
          }
        }
        for(i=0;i<18;i++){
          y=-.57+hash2(i,168)*1.28;x=-1.09+hash2(i,14)*.92;dx=.38+hash2(i,127)*.77;
          line(i%2?'#88b1ff42':'#d74b6c3d',i%3?.008:.018,[x,y,x+dx,y]);
        }
        c.save();c.globalCompositeOperation='source-atop';
        for(i=0;i<3;i++){
          y=[-.37,.206,.46][i];x=i%2?-.061:.043;
          c.save();c.beginPath();c.rect(-1.42,y,2.84,.021+.024*i);c.clip();
          c.resetTransform();c.drawImage(c.canvas,Math.round(x*c.canvas.width),0);c.restore();
        }c.restore();
        break;
      // Analogue camera. A glass lens fits into the left orbit, the cable
      // disappears under the parting and loops behind the right ear.
      case 4:
        s=[-.621,-.079,-.84,-.126,-.6,-.663,-.98,-.547,-1.22,-.486,-1.37,-.211,-1.15,.084,-.7,.76,-1.63,.271,-1.39,.944];
        wire('#0a0909',.1,s);wire('#383637',.014,s);
        wire('#77726b77',.022,[.49,-.585,.82,-.661,1.484,-.081,1.14,.477,.88,.98,.89,.345,1.22,.223]);
        c.save();c.translate(-.442,-.054);c.scale(1,.57);
        u=band(-.34,-.1,.285,.32,'#e2d8b4','#605f53','#140f0f');
        bead(0,0,.306,.306,'#040305');bead(0,0,.272,.272,u);
        bead(0,0,.213,.213,'#070909');
        for(i=0;i<7;i++){a=2*pi*(i+.17)/7;bead(.17*Math.sin(a),.17*Math.cos(a),.023,.023,i===pose?'#f5eaad':'#6b897f')}
        bead(-.061,-.073,.051,.021,'#ffffffab',-.38);
        bead(.028,.03,.021,.021,'#f07344');c.restore();
        break;
      // The alley smells of jasmine. Five-petalled flowers darken from
      // white to tobacco brown down the braid. Printed border on the hood.
      case 5:
        for(s=-1;s<=1;s+=2){
          u=[-.04*s,-.77,.73*s,-.9,1.14*s,-.28,1.118*s,.054,1.144*s,.368,.98*s,.684,1.285*s,1.13];
          wire('#141111',.335,u);wire('#433735',.224,u);wire('#1e1614',.172,u);
          for(i=0;i<19;i++){
            t=i/19;x=s*(t<.47?.035+1.08*Math.sin(t*pi*1.08):1.09+.12*t*t);
            y=-.77+Math.pow(t,1.63)*1.82;
            bead(x,y,.043,.019,i%3?'#a38c6195':'#ede4c788',s*(t-.18)*2);
            bead(x,y,.019,.01,'#0e0d0d');
          }
        }
        for(i=0;i<10;i++){
          x=.882+.09*Math.sin(i*1.7)+i*.017;y=-.303+.113*i;
          for(j=0;j<5;j++){
            a=j*1.257+i;
            bead(x+.085*Math.cos(a),y+.05*Math.sin(a),.064,.036,
              ['#ede4ca','#b1ad99','#7b7359','#b4a07b','#705444'][Math.min(4,Math.floor(i*.34+hash2(i,j)*1.6))],a);
          }
          bead(x,y,.046,.023,i<6?'#aa7c41':'#352525');
        }
        break;
      // The seamstress. A single tarnished needle, wound red thread and a
      // seam gathered visibly tighter on the side of her crooked smile.
      case 6:
        for(i=0;i<32;i++){
          t=hash2(i,22);x=-.62-.35*t;
          wire(i%3?'#978d8374':'#cec5ad8e',.007+t*.011,
            [-.11-.17*t,-.861+t*.1,x+.21,-.74,x-.12,-.39,x-.044,.23+.44*hash2(i,23)]);
        }
        s=[.64,-.284,1.77,-.61,.41,.56,1.18,.4,1.43,.351,1.487,-.303,1.159,-.476];
        wire('#290b09',.035,s);wire('#b23521',.017,s);
        line('#493733',.01,[1.15,-.534,1.208,-.516,.732,.216],band(1.17,-.526,.755,.17,'#565f68','#d5cfbc','#676e75'));
        bead(1.16,-.492,.013,.035,soot,.56);
        for(i=0;i<8;i++){
          y=-.29+i*.105;x=.59-.2*y-.068*Math.sin(9*y);
          if(i===2||i===3)continue;
          bead(x-.089,y+.022,.023,.014,'#1d0d0a');bead(x+.106,y-.024,.023,.014,'#1d0d0a');
          wire('#843328',.028,[x-.089,y+.022,x-.044,y-.039,x+.018,y-.063,x+.106,y-.024]);
          line('#d9896385',.01,[x-.07,y+.005,x-.025,y-.032]);
        }
        break;
      // Blind under the silt. The rusted diaphragm over his mouth has
      // stopped lifting. The grille echoes the pump regulator in the bunker.
      case 7:
        if(kind!=='corpse')break;
        for(i=-1;i<=1;i+=2){
          wire('#1c2529',.13,[.38*i,.44,.93*i,.23,.8*i,-.04,.99*i,-.31]);
          wire('#6c695b',.014,[.38*i,.407,.93*i,.204,.8*i,-.072,.99*i,-.344]);
          for(j=0;j<6;j++){
            x=i*(.247+j*.08);y=-.1+Math.sin(j*.9)*.028;
            wire(j%2?'#677572c7':'#8b9a90c2',.029,[x,y,x+.065,.011,x-.02,.023,x+.04,.074+hash2(i,j)*.189]);
          }
          wire('#040a0b',.078,[.15*i,-.127,.32*i,-.015,.6*i,-.124,.746*i,-.052]);
          rivet(.76*i,.154,.072);
        }
        c.save();c.translate(0,.406+.037*pose);c.scale(1,.565);
        var brass=band(-.57,-.52,.31,.63,'#3f3427','#ae9060','#241c1a');
        bead(0,0,.658,.596,'#141518');bead(0,0,.614,.537,brass);bead(0,0,.531,.481,'#302f2a');
        bead(0,0,.433,.404,'#0d1111');
        for(i=-3;i<=3;i++){
          dx=Math.sqrt(.17-.012*i*i);
          line('#7c7562',.032,[-dx,.108*i,dx,.108*i]);
          line('#312620',.02,[-dx,.108*i+.025,dx,.108*i+.025]);
        }
        for(i=0;i<27;i++){
          a=2*pi*i/27;
          line('#554f42',.016,[.421*Math.cos(a),.395*Math.sin(a),.246*Math.cos(a),.219*Math.sin(a)]);
        }
        for(i=0;i<8;i++){
          a=i*pi/4;x=.524*Math.cos(a);y=.461*Math.sin(a);
          bead(x,y,.038,.038,'#201c17');bead(x-.011,y-.018,.02,.02,'#c1a16c');
        }
        for(i=0;i<41;i++){
          a=hash2(398,i)*2*pi;t=.434+.135*hash2(392,i);
          bead(t*Math.cos(a),t*.9*Math.sin(a),.037,.056,i%2?'#94451a6e':'#1428255b');
        }
        c.restore();break;
      // Bleached gauze over both eyes. Crossed selvages, fraying selvage
      // ends and a displaced cap pin are legible even in the 72px cast.
      case 8:
        if(kind!=='suster')break;
        s=band(-1,0,1,0,'#231b17','#a9a794','#322224');
        for(i=0;i<3;i++){
          t=i===2?-.061:.083;y=-.15+i*.117;
          line('#120d0e7a',.023,[-.98,y-t-.12,.945,y+t-.1,.943,y+t+.018,.03,y+.074,-.97,y-t+.033],s);
          for(j=0;j<7;j++){
            a=y-.111+j*.021;
            wire(j%2?'#31252045':'#fff1cc32',.012,[-.947,a-t,-.24,a+.04,.42,a+.008,.917,a+t]);
          }
        }
        for(i=0;i<74;i++){
          x=.472+.22*(hash2(i,4)-hash2(i,21));y=-.1+hash2(i,87)*.218;
          bead(x,y,.02+.05*hash2(i,44),.017+hash2(i,58)*.029,'#39131139');
        }
        for(i=0;i<8;i++)wire('#d8ceb497',.009,[-.92+i*.011,.128,-1,.228,-.82,.192,-.96+hash2(6,i)*.25,.258+hash2(2,i)*.181]);
        line('#929481',.029,[-.83,-.588,-.088,-.62,.912,-.509]);
        rivet(-.705,-.61,.07);break;
      // Frost fans out from one temple. The lips still show the two ends
      // of the mortuary thread when the jaw drops.
      case 9:
        if(kind!=='corpse')break;
        for(i=0;i<18;i++){
          a=-1.96+hash2(i,9)*3.49;x=-.764;y=-.243;
          for(j=0;j<6;j++){
            dx=x+Math.cos(a)*(.054+hash2(i,j)*.062);
            dy=y+Math.sin(a)*.063;
            if(dx<-.82||dy>-.117&&dx>-.66)break;
            line('#b7dae5a3',.013,[x,y,dx,dy]);
            line('#f6fefa84',.007,[x,y,x+.062*Math.cos(a-.83),y+.036*Math.sin(a-.83)]);
            x=dx;y=dy;
          }
        }
        for(i=0;i<4;i++){
          x=i*.146-.22;y=.36+.17*x*x;
          line('#191820',.024,[x-.04,y-.057,x+.01,y+(pose===2?.34:.116),x+.068,y-.039]);
          bead(x-.04,y-.056,.027,.018,soot);bead(x+.011,y+(pose===2?.34:.116),.027,.017,soot);
        }
        break;
      // Three turns of rattan and the red knot that binds the effigy.
      case 10:
        for(i=0;i<3;i++){
          y=-.565+.073*i;
          wire('#25180e',.102,[-1.054,y,-.66,y+.053,.13,y+.144,.956,y+.007]);
          wire('#93622d',.065,[-1.054,y,-.66,y+.053,.13,y+.144,.956,y+.007]);
          for(j=0;j<21;j++){
            x=-1+j*.093;t=y+.078*(1-x*x);
            line(j%3?'#dfb47898':'#30180fa6',.021,[x,t+.022,x+.058,t-.025]);
          }
        }
        for(i=0;i<6;i++){
          x=.63+i*.05;
          wire(i%2?'#832a14':'#4a1107',.063,[x,-.571,x+.1,-.516,x-.03,-.385,x-.08,-.268]);
        }
        wire('#ab301b',.033,[.674,-.331,1.236,-.4,.67,.115,1.07,.487]);
        for(i=0;i<39;i++){
          y=-.91+.33*hash2(i,374);x=-.42+hash2(i,14)*.88;
          line(i%4?'#5c341e':'#ba8751',.012,[x*.72,-.525,x,y,x+.18*(hash2(i,33)-.5),y-.084]);
        }
        break;
      // The last ticket punch leaves a crescent of punched holes in a face
      // with no reflection. Dirty water on the window splits the light.
      case 11:
        if(kind!=='corpse')break;
        for(i=0;i<6;i++){
          x=.5+.131*Math.cos(i*.715);y=.007+i*.073;
          bead(x-.018,y+.009,.082,.043,'#a0aa99');
          bead(x,y,.085,.044,'#03060a');
          bead(x+.005,y-.012,.068,.028,'#101214');
        }
        c.save();c.globalCompositeOperation='source-atop';
        for(i=0;i<14;i++){
          x=-.6+i*.135;
          line(i%3?'#d0eafe14':'#a8eaff31',i%3?.019:.071,[x-.076,-.817,x-.75,.91]);
        }
        c.restore();
        wire('#21242a',.058,[-.83,-.22,-.797,-.482,-.493,-.71,.116,-.718]);
        wire('#b692566c',.027,[-.83,-.245,-.797,-.507,-.493,-.738,.116,-.746]);
        break;
      // One worn studio cup. Oxide tape passes through the grinning
      // mouth twice, with just one sharp reflection on its outer edge.
      case 12:
        wire('#181415',.124,[-1.144,.05,-1.38,-1.326,1.12,-1.4,1.13,-.085]);
        wire('#574940',.024,[-1.163,.05,-1.392,-1.36,1.143,-1.395,1.176,-.085]);
        c.save();c.translate(-1.029,-.063);c.rotate(.137);
        bead(.02,.023,.257,.307,'#151111');
        bead(0,0,.226,.263,band(-.23,.17,.124,-.193,'#4b362b','#171414','#9e937a'));
        bead(-.03,0,.153,.207,'#191516');
        for(i=-4;i<5;i++)line('#72594b',.012,[-.105,.032*i,.041,.032*i-.018]);
        rivet(.008,-.225,.055);rivet(.011,.221,.049);c.restore();
        u=[-1.14,.154,-1.231,.321,-1.483,.762,-1.014,.876,-.688,.955,-.839,.528,-1.283,.639,-1.512,.696,-1.012,1.259,-.741,1.28];
        wire('#060607',.067,u);wire('#433626',.015,u);
        u=[.161,.366,.294,.564,1.43,.29,1.177,.812,.909,1.268,.451,.658,.93,.54,1.544,.388,.646,1.051,.683,1.3];
        wire('#030407',.091,u);wire('#452c21',.054,u);
        wire('#cb9578aa',.009,[.32,.446,.615,.506,1.241,.438,1.205,.71]);
        wire('#8c5e3ba8',.013,[.74,.912,.904,1.04,1.207,.853,1.169,.737]);
        break;
      // A wick burned flush with the skin. Milky rivulets carry little
      // islands of soot down the left cheek, away from the two live coals.
      case 13:
        var tallow=band(-.71,.12,.7,-.37,'#554034','#bcac8a','#4e3e31');
        line('#45342a57',.021,[-.681,-.49,-.532,-.661,-.311,-.755,-.227,-.81,.133,-.862,.229,-.746,.472,-.683,.685,-.481,.635,-.348,.437,-.366,.37,-.46,-.195,-.364,-.518,-.38],tallow);
        for(i=0;i<11;i++){
          x=[-.745,-.642,-.579,-.401,-.255,-.151,.026,.17,.364,.566,.706][i];t=hash2(i,211);
          y=i===1?.687:i===6?.143:i===10?.267:-.18-.25*t;
          u=[x*.682,-.605,x+.042,-.416,x-.047,y-.122,x,y];
          wire('#3628224e',.056+.076*t,u);wire(tallow,.041+.067*t,u);
          bead(x,y,.023+.032*t,.025+.019*t,tallow);
          wire('#f7f1d596',.013,[x*.712,-.579,x+.007,-.416,x-.079,y-.122,x-.01-.018*t,y-.028]);
          bead(x-.019,y-.005,.012,.013,'#fffcdd87');
        }
        wire('#a77a5280',.031,[-.47,.443,-.191,.459,.067,.412,.341,.41]);
        bead(.022,-.814,.172,.044,'#33251d');
        wire('#150f0e',.052,[0,-.812,-.097,-.927,.154,-.953,.093,-1.047]);
        bead(.093,-1.043,.027,.021,'#86442c');bead(.078,-1.054,.015,.009,'#da8952');
        for(i=0;i<55;i++){
          x=hash2(i,521)-.5;y=.192*(.5-hash2(i,124));
          bead(.02+.64*x,-.779+y,.01+.028*hash2(i,137),.009,'#2e24236b');
        }
        break;
      // Light breaks inside embedded safety glass. One tiny double
      // reflection catches the headlights as the passenger leans forward.
      case 14:
        for(i=0;i<19;i++){
          x=(i-9)*.084;y=.63*x-.187+hash2(451,i)*.051;
          dx=.028+.12*hash2(i,651);dy=.03+.097*hash2(i,67);
          if(Math.abs(y+.077)<.065&&Math.abs(x-.37)<.23)continue;
          line('#a8c9c44f',.011,[x,y,x+dx,y+.01,x+.4*dx,y+dy],i%2?'#85989244':'#3046538a');
          if(i%3===0)line('#e9e1cda1',.014,[x,y,x+.45*dx,y+dy]);
        }
        for(i=0;i<24;i++){
          x=hash2(i,37)*1.92-1;y=-.6+hash2(i,381)*1.19;
          bead(x,y,.011+hash2(i,721)*.018,.018+hash2(i,774)*.04,'#6d8c9352',.085);
          bead(x-.006,y+.012,.012,.005,'#e6ddc693');
        }
        for(i=0;i<2;i++){
          x=-.687+.104*i;y=-.573+i*.029;
          bead(x,y,.094,.051,'#f2b53324');bead(x,y,.044,.019,'#ecd7a5');
        }
        break;
      // A singed headcloth. Other guests only carry the fly ash, not
      // the regular midnight guest's batik.
      case 15:
        if(kind==='old_woman'){
          u=[-1.114,-.205,-.66,-.78,.83,-.53,1.138,-.27];
          wire('#12100e',.392,u);wire('#48301a',.295,u);
          for(i=0;i<22;i++){
            x=-1+i*.098;y=-.491+.219*x*x+.05*x;
            line('#281b138f',.014,[x-.082,y,x,y-.062,x+.051,y,x,y+.06],i%2?'#9f7536':'#6a4226');
            bead(x-.007,y,.029,.022,'#402616');
          }
          line('#241614',.015,[.832,-.41,1.29,-.715,1.32,-.462,1.166,-.273,1.475,-.047,.887,-.16],band(.998,-.22,1.306,-.514,'#281a12','#64442b','#2c1e19'));
        }
        for(i=0;i<26;i++){
          x=.612+hash2(376,i)*.535;y=-.306+hash2(i,453)*1.023;
          bead(x,y,.055,.031,'#f2812524');bead(x,y,.016,.008,i%5?'#a3441e':'#fcc485');
        }
        break;
      // Porcelain fixed with brass staples. Velvet ribbon, machine-cut
      // fringe and the last lengths of the missing eye's cross stitches.
      case 16:
        if(kind!=='boneka')break;
        for(i=0;i<81;i++){
          x=(i-40)*.022;t=hash2(i,719);
          y=-.318+.043*Math.cos(4*x)-.024*t;
          wire(i%7?'#160e0edc':'#4b3332',.026+t*.017,[x*.55,-.833,x*.98,-.724,x+.09,-.469,x,y]);
          if(i%2)line('#d8c2ad2b',.011,[x+.02,-.465,x-.011,y-.021]);
        }
        c.save();c.translate(-.707,-.607);c.rotate(-.183);
        for(i=-1;i<=1;i+=2){
          c.save();c.scale(i,1);
          line('#221115',.021,[0,0,.381,-.194,.497,-.091,.493,.104,.341,.147],band(.075,-.117,.41,.069,'#2f0e10','#962a2b','#490f16'));
          wire('#42131a',.033,[.071,-.012,.15,-.012,.284,-.076,.436,-.046]);
          wire('#c67b6e8c',.01,[.041,.021,.161,.024,.364,.098,.458,.085]);
          c.restore();
        }
        bead(0,0,.133,.092,'#340e13');bead(.011,0,.105,.072,'#7c151c');
        rivet(.008,-.012,.062);c.restore();
        for(i=-1;i<=1;i+=2){
          line('#442520',.03,[.248,-.08+i*.101,.646,-.08-i*.099]);
          line('#a35f4e',.011,[.248,-.09+i*.101,.646,-.09-i*.099]);
          bead(.248,-.08+i*.101,.032,.019,'#100f0d');bead(.646,-.08+i*.099,.032,.019,'#100f0d');
        }
        for(i=0;i<4;i++){
          x=.55+.071*i;y=.183+.065*i;
          line('#3a2726',.043,[x-.089,y+.046,x+.046,y-.039]);
          line('#aa8768',.018,[x-.087,y+.045,x+.042,y-.042]);
        }
        break;
    }
  }
  function bakePortrait(archetype, frame, sizeOpts) {
    var kind = archetype || 'kuntilanak';
    var f = frame || 0;
    var W = (sizeOpts && sizeOpts.w) || (kind === 'closeup' ? 160 : 96);
    var H = (sizeOpts && sizeOpts.h) || (kind === 'closeup' ? 200 : 124);
    var place=(sizeOpts && sizeOpts.place)||encounter||0;
    var key = [kind, f, W, H].join('/')+(place && place!==encounter?'/'+place:'');
    if (portraitCache[key]) return portraitCache[key];
    // The relief is numerical. A worker without OffscreenCanvas can still
    // compute every texel and hand the buffer over without a copy.
    var data = new Uint8ClampedArray(W*H*4);
    var doll = kind === 'boneka', veil = kind === 'pocong', old = kind === 'old_woman';
    var nurse = kind === 'suster', dead = kind === 'corpse', dark = kind === 'shadow';
    var beast = kind === 'genderuwo';
    var seed = 5;
    for (var k = 0; k < kind.length; k++) seed = (seed * 37 + kind.charCodeAt(k)) % 997;
    seed+=place*13;
    var angle = (doll ? -0.17 : old ? 0.13 : -0.03) + [0, 0.105, -0.08][f % 3];
    var ct = Math.cos(angle), st = Math.sin(angle);
    var scream = doll ? 0.032 : nurse ? 0.18 : old ? 0.095 : dead ? 0.32 : veil ? 0.13 : 0.39;
    var gape = f === 2 ? scream : (f === 1 ? 0.05 : (dead ? 0.065 : 0.012));
    var span = doll ? 0.65 : beast ? 0.7 : veil ? 0.48 : old ? 0.52 : 0.57;
    var eyeX = doll ? 0.46 : 0.433, pitch = f === 2 ? 0.035 : 0;
    var heights = new Float32Array(W*H);
    var rows = new Float32Array(W*H);
    var cols = new Float32Array(W*H);
    var lamp = (old || dead || nurse) ? 1 : -1;
    if(place===3 || place===11 || place===15)lamp=-lamp;
    if(place===3){span*=.88;gape*=.4;eyeX=.48}
    if(place===6){span*=1.12;eyeX=.39}
    if(place===7){span*=.89;gape*=1.23}
    if(place===10){span*=.93;gape*=2}
    if(place===11){gape*=.25;eyeX=.49}
    if(place===13){span*=1.17;gape*=.15}
    if(place===14)eyeX=.37;
    if(place===15){span*=1.1;gape*=.6;eyeX=.47}
    // Alter the planes under the skin, keeping the orbit centres in the same
    // head coordinates that the tracking and flinch animation uses.
    var jawSlope=doll?.03:beast?.13:old?.44:dead?.32:.36;
    var crown=.87,chin=doll?.685:.8,cheek=.083,nasal=doll?.07:.17;
    var snarl=beast?.16:-.047,smile=doll?.55:old?.59:dead?-.17:veil?.02:.1;
    var browRidge=.118, noseWidth=1, chinOffset=0, lockLength=1;
    if(!dark&&!beast)switch(place){
      case 1: chin=.725;cheek=.114;jawSlope=.16;smile=.38;lockLength=.64;break;
      case 2: jawSlope=.04;chin=.87;noseWidth=1.26;browRidge=.166;break;
      case 3: chin=.94;chinOffset=.17;jawSlope=.51;smile=-.06;snarl=.14;lockLength=.83;break;
      case 4: crown=.96;jawSlope=.6;chin=.98;nasal=.201;smile=.5;snarl=.18;break;
      case 5: chin=.69;cheek=.151;jawSlope=.03;snarl=-.21;noseWidth=1.28;lockLength=.56;break;
      case 6: chin=.92;chinOffset=-.22;jawSlope=.55;cheek=.146;nasal=.215;smile=.16;snarl=-.16;break;
      case 7: jawSlope=.12;chin=.84;nasal=.22;browRidge=.186;break;
      case 8: crown=.91;chin=.825;noseWidth=.79;smile=-.06;snarl=.06;lockLength=.6;break;
      case 9: chin=.76;jawSlope=.06;browRidge=.086;cheek=.055;nasal=.134;break;
      case 10: crown=.97;chin=.89;jawSlope=.14;browRidge=.182;smile=.68;snarl=.216;lockLength=.78;break;
      case 11: crown=.81;chin=.96;jawSlope=.46;chinOffset=.17;noseWidth=.83;nasal=.249;snarl=.13;break;
      case 12: crown=.91;chin=.75;smile=.61;snarl=.087;cheek=.135;noseWidth=.81;lockLength=.48;break;
      case 13: crown=.84;chin=.86;jawSlope=.54;browRidge=.044;nasal=.097;smile=-.24;snarl=0;break;
      case 14: crown=.8;chin=.79;jawSlope=.06;cheek=.133;smile=-.11;snarl=-.198;chinOffset=.3;break;
      case 15: chin=.72;jawSlope=.12;nasal=.22;smile=.27;noseWidth=1.18;if(old)lockLength=.38;break;
      case 16: if(doll){chin=.713;nasal=.043;cheek=.164;browRidge=.036;smile=.77;lockLength=.67}break;
    }
    var rough = old ? 1.5 : dead || veil ? 1.25 : doll ? 0.26 : 0.72;
    function sq(x) { return x*x; }
    function hill(x, y) { return Math.exp(-x*x-y*y); }
    function lip(x) {
      return 0.364 - smile*x*x + 0.009*Math.cos(x*28) + snarl*x;
    }
    var x,y,i,u,v,a,b;
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) {
      i = y*W+x;
      var dx = (x+0.5)/W*2-1, dy = ((y+0.5)/H-0.45)*2.5;
      v = rows[i] = dy*ct - dx*st + pitch;
      var jaw = Math.max(0, v-0.08);
      u = cols[i] = (dx*ct + dy*st)/span + 0.033*Math.sin(v*6+seed) + (f===1 ? 0.055 : 0)*v - chinOffset*jaw;
      a = Math.abs(u);
      var hv = v < 0 ? crown : chin + gape*0.62;
      var radius = sq(u*(1+jaw*jawSlope))+sq(v/hv);
      if (radius >= 1) continue;
      var z = Math.sqrt(1-radius)*0.62;
      if (old || dead) z -= 0.074*hill((a-0.74)*7,(v+0.19)*6);
      if (beast) z += 0.19*hill(u*1.9,(v-0.26)*7) + 0.094*hill((a-0.45)*3,(v+0.07+a*0.34)*12);
      var ey = v+0.066+(u>0 ? 0.013 : -0.01)+(a-eyeX)*0.08;
      var nose = (u + 0.025*Math.sin(v*9))/noseWidth;
      // Superciliary arch, orbital cavity, cheek, temporal hollow and chin.
      z += browRidge*hill((a-0.42)*3.2,(ey+0.16-0.28*sq(a-0.46))*12);
      z -= 0.192*hill((a-eyeX)*3.5,ey*7.8);
      // Round the globe inside its orbit and raise the rim of the lower lid.
      if(a>.13 && a<.83 && Math.abs(ey)<.22 && !nurse){
        var orb=(a-eyeX)*4.1;
        z+=(doll?.126:.081)*hill(orb,ey*11);
        z+=.026*hill(orb,(ey-.074+.04*orb*orb)*38);
        z-=.015*hill(orb,(ey+.083-.038*orb*orb)*41);
      }
      z += cheek*hill((a-0.58)*3.8,(v-0.115)*9);
      z -= (doll ? 0.01 : 0.095)*hill((a-0.55)*5,(v-0.29)*7);
      z += 0.072*hill(u*3.4,(v-0.6-gape*0.75)*11);
      // Nasal bridge, alae, columella, philtrum and nasolabial folds.
      z += nasal*hill(nose*7,(v-0.015)*4.4);
      z += 0.136*hill(nose*7,(v-0.148)*16);
      z += 0.067*hill((a-0.15)*17,(v-0.174)*20);
      z -= 0.044*hill(u*18,(v-0.268)*18);
      z -= 0.036*hill((a-0.24-(v-0.2)*1.0)*26,(v-0.29)*8);
      var gap = v-lip(u);
      z += 0.055*hill(a*2.9,(gap+0.034)*38) + 0.059*hill(a*3.6,(gap-gape-0.045)*27);
      z -= 0.026*hill(a*3.2,(gap-gape-0.104)*39);
      if (old) z += 0.011*Math.sin(v*101+u*u*7+Math.sin(u*12))*hill(u*1.4,(v+0.39)*6);
      heights[i] = z;
    }
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) {
      i = y*W+x;
      u=cols[i]; v=rows[i]; a=Math.abs(u);
      var grain = hash2(x+seed,y)-0.5;
      var stain = fbm(u*6+seed,v*8)-0.5;
      var L = 0, opacity = 1;
      var red = 1, green = 0.98, blue = 0.9;
      var noise = grain*0.115 + stain*0.47;
      var edge = 1.31 - Math.max(0,-v-0.33)*0.56 + 0.075*Math.sin(v*5+seed) + stain*0.14;
      if (v > 0.7) edge += (v-0.7)*1.2;
      if(lockLength<1)edge-=clamp((v-lockLength+.055+stain*.21)*9,0,1);
      var head = v > -0.989 + 0.31*sq(u) && a < edge;
      if (veil) {
        var wrap = 1.28-0.52*sq(v+0.01)+stain*0.15;
        if (v < -0.5) wrap = Math.max(0.17,wrap+2.8*(v+0.5));
        if (v < -0.84) wrap = 0.18+(-v-0.84)*(0.82+stain);
        head = a < wrap && v > -1.08+0.12*Math.sin(u*17);
      }
      if (v > 0.65 && a < 0.54+Math.max(0,v-0.78)*4.1) head = true;
      if (!head && !heights[i]) continue;
      var fold = Math.sin(28*u + stain*4 + 3*v + Math.sin(7*v));
      if (veil) {
        var angleFold = Math.atan2(u,0.95+v)*23+stain*3;
        L=(0.36+0.12*Math.sin(angleFold)+0.073*fold+noise)*clamp(1-v*0.62+lamp*u*0.38,0.16,1);
        if (Math.abs(v+0.846+u*0.05)<0.046 || Math.abs(v-0.84+u*0.085)<0.035) L*=0.22;
        red=0.94; green=0.89; blue=0.73;
      } else {
        L=0.026+0.02*fold+noise*0.13+Math.max(0,lamp*u-0.83)*0.12;
        if (v>0.74) L *= 0.57;
        if (dead) {
          var neck = 0.45 + Math.max(0,v-0.78)*3.7;
          opacity = v > 0.59 && a < neck ? 1 : 0;
          L=0.036+0.14*hill((u-0.27)*8,(v-0.8)*4)+0.08*fold+noise*0.32;
        }
      }
      if (heights[i]) {
        opacity=1;
        var nx=((heights[i-1]||0)-(heights[i+1]||0))*W*0.25;
        var ny=((heights[i-W]||0)-(heights[i+W]||0))*H*0.20;
        var inv=1/Math.sqrt(1+nx*nx+ny*ny);
        var diffuse=(lamp*0.64*nx-0.58*ny+0.50)*inv;
        var specular=Math.pow(Math.max(0,(lamp*0.39*nx-0.35*ny+0.85)*inv),26);
        var occlusion = clamp(0.57 + lamp*u*0.61 - v*0.28 + stain*0.39,0.065,1);
        var sockets=hill((a-eyeX)*3.05,(v+0.066)*6.3);
        L=0.025+occlusion*(0.11+0.84*Math.max(0,diffuse)+0.37*specular+noise*rough);
        L *= clamp(heights[i]*4,0.09,1)*(1-0.88*sockets);
        // Cool return light picks out the unlit cheek. Restrict the damp
        // highlight to the nose and cheekbone rather than glazing the skull.
        var rim=clamp((-lamp*nx*.92-ny*.22)*inv-.22,0,1);
        var glint=specular*specular*(doll?.52:.21);
        if(!dark){
          var bounce=rim*rim*(1-sockets)*clamp(heights[i]*6,0,1);
          L+=bounce*.14+glint*(a<.21||doll?1:.4);
          blue+=bounce*.63;green+=bounce*.23;
          if(!doll&&!dead&&!beast){
            var flush=hill((a-.55)*4,(v-.14)*7)+.5*hill(u*6,(v-.16)*10);
            red+=flush*.10;blue-=flush*.095;green-=flush*.045;
          }
        }
        if (dead) { red=0.72;green=0.85;blue=0.94; }
        if (beast) { red=0.68;green=0.48;blue=0.36; }
        if (old || dead || veil) L*=clamp(0.81+noise,0.29,1.13);
        var ex=(a-eyeX)/(doll ? 0.205 : 0.227);
        var ey2=v+0.066+(u>0 ? 0.013 : -0.01)+(a-eyeX)*0.08;
        var lid=(doll ? 0.108 : (f===2 ? 0.077 : old ? 0.036 : 0.05))*(u>0 ? 0.76 : 1);
        var almond = sq(ex)+sq(ey2/lid)*(doll ? 1 : 1+Math.abs(ex));
        if (almond<1.55) L*=0.09;
        if (almond<0.96 && !nurse) {
          var iris=sq((u-Math.sign(u)*eyeX+(f===1 ? 0.072 : 0.015))/0.101)+sq((ey2+0.01)/0.069);
          L = (0.19 + (f===2 ? 0.24 : 0.085))*(1-almond*0.64)*(0.64+lamp*u*0.45);
          if (dead || old) L+=0.205*(1-almond);
          if (iris<1 && !dead) L*=iris<0.53 ? 0.03 : 0.29;
          if (doll) {
            // Lacquer over one surviving glass eye. Its fellow is an empty socket.
            L=u>0 ? 0.012 : 0.026+0.36*sq(almond)+0.66*hill(ex*3+1.1,ey2*39+1.7);
            if (u<0 && iris<1.6) { L*=iris<0.62 ? 0.12 : 0.68; red*=0.61; blue*=1.25; }
          }
          if(!doll && !dead && iris<1 && iris>.48){
            L*=.8+.36*Math.sin(21*Math.atan2(ey2,u-Math.sign(u)*eyeX)+seed);
          }
          if(!(doll&&u>0)){
            if(almond>.71 && ey2>0)L+=.14*(1-Math.abs(ex));
            if (sq((ex-0.17)*10)+sq((ey2+0.014)*72)<1.1) L=0.93;
          }
        }
        if(!doll && !nurse && a>.2 && a<.82 && v<-.11){
          var brow=v+.226-.49*sq(a-.53)+(f===2?.065:0)*(.52-a);
          if(Math.abs(brow)<.043){
            var hairline=Math.max(0,1-Math.abs(brow)*25)*Math.sin((a-.2)*5);
            L*=1-hairline*(.62+.25*Math.sin(184*u+62*v));
          }
        }
        if (nurse) {
          var erasure=clamp((0.207-Math.abs(v+0.058+stain*0.075))*11,0,1);
          var linen=v+0.064-0.046*u+0.027*stain;
          var gauze=(0.34+0.066*Math.sin(linen*105)+noise*0.54)*(0.68+u*0.48);
          if (Math.abs(linen+0.048)<0.009 || Math.abs(linen-0.049)<0.01) gauze*=0.26;
          L=lerp(L,gauze,erasure);
          if (hill((u+0.4)*5,linen*13)+stain>0.44) { green*=0.42;blue*=0.36; }
        }
        if (v>0.025 && v<0.51 && Math.abs(a-eyeX-0.043*Math.sin(v*7+seed)-0.03*stain)<0.024) L*=0.36+v;
        if (old && v>0 && v<0.14 && a>0.24 && a<0.76) L*=0.72+0.24*Math.sin(v*165+18*sq(a-0.46));
        if (hill((a-0.115)*16,(v-0.192+0.10*a)*57)>0.29) L*=0.045;
        if (dead || old) {
          var vein=a-0.54+0.047*Math.sin(13*v+seed)+0.13*stain;
          if (v>0.02 && v<0.44 && Math.abs(vein+0.086*Math.sin(26*a+8*v))<0.014) {red*=0.53;green*=0.62;}
        }
        var mx=u/(doll ? 0.57 : beast ? 0.64 : old ? 0.59 : dead ? 0.31 : 0.386+gape*0.13);
        var my=v-lip(u);
        var top = (f===2 && !doll && !old ? -0.093 : -0.018)*(1-mx*mx);
        var bottom = gape*Math.sqrt(Math.max(0,1-mx*mx))+0.006;
        if (Math.abs(mx)<1 && my>top-0.036 && my<bottom+0.047) {
          L*=0.42; red*=1.25; green*=0.82; blue*=0.79;
          if (my>top && my<bottom) {
            L=0.006+0.008*grain+0.085*hill(mx*2.4,(my-bottom+0.034)*19);
            if (beast) L+=0.13*hill(mx*3,(my-bottom+0.07)*12);
            // Uneven enamel catches the light along the rims of the mouth.
            var tooth=Math.floor(6.5*mx+0.09);
            var enamel=Math.sin((6.5*mx+0.09-tooth)*Math.PI);
            var fang=beast && Math.abs(Math.abs(mx)-0.55)<0.085;
            var length=fang ? 0.205*sq(enamel) : 0.027+0.047*enamel*hash2(tooth,seed);
            if (!doll && !nurse && !dark && enamel>0.18 && Math.abs(mx)<0.9 &&
                (my<top+length || (f===2 && my>bottom-0.041*enamel))) {
              L=(0.18+0.43*enamel)*(1-0.72*Math.abs(mx))*clamp(0.8+lamp*mx,0.21,1);
              green=0.94;blue=0.77;
            }
          }
        }
        if(!veil && Math.abs(mx)<.97 && my>bottom && my<bottom+.046){
          var wet=1-Math.abs((my-bottom)/.023-1);
          red*=1.09;green*=.79;blue*=.82;
          L+=wet*wet*(1-mx*mx)*(.06+.12*grain);
        }
        if (veil && a<0.4 && my>top-0.055 && my<bottom+0.047) {
          var thread=Math.abs(Math.sin(32*u+my*8));
          if(thread<0.35) L=thread<0.18 ? 0.013 : 0.14;
        }
        if(doll){
          var blush=hill((a-.62)*4.3,(v-.172)*8.7);
          red+=.45*blush;green-=.55*blush;blue-=.28*blush;
          if(ey2>-.5&&ey2<.5&&a<.65)L+=.065*(1-sockets);
        }else if(place===1){
          // A crease runs from the corner of the pillow to the temple.
          var crease=v+.04-.51*u+.021*Math.sin(8*u)+.03*stain;
          if(u>.18&&almond>1.2&&Math.abs(crease)<.062){
            L*=.52+.39*Math.cos(115*crease);
            green*=.76;blue*=.78;
          }
        }else if(place===2){
          // Fine soot tracks fork down from the knot in the shroud.
          var wire=u+.29+.08*Math.sin(v*14)+stain*.23;
          if(v<.2 && (Math.abs(wire)<.033||v>-.32&&Math.abs(wire+.62*(v+.32))<.017))L*=.22;
        }else if(place===3){
          // The front camera catches only the white of the caller's eyes.
          red*=.72;blue*=1.18;
          if(almond<1)L=.69-.45*almond;
          if(v>0 && v<.5 && Math.abs(a-eyeX+.04*Math.sin(v*12))<.036)L*=.12;
        }else if(place===4){
          if((y+f)%4===0)L*=.62;
          if(almond<1&&u<0){L=iris>.74&&iris<1.24?.66:.011;green*=1.31}
        }else if(place===5){
          // Warm betel stains. A smile with a single dark gap.
          if(a<.58&&my>-.071&&my<bottom+.047){green*=.46;blue*=.32;if(u>-.14&&u<-.018)L*=.16}
          else if(v>-.08){red*=1.16;green*=.94;blue*=.75}
        }else if(place===6 && v>-.32 && u>.18 && almond>1.3){
          // A second set of seams, drawn tight along the cheek.
          var seam=u-.59+.2*v+.068*Math.sin(9*v);
          if(Math.abs(seam)<.027)L*=.21;
          else if(Math.abs(seam)<.16&&Math.abs(Math.sin(46*v-2.7*u))<.25){L=.22+.1*grain;green*=.28;blue*=.22}
        }else if(place===7){
          // Mineral deposit where water collected behind the respirator.
          var ring=Math.abs(sq(u*1.6)+sq((v-.47)*2.27)-1);
          if(ring<.12&&v>.03){L*=.37;if(ring>.098)L+=.11}
          if(v>.16+stain*.3){green*=1.12;red*=.62}
          if(almond<1.5)L*=.09;
        }else if(place===9){
          if(v<.03 && a>.11 && almond<1.1)L+=.24*(1-almond);
          if(stain>.03&&v<.16&&a>.21){blue*=1.09;L+=Math.max(0,stain-.03)*(.72+grain)}
        }else if(place===12){
          red*=1.17;blue*=.82;
          if(my>-.056&&my<bottom+.06&&a<.49){red*=1.3;green*=.59;blue*=.69}
        }else if(place===11){
          // Two horizontal pucker marks at the edge of the punched ticket.
          if(u<-.35 && v>.01 && v<.4 && Math.abs(Math.sin((v+u*.14)*25))<.23)L*=.4;
          if(almond<.9){L=.055+.26*almond;if(Math.abs(ey2+.005)<.009)L+=.29}
        }else if(place===10){
          // Streaks along the grain of the shell under the table lamp.
          var fibre=.24+.1*Math.sin(119*u-12*u*v*v+stain*7)+.11*Math.sin(65*u+4*v-stain*11);
          L*=1+fibre;red*=1.31;green*=.79;blue*=.51;
          if(v>-.4&&v<-.25&&grain>.46)L+=.16;
        }else if(place===13){
          // Solid tallow on the upper face. A long drip covers one cheek.
          var drip=v+.28-.11*stain-.19*u;
          var ridge=.82*hill((u+.61)*12,0)+.53*hill((u-.51)*16,0)+.22*hill(u*17,0);
          if(drip<ridge && v>-.74){
            L=.46+.092*Math.sin(u*12)+noise*.17+(ridge-drip<.02 ? .23 : 0);
            red=1;green=.86;blue=.66;
          }
          if(almond<1)L=iris<.17 ? .85 : .002;
          if(Math.abs(u)<.59&&Math.abs(my)<.16){
            var seal=Math.max(0,1-Math.abs(my)/.16);
            L=lerp(L,.36-.236*u+.037*Math.sin(u*30)+noise*.071,seal*seal);
            red=1;green=.86;blue=.64;
          }
        }else if(place===14){
          // A diagonal belt of road grit crosses one eye.
          var smear=v+.21-u*.63+stain*.19;
          if(Math.abs(smear)<.14){L*=.25+grain*.18;green*=.48;blue*=.33}
          if(u<0 && almond<1)L=.52*(1-almond);
        }else if(place===15){
          var soot=stain+.14*Math.sin(11*u)+.21*v;
          if(soot>.11){L*=.26;green*=.6;blue*=.38}
          if(almond<1){L=iris<.23 ? .93 : .013;green*=.62;blue*=.29}
        }
        if (dark) L*=almond<1 ? 0.82 : 0.085;
        if (veil) L*=0.72;
      }
      if (nurse && v < -0.58 + 0.09*a && v > -0.975+0.10*a && a < 1.12+v*0.21) {
        L=(0.53+noise+0.11*Math.sin(8*u))*(0.69+u*0.34);
        if (Math.max(Math.abs(u),Math.abs(v+0.75)*1.5)<0.145 && (a<0.045 || Math.abs(v+0.75)<0.032)) {green=0.22;blue=0.18;}
      }
      if (v>0.69) opacity*=clamp((1.37-v)*2,0,1);
      if (!veil && !dead && !nurse && v < -0.31+stain*0.15) {
        var fringe = 0.76+0.18*(vnoise(13*u+seed,v*2)-0.5)+0.29*stain;
        L *= 1-clamp((-v-fringe*0.74+a*0.16)*9,0,0.97);
      }
      var n=i*4;
      data[n]=L*red*244;data[n+1]=L*green*244;data[n+2]=L*blue*244;data[n+3]=255*opacity;
    }
    var planes={width:W,height:H,kind,f,place,key,seed,ct,st,span,pitch,lamp,lockLength,pixels:data};
    if(sizeOpts?.pixelsOnly)return planes;
    return finishPortrait(planes);
  }
  function finishPortrait(planes) {
    var {width:W,height:H,kind,f,place,key,seed,ct,st,span,pitch,lamp,lockLength,pixels}=planes;
    var doll=kind==='boneka',veil=kind==='pocong',old=kind==='old_woman',k;
    var nurse=kind==='suster',dead=kind==='corpse',dark=kind==='shadow',beast=kind==='genderuwo';
    var canvas=typeof document==='undefined'?new OffscreenCanvas(W,H):document.createElement('canvas');
    canvas.width=W;canvas.height=H;
    var ctx=canvas.getContext('2d');
    ctx.putImageData(new ImageData(pixels,W,H),0,0);
    ctx.setTransform(ct*W/2,st*H/2.5,-st*W/2,ct*H/2.5,W/2,H*0.45);
    // Wet locks clump at the roots, separating into wisps below the jaw.
    if (!veil && !dead && !dark) {
      for (var j=0;j<210;j++) {
        var side=j%2 ? 1 : -1;
        var r=hash2(j,seed), q=hash2(j+227,seed);
        var root=side*(0.015+r*0.35);
        var tip=side*(span*(0.84+0.65*r)+(q-0.5)*0.22);
        if (j<18 && !doll) tip*=0.34;
        if (j<11 && !doll && !nurse) tip=-tip*0.93;
        var bend=side*(span*(0.52+r*0.72)+(q-0.5)*0.2);
        if (j<11 && !doll && !nurse) bend*=0.35;
        ctx.beginPath();
        ctx.moveTo(root,nurse ? -0.56 : -0.85+0.12*r);
        var endY=lockLength<1 ? lockLength-.21+q*.36 : .46+q*.82;
        if(place===14){tip+=.14+.17*q;bend+=.08}
        if(place===6&&side===1){bend*=1.14;tip*=1.1}
        ctx.bezierCurveTo(bend,-0.65,bend+(beast ? 0.27 : 0.14)*Math.sin(j),-0.16,tip,endY);
        ctx.strokeStyle=(j%13===0 && side===lamp) ? (old ? 'rgba(172,165,149,.31)' : 'rgba(115,129,129,.21)') : 'rgba(5,5,6,.77)';
        ctx.lineWidth=j<18 ? 0.009 : 0.009+q*0.028;
        ctx.stroke();
      }
    }
    if (doll || dead) {
      ctx.globalCompositeOperation='source-atop';
      ctx.strokeStyle=doll ? 'rgba(32,17,12,.88)' : 'rgba(26,18,26,.58)';
      for (j=0;j<8;j++) {
        var sx=(j%2 ? -1 : 1)*span*0.79, sy=hash2(j,seed)*0.88-0.45;
        ctx.beginPath();ctx.moveTo(sx,sy);
        for (k=0;k<7;k++) {
          sx+=Math.sign(-sx)*(0.01+hash2(k,j)*0.048);
          sy+=hash2(k+8,j)*0.16-0.05;
          ctx.lineTo(sx,sy);
        }
        ctx.lineWidth=doll ? 0.011 : 0.006;ctx.stroke();
      }
    }
    ctx.globalCompositeOperation='source-over';
    if(!dark&&place&&place<=16){
      ctx.save();ctx.translate(0,-pitch);ctx.scale(span,1);
      dressActor(ctx,place,kind,f,seed);
      ctx.restore();
      // Use the same falloff and emulsion on metal, thread, hair and skin.
      // Make one small texture for all casts in this document or worker.
      ctx.save();ctx.resetTransform();ctx.globalCompositeOperation='source-atop';
      var tint=ctx.createLinearGradient(W*(lamp<0?.17:.87),0,W*(lamp<0?.99:.01),H*.52);
      tint.addColorStop(0,'#ecdec707');tint.addColorStop(.56,'#06040609');tint.addColorStop(1,'#07080970');
      ctx.fillStyle=tint;ctx.fillRect(0,0,W,H);
      var tile=portraitCache.patina;
      if(!tile){
        tile=typeof document==='undefined'?new OffscreenCanvas(48,48):document.createElement('canvas');
        tile.width=tile.height=48;
        var ink=tile.getContext('2d'),dust=ink.createImageData(48,48);
        for(var zt=0;zt<48*48;zt++){
          var stamp=hash2(zt,193),bump=hash2(zt,171);
          dust.data[4*zt]=dust.data[4*zt+1]=dust.data[4*zt+2]=stamp>.78?141:3;
          dust.data[4*zt+3]=bump*bump*(stamp>.78?24:56);
        }
        ink.putImageData(dust,0,0);portraitCache.patina=tile;
      }
      ctx.fillStyle=ctx.createPattern(tile,'repeat');ctx.fillRect(0,0,W,H);ctx.restore();
    }
    ctx.resetTransform();
    ctx.globalCompositeOperation='source-over';
    // Loose ends of hair and the neck must dissolve into the costume.
    // Otherwise a straight canvas edge floats over the candle circle.
    var hem=ctx.createLinearGradient(0,H*.8,0,H);
    hem.addColorStop(0,'#000');hem.addColorStop(1,'#0000');
    ctx.globalCompositeOperation='destination-in';ctx.fillStyle=hem;ctx.fillRect(0,0,W,H);
    ctx.globalCompositeOperation='source-over';
    portraitCache[key]=canvas;
    return canvas;
  }

  // 2. BLAZING-FAST PER-PIXEL NIGHT-CAMERA / FLASHLIGHT / CCTV / CANDLE PASS
  // Guaranteed clamp-before-quantize (zero negative wrap artifacts!)
  // --------------------------------------------------------------------------
  // Lift detail in dark midtones and roll off bright beams before clipping.
  // One shared lookup per channel avoids doing exposure math per pixel.
  var film = new Uint8ClampedArray(768);
  for (var intensity = 0; intensity < film.length; intensity++) {
    var exposure = intensity + 10 * Math.exp(-Math.pow((intensity-64)/48,2)) - 1.6;
    film[intensity] = exposure < 181 ? exposure : 181+74*(1-Math.exp((181-exposure)/74));
  }

  // The beam is radial. Store its falloff once rather than evaluating both
  // cones for every pixel. The grain tile drifts by a different offset per row.
  var cone=new Float32Array(4096), grainTile=new Int8Array(16384);
  for(var ci=0;ci<cone.length;ci++){
    var radius2=ci/2800, p=Math.max(0,1-radius2*.69), h=Math.max(0,1-radius2*2.85);
    cone[ci]=p*p+h*h*.36;
  }
  for(var gi=0;gi<grainTile.length;gi++)grainTile[gi]=(hash2(gi,71)*256|0)-128;
  var nightTables=new WeakMap();
  // Generated from engine/lighting.ts by tests/build-light.cjs.
  const lightingKernel='AGFzbQEAAAABJgJgDn9/fX19fX19fX9/f39/AGARf399fX19fX1/f39/f31/f38AAwMCAAEFBAEBEBAGRQp/AEGAIAt/AEGAKAt/AEGAqAILfwBBwKgCC38AQYCwAgt/AEGAwAILfwBBgNACC38AQYDgAgt/AEGAgAMLfwBBgIAgCwdXDARGSUxNAwAFTk9JU0UDAQVCQVlFUgMCBUNPTE9SAwMBWAMEBEVER0UDBQVMSUdIVAMGBUJPWEVTAwcCSU4DCANPVVQDCQVmcmFtZQABBm1lbW9yeQIACrQRAuEMAhJ7A39BwKgC/QkCACESQcSoAv0JAgAhE0HIqAL9CQIAIRRBzKgC/QkCACEVQdCoAv0JAgAhFkHUqAL9CQIAIRdB2KgC/QkCACEYQdyoAv0JAgAhGSAKQQJ0QYCoAmr9AAQAIhFB4KgC/QkCAP3mASEQIAFBAnRBgIADaiIKIABBAWtBAnRqISBBACEBA0AgACABSgRAIAogAUECdCIiaiEhIAT9E/0MAAAAAAAAAAAAAAAAAAAAAP0MAACAPwAAgD8AAIA/AACAPyAiQYCwAmr9AAQAIAL9E/3kASIO/QwVM4E5FTOBORUzgTkVM4E5/eYB/eUB/esBIg8gD/3mAf0M7FG4PuxRuD7sUbg+7FG4Pv0MAAAAAAAAAAAAAAAAAAAAAP0MAACAPwAAgD8AAIA/AACAPyAO/QyeaYU6nmmFOp5phTqeaYU6/eYB/eUB/esBIg4gDv3mAf3mAf3kASIbIAX9E/3mAf3kASEOIAP9EyAiQYDAAmr9AAQA/eUBIhogBv0T/eYBIAwEeyAOICJBgNACav0ABAD95AEFIA4L/eYBIRwgASAJakH//wBxQYAoav0BAAD9pwH9+gEgCP0T/eYBIR0gIf0ABAAiHiEOIAsEeyAhIAtr/QAEACEOIAsgIWr9AAQAIQ8gAUUEQCAK/QkCACAO/QwAAAAABAAAAAgAAAAMAAAAIAv9Ef05/VIhDgsgASAAQQRrRgR7ICD9CQIAIA/9DAwAAAAIAAAABAAAAAAAAAAgC/0R/Tn9UgUgDwsFIA4L/QwAAAAAAAAAAAAAAAAAAAAA/QzsUTg/7FE4P+xROD/sUTg/IBr95QH96wEgB/0T/eYBIR8gDv0M/wAAAP8AAAD/AAAA/wAAAP1O/foBIQ4gHkEI/a0B/Qz/AAAA/wAAAP8AAAD/AAAA/U79+gEhHkEQ/a0B/Qz/AAAA/wAAAP8AAAD/AAAA/U79+gEhGiANBHv9DP8CAAD/AgAA/wIAAP8CAAAgDv0MKVyPPilcjz4pXI8+KVyPPv3mASAe/QyamRk/mpkZP5qZGT+amRk//eYB/eQBIBr9DI/C9T2PwvU9j8L1PY/C9T395gH95AEgHP3mASIa/Qw9Ctc+PQrXPj0K1z49Ctc+/eYBIB39DJqZGT+amRk/mpkZP5qZGT/95gH95AEgEf0MAAAAQQAAAEEAAABBAAAAQf3mASIbIB/95AH95AH9DAAAAD8AAAA/AAAAPwAAAD/95AH9+QH9tgEhD/0M/wIAAP8CAAD/AgAA/wIAACAa/QxSuJ4/UrieP1K4nj9SuJ4//eYBIB395AEgEf0MAAAgQQAAIEEAACBBAAAgQf3mAf3kAf0MAAAAPwAAAD8AAAA/AAAAP/3kAf35Af22ASEO/Qz/AgAA/wIAAP8CAAD/AgAAIBr9DOF6FD/hehQ/4XoUP+F6FD/95gEgHf0MMzMzPzMzMz8zMzM/MzMzP/3mAf3kASAb/eQB/QwAAAA/AAAAPwAAAD8AAAA//eQB/fkB/bYBBf0M/wIAAP8CAAD/AgAA/wIAACAOIBz95gEgEiATIBv95gH95AH95gEgH/3kASAdIBD95AH95AH9DAAAAD8AAAA/AAAAPwAAAD/95AH9+QH9tgEhD/0M/wIAAP8CAAD/AgAA/wIAACAeIBz95gEgFCAVIBv95gH95AH95gEgHSAY/eYBIBD95AH95AH9DAAAAD8AAAA/AAAAPwAAAD/95AH9+QH9tgEhDv0M/wIAAP8CAAD/AgAA/wIAACAaIBz95gEgFiAXIBv95gH95AH95gEgHSAZ/eYBIBD95AH95AH9DAAAAD8AAAA/AAAAPwAAAD/95AH9+QH9tgELIRogIUGAgB1qIiEgD/0bAEGAIGotAABBgICAeHIgDv0bAEGAIGotAABBCHRyIBr9GwBBgCBqLQAAQRB0cjYCACAhIA/9GwFBgCBqLQAAQYCAgHhyIA79GwFBgCBqLQAAQQh0ciAa/RsBQYAgai0AAEEQdHI2AgQgISAP/RsCQYAgai0AAEGAgIB4ciAO/RsCQYAgai0AAEEIdHIgGv0bAkGAIGotAABBEHRyNgIIICEgD/0bA0GAIGotAABBgICAeHIgDv0bA0GAIGotAABBCHRyIBr9GwNBgCBqLQAAQRB0cjYCDCABQQRqIQEMAQsLC84EAgh/BH0gDiESA0AgDyASSgRAIBIgDmsgAGwhFSASQY0DbCAIQfEGbGogCCASbEH/AXFqQf//AHEhFgJAIBKyIhogDZMgAbIgDZMgGpOWIhtDAAAAAF0gDUMAAIA/XnEEQEEAIRMDQCAAIBNKBEAgEyAWakH//wBxQYAoaiwAALJDAADAPJQiGUPNzMw+lCEaIBMgFWpBAnRBgIAgaiAZQwAAoECSkPwBQYCAgHhyIBpDAABAQJKQ/AFBCHRyIBpDAACAQJKQ/AFBEHRyNgIAIBNBAWohEwwBCwsMAQtBACERQQAhFANAIAogFEoEQAJAIBogFEEYbEGA4AJqIhMqAghdBH9BAQUgGiATKgIMXgsNACATKgIA/AAgEyoCBPwAIRcgEyoCECEZIBMqAhQiHEMAAAAAXgRAIBlDAACAPyAaIBMqAgiTIByUQwAAgL+Si5OUIRkLIBlDAAAAAF8NACARRQRAQYDQAkEAIABBAnT8CwBBASERC0ECdEGA0AJqIRMDQCATIBdBAnRBgNACakwEQCATIBkgEyoCAJc4AgAgE0EEaiETDAELCwsgFEEBaiEUDAELC0M9Clc/QwAAgD8gECAScUEAIAwbGyEZIAAgFSAaIAKTIhwgHJQgA5RDAACAPyAaIAGylUMAAABAlEMAAIC/kiIaIBqUQ3sUrj6UkyAEIAUgELJDAACgQZQiGiAbXiANQwAAgD9ecQR9IBkgGyAalZQFIBkLIAYgByAWIBJBA3FBAnQgCSARIAsQAAsgEkEBaiESDAELCws=';
  let lightUnit;
  function getLighting(){
    if(lightUnit!==undefined)return lightUnit;
    lightUnit=null;
    if(!global.WebAssembly||!lightingKernel)return null;
    try{
      const bytes=Uint8Array.from(atob(lightingKernel),s=>s.charCodeAt(0));
      const lib=new WebAssembly.Instance(new WebAssembly.Module(bytes)).exports;
      const mem=lib.memory.buffer;
      const float=(offset,size)=>new Float32Array(mem,offset.value,size);
      new Uint8Array(mem,lib.FILM.value,film.length).set(film);
      new Int8Array(mem,lib.NOISE.value,grainTile.length).set(grainTile);
      new Int8Array(mem,lib.NOISE.value+grainTile.length,8).set(grainTile.subarray(0,8));
      float(lib.BAYER,16).set(BAYER4);
      const size=lib.OUT.value-lib.IN.value;
      lightUnit={frame:lib.frame,color:float(lib.COLOR,9),x:float(lib.X,512),edge:float(lib.EDGE,512),
        boxes:float(lib.BOXES,128*6),input:new Uint8Array(mem,lib.IN.value,size),out:new Uint8ClampedArray(mem,lib.OUT.value,size)};
    }catch{} // A script policy may disallow WebAssembly. JS uses the same tables below.
    return lightUnit;
  }
  // Gameplay and pointer coordinates always stay in the authored space.
  // On sufficiently large fine-pointer displays, paint paths, faces and
  // lettering into twice the physical resolution before exposing the film.
  const detailFrames=new WeakMap();
  const largeScreen=global.matchMedia?.('(min-width: 1000px) and (min-height: 600px) and (pointer: fine)');
  function fitCamera(source,display,film){
    const manual=global.Malam?.detail;
    if(!film||!source||!display||(!manual&&(!largeScreen?.matches||global.navigator?.hardwareConcurrency<4))||
       global.Malam?.fps===30||film.width>256||film.width%2||
       !getLighting()||source.canvas.width!==film.width||display.canvas.width!==film.width||
       source.canvas.height!==film.height||display.canvas.height!==film.height)return;
    const w=film.width*2,h=film.height*2;
    const picture=display.createImageData(w,h);
    for(const ctx of [source,display]){
      ctx.canvas.width=w;ctx.canvas.height=h;
      ctx.scale(2,2);
    }
    display.canvas.style.setProperty('image-rendering','auto');
    detailFrames.set(film,picture);
  }
  function exposeDetail(o){
    const hd={...o,density:2};
    for(const key of ['beamCx','beamCy','beamRadius'])if(hd[key]!==undefined)hd[key]*=2;
    if(hd.emissiveBoxes)hd.emissiveBoxes=hd.emissiveBoxes.map(b=>({...b,x:2*b.x,y:2*b.y,w:2*b.w,h:2*b.h}));
    return hd;
  }
  function renderNightPass(srcCtx, dstCtx, outImg, opts) {
    var o = opts || {};
    var W = outImg.width;
    var H = outImg.height;
    if(W>=200 && H>=250) global.Malam?.paint?.(srcCtx,W,H);
    const hd=detailFrames.get(outImg);
    if(hd){
      if((!global.Malam?.detail&&!largeScreen?.matches)||global.Malam?.fps===30){
        // Downsample the transition frame once. Never oscillate between two
        // densities when the automatic limiter recovers after a slow section.
        const copy=document.createElement('canvas');copy.width=W;copy.height=H;
        copy.getContext('2d').drawImage(srcCtx.canvas,0,0,W,H);
        for(const c of [srcCtx.canvas,dstCtx.canvas]){c.width=W;c.height=H}
        dstCtx.canvas.style.removeProperty('image-rendering');
        srcCtx.drawImage(copy,0,0);detailFrames.delete(outImg);
      }else{
        W=hd.width;H=hd.height;outImg=hd;o=exposeDetail(o);
      }
    }
    var srcData = srcCtx.getImageData(0, 0, W, H).data;
    var dstData = outImg.data;

    var mode = o.mode || 'flashlight'; // 'flashlight' | 'nvg' | 'candle' | 'headlight' | 'crt'
    var beamCx = o.beamCx !== undefined ? o.beamCx : W * 0.5;
    var beamCy = o.beamCy !== undefined ? o.beamCy : H * 0.46;
    var beamRadius = o.beamRadius || Math.min(W, H) * 0.62;
    var invRadiusSq = 1.0 / (beamRadius * beamRadius);
    var beamPower = o.beamPower !== undefined ? o.beamPower : 1.18;
    var ambient = o.ambient !== undefined ? o.ambient : 0.12;
    var flash = o.flash || 0;
    var blind = o.darkBlind || 0;
    var panic = clamp(o.panic || 0, 0, 1);
    var eyeClosePx = clamp(o.eyelidAmt || 0, 0, 1) * (H * 0.52);
    var grainSeed = ((o.time || 0) * 60) | 0;
    var chromaShift = o.chromaShift !== undefined ? clamp(Math.round(o.chromaShift),0,W-1) : (panic > 0.65 ? 2 : panic > 0.40 ? 1 : 0);
    if(o.density===2)chromaShift=Math.min(chromaShift*2,4);
    var scanlines = (mode === 'nvg' || mode === 'crt' || o.scanlines);
    var emissiveBoxes = o.emissiveBoxes || null; // [{ x, y, w, h, boost }]

    // Rasterize light rectangles into one reusable scanline. Preserve the
    // strongest light where signs, lamps and windows overlap.
    var tables=nightTables.get(outImg);
    if(!tables){
      tables={lights:new Float32Array(W),x:new Float32Array(W),v:new Float32Array(W)};
      for(var col=0;col<W;col++) tables.v[col]=Math.pow(col/W*2-1,2)*.34;
      nightTables.set(outImg,tables);
    }
    var lights = emissiveBoxes && emissiveBoxes.length ? tables.lights : null;
    var xDist=tables.x, vignette=tables.v;
    for(var xx=0;xx<W;xx++) xDist[xx]=(xx-beamCx)*(xx-beamCx)*invRadiusSq*2800;
    var grainScale=((mode==='nvg'?14:8)+panic*10)/256;
    if(global.NightOptions?.dim||global.NightOptions?.gentle)flash=Math.min(.16,flash);
    if (global.NightOptions?.still || global.NightOptions?.gentle || (reducedMotion && reducedMotion.matches)) {
      chromaShift = 0;
      flash = Math.min(flash, 0.32);
      grainSeed = 0;
    }
    var effAmbient = ambient * (1.0 - blind * 0.72);
    var effBeam = beamPower * (1.0 - blind * 0.65);
    // Share light samples before dropping frames. Keep source pixels intact
    // for thin wires and lettering. Restore full sampling after a quick run.
    var adaptive=global.Malam?.adaptive;
    var passStart=adaptive ? performance.now() : 0;
    var economy=(global.Malam?.fps===30 || (adaptive && tables.coarseLight))&&mode!=='nvg'&&chromaShift<2;
    // Only share lighting, never copy the previous row of the scene. One-pixel
    // wires, fingers, cursors and horizontal writing survive on slower devices.
    var stride=economy?(global.Malam?.lowResolution?8:4):1;
    var warm=mode==='candle',crt=mode==='crt',nvg=mode==='nvg';
    var r0=warm?1.22:crt?.96:.94+flash*.08, r1=warm?.18:crt?0:.14;
    var g0=warm?.88:crt?1.02:.98+flash*.06,g1=warm?.10:crt?0:.08;
    var b0=warm?.56:crt?1.08:1.08+flash*.10,b1=warm?-.06:crt?0:-.04;
    var greenGrain=warm?.8:1,blueGrain=warm?.6:crt?1.1:1.05;
    var dither=crt?10:9;
    var rgbOffset=4*chromaShift;
    var color=[r0,r1,g0,g1,b0,b1,greenGrain,blueGrain,dither];
    var fast=W<=512&&W%4===0&&chromaShift<=4&&(!lights||emissiveBoxes.length<=128)&&getLighting();
    if(fast){
      fast.color.set(color);fast.x.set(xDist);fast.edge.set(vignette);
      // Clamp rectangles on the host. Only bounded, nonempty spans are sent
      // to the batched kernel, including lamps partially off the left edge.
      var boxCount=0;
      if(lights)for(var li=0;li<emissiveBoxes.length;li++){
        var lamp=emissiveBoxes[li],strength=lamp.boost??.6;
        var left=Math.max(0,Math.ceil(lamp.x)),right=Math.min(W-1,Math.floor(lamp.x+lamp.w));
        if(!(left<=right&&strength>0&&lamp.y<H&&lamp.y+lamp.h>=0))continue;
        var pos=6*boxCount++,boxes=fast.boxes;
        boxes[pos]=left;boxes[pos+1]=right;
        boxes[pos+2]=lamp.y;boxes[pos+3]=lamp.y+lamp.h;
        boxes[pos+4]=strength;boxes[pos+5]=lamp.featherY&&lamp.h>0?2/lamp.h:0;
      }
      // Keep the 1 MiB working set even when the physical pixels quadruple.
      var band=Math.floor(fast.input.length/(4*W));
      for(var topY=0;topY<H;topY+=band){
        var endY=Math.min(topY+band,H),start=4*W*topY,end=4*W*endY;
        fast.input.set(band>=H?srcData:srcData.subarray(start,end));
        fast.frame(W,H,beamCy,invRadiusSq*2800,effAmbient+flash*1.65,effBeam,Math.max(0,panic-.52)*86,
          grainScale,grainSeed,rgbOffset,boxCount,Number(nvg),Number(!!scanlines),eyeClosePx,topY,endY,o.density||1);
        dstData.set(fast.out.subarray(0,end-start),start);
      }
      dstCtx.putImageData(outImg,0,0);
      return;
    }

    for (var py = 0; py < H; py++) {
      var inLid = eyeClosePx > 1 && (py < eyeClosePx || py > H - eyeClosePx);
      var lidEdge = Math.min(py - eyeClosePx, (H - eyeClosePx) - py);
      var fade=20*(o.density||1);
      var lidFade = inLid ? 0 : (eyeClosePx > 1 && lidEdge < fade ? lidEdge / fade : 1.0);
      var dy = py - beamCy;
      var dySq = dy * dy * invRadiusSq * 2800;
      var vy=py/H*2-1, rowLight=1-vy*vy*.34;
      var grainOffset=(py*397+grainSeed*881+((py*grainSeed)&255))&16383;
      var bRow = (py & 3) * 4;
      var rowOff = py * W;
      var scanMul = (scanlines && (py & (o.density||1))) ? 0.84 : 1.0;

      if (lights && !inLid) {
        lights.fill(0);
        for (var ei = 0; ei < emissiveBoxes.length; ei++) {
          var eb = emissiveBoxes[ei];
          if (py < eb.y || py > eb.y + eb.h) continue;
          var endX = Math.min(W - 1, eb.x + eb.w);
          var intensity=eb.boost ?? 0.6;
          if(intensity<=0)continue;
          if(eb.featherY && eb.h>0) intensity*=1-Math.abs(2*(py-eb.y)/eb.h-1);
          for (var lx = Math.max(0, Math.ceil(eb.x)); lx <= endX; lx++) {
            lights[lx] = Math.max(lights[lx], intensity);
          }
        }
      }
      if(inLid){
        for(var q=0;q<W;q++){
          var v=(rowOff+q)*4,phos=grainTile[(q+grainOffset)&16383]*.0234375;
          dstData[v]=5+phos;dstData[v+1]=3+phos*.4;dstData[v+2]=4+phos*.4;dstData[v+3]=255;
        }
        continue;
      }
      if(economy){
        for(var block=0;block<W;block+=stride){
          var end=Math.min(W,block+stride);
          var center=Math.min(block+(stride>>1),W-1);
          var distance=xDist[center]+dySq;
          var beam=distance<4096?cone[distance|0]:0;
          var edge=rowLight-vignette[center];
          var base=effAmbient+beam*effBeam+flash*1.65;
          var mult=edge*lidFade*scanMul;
          var redGain=mult*(warm ? 1.22+beam*.18 : crt ? .96 : .94+beam*.14+flash*.08);
          var greenGain=mult*(warm ? .88+beam*.1 : crt ? 1.02 : .98+beam*.08+flash*.06);
          var blueGain=mult*(warm ? .56-beam*.06 : crt ? 1.08 : 1.08-beam*.04+flash*.1);
          var redEdge=panic>.52&&edge<.72?(.72-edge)*(panic-.52)*86:0;
          for(var at=block;at<end;at++){
            var j=(rowOff+at)*4, power=base+(lights?lights[at]:0);
            var speck=grainTile[(at+grainOffset)&16383]*grainScale+BAYER4[bRow+(at&3)]*8;
            dstData[j]=film[clamp((srcData[j]*redGain*power+redEdge+speck+.5)|0,0,767)];
            dstData[j+1]=film[clamp((srcData[j+1]*greenGain*power+speck+.5)|0,0,767)];
            dstData[j+2]=film[clamp((srcData[j+2]*blueGain*power+speck+.5)|0,0,767)];
            dstData[j+3]=255;
          }
        }
        continue;
      }
      for (var px = 0; px < W; px++) {
        var idx = (rowOff + px) * 4;

        var dSq = xDist[px]+dySq;
        var spot = dSq<4096 ? cone[dSq|0] : 0;
        var vig = rowLight-vignette[px];

        var em = lights ? lights[px] : 0;
        var illum = (effAmbient + spot * effBeam + flash * 1.65 + em) * vig * lidFade * scanMul;
        var bayer = BAYER4[bRow + (px & 3)];
        var noise = grainTile[(px+grainOffset)&16383]*grainScale;

        var rIdx = chromaShift > 0 ? (rowOff + clamp(px - chromaShift, 0, W - 1)) * 4 : idx;
        var bIdx = chromaShift > 0 ? (rowOff + clamp(px + chromaShift, 0, W - 1)) * 4 : idx;

        var sr = srcData[rIdx];
        var sg = srcData[idx + 1];
        var sb = srcData[bIdx + 2];

        var r, g, b;
        if (mode === 'nvg') {
          var mono = (sr * 0.28 + sg * 0.60 + sb * 0.12) * illum;
          r = mono * 0.42 + noise * 0.6 + bayer * 8;
          g = mono * 1.24 + noise + bayer * 10;
          b = mono * 0.58 + noise * 0.7 + bayer * 8;
        } else if (mode === 'candle') {
          r = sr * illum * (1.22 + spot * 0.18) + noise + bayer * 9;
          g = sg * illum * (0.88 + spot * 0.10) + noise * 0.8 + bayer * 9;
          b = sb * illum * (0.56 - spot * 0.06) + noise * 0.6 + bayer * 9;
        } else if (mode === 'crt') {
          r = sr * illum * 0.96 + noise + bayer * 10;
          g = sg * illum * 1.02 + noise + bayer * 10;
          b = sb * illum * 1.08 + noise * 1.1 + bayer * 10;
        } else {
          r = sr * illum * (0.94 + spot * 0.14 + flash * 0.08) + noise + bayer * 9;
          g = sg * illum * (0.98 + spot * 0.08 + flash * 0.06) + noise + bayer * 9;
          b = sb * illum * (1.08 - spot * 0.04 + flash * 0.10) + noise * 1.05 + bayer * 9;
        }

        if (panic > 0.52 && vig < 0.72) {
          r += (0.72 - vig) * (panic - 0.52) * 86;
        }

        dstData[idx]     = film[clamp((r+.5)|0, 0, 767)];
        dstData[idx + 1] = film[clamp((g+.5)|0, 0, 767)];
        dstData[idx + 2] = film[clamp((b+.5)|0, 0, 767)];
        dstData[idx + 3] = 255;
      }
    }

    dstCtx.putImageData(outImg, 0, 0);
    if(adaptive){
      var cost=performance.now()-passStart;
      tables.load=clamp((tables.load||0)+(cost>13?2:cost<8?-1:0),0,16);
      if(tables.load>=8)tables.coarseLight=true;
      if(!tables.load)tables.coarseLight=false;
    }
  }

  // --------------------------------------------------------------------------
  // 3. PROCEDURAL SURFACE BAKER (Damp Plaster, Hospital Tile, Bunker, Wood)
  // --------------------------------------------------------------------------
  function bakeSurface(w, h, style, seed) {
    var c = document.createElement('canvas');
    c.width = w; c.height = h;
    var ctx = c.getContext('2d');
    var img = ctx.createImageData(w, h);
    var d = img.data;
    var s = seed || 13;

    for (var y = 0; y < h; y++) {
      for (var x = 0; x < w; x++) {
        var idx = (y * w + x) * 4;
        var n1 = fbm(x * 0.03 + s, y * 0.03 + s);
        var n2 = fbm(x * 0.10 + s * 2, y * 0.10);
        var r = 64, g = 64, b = 60;

        if (style === 'hospital_tile') {
          var grout = (x % 22 < 2) || (y % 22 < 2);
          var grime = smoothstep(0.55, 0.85, n1);
          r = (92 - grime * 34 + (n2 - 0.5) * 16) * (grout ? 0.42 : 1);
          g = (108 - grime * 28 + (n2 - 0.5) * 16) * (grout ? 0.42 : 1);
          b = (96 - grime * 32 + (n2 - 0.5) * 14) * (grout ? 0.42 : 1);
        } else if (style === 'bunker_concrete') {
          var pit = smoothstep(0.62, 0.82, n2);
          var damp = smoothstep(0.52, 0.78, n1);
          r = 76 - damp * 28 - pit * 22;
          g = 78 - damp * 22 - pit * 22;
          b = 72 - damp * 26 - pit * 20;
        } else if (style === 'wood') {
          var grain = fbm(x * 0.22 + s, y * 0.03);
          var ring = Math.sin(x * 0.30 + grain * 5.0) * 0.5 + 0.5;
          var base = 44 + grain * 26 + ring * 10;
          r = base * 1.18; g = base * 0.82; b = base * 0.54;
        } else if (style === 'morgue_steel') {
          var brush = fbm(x * 0.04, y * 0.38 + s);
          var baseM = 78 + brush * 26 + (n1 - 0.5) * 18;
          r = baseM * 0.90; g = baseM * 0.96; b = baseM * 1.04;
        } else {
          // Indonesian damp kosan plaster
          var mold = smoothstep(0.58, 0.82, n1);
          r = 104 + (n2 - 0.5) * 24 - mold * 38;
          g = 100 + (n2 - 0.5) * 22 - mold * 32;
          b = 88  + (n2 - 0.5) * 20 - mold * 30;
        }

        d[idx]     = clamp(Math.round(r), 0, 255);
        d[idx + 1] = clamp(Math.round(g), 0, 255);
        d[idx + 2] = clamp(Math.round(b), 0, 255);
        d[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return c;
  }

  // --------------------------------------------------------------------------
  // 4. 3-FRAME LUNGING JUMPSCARE RENDERER
  // --------------------------------------------------------------------------
  // Stage each encounter in the same 240 x 380 coordinates as the games.
  var encounter = Number(document.currentScript && document.currentScript.dataset.encounter);
  var gazeX=0,gazeY=0;
  if(encounter>=1 && encounter<=16){
    function rememberGaze(e){
      gazeX=clamp(global.Malam?.axisX?.(e.clientX)??(2*e.clientX/global.innerWidth-1),-1,1);
      gazeY=clamp(global.Malam?.axisY?.(e.clientY)??(2*e.clientY/global.innerHeight-1),-1,1);
    }
    global.addEventListener('pointerdown',rememberGaze,{passive:true,capture:true});
    global.addEventListener('pointermove',rememberGaze,{passive:true});
  }
  // One short-lived worker per game. Reuse exactly the same relief shader for
  // file:// builds, with synchronous baking as a fallback on older browsers.
  function prepareFaces(){
    if(!global.Worker)return;
    var names=['','kuntilanak','pocong','kuntilanak','pocong','old_woman','old_woman',
      'corpse','suster','corpse','old_woman','corpse','kuntilanak','kuntilanak','kuntilanak','kuntilanak','boneka'];
    var pose=['','02','02','12','02','12','02','2','12','02','01','12','02','012','02','02','12'][encounter];
    if(!pose)return;
    var jobs=[];
    // Close-ups can fill the 2x sensor. Only build larger reliefs off the
    // main thread and only for the detail tier. Never block a scare on them.
    var high=global.Malam?.fps!==30&&(global.Malam?.detail||
      largeScreen?.matches&&global.navigator?.hardwareConcurrency>=4);
    var w=high?288:160,h=high?360:200;
    function enqueue(kind){
      for(var f of pose)if(!portraitCache[kind+'/'+f+'/'+w+'/'+h])jobs.push([kind,Number(f),w,h]);
    }
    enqueue(names[encounter]);
    if(encounter===13)enqueue('shadow');
    if(encounter===4||encounter===6||encounter===10)enqueue('kuntilanak');
    if(encounter===15)enqueue('corpse');
    if(!jobs.length)return;
    function run(event){
      var {tasks,paint}=event.data;
      var pixelsOnly=!paint||typeof OffscreenCanvas==='undefined'||!OffscreenCanvas.prototype.transferToImageBitmap;
      for(var pair of tasks){
        var face=bakePortrait(pair[0],pair[1],{w:pair[2],h:pair[3],pixelsOnly});
        var image=pixelsOnly?face:face.transferToImageBitmap();
        postMessage([pair.join('/'),image],[pixelsOnly?image.pixels.buffer:image]);
      }
      postMessage(null);
    }
    var url,worker;
    function stop(){
      if(worker)worker.terminate();
      if(url)URL.revokeObjectURL(url);
      global.removeEventListener('pagehide',stop);
    }
    try{
      var src=[clamp,lerp,hash2,vnoise,fbm,dressActor,bakePortrait,finishPortrait].join('\n')+
        '\nvar encounter='+encounter+',portraitCache=Object.create(null);onmessage='+run.toString();
      url=URL.createObjectURL(new Blob([src],{type:'text/javascript'}));
      worker=new Worker(url);
      global.addEventListener('pagehide',stop);
      worker.onerror=stop;
      worker.onmessage=function(e){
        if(!e.data){stop();return;}
        var key=e.data[0],bitmap=e.data[1];
        if(portraitCache[key])bitmap.close?.();
        else if(bitmap.pixels)finishPortrait(bitmap);
        else portraitCache[key]=bitmap;
      };
      worker.postMessage({tasks:jobs,paint:!!global.OffscreenCanvas?.prototype.transferToImageBitmap});
    }catch(e){stop()}
  }
  if(encounter)global.addEventListener('load',prepareFaces,{once:true});
  function closeup(actor,frame){
    return portraitCache[actor+'/'+frame+'/288/360']||bakePortrait(actor,frame,{w:160,h:200});
  }
  // Curved sclera and fibrous iris. Keep the vascular pattern anchored to
  // the globe, with a separate catchlight that stays with the light source.
  function cornea(k,dir,porcelain,aged){
    var key='globe/'+dir+(porcelain?'/glass':aged?'/old':'');
    if(portraitCache[key])return portraitCache[key];
    var glass=document.createElement('canvas');glass.width=96;glass.height=64;
    var g=glass.getContext('2d'),img=g.createImageData(96,64),p=img.data;
    var cloud=k===3||k===14&&dir<0,coal=k===15||k===13;
    var salt=k*31+dir,light=dir===(aged||k===3||k===15?1:-1)?1:.57;
    var limbus=porcelain?.64:coal?.39:aged?.446:k===2?.48:.54;
    for(var y=0;y<64;y++)for(var x=0;x<96;x++){
      var i=(x+y*96)*4,u=(x-47.5)/32,v=(y-31.5)/32;
      var noise=hash2(x+salt,y),R=Math.sqrt(u*u+v*v),angle=Math.atan2(v,u);
      var rel=R/limbus,r=1,b=.79,m=.89;
      var l=clamp(1.08-R*.73-.15*v,.13,1)*(102+noise*23);
      if(coal){
        l=(4+noise*12)*(1.5-R);
        if(rel<1){
          var ember=Math.sin(angle*24+salt+R*11);
          l=(18+190*Math.max(0,1-rel*1.3))*(.63+noise*.53+.21*ember);
          r=1.53;m=k===15?.84:1.12;b=k===15?.48:.97;
        }
      }else if(cloud){
        l=clamp(1.12-R*.71,.08,1)*(128+noise*23+27*Math.sin(12*R+v*6));
        r=.78;m=.92;b=1.03;
      }else if(rel<1){
        var t=angle*37+salt+rel*1.56;
        var fibre=Math.sin(t)+.75*Math.sin(t*2.29-.9*rel)+.61*Math.cos(t*3.17);
        var pupil=(porcelain?.72:aged?.49:.53)+fibre*.021;
        var iris=clamp((rel-pupil)*15,0,1)*clamp((1-rel)*6,0,1);
        l=3+noise*5+iris*(44+fibre*12+v*31+(noise-.5)*32);
        r=porcelain?.78:1.04;m=porcelain?.72:.93;b=porcelain?1.12:.68;
      }else if(!porcelain){
        var abs=Math.abs(u),edge=clamp((abs-.52)*1.5,0,1);
        var vein=Math.sin(v*29+u*15+Math.sin(u*9+v*26+salt)*2+noise*1.56);
        m-=edge*(.2+.21*vein);b-=edge*(.19+.12*vein);
        if(rel<1.08)l*=.28+.69*(rel-1)*12.5;
      }
      if(!coal)l*=light*(.77+.33*clamp(.84+v*1.4,0,1));
      p[i]=l*r;p[i+1]=l*m;p[i+2]=l*b;p[i+3]=255;
    }
    g.putImageData(img,0,0);portraitCache[key]=glass;return glass;
  }
  function capture(c, W, H, kind, time, still, cause) {
    var variant=global.Malam?.scareTake||0;
    var t = still ? 0.54 : time+(variant===1?-.085:variant===2?.062:0)*Math.sin(time*Math.PI);
    if(!still)global.AntologiMix?.stage?.(t);
    var k = encounter, i, x, y;
    function ease(a,b) { return smoothstep(a,b,t); }
    function rect(x,y,w,h,color) { c.fillStyle=color; c.fillRect(x,y,w,h); }
    function line(x,y,X,Y,color,w) {
      c.beginPath(); c.moveTo(x,y); c.lineTo(X,Y);
      c.strokeStyle=color; c.lineWidth=w || 1; c.stroke();
    }
    function label(s,x,y,col) {
      c.font='bold 10px monospace'; c.textAlign='left'; c.textBaseline='alphabetic';
      c.fillStyle=col; c.fillText(s,x,y);
    }
    function face(x,y,width,angle,frame,alpha,other) {
      var actor=other||kind;
      var portrait=closeup(actor,frame);
      // Follow-through at impact, then settle. The camera stays fixed and
      // props remain in front of the figure. Keep the reduced-motion pose.
      if(!still && width>140){
        var hit=[0,.39,.38,.36,.22,.43,.58,.27,.38,.51,.45,.34,.45,.64,.39,.52,.43][k];
        var pull=ease(hit-.15,hit), rush=ease(hit,hit+.095), release=ease(hit+.095,hit+.32);
        var pressure=.16*rush-.085*release-.046*pull;
        width*=1+pressure;
        angle+=((k%2)?1:-1)*(.043*pull-.115*rush+.081*release);
        if(variant===2){angle+=.17*(1-release);x+=(1-rush)*width*.12}
        if(variant===1)y-=width*.065*(1-rush);
        y+=width*.025*(2*rush-pull-release);
      }
      c.save(); c.translate(x,y); c.rotate(angle);
      c.globalAlpha=alpha == null ? 1 : alpha;
      // The jaw trails the skull. Anchor the hinge just under the nose, with
      // the lower lip and chin travelling together. Keep porcelain rigid.
      var model=actor;
      if(!still && width>120 && model!=='boneka' && frame===2){
        var catchUp=.5+.5*Math.sin(23*t+k*.8);
        var hinge=112, seam=width*(hinge/160-.53);
        var scale=portrait.width/160;
        c.drawImage(portrait,0,0,portrait.width,hinge*scale,-width/2,-width*.53,width,width*hinge/160);
        c.drawImage(portrait,0,(hinge-1)*scale,portrait.width,(201-hinge)*scale,-width/2,seam-width/160,width,width*(201-hinge)/160*(1+.18*catchUp));
      }else c.drawImage(portrait,-width/2,-width*0.53,width,width*1.25);
      if(!still && width>150 && !['corpse','shadow','suster'].includes(model)){
        // Invert the portrait baker's head transform. The second eye catches
        // up a fraction later. Preserve the doll's empty socket.
        var porcelain=model==='boneka',aged=model==='old_woman';
        var skull=(porcelain?-.17:aged?.13:-.03)+[0,.105,-.08][frame%3];
        var span=porcelain?.65:model==='genderuwo'?.7:model==='pocong'?.48:aged?.52:.57;
        span*=({3:.88,6:1.12,7:.89,10:.93,13:1.17,15:1.1}[k]||1);
        var socket=({3:.48,6:.39,11:.49,14:.37,15:.47}[k]||(porcelain?.46:.433));
        var seed=5;
        for(var ch=0;ch<model.length;ch++)seed=(seed*37+model.charCodeAt(ch))%997;
        seed+=k*13;
        for(var dir=-1;dir<=1;dir+=2){
          if((porcelain&&dir>0) || (k===4&&dir<0&&model!=='pocong') || k===7)continue;
          var v=-.066-(dir>0?.013:-.01),dy=v-(frame===2?.035:0);
          var dx=(dir*socket-.033*Math.sin(v*6+seed)-(frame===1?.055:0)*v)*span;
          var focus=ease(.12+dir*.045,.36+dir*.045);
          c.save();c.scale(width*.5,width*.5);c.translate(0,.065);c.rotate(skull);c.translate(dx,dy);
          // A flinch travels from the lit eye to its partner just before impact.
          var blinkAt=hit-.088+dir*.009;
          var blink=porcelain?0:ease(blinkAt-.04,blinkAt)-ease(blinkAt,blinkAt+.072);
          var aperture=(porcelain?.096:frame===2?.073:aged?.034:.048)*(dir>0?.76:1);
          c.rotate(-dir*.08/span);
          c.beginPath();c.ellipse(0,0,span*.235,aperture*1.26,0,0,7);c.clip();
          var half=span*(porcelain?.199:.193),open=aperture*(1-.975*blink);
          var orbit=c.createRadialGradient(0,0,.01,0,0,half*1.23);
          orbit.addColorStop(0,'#060506');orbit.addColorStop(.64,'#0c0707ef');orbit.addColorStop(1,'#170a0900');
          c.fillStyle=orbit;c.fill();
          c.translate(0,aperture*.48*blink);
          c.beginPath();
          if(porcelain)c.ellipse(0,0,half,open,0,0,7);
          else{
            c.moveTo(-half,-.002*dir);
            c.bezierCurveTo(-half*.44,-open*1.34,half*.53,-open*(aged?1.05:1.18),half,.006*dir);
            c.bezierCurveTo(half*.42,open*.78,-half*.37,open*(aged?.74:1.18),-half,-.002*dir);
          }
          c.clip();
          var aim=skull+angle,ax=gazeX*Math.cos(aim)+gazeY*Math.sin(aim);
          var ay=gazeY*Math.cos(aim)-gazeX*Math.sin(aim);
          // Look from the player's last touch to the camera at impact.
          var settle=ease(hit+.088+dir*.019,hit+.147+dir*.019);
          var offX=span*(ax*.069*focus*(1-.82*settle)-.047*(1-focus)+dir*.011*settle);
          var offY=ay*.016*focus*(1-.82*settle)-aperture*(aged?.16:.05);
          c.drawImage(cornea(k,dir,porcelain,aged),offX-half*1.5,offY-half,half*3,half*2);
          var lid=c.createLinearGradient(0,-aperture,0,aperture);
          lid.addColorStop(0,'#070304ed');lid.addColorStop(.42,'#07050657');
          lid.addColorStop(.67,'#0d061608');lid.addColorStop(1,'#321510de');
          c.fillStyle=lid;c.fillRect(-half,-aperture,2*half,aperture*2);
          var glint=(aged||k===3?1:-1)*half*.26+offX*.31;
          c.fillStyle=k===3?'#bacfd3b5':k===15?'#ed8e42a1':'#f3deb2c1';
          c.beginPath();c.ellipse(glint,-.007,.009,porcelain?.013:.006,.3,0,7);c.fill();
          c.fillStyle='#bfe2edad';c.fillRect(glint+.015,-.004,.006,.006);
          c.strokeStyle='#af9f846b';c.lineWidth=.004;
          c.beginPath();c.moveTo(-half*.59,open*.495);
          c.quadraticCurveTo(-half*.33,open*.69,half*.16,open*.619);c.stroke();c.restore();
        }
      }
      if(!still && width>120 && ['kuntilanak','old_woman','closeup','suster'].includes(model)){
        // Roots stay attached. Each tip inherits the previous tilt with a
        // different delay, then drops towards world down even upside down.
        c.save();c.scale(width,width);
        for(var lock=0;lock<22;lock++){
          var side=lock%2?1:-1, root=side*(.22+.003*lock);
          var drift=Math.sin(t*13-lock*.24+k)*.048+Math.sin(angle)*.17;
          var drop=.19+(lock*11%17)*.018;
          if(k===1||k===5||k===8||k===12||k===15&&model==='old_woman')drop*=.52;
          if(k===14)drift+=Math.cos(t*8+lock*.032)*.107;
          c.beginPath();c.moveTo(root,-.24);
          c.bezierCurveTo(root+side*.09,-.13,root+drift*.5,.12,root+drift,drop);
          c.lineWidth=lock%3?.003:.009;
          c.strokeStyle=lock%5?'#090709be':'#70645c66';c.stroke();
        }
        c.restore();
      }
      c.restore();
    }
    function glow(x,y,r,col) {
      var g=c.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,col); g.addColorStop(1,'transparent');
      rect(x-r,y-r,r*2,r*2,g);
    }
    function scan(color) { for (i=0;i<380;i+=3) rect(0,i,240,1,color); }
    function fade(x,y,u,v,...colors){
      var g=c.createLinearGradient(x,y,u,v);
      colors.forEach((color,j)=>g.addColorStop(j/(colors.length-1),color));
      return g;
    }
    function oval(x,y,w,h,col){
      c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,0,0,7);c.fill();
    }
    function screw(x,y,r){
      oval(x+.7,y+1,r+1,r+.5,'#050507ac');
      oval(x,y,r,r,fade(x-r,y-r,x+r,y+r,'#c5bfab','#655e54','#181615'));
      line(x-r*.67,y+r*.38,x+r*.67,y-r*.38,'#101011',.8);
    }
    function catchLip(x,y,angle,size,hold,ivory,sleeve){
      c.save();c.translate(x,y);c.rotate(angle);c.scale(size,size);
      if(sleeve){
        // Carry the forearm out of the shot. Cover the proximal edge of the
        // wrist with a rolled cuff so the silhouette stays joined in motion.
        var side=sleeve;
        c.fillStyle=fade(-10,-24,side*38,-96,'#392e2a','#18161a','#080709','#02030400');
        c.beginPath();c.moveTo(-13,-27);c.lineTo(11,-26);
        c.bezierCurveTo(21,-76,side*46+16,-59,side*112,-95);
        c.lineTo(side*96,-138);c.bezierCurveTo(side*71,-105,-14,-129,-13,-27);c.fill();
      }
      c.save();if(sleeve<0)c.scale(-1,1);grip(c,hold,ivory,k,sleeve);c.restore();
      if(sleeve){
        c.save();c.translate(-1,-30-(1-hold)*15);c.rotate(-.1*sleeve);
        c.beginPath();c.moveTo(-14,-10);c.quadraticCurveTo(1,-7,13,-10);
        c.lineTo(13,3);c.quadraticCurveTo(3,6,-13,3);c.closePath();
        c.fillStyle=k===9?fade(-13,0,13,0,'#1b2429','#b1bab6','#647276','#252733'):
          k===15?fade(-13,0,13,0,'#1a0a0a','#80421f','#45251e','#110c0a'):
          fade(-13,0,13,0,'#130f13','#4a3437','#332229','#100e11');
        c.fill();
        if(k===9){
          for(var bar=0;bar<11;bar++)rect(-10+bar*1.37,-5.5,bar%3?.61:1,6,'#11151ec9');
          oval(8.7,-3,1.6,1.6,'#21171a');oval(8.5,-3.4,1,1,'#96a1a4');
        }else if(k===6){
          for(var thread=0;thread<5;thread++)line(-13,-6+thread*1.3,13,1-thread*1.34,
            thread%2?'#d3311e':'#720f13',.93);
          c.beginPath();c.moveTo(-6,-2);c.quadraticCurveTo(-21,6,-9,24);
          c.strokeStyle='#801114';c.lineWidth=.94;c.stroke();
        }else{
          for(var j=0;j<7;j++){
            line(-12+j*4,-9,-11+j*4,3,'#140d0e79',1.1);
            oval(-11+j*4,-3+Math.sin(j),1.52,1.49,j%2?'#e3a5568e':'#140b0b90');
          }
        }
        c.restore();
      }
      c.restore();
    }
    c.save(); c.scale(W/240,H/380); c.globalAlpha=1;
    rect(0,0,240,380,'#030405');
    switch(k) {
      case 1: { // The wardrobe, viewed through eyelids that will not stay shut.
        var crack=11+93*ease(.18,.37);
        face(94+31*ease(.24,.4),162,290+145*ease(.36,.59),-.14,t<.39?0:2);
        for(i=-1;i<=1;i+=2) {
          x=120+i*crack;
          c.save();c.translate(x,0);c.scale(i,1);
          rect(0,0,160,380,fade(0,0,118,0,'#674531','#211611','#371f15','#100b09'));
          for(y=1;y<120;y+=3) line(y,0,y+hash2(y,1)*2,380,'#aa895724',hash2(y,3)*1.7);
          rect(0,0,2,380,'#b69664');rect(9,0,4,380,'#110c0a88');
          rect(18,183,26,87,fade(18,0,44,0,'#2e201a','#927146','#674526','#2c1b11'));
          screw(31,190,2.5);screw(31,262,2.5);
          rect(24,201,14,48,'#100c0b');rect(24,201,8,48,'#d49f5e');
          if(i===-1){
            // The tag lags behind the door, swings past the stop and settles.
            c.translate(28,241);c.rotate(.94*Math.sin(Math.max(0,t-.21)*16)*(1-ease(.38,.93)));
            line(0,0,0,24,'#b69a6d');rect(-13,23,26,36,'#611b19');screw(0,25,1.5);
            c.scale(-1,1);label('07',-6,46,'#ebd187');
          }
          c.restore();
          if(i===1){
            // Tuck the wrist behind the edge of the door.
            c.save();c.beginPath();c.rect(0,40,x+3,145);c.clip();
            catchLip(x,121,Math.PI/2,1.18,ease(.04,.2));c.restore();
          }
        }
        var shut=147*(1-ease(0,.2))+202*ease(.76,1);
        rect(0,0,240,shut,'black');rect(0,380-shut,240,shut,'black');
        break;
      }
      case 2: { // Meter trips. A tied shroud hangs upside down on the live wires.
        var fall=ease(.19,.44);
        glow(120,90,200,'#43768a');
        for(i=0;i<8;i++){
          c.strokeStyle='#050608';c.lineWidth=2+i%3;c.beginPath();c.moveTo(i*38,-5);
          c.bezierCurveTo(i*29,65,109+i*3,205,19+i*29,302);c.stroke();
        }
        face(119+Math.sin(t*7)*19,fall*222-53,326,Math.PI+.21*Math.sin(t*7),fall>.9?2:0);
        rect(0,291,240,89,fade(0,291,0,371,'#818280','#263032','#0c1011','#282523'));
        rect(37,298,166,25,'#080b0c');screw(20,310,4);screw(220,310,4);
        label('kWh     0000.0    TRIP',48,315,'#ef6239');
        for(i=0;i<5;i++) {
          var trip=ease(.19+i*.035,.22+i*.035);
          x=44+i*31;y=330+trip*18;
          rect(x,327,28,40,fade(x,0,x+28,0,'#535551','#989480','#414041'));
          rect(x+4,330,20,34,'#0b0a09');rect(x+1,y+4,26,19,'#090909ab');
          rect(x+1,y,26,15,fade(0,y,0,y+15,'#755244','#1c1818','#0b0a08'));
          for(var tooth=0;tooth<3;tooth++)line(x+5,y+4+tooth*3,x+23,y+4+tooth*3,'#bc948053');
          if(trip===1)rect(x+10,332,8,4,'#eb5327');
        }
        // A frayed inspection seal shears as the last breaker falls.
        var snap=ease(.35,.46);
        for(i=0;i<2;i++)line(214+i*7,315,222+8*i-9*snap,337+snap*i*16,'#9e8759',1.3);
        oval(224-9*snap,337+snap*16,8,6,'#66301e');
        oval(224-9*snap,335+snap*16,6,4,'#aa6940');
        glow(120,330,141,'#d1321844'); break;
      }
      case 3: { // A cracked front camera puts the caller on this side of the glass.
        face(160-62*ease(.22,.5),156,398,-.23,t<.36?1:2);
        rect(0,0,240,380,'#33608d25');
        var fracture=ease(.29,.48);
        for(i=0;fracture>0 && i<11;i++) {
          var a=i*2.4, px=173, py=224;
          for(var j=1;j<=1+fracture*(5+3*hash2(i,2));j++){
            x=173+Math.sin(a)*j*39+hash2(j,i)*13; y=224+Math.cos(a)*j*39+hash2(i,j)*16;
            line(px+1,py+1,x+1,y+1,'#020204c9',1.1);
            line(px,py,x,y,'#d1eaff80',.75);
            if(j===2) line(x,y,x+29,y-17,'#eaf6ff66',.5);
            px=x;py=y;
          }
        }
        if(fracture>0)for(i=0;i<29;i++){
          var len=hash2(i,8)*20*fracture;
          x=173+len*Math.cos(i);y=224+len*Math.sin(i);
          line(x,y,x+Math.cos(i)*6,y+Math.sin(i)*4,'#e9ffff91',.7);
        }
        var track=77-20*ease(.1,.32)+19*fracture;
        for(i=0;i<4;i++){
          var tx=108+(i&1?-track:track),ty=148+(i&2?-track:track);
          line(tx,ty,tx+(i&1?16:-16),ty,'#bedaea88');line(tx,ty,tx,ty+(i&2?16:-16),'#bedaea88');
        }
        label('KAMERA DEPAN',12,24,'#e7eefc');
        rect(21,312,198,34,fade(21,0,219,0,'#461a22','#6b232a','#421116'));
        oval(43,329,9,9,'#cbbab0');oval(43,328,7,7,'#5d222a');
        line(43,329,43,325,'#ebdfd9');line(43,329,48,331,'#ebdfd9');
        label('LARAS     •     02:07',66,333,'#fbe9e5');break;
      }
      case 4: { // Each feed receives the same intruder one frame later.
        for(i=0;i<6;i++){
          x=i%2*120;y=Math.floor(i/2)*127;
          c.save();c.beginPath();c.rect(x,y,118,124);c.clip();
          var live=t>.07*i,locked=ease(.07*i+.015,.07*i+.21);
          var cameraX=x+59+(i%2?-1:1)*(23-17*locked);
          face(cameraX,y+52+Math.sin(i*8)*13,live?104+locked*(53+i*9):84,(i-3)*.14,live?2:0,live ? .93:.43,
            i === 4 && live ? 'pocong' : kind);
          rect(x,y,118,124,'#00614348');
          rect(x,y+((t*202+i*29)%142)-18,118,18,'#7dcb8d21');
          label('CAM 0'+(i+1),x+6,y+14,'#ccdcca');c.restore();
        }
        // A seventh feed forces itself through the vertical sync fault.
        var tear=ease(.45,.58)*(1-ease(.74,.87));
        if(tear>0){
          var band=tear*53;
          c.save();c.beginPath();c.rect(120-band,0,band*2,380);c.clip();
          rect(0,0,240,380,'#040808');face(107,157,333,-.08,2);
          rect(0,0,240,380,'#07502970');label('CAM 07',98,182,'#c1dbc0');
          c.restore();line(119-band,0,119-band,380,'#95d6bd');line(121+band,0,121+band,380,'#abd6bc');
        }
        scan('#0007'); break;
      }
      case 5: { // Distance folds back on itself down the wet alley.
        glow(120,161,166,'#b58043');
        for(i=0;i<8;i++){
          x=15*Math.pow(1.51,i+t);
          rect(120-x,158-x,3,2.8*x,'#070807'); rect(120+x,158-x,3,2.8*x,'#070807');
          rect(120-x,158-x,2*x,4,'#090807');
        }
        var distance=t<.24?49:t<.43?154:255;
        c.save();c.translate(120,155);c.scale(distance,distance);
        var dress=fade(-.49,0,.48,0,'#241d19','#0a0909','#151111','#070708','#211817');
        c.fillStyle=dress;c.beginPath();c.moveTo(-.17,.24);
        c.bezierCurveTo(-.71,.51,-.39,.84,-.64,2.7);c.lineTo(.63,2.7);
        c.bezierCurveTo(.25,1.12,.73,.48,.17,.25);c.fill();
        for(i=-2;i<3;i++)line(i*.126,.56,i*.18,2.5,'#684e3a3a',.008);
        c.restore();
        face(120,154,distance,.19,t<.43?1:2);
        // Puddles advance a stride before the figure reaches them.
        var water=fade(0,287,0,380,'#15161900','#29271f','#080a0c');
        rect(0,280,240,100,water);
        for(i=0;i<25;i++){
          var travel=(hash2(i,11)+t*1.6)%1;
          x=120+(hash2(i,32)-.5)*(90+travel*206);y=297+travel*travel*83;
          line(x,y,x+3+travel*13,y+.2,i%3?'#d0a8754a':'#100f0d84');
        }
        for(i=0;i<2;i++){
          var wave=clamp((t-.11-i*.24)*2.1,0,1);
          if(wave<=0||wave>=1)continue;
          c.save();c.globalAlpha=(1-wave)*.72;c.strokeStyle='#ded3af';
          c.beginPath();c.ellipse(84+i*78,316+i*28,66*wave,10*wave,0,0,7);c.stroke();c.restore();
        }
        for(i=0;i<185;i++){x=hash2(i,5)*240;y=(hash2(i,2)*380+650*t)%380;line(x,y,x-3,y+14,'#e0ebf837',.6);}
        break;
      }
      case 6: { // Pinned to the mattress, looking straight up into a visitor.
        face(126,72+ease(.09,.68)*101,358,Math.PI-.21,t<.58?0:2);
        for(i=-3;i<7;i++) {
          y=i*46+13*t;
          line(-10,y+76,250,y,'#01020699',19);
        }
        // The last breath draws the sheet up. Two thumbs press it back down.
        var chest=308-38*ease(.04,.31)+41*ease(.4,.66);
        var pleat=fade(0,chest-14,0,385,'#493938','#171319','#08080a');
        c.beginPath();c.moveTo(-2,285);
        c.bezierCurveTo(52,310,54,chest,120,chest);c.bezierCurveTo(188,chest,178,299,242,271);
        c.lineTo(242,382);c.lineTo(-2,382);c.closePath();c.fillStyle=pleat;c.fill();
        c.strokeStyle='#775454';c.lineWidth=2;c.stroke();
        for(i=-5;i<=5;i++){
          x=120+i*19;y=chest+9-Math.abs(i)*5;
          c.strokeStyle=i%2?'#140e1399':'#93777a33';c.lineWidth=3+hash2(i,1)*5;
          c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x-i*8,330,x+i*9,386);c.stroke();
        }
        for(i=-1;i<=1;i+=2)catchLip(120+i*76,293+(chest-308)*.31+i*4,i*.41+.054,1.28,ease(.16+i*.044,.46+i*.044),false,i);
        glow(124,320,119,'#90241950');
        // The clock's digits are reflected in the wet varnish at the footboard.
        rect(97,342,45,13,'#100b0b88');label('02:30',105,351,'#ff624b');break;
      }
      case 7: { // The sonar sweep maps something directly against the receiver.
        face(119,169,95+231*ease(.16,.32),.07,2,.23+.5*ease(.11,.32));
        rect(0,0,240,380,'#0a35466b');
        for(i=0;i<4;i++) {
          var radius=12+(i*65+t*302)%260;
          c.beginPath(); c.arc(120,171,radius,0,Math.PI*2);
          c.strokeStyle='#8fe6ed88'; c.lineWidth=1.2;c.stroke();
        }
        for(i=0;i<320;i++) {
          x=hash2(i,4)*240;y=hash2(i,11)*380;
          rect(x,y,1,1,'#75d2cf77');
        }
        // An etched brass scale. The needle bounces once against the stop.
        var dial=fade(0,283,0,372,'#0d1c1f00','#0b191d','#2e3f3d');
        rect(0,283,240,98,dial);
        c.save();c.translate(120,403);
        for(i=-16;i<=16;i++){
          c.save();c.rotate(i*.053);
          line(0,-113,0,i%4?-108:-103,i<-11?'#d78361':'#9bc2b8',i%4?1:2);c.restore();
        }
        c.rotate(.8-1.61*ease(.08,.34)+.12*Math.sin(48*(t-.34))*ease(.34,.36)*(1-ease(.37,.52)));
        line(0,-112,0,-26,'#e1ac6e',2);c.restore();
        rect(65,330,110,26,'#091418');screw(14,347,4);screw(226,347,4);
        label('JARAK   '+(3.8*(1-ease(.08,.32))).toFixed(1)+' M',76,347,'#b0f3ec');break;
      }
      case 8: { // Surgical light swings across the face as curtains part.
        face(120,175,369,.05,t<.38?1:2);
        glow(53+ease(.13,.8)*137,78,128,'#d9ffff66');
        for(i=0;i<2;i++) {
          var space=8+ease(.15,.48)*106;
          for(x=0;x<120-space;x++){
            rect(i?239-x:x,0,1,380,'rgb(14,'+(39+18*Math.sin(x/3))+',39)');
          }
        }
        c.save();c.translate(111+Math.sin(t*7)*18,4);
        c.rotate(.14*Math.cos(t*7));
        oval(0,0,100,33,fade(0,-5,0,33,'#84948c','#334542','#b2c1b0'));
        oval(0,-1,96,30,'#132123');
        for(i=-2;i<=2;i++){
          x=i*34;y=11-i*i*2.8;
          oval(x,y,13,10,'#91a39e');oval(x,y,11,9,'#2b4448');
          oval(x,y,8,6,'#dbf6e6');glow(x,y,24,'#a9ffff');
        }
        c.restore();
        // The curtain draws an IV hose taut against the dripper.
        x=24+100*(1-ease(.15,.48));
        var sway=7*Math.sin(17*t)*(1-ease(.48,.9));
        c.beginPath();c.moveTo(x-6,0);c.quadraticCurveTo(x-19,53,x+sway,69);c.strokeStyle='#85b2ad';c.lineWidth=2;c.stroke();
        c.save();c.translate(x+sway,69);
        rect(-6,0,12,35,fade(-6,0,6,0,'#719789','#b3d5c433','#293c39','#b3d5c484'));
        rect(-5,22,10,12,'#8f292cb3');rect(-7,-5,14,6,'#788d7d');rect(-6,34,12,5,'#315053');
        oval(0,5+17*((t*4)%1),1.7,3,'#ac4c4c');
        c.beginPath();c.moveTo(0,39);c.quadraticCurveTo(23,119,-156,298);c.lineWidth=2.3;c.stroke();c.restore();
        break;
      }
      case 9: { // A cadaver tray slides out into the cold room.
        var open=20+107*ease(.13,.47);
        face(120,174,355,-1.46,t<.51?0:2);
        for(i=0;i<2;i++) {
          y=i?181+open:181-open;
          rect(0,y,240,i?230:-230,fade(0,y,0,y+(i?66:-57),'#141f24','#425158','#131c21'));
          rect(0,y,240,i?6:-6,'#9bb1b3');
          for(x=0;x<50;x++) rect(0,y+(i?1:-1)*hash2(x,4)*180,240,.65,'#94adb522');
        }
        var lip=181+open;
        rect(10,lip+12,105,29,'#132127');rect(13,lip+15,99,23,'#587178');
        var number=String(cause?.locker??5).padStart(2,'0');
        var cold=Number.isFinite(cause?.roomTemp)?cause.roomTemp.toFixed(1):'-4.2';
        rect(16,lip+17,93,19,'#172329');label(number+'   /  '+cold+' C',22,lip+30,'#bee6ec');
        screw(127,lip+26,3);
        // Condensation branches out from the rail. The latch cannot return.
        for(i=0;i<64;i++){
          x=hash2(i,37)*240;y=lip-hash2(i,17)*23;
          line(x,lip,x+2,y,'#acdae245',.8);if(i%2)line(x+2,y,x+6,y-3,'#c5f0f63f',.7);
        }
        var slide=22*ease(.14,.45);
        rect(139,lip+14,100,17,'#050d10');
        rect(147+slide,lip+15,69,15,fade(0,lip+15,0,lip+30,'#ccdcdb','#41565d','#12191a'));
        rect(147+slide,lip+11,7,22,'#758d93');screw(199+slide,lip+22,4);
        c.save();c.beginPath();c.rect(0,181-open,240,2*open+45);c.clip();
        catchLip(159+43*(1-ease(.18,.48)),lip-13,.53,1.12,ease(.31,.5),false,1);c.restore();break;
      }
      case 10: { // The spirit answers with the last wooden tiles.
        face(120,148,244,Math.sin(t*7)*.13,t<.45?0:1);
        glow(121,285,224,'#ce4f1259');
        for(i=0;i<5;i++) {
          c.save();c.translate(31+i*44,299-25*ease(.13+i*.06,.25+i*.06));
          c.rotate(.16*Math.sin(7*i+3*t));
          rect(-18,-22,36,54,'#341909');
          rect(-18,-24,36,51,fade(-18,-23,18,17,'#dbac72','#af8148','#764222'));
          for(y=-20;y<25;y+=3)line(-17,y,17,y+2*Math.sin(y),'#59241141',.9);
          line(-17,-23,17,-23,'#f6c988');line(17,-23,17,26,'#512c14',2);
          c.font='bold 29px Georgia';c.textAlign='center';c.fillStyle='#e0ad66';
          c.fillText('DIAM!'.charAt(i),0,12);c.fillStyle='#2b1109';
          c.fillText('DIAM!'.charAt(i),0,11);
          // Each strike dislodges grains of salt, then gravity takes over.
          var flight=clamp((t-.22-i*.06)*3,0,1);
          if(flight>0&&flight<1)for(var flake=0;flake<11;flake++){
            x=(hash2(flake,i)-.5)*(34+flight*37);
            y=28-3.8*flight*(1-flight)*hash2(i,flake)*64+flight*flight*49;
            rect(x,y,1.5,1.4,'#ecd9bbad');
          }
          c.restore();
        }
        break;
      }
      case 11: { // Window mullions pass. Only the reflection stays in the car.
        for(i=0;i<39;i++){
          x=(hash2(i,7)*320+730*t)%320-80;y=hash2(i,8)*218+57;
          rect(x,y,33,4,i%3?'#4b626b':'#e5c080');
        }
        face(126,158,325,-.09,t<.34?1:2,.88);
        for(i=0;i<55;i++){x=hash2(i,7)*250;line(x,38,x-20,315,'#bddae526',.6);}
        // Condensation moves with the glass, independently from the landscape.
        for(i=0;i<37;i++){
          x=hash2(i,33)*240;y=42+hash2(i,2)*213+t*hash2(i,5)*49;
          var dropSize=hash2(i,12)*1.5+.77;
          line(x,y,x+1.6,y-t*hash2(i,5)*49,'#c1dae320',dropSize);
          oval(x,y,dropSize,dropSize*1.44,'#0a101270');
          oval(x-.38,y+.7,dropSize*.65,.63,'#b6d3e1ac');
        }
        for(i=0;i<2;i++) rect((t*590+i*163)%326-43,0,27,380,'#080c10');
        rect(0,0,240,39,fade(0,12,0,39,'#111c21','#586771','#192227','#090e10'));
        rect(0,309,240,71,fade(0,309,0,365,'#0a0c10','#445057','#1f282e','#0a1115'));
        // An unoccupied hand loop swings on as the train brakes.
        c.save();c.translate(43,24);c.rotate(-.5*Math.sin(t*9)*(1-ease(.36,.9)));
        rect(-6,0,12,49,fade(-6,0,6,0,'#18120e','#71564a','#413530'));
        rect(-8,36,16,16,'#565e58');screw(0,41,3);
        c.beginPath();c.moveTo(0,48);c.bezierCurveTo(-9,48,-30,85,-17,87);
        c.lineTo(17,87);c.bezierCurveTo(30,85,9,48,0,48);
        c.strokeStyle='#0d161a';c.lineWidth=11;c.stroke();
        c.strokeStyle=fade(-22,50,19,84,'#464848','#b8c3b6','#4b5a56');c.lineWidth=7;c.stroke();c.restore();
        rect(63,326,114,22,'#142027');screw(70,337,2);screw(170,337,2);
        label('GERBONG 06',89,341,'#bdc9c5');break;
      }
      case 12: { // A voice reconstructed strip by strip from a failing transmission.
        var signal=closeup(kind,t<.45?0:2),stride=signal.height/200;
        for(i=0;i<200;i+=2){
          x=(hash2(i,Math.floor(t*17))-.5)*(8+85*(1-ease(.1,.54)));
          c.drawImage(signal,0,i*stride,signal.width,2*stride,-40+x,2*i,320,4);
        }
        scan('#02060a82');
        for(x=0;x<240;x+=2) {
          y=3+hash2(x,Math.floor(t*14))*47*Math.pow(Math.sin(x*.04),2);
          rect(x,314-y,1,y*2,'#7af6adbb');
        }
        // The needle is dragged from the player's last station toward 99.6.
        rect(0,326,240,54,fade(0,326,0,365,'#0b1115b8','#19211e','#0b0e0d'));
        for(i=0;i<=50;i++){
          x=12+4.32*i;line(x,347,x,i%5?341:333,'#e7ba79ab');
          if(i%10===0)label(String(88+i*.4),x-6,360,'#e7ba79');
        }
        var dialFreq=Number.isFinite(cause?.station)?clamp(cause.station,88,108):99.6;
        x=12+10.8*(lerp(dialFreq,99.6,ease(.12,.58))-88)+8*(1-ease(.16,.49))*Math.sin(t*38);
        line(x,322,x,361,'#dd4f2c',2);glow(x,341,16,'#de531a66');
        rect(75,11,90,31,'#211a14');rect(80,16,80,21,fade(80,0,160,0,'#781607','#e54523','#74110a'));
        glow(121,24,49,'#dd3d1a52');label('ON  AIR',98,30,'#fff3bf');break;
      }
      case 13: { // The players' circle is surrounded from outside.
        glow(120,190,120,'#702d16');
        for(i=0;i<42;i++){
          c.beginPath();c.arc(120,190,62+i*1.8,0,7);
          c.strokeStyle=i%2?'#54362383':'#271b13';c.lineWidth=1.6;c.stroke();
        }
        var seats=clamp(cause?.seats||6,2,6);
        for(i=0;i<seats;i++) {
          c.save();c.translate(120,190);c.rotate(i*2*Math.PI/seats);
          face(0,-131+ease(.24,.65)*24,116,Math.PI, i%3,.84,i%2?'shadow':kind);
          c.restore();
        }
        // Three votives regardless of party size. Burnt-out wicks stay dark.
        for(i=0;i<3;i++){
          c.save();c.translate(120,190);c.rotate(i*2*Math.PI/3);
          oval(0,-53,14,5,'#3e230e');oval(0,-55,12,4,'#94613b');
          rect(-6,-81,12,28,i===0?fade(-6,0,6,0,'#56191a','#b14330','#762223','#481111'):fade(-6,0,6,0,'#654328','#d4ae77','#976e3c','#4f301f'));
          oval(0,-81,6,2.2,'#b99969');line(0,-81,1,-86,'#291810');
          for(j=0;j<3;j++)line(-4+j*3,-81,-4+j*3,-76+hash2(i,j)*12,'#dfc59894',1.7);
          var smoke=cause?.candles?.[i]===false?t*.72:t-(.27+i*.195);
          if(smoke<0){
            glow(0,-84,51,'#fa9a3788');oval(.4,-88,3,8,'#ff9c28');oval(0,-87,1.6,5.4,'#fff9b2');
          }else{
            c.save();c.globalAlpha=.52*(1-Math.min(1,smoke*1.9));
            c.beginPath();c.moveTo(0,-85);
            c.bezierCurveTo(8,-91,-10,-96,34*smoke,-86-81*smoke);c.strokeStyle='#bfbbc0';c.lineWidth=1.65;c.stroke();c.restore();
          }
          c.restore();
        }
        face(120,193,44+131*ease(.44,.72),.18,2);break;
      }
      case 14: { // Something in the rear view mirror has found the front seat.
        glow(120,235,173,'#48483a');
        for(i=0;i<18;i++){
          var depth=(t*.85+i*.059)%1;
          var verge=14+depth*depth*196;
          var bank=i%2?1:-1;
          x=120+bank*verge;y=186+verge*1.23;
          line(x,y,x+bank*verge*.12,y-verge*2.1,'#0b100ceb',verge*.137);
          line(x,y-verge*1.22,x-bank*verge*.48,y-verge*1.84,'#0c100bbc',verge*.055);
          if(i%3===0){
            rect(x-verge*.02,y-verge*.25,verge*.04,verge*.29,'#988e68');
            rect(x-verge*.02,y-verge*.24,verge*.04,verge*.06,bank<0?'#f1d692':'#ac4f37');
          }
        }
        for(i=0;i<67;i++){
          var grit=hash2(i,6)*136;
          x=120+(hash2(i,25)-.5)*grit*1.25;y=185+grit;
          line(x,y,x+(x-120)*.083,y+grit*.065,'#bda88225',1.5);
        }
        for(i=-1;i<=1;i+=2) line(120,186,120+i*133,380,'#888362',3);
        for(i=0;i<7;i++){y=12*Math.pow(1.6,i+t);rect(119,183+y,2+y*.022,y*.32,'#ded599');}
        rect(107,0,26,35,fade(107,0,133,0,'#080808','#575453','#131315'));
        rect(5,28,230,91,fade(0,28,0,119,'#73736d','#242322','#101010','#4c514d'));rect(9,32,222,83,'#030404');
        rect(12,36,216,76,fade(0,36,0,112,'#121b22','#4b5753','#111516'));
        c.save();c.beginPath();c.rect(12,36,216,76);c.clip();
        for(i=0;i<2;i++){
          x=145+i*23-76*ease(.18,.69);y=78+Math.cos(t*32)*1.6;
          glow(x,y,17,'#ffcc6bba');oval(x,y,4,2.4,'#fff3cc');
        }
        face(71+ease(.1,.37)*77,74,215,.05,0,1-ease(.35,.46));
        for(i=0;i<6;i++)line(30+i*3,112,123+i*3,36,'#adc4cf13',2);
        c.restore();
        rect(108,118,24,5,'#737067');
        c.save();c.translate(112,122);c.rotate(.6*Math.sin(t*10)*(1-ease(.41,.93)));
        line(0,0,0,26,'#9f8874');rect(-9,26,18,25,'#4e3624');
        rect(-7,28,14,21,'#b59264');oval(0,35,3.1,4,'#452e21');oval(0,43,5,3.2,'#2e261d');c.restore();
        if(t>.39) face(226-113*ease(.39,.57),238,274,-.44,2);
        for(i=0;i<42;i++){x=hash2(i,7)*240;y=(hash2(i,3)*380+t*175)%380;line(x,y,x-3,y+14,'#cedae84a');}
        break;
      }
      case 15: { // A customer leans into the stall through a curtain of steam.
        if(cause==='tarp'){
          var pull=ease(.12,.39);
          face(65+51*pull,280-127*pull,300,-.23+pull*.27,pull<.8?0:2);
          var hem=284-318*pull;
          rect(0,0,240,Math.max(0,hem),'#132635');
          for(i=0;i<16;i++)line(i*16,0,i*16+6,hem,'#365869',1.4);
          line(0,hem,240,hem,'#beac7b',5);
          if(hem>0)catchLip(60,hem+2,Math.PI,1.32,pull,false,-1);
          glow(109,99,158,'#ad1e1926');
          break;
        }
        face(157-56*ease(.07,.65),143,209+106*ease(.2,.74),-.13,t<.52?0:2);
        glow(61,22,142,'#ffa83f6b');
        rect(0,282,240,98,fade(0,282,0,353,'#865635','#4c2914','#21140e'));
        for(i=0;i<33;i++)line(0,285+i*2,240,282+i*2,'#1109074d',.8);
        for(i=0;i<3;i++) {
          x=i*60+31;
          oval(x+31,319,33,6,'#190b0699');
          c.fillStyle=fade(x,300,x+57,297,'#30301b','#84713a','#41431f','#242316');
          c.beginPath();c.moveTo(x,316);c.lineTo(x+5,291);c.lineTo(x+29,269);
          c.lineTo(x+56,294);c.lineTo(x+60,319);c.closePath();c.fill();
          for(j=0;j<7;j++)line(x+5+j*3,294-j*3,x+19+j*3,313-j*3,'#cdbe774a');
          line(x+29,269,x+35,318,'#2a2313',2);line(x,308,x+57,295,'#e3bc74');
          line(x+5,293,x+59,309,'#a28250',1.45);line(x+33,301,x+38,295,'#f3d99c',2);
        }
        for(i=0;i<11;i++) glow(147+Math.sin(t*6+i*.72)*21,312-((i*22+t*107)%235),36,'#e2dacc29');
        // Fingers curl over the counter only when the second order arrives.
        for(i=-1;i<=1;i+=2){
          var curl=ease(.32+i*.052,.64+i*.052);
          catchLip(120+100*i,254+36*curl-i*5,i*.38-.076,1.26+i*.04,curl,false,i);
        }
        break;
      }
      case 16: { // A marionette drops, catches on its threads, then snaps sideways.
        if(cause==='hiding'){
          var open=ease(.34,.48), gap=6+115*open;
          face(84+37*open,173,313+91*open,-.31+open*.6,open<.4?1:2);
          for(var edgeSide of [-1,1]){
            var lip=120+edgeSide*gap;
            rect(lip,0,edgeSide*131,380,'#17100c');
            for(i=0;i<24;i++)line(lip+edgeSide*6*i,0,lip+edgeSide*6*i+2,380,'#35261c',1);
            line(lip,0,lip,380,'#936645',2);
            c.save();c.beginPath();c.rect(lip-edgeSide*4,0,edgeSide*140,380);c.clip();
            catchLip(lip,160+edgeSide*31,-edgeSide*Math.PI/2,1.5,ease(.08,.3),true);c.restore();
          }
          break;
        }
        var drop=ease(.03,.29)*238-56-32*Math.sin(ease(.29,.54)*Math.PI);
        var tilt=.32-1.03*ease(.40,.46)+.20*ease(.46,.56);
        for(i=0;i<11;i++) line(i*25,0,120+(i-5)*14,drop+96,'#923329',.9);
        face(115,drop,304,tilt,t<.43?1:2);
        // Cords take up the slack and drag a lost button sideways.
        var taut=ease(.3,.49),knotX=98+55*taut,knotY=278-34*taut;
        for(i=0;i<8;i++){
          c.strokeStyle=i%3?'#8c1b23':'#c94237';c.lineWidth=i%3?1:1.45;c.beginPath();
          c.moveTo(-4,247+i*19);c.quadraticCurveTo(56,knotY+91*(1-taut),knotX,knotY);
          c.quadraticCurveTo(195,knotY+68*(1-taut),244,305-i*22);c.stroke();
        }
        c.save();c.translate(knotX,knotY);c.rotate(taut*2.54);
        oval(1,3,12,11,'#231110');oval(0,0,12,11,fade(-11,-10,11,8,'#e9d6ad','#937764','#413129'));
        oval(0,0,9,8,'#503831');oval(0,1,8,7,'#aa8d77');
        for(i=0;i<4;i++)oval(i%2?3:-3,i&2?3:-3,1.5,1.45,'#241414');
        line(-3,-3,3,3,'#a0272b',1.6);line(-3,3,3,-3,'#7d1b22',1.5);c.restore();
        break;
      }
    }
    var rim=c.createRadialGradient(120,168,63,120,174,218);
    rim.addColorStop(0,'transparent');rim.addColorStop(1,'#000d');
    rect(0,0,240,380,rim);
    if (!still && time>.82) rect(0,0,240,380,'rgba(0,0,0,'+ease(.82,1)+')');
    c.restore();
  }

  function drawLungingScare(ctx, W, H, archetype, progress01, cause) {
    global.Malam?.hit?.();
    var t = clamp(progress01 || 0, 0, 1);
    if (encounter >= 1 && encounter <= 16) {
      capture(ctx, W, H, archetype, t, global.NightOptions?.gentle || global.NightOptions?.still || (reducedMotion && reducedMotion.matches),cause);
      if(global.NightOptions?.gentle){
        ctx.save();ctx.fillStyle='rgba(5,6,8,.53)';ctx.fillRect(0,0,W,H);ctx.restore();
      }
      return;
    }
    // Hold the silhouette still before a single lunge, then let it drift
    // into darkness. No alternating full-frame flashes.
    var still = reducedMotion && reducedMotion.matches;
    var rush = smoothstep(0.23, 0.42, t);
    var release = smoothstep(0.58, 1, t);
    var sp = bakePortrait(archetype || 'closeup', t < 0.16 ? 0 : t < 0.36 ? 1 : 2, { w: 160, h: 200 });
    var zoom = still ? 1.84 : 0.94 + rush * 1.82 - release * 0.23;
    var dw = sp.width * zoom * (W / 240);
    var dh = sp.height * zoom * (H / 380);
    var tremor = still ? 0 : 7 * rush * (1 - release);
    var x = (W - dw) / 2 + (still ? 0 : (1-rush)*W*(archetype === 'pocong' || archetype === 'corpse' ? -0.28 : 0.28)) + Math.sin(Math.floor(t * 12) * 7) * tremor;
    var y = H*0.44 - dh*0.45 + Math.cos(Math.floor(t * 12) * 5) * tremor;
    ctx.save();
    ctx.fillStyle = '#080305';
    ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = (0.48 + rush * 0.52) * (1 - release * 0.75);
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(sp, x, y, dw, dh);
    if (!still && t > 0.31 && t < 0.62) {
      // Displace only the eye band, keeping the rest of the face legible.
      ctx.globalAlpha = 0.62;
      ctx.drawImage(sp, 0, 74, sp.width, 16, x + tremor * 1.6, y + dh * 0.37, dw, dh * 0.08);
    }
    var edge = ctx.createRadialGradient(W/2, H*0.43, W*0.22, W/2, H*0.43, H*0.59);
    edge.addColorStop(0, 'rgba(0,0,0,0)');
    edge.addColorStop(1, 'rgba(0,0,0,0.96)');
    ctx.globalAlpha = 1;
    ctx.fillStyle = edge;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }

  // --------------------------------------------------------------------------
  // 5. VOLUMETRIC DUST MOTES HELPER
  // --------------------------------------------------------------------------
  function createDustMotes(count, W, H) {
    var arr = [];
    for (var i = 0; i < (count || 24); i++) {
      arr.push({
        x: Math.random() * W,
        y: Math.random() * H,
        vx: (Math.random() - 0.5) * 4.5,
        vy: -2.0 - Math.random() * 4.0,
        phase: Math.random() * Math.PI * 2
      });
    }
    return arr;
  }

  function updateAndDrawDust(ctx, motes, dt, t, W, H, color) {
    ctx.fillStyle = color || 'rgba(205, 198, 184, 0.42)';
    for (var i = 0; i < motes.length; i++) {
      var m = motes[i];
      m.x += (m.vx + Math.sin(t * 0.8 + m.phase) * 2.0) * dt;
      m.y += m.vy * dt;
      if (m.y < 0) { m.y = H; m.x = Math.random() * W; }
      if (m.x < 0) m.x = W;
      if (m.x > W) m.x = 0;
      ctx.fillRect(m.x | 0, m.y | 0, 1, 1);
    }
  }

  // The heel rests above the edge. As it bears weight, the proximal joint
  // rises and the far joint folds under the nail. Index and thumb meet last.
  function grip(c,amount,porcelain,actor,side){
    if(!actor)return distantGrip(c,amount,porcelain);
    amount=clamp(amount,0,1);
    var ice=actor===9, ash=actor===15, clay=porcelain||actor===16;
    var hx=ice?'#a3b6bc':clay?'#e8d7c6':ash?'#9b704b':'#ad9c82';
    var mid=ice?'#576269':clay?'#a58479':ash?'#73422c':'#806553';
    var deep=ice?'#2e303e':clay?'#5d383d':ash?'#301b19':'#483233';
    var ink=ice?'#0d101a':'#150e12';
    function grade(x,y,u,v,...hues){
      var g=c.createLinearGradient(x,y,u,v);
      for(var a=0;a<hues.length;a++)g.addColorStop(a/(hues.length-1),hues[a]);
      return g;
    }
    function crease(col,w,x,y,k,l,u,v){
      c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(k,l,u,v);
      c.strokeStyle=col;c.lineWidth=w;c.stroke();
    }
    function dot(x,y,r,h,col){
      c.beginPath();c.ellipse(x,y,r,h,0,0,Math.PI*2);c.fillStyle=col;c.fill();
    }
    function roll(x,y,w){
      var g=c.createRadialGradient(x-w*.24,y-w*.22,.03,x,y,w);
      g.addColorStop(0,hx+'b7');g.addColorStop(.58,mid+'7b');g.addColorStop(1,deep+'00');
      dot(x,y,w,w,g);
    }
    function nail(x,y,w,h,slant,f){
      c.save();c.translate(x,y);c.rotate(slant);
      dot(.18,-.16,w*1.14,h*1.02,'#1b0e158d');
      // Curved cuticle, variable free edge and a chip on the outer corner.
      var tone=clay?['#591e27','#ca4746','#86202c','#310e18']:
        ice?['#353441','#8d9199','#565765','#26212a']:
        ash?['#1c1215','#92664b','#4b2921','#140e12']:
        ['#39302a','#ad9676','#735844','#2b1a18'];
      c.beginPath();c.moveTo(-w*.82,-h*.55);
      c.bezierCurveTo(-w*.72,-h*1.22,w*.85,-h*1.3,w*.94,-h*.55);
      c.quadraticCurveTo(w*1.15,.4,w*.57,h*.92);
      c.lineTo(w*.17,h*1.1);c.lineTo(-w*.08,h*(f%2?.69:.94));
      c.lineTo(-w*.49,h*1.21);c.quadraticCurveTo(-w*1.13,h*.67,-w*.82,-h*.55);
      c.closePath();c.fillStyle=grade(-w,0,w,0,...tone);c.fill();
      c.strokeStyle='#190d11';c.lineWidth=.33;c.stroke();c.clip();
      c.fillStyle=grade(0,-h,0,h,'#260d187a','#31252500','#13090fc9');
      c.fillRect(-w,-h,w*2,h*2.4);
      crease('#e0cdaf94',.22,-w*.72,-h*.7,-.25,-h*.99,w*.58,-h*.69);
      crease('#f5edd59e',.36,-w*.42,-h*.66,-w*.68,-.3,-w*.55,h*.36);
      crease('#12070dab',.28,w*.26,-h*.52,w*.33,h*.38,-.11,h);
      crease('#1c1412cd',.5,-w,h*.26,0,h*.83,w,h*.45);
      if(ash||f===1)dot(.3,h*.72,w*.58,1.1,'#0c0709ba');
      c.restore();
    }
    function digit(f){
      var thumb=f===-1;
      var q=clamp(amount*1.42-(thumb?.41:[.38,.16,.13,.03][f])+(side||0)*.023*f,0,1);
      var span=thumb?17:[24.8,29.5,27.4,20.2][f]*(1+(side||0)*.05*Math.cos(f*2));
      var r=thumb?3.65:[3.58,3.85,3.39,2.73][f];
      var startX=thumb?-12:(f-1.5)*7.3;
      var startY=thumb?-9:[1.8,2.6,1.8,-1.4][f];
      var drift=thumb?-10+q*5:(f-1.45)*(6.2-4.45*q)+[.3,-.28,.46,-.7][f]+(side||0)*(.42+Math.sin(f*2));
      var bend=thumb?5.5:((1.5-f)*1.1+Math.sin(f*7+1.8)*1.3)*q;
      var a=thumb?startX-4:startX+drift*.58+bend*.5, b=startY+span*(.45-.067*q);
      var u=startX+drift, v=startY+span*(.77-.144*q);
      var tip=u+bend, end=startY+span*(.99-.246*q);
      if(thumb){a=startX-5;b=startY+5;u=startX+drift;v=startY+11;tip=u+bend*.61;end=v+3-q}
      var baseX=thumb?-8:startX*.89, baseY=startY-(thumb?5:6.7);
      c.save();
      // Contact darkens at the inside of the second joint as it closes.
      crease('#090609a8',r*2.22,startX+1,startY+1,a+.9,b+3,tip+1,end+2.2);
      c.beginPath();c.moveTo(baseX-r*.45,baseY);
      c.quadraticCurveTo(startX-r*1.2,startY-3,startX-r,startY+1);
      c.bezierCurveTo(startX-r*.64,startY+4,a-r*1.26,b-3,a-r*.94,b+.27);
      c.quadraticCurveTo(u-r*.73,v-1,tip-r*.78,end);
      c.bezierCurveTo(tip-r*.51,end+r*1.34,tip+r*.69,end+r*1.13,tip+r*.76,end-.31);
      c.quadraticCurveTo(u+r*.75,v,a+r*.94,b+.28);
      c.bezierCurveTo(a+r*1.16,b-2,startX+r*.77,startY+5,startX+r,startY+1);
      c.quadraticCurveTo(startX+r*1.18,startY-4,baseX+r*.5,baseY);
      c.quadraticCurveTo(baseX,baseY-4.6,baseX-r*.45,baseY);
      c.fillStyle=grade(a-r,b,a+r,b-(u-startX)*.2,deep,mid,hx,mid,deep,ink);
      c.fill();c.save();c.clip();
      c.fillStyle=grade(0,baseY,0,end+r,deep+'85',mid+'22',deep+'39',ink+'5b',ink+'bd');
      c.fillRect(-32,-25,65,68);
      roll(startX-.44,startY,r*1.13);roll(a-.5,b,r*1.07);
      // Bone, creases, bruise and polish each have a different highlight.
      crease(hx+'91',r*.41,baseX-1,baseY,startX-r*.69,startY-3,startX-1,startY-.1);
      crease(ink+'73',.53,startX-r*.89,startY-.65,startX,startY-1.7,startX+r*.51,startY-1.2);
      crease(ink+'bf',.53,a-r,b+.54,a-.23,b-1.25,a+r*.95,b+.25);
      crease(hx+'74',.36,a-r*.53,b+.82,a-.21,b-.41,a+r*.42,b+.31);
      crease(ink+'8d',.46,a-r*.85,b+1.67,a-.5,b+.3,a+r*.88,b+1.51);
      crease(ink+'93',.44,u-r*.7,v-2,u,v-2.66,u+r*.71,v-1.65);
      if(ice)dot(a+.71,b+3,1.33,2.51,'#3f2c5066');
      if(ash){
        dot(a+.46,b+2.1,r*.54,2.13,'#2710109c');
        crease('#eb753aab',.56,a-.76,b-3,a+.38,b-1,a,b+1);
      }
      if(clay){
        crease('#47212a',.39,startX-2,startY-3,startX+1,startY,startX-.71,startY+2);
        crease('#47212a',.39,startX-.71,startY+2,a+.22,b-4,a+r,b-2);
      }
      if(actor===6&&f===2){
        for(var thread=0;thread<3;thread++)
          crease(thread===0?'#b82b20':'#731018',.91,startX-r,startY+2+thread,startX,startY+4+thread*.89,startX+r,startY+2-thread*.5);
      }
      c.restore();
      if(thumb)c.translate(.33,.2);
      nail(tip,end-.38,r*.66,(thumb?.92:1.04)*r*(1.12-q*.23),-Math.atan2(tip-u,end-v)*.66,f);
      c.restore();
    }
    c.save();c.translate(0,-16+amount*15);
    c.lineJoin=c.lineCap='round';
    c.beginPath();c.moveTo(-9,-34);
    c.bezierCurveTo(-8,-23,-12,-21,-15,-11);c.bezierCurveTo(-16,-6,-14,2,-11,4);
    c.quadraticCurveTo(-2,8,11,3.2);c.bezierCurveTo(20,-6,8,-17,8,-32);
    c.lineTo(8,-34);
    var palm=grade(-15,0,16,0,ink,deep,mid,hx,mid,deep,ink);
    c.fillStyle=palm;c.fill();
    digit(-1);digit(3);digit(2);digit(0);digit(1);
    c.save();c.beginPath();c.moveTo(-9,-30);c.bezierCurveTo(-9,-19,-17,-12,-13,-4);
    c.lineTo(-11,0);c.lineTo(11,0);c.quadraticCurveTo(17,-10,8,-25);c.clip();
    // Blend the base of each finger back into the knuckles. No straight
    // seam where the hand tapers into its sleeve.
    var opa=c.globalAlpha;
    c.fillStyle=palm;
    for(var strip=0;strip<12;strip++){
      c.globalAlpha=opa*(1-strip/12)*.88;
      c.fillRect(-16,-13+strip,34,1.2);
    }
    c.globalAlpha=opa*.83;
    for(var tendon=0;tendon<4;tendon++){
      var j=(tendon-1.5)*6.4;
      crease('#1b172163',1.1,j*.36-1.2,-29,j*.54-1,-13,j-2,1);
      crease(hx+'73',.81,j*.36,-26,j*.54,-16,j,-2);
    }
    c.restore();
    crease(ice?'#3436539c':'#3129386b',.81,-7,-19,3,-14,-5,-4);
    crease('#402f3c75',.48,-3,-11,-3.1,-7,6,-5);
    for(var spot=0;spot<19;spot++){
      var sx=(hash2(spot,actor)-.5)*18,sy=-.52-hash2(actor,spot+3)*19;
      dot(sx,sy,.12+spot%3*.11,.29,spot%2?'#150c1145':'#e0c5a551');
    }
    if(actor===6&&side>0){
      crease('#771514',.77,-8,-27,-13,-6,5,7);
      crease('#b32e17',.34,-6,-24,-8,-9,4,6);
    }
    if(ash){dot(7,-12,4.4,6.11,'#350c0d81');dot(-4,-17,2.15,1.68,'#2a11128a')}
    c.restore();
  }

  // The silhouettes in patrols are under 12 pixels wide.
  function distantGrip(c,amount,porcelain){
    c.save();
    c.lineJoin=c.lineCap='round';
    var bone=porcelain?'#d6c2a8':'#998b75',shade=porcelain?'#574544':'#443731';
    var surface=c.createLinearGradient(-17,0,17,0);
    surface.addColorStop(0,'#211620');surface.addColorStop(.32,bone);
    surface.addColorStop(.6,shade);surface.addColorStop(1,'#151116');
    c.translate(0,-16+amount*15);
    c.fillStyle=surface;
    c.beginPath();c.moveTo(-10,-38);c.lineTo(7,-38);c.lineTo(10,-16);
    c.quadraticCurveTo(19,-4,14,4);c.lineTo(-13,7);
    c.quadraticCurveTo(-18,-3,-11,-18);c.fill();
    var lip=-6+16-amount*15;
    for(var i=-1;i<4;i++){
      var thumb=i<0,x=thumb?-12:(i-1.5)*7.4;
      var curl=clamp(amount*1.35-(thumb?.34:i*.1),0,1);
      var length=thumb?15:i===1?31:i===3?20:26;
      var spread=thumb?-8:(i-1.4)*(5-3*curl);
      var y=thumb?-5:4-Math.abs(i-1)*1.5;
      var knuckle=x+spread,mid=y+length*.54;
      var tip=knuckle+(thumb?4:(1-i)*curl),end=y+length*(1-.22*curl);
      var width=i===3?5:6.2;
      for(var pass=0;pass<4;pass++){
        var ox=pass===0?2:pass===3?-1.2:0,oy=pass===0?4:0;
        c.strokeStyle=pass===0?'rgba(4,2,4,.72)':pass===1?'#1d1314':pass===2?surface:bone;
        c.lineWidth=pass===0?width+2:pass===1?width+1:pass===2?width:1.1;
        c.beginPath();c.moveTo(x*.73+ox,y-11+oy);c.lineTo(x+ox,y+oy);
        c.lineTo(knuckle+ox,mid+oy);c.lineTo(tip+ox,end+oy);c.stroke();
      }
      c.strokeStyle=shade;c.lineWidth=1;
      c.beginPath();c.moveTo(knuckle-2.7,mid);c.quadraticCurveTo(knuckle,mid-2,knuckle+2.5,mid+.4);c.stroke();
      c.fillStyle=porcelain?'#781d25':'#21171b';
      c.beginPath();c.ellipse(tip,end-.6,1.95,3.4+curl,.05,0,Math.PI*2);c.fill();
      c.fillStyle=porcelain?'#ec9991':'#b49d85';c.fillRect(tip-1,end-2,1,2);
      if(porcelain){
        c.strokeStyle='#432e2e';c.beginPath();c.moveTo(x-2,y);c.lineTo(x+.6,y+3);
        c.lineTo(x-.7,y+5);c.lineTo(x+1,y+8);c.stroke();
      }
    }
    // The back of the wrist disappears under the unlit ledge.
    var dusk=c.createLinearGradient(0,lip-3,0,lip+10);
    dusk.addColorStop(0,'#070506');dusk.addColorStop(1,'rgba(7,5,6,0)');
    c.fillStyle=dusk;c.fillRect(-22,lip-3,44,13);
    c.restore();
  }

  global.HorrorArtisanal = {
    get lightingBackend(){return lightUnit?'simd':'js'},
    grip: grip,
    BAYER4: BAYER4,
    clamp: clamp,
    lerp: lerp,
    smoothstep: smoothstep,
    hash2: hash2,
    vnoise: vnoise,
    fbm: fbm,
    bakePortrait: bakePortrait,
    fitCamera: fitCamera,
    renderNightPass: renderNightPass,
    bakeSurface: bakeSurface,
    drawLungingScare: drawLungingScare,
    createDustMotes: createDustMotes,
    updateAndDrawDust: updateAndDrawDust
  };
})(window);
