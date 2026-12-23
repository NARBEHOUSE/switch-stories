/** Come Stay With Me. Artwork adapted from Subi Bosa's illustrations in
 * the supplied Book Dash edition. See CREDITS.md. All motion uses the
 * reader's normalized progress, including secondary gestures and particles.
 */
NSS.ComeStay = (() => {
    'use strict';
    const pi = Math.PI, tau = pi * 2, {sin, cos, abs} = Math;
    const sat = t => Math.max(0,Math.min(t,1));
    const phase = (t,a,b) => sat((t-a)/(b-a));
    const ease = t => t*t*(3-2*t);
    const cue = (t,a,b) => ease(phase(t,a,b));
    const pulse = (t,a,b) => sin(pi*phase(t,a,b));
    const mix = (a,b,t) => a+(b-a)*t;
    const ink = '#30201c', white = '#fffefa', fur = '#89b9e5', blue = '#315880';
    const toby = '#e38234', mom = '#d89352', grandma = '#bc783e', dad = '#ab5e32';
    let c, simple, marks, paper;
    // Seeded dry-brush specks and short pencil marks keep their places on
    // moving shapes. No random jitter when the page is idle or paused.
    function random(seed) {
        return () => {seed = (1664525 * seed + 1013904223) >>> 0; return seed / 4294967296;};
    }
    function at(x,y,s,r,fn,flip=false) {
        c.save(); c.translate(x,y); c.rotate(r); c.scale(flip?-s:s,s); fn(); c.restore();
    }
    function fade(a,fn) {
        if(a<=0) return;
        c.save(); c.globalAlpha *= sat(a); fn(); c.restore();
    }
    function fill(p,color) { c.fillStyle=color; c.fill(p); }
    function stroke(p,color,width) { c.strokeStyle=color; c.lineWidth=width; c.stroke(p); }
    function line(d,color,width) { stroke(new Path2D(d),color,width); }
    function path(d,col,edge,width=2) {
        const p=new Path2D(d); fill(p,col);
        if(edge) stroke(p,edge,width);
        return p;
    }
    function ellipse(x,y,w,h,r=0) {
        const p=new Path2D(); p.ellipse(x,y,w,h,r,0,tau); return p;
    }
    function oval(x,y,w,h,col,r=0) { fill(ellipse(x,y,w,h,r),col); }
    function rect(x,y,w,h,col) { c.fillStyle=col; c.fillRect(x,y,w,h); }
    function clip(p,fn) { c.save(); c.clip(p); fn(); c.restore(); }
    function ramp(y,h,...cols) {
        const g=c.createLinearGradient(0,y,0,y+h);
        cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v)); return g;
    }
    function canvas(old,w,h) {
        const a=old||document.createElement('canvas');
        if(a.width!==w) a.width=w;
        if(a.height!==h) a.height=h;
        const b=a.getContext('2d'); b.setTransform(1,0,0,1,0,0);
        b.globalAlpha=1; b.globalCompositeOperation='source-over';
        b.clearRect(0,0,w,h); b.lineJoin=b.lineCap='round'; return a;
    }
    function patterns() {
        const rnd=random(140);
        const a=canvas(null,240,240), b=a.getContext('2d');
        const d=b.createImageData(240,240);
        for(let i=0;i<d.data.length;i+=4){
            const light=rnd()>.53;
            d.data[i]=light?255:63; d.data[i+1]=light?253:31; d.data[i+2]=light?232:27;
            d.data[i+3]=Math.floor(rnd()**3*23);
        }
        b.putImageData(d,0,0);
        for(let j=0;j<1700;j++){
            const x=rnd()*240,y=rnd()*240;
            b.strokeStyle=rnd()<.6?'#ffeabd15':'#5231240a';b.lineWidth=.5+rnd()*1.5;
            b.beginPath();b.moveTo(x,y);b.lineTo(x+rnd()*5,y-rnd()*6);b.stroke();
        }
        paper=c.createPattern(a,'repeat');
        const f=canvas(null,160,160), pen=f.getContext('2d');
        for(let j=0;j<20;j++)for(let k=0;k<24;k++){
            const x=k*6.65+rnd()*3+(j%2)*2,y=j*8+rnd()*2;
            pen.strokeStyle=rnd()<.14?'#e3f4ffad':'rgba(18,59,100,'+(.23+.49*rnd())+')';
            pen.lineWidth=.65+rnd()*.95; pen.beginPath();pen.moveTo(x,y);
            pen.lineTo(x-1-rnd()*1.7,y+2.1+rnd()*2.8);pen.stroke();
        }
        marks=c.createPattern(f,'repeat');
        marks.setTransform(new DOMMatrix().scaleSelf(.84));
    }
    function paint(p,col,edge,shag=false) {
        if(!simple) {
            stroke(p,edge+'22',6);
            c.save(); c.setLineDash([.5,3,1,4,1.2,2]); stroke(p,edge+'42',5); c.restore();
        }
        fill(p,col);
        clip(p,()=>{stroke(p,edge+'24',11);stroke(p,edge+'32',4);});
        if(shag) fill(p,marks);
        if(!simple) fill(p,paper);
    }
    function brush(x,y,w,h,col,seed=48,count=160) {
        const rnd=random(seed);
        oval(x,y,w*.95,h*.90,col);
        for(let i=0;i<count;i++){
            const a=tau*rnd(),r=.76+rnd()*.24;
            oval(x+w*r*cos(a),y+h*r*sin(a),w*(.009+.047*rnd()),h*(.015+.06*rnd()),col,-.36);
        }
    }
    function eye(x,y,look=1,dy=0,s=1,closed=false) {
        at(x,y,s,0,()=>{
            if(closed) {line('M-9 0 Q-2 7 8 0',ink,2.8);return;}
            oval(0,0,9.8,11,white,.2);
            oval(4.5*look,3.8*dy,5.6,6.9,'#1b202b');
            oval(4.5*look+1,3.8*dy-2,1.3,1.3,'#fff9e5');
        });
    }
    function heart(x,y,r) {
        if(r<.3)return;
        at(x,y,r/27,0,()=>{
            const p=path('M0 23 C-44 -6 -18 -35 0 -13 C19 -35 43 -6 0 23','#ed4857','#b82b42',1.7);
            line('M-17 -7 Q-15 -15 -10 -14','#ffbbc0',3);fill(p,paper);
        });
    }
    function gleam(x,y,s,col='#fff6a3') {
        if(s<.25)return;
        at(x,y,s,0,()=>path('M0 -1 Q.06 -.12 .8 0 Q.08 .1 0 1 Q-.07 .1 -.8 0 Q-.08 -.13 0 -1',col));
    }
    function note(x,y,s,r=0,col='#295386') {
        if(s<=0)return;
        at(x,y,s,r,()=>{
            oval(-5,0,9,6,col,-.45);
            line('M3 -2 L3 -35 Q10 -29 17 -30',col,4.2);
        });
    }
    // Draw from the muzzle back across the visible cheek. The head's
    // transform turns and mirrors the whiskers along with the nose.
    function whiskers(x,y,size=1) {
        at(x,y,size,0,()=>{
            line('M0 0 Q14 -3 32 -1 M1 3 Q18 4 33 9 M0 6 Q15 10 26 17','#223e62',1.8);
        });
    }
    function bunnyPart(d,col=fur) {paint(new Path2D(d),col,'#335e8c',true);}
    function bunnyHead(x,y,r,ears=0,look=-1,gaze=0,closed=false) {
        at(x,y,1,r,()=>{
            for(const side of [-1,1])at(9+side*10,-23,1,(side<0?-.16:.68)+side*ears,()=>{
                bunnyPart('M-10 8 C-13 -25 -33 -102 -9 -113 C27 -129 20 -53 9 4 Z');
                path('M-5 -3 Q-26 -106 -3 -104 Q15 -102 2 -7 Z','#4678ad');
                line('M-4 -88 Q-11 -65 -5 -34','#214d816e',3);
            });
            bunnyPart('M-54 -4 Q-38 -39 1 -39 C50 -38 50 29 11 41 Q-32 53 -57 24 Q-65 16 -54 -4Z');
            oval(-41,21,17,12,'#aecff19a');
            eye(-38,-3,look,gaze,.78,closed); eye(-8,2,look,gaze,1,closed);
            path('M-54 13 Q-49 10 -43 14 L-49 19Z','#222941');
            line('M-49 18 Q-51 22 -50 23 M-49 18 Q-36 31 -27 22','#253551',1.9);
            whiskers(-24,18);
        });
    }
    function hindPaw(x,y,angle,len) {
        at(x,y,1,angle,()=>{
            const d='M8 -13 C-15 -18 '+(-len*.7)+' -8 '+(-len+9)+' -13 Q'+(-len-12)+' -16 '+(-len)+' 3 Q'+(-len+10)+' 17 4 14 Q17 11 8 -13Z';
            bunnyPart(d);
        });
    }
    // A bent wrist for greeting and a relaxed one for reaching. Both
    // silhouettes are about 65 units from the shoulder to the fingertips.
    function forepaw(x,y,angle,waving=false) {
        at(x,y,1,angle,()=>{
            if(waving) {
                bunnyPart('M6 -10 C-16 -15 -26 1 -43 -15 C-53 -28 -68 -19 -61 -5 C-51 16 -18 17 5 10 Q15 3 6 -10Z');
                line('M-56 -10 l4 4 M-52 -14 l4 4',blue,1.25);
            } else {
                bunnyPart('M6 -10 C-13 -15 -33 -7 -53 -10 C-69 -12 -70 7 -55 11 Q-23 17 5 10 Q16 2 6 -10Z');
                line('M-59 -3 l5 1 M-59 2 l5 1',blue,1.25);
            }
        });
    }
    function bunny(x,y,s,o={}) {
        at(x,y,s,o.tilt||0,()=>{
            const seated=o.sit;
            const hop=o.jump||0;
            if(!seated) {
                at(21,-52,1,-.2-hop*.75,()=>bunnyPart('M-13 -5 Q-27 14 3 53 Q26 63 18 41 L14 0Z'));
                at(-20,-58,1,.38+hop*.65,()=>bunnyPart('M-14 0 Q-18 36 -13 59 Q4 76 11 55 L16 1Z'));
            }
            paint(ellipse(51,-61,19,21),'#f5f3ea','#a7a2ac');
            if(o.both)forepaw(-29,-115,o.wave+.15,true);
            else forepaw(-22,-115,o.far??-.62);
            bunnyPart('M-37 -132 Q-26 -156 3 -146 C31 -148 44 -102 47 -73 C54 -16 -38 -23 -44 -58 Q-49 -92 -37 -132Z');
            if(seated){
                hindPaw(-9,-53,-.47,75);hindPaw(19,-37,-.31,68);
            }
            bunnyHead(-13,-164,o.head||0,o.ears||0,o.look??-1,o.gaze||0,o.closed);
            if(o.wave!=null)forepaw(-14,-98,o.wave-(o.both ? .17 : 0),true);
            else forepaw(-5,-100,o.near??-1.02);
        },o.flip);
    }

    function shell(x,y,w,h,tilt=0,patch=false) {
        at(x,y,1,tilt,()=>{
            const p=ellipse(0,0,w,h), rnd=random(119);
            paint(p,ramp(-h,2*h,'#9a6743','#754728','#39211a'),'#382214');
            clip(p,()=>{
                for(let row=-2;row<=2;row++)for(let j=-3;j<=3;j++) {
                    const px=w*(j*.34+row%2*.14),py=h*(row*.47+.08*rnd());
                    const angle=rnd()*.7-.35;
                    oval(px,py,w*.145,h*.188,'#422315a0',angle);
                    for (let k=0;k<25;k++) {
                        const a=rnd()*tau,b=rnd();
                        oval(px+cos(a)*w*.134*b,py+sin(a)*h*.17*b,w*.052*rnd(),h*.072,'#24171383',angle);
                    }
                }
                if(!simple)fill(p,paper);
            });
            if(patch) bandage(0,0,Math.min(w*.011,h*.018));
        });
    }
    function bandage(x,y,s) {
        at(x,y,s,-.45,()=>{
            for(const r of [0,pi/2]) at(0,0,1,r,()=>{
                const p=new Path2D();p.roundRect(-48,-13,96,26,7);
                fill(p,'#f6ce99');stroke(p,'#945438',1.5);
                rect(-13,-11,26,22,'#fff1cc');
                for(const i of [-38,-30,30,38])for(const j of [-5,4])oval(i,j,1.5,1.5,'#ab7046');
            });
        });
    }
    // The collar is specified by points on the body. Bring the jaw and nape
    // into that same space before drawing one continuous contour. A head
    // turn moves the tangent at each join without exposing a cut edge.
    function profile(who,o,x,y,size,angle,body) {
        const a=size*cos(angle), b=size*sin(angle);
        const pt=(u,v)=>[x+a*u-b*v,y+b*u+a*v];
        const p=new Path2D();
        p.moveTo(...pt(-82,-14));
        p.bezierCurveTo(...pt(-90,-67),...pt(-23,-79),...pt(-5,-34));
        p.bezierCurveTo(...pt(1,-19),...pt(4,3),...pt(-6,14));
        p.bezierCurveTo(...pt(-14,24),...pt(-27,26),...pt(-38,18));
        body(p,pt);
        p.closePath();
        paint(p,who,'#763a25');
        at(x,y,size,angle,()=>features(who,o));
    }
    function features(who,o) {
        const old=who===grandma, parent=who===mom||who===dad;
        if(who===toby) {
            const dots=[[-61,-31,6],[-45,-50,5],[-72,-18,3.6],[-66,4,6],[-50,-14,3],[-35,-39,3.4]];
            for (const [x,y,r] of dots) oval(x,y,r,r*.86,'#a44b207f',.4);
        }
        if(old || parent) {
            const rnd=random(68);
            if(old) {
                for(let i=0;i<42;i++) {
                    const th=-.29+pi*.65*rnd(),x=-52-40*cos(th)+rnd()*9,y=-24-39*sin(th)+rnd()*10;
                    c.beginPath(); c.arc(x,y,5+rnd()*8,0.6+i,5.8+i);
                    c.strokeStyle=['#71635e','#463833','#eee6d8','#afa9a7'][i%4];c.lineWidth=2+rnd()*2;c.stroke();
                }
                line('M-76 -26 L-31 -20 M-12 -18 L-3 -18',ink,3.1);
                fill(ellipse(-22,-17,11,14),'#fff9eb');
                eye(-22,-17,o.look??.72,o.gaze||0,.91,o.closed);
                stroke(ellipse(-22,-17,11,14),ink,3.4);
            } else if(who===mom) {
                for(let i=0;i<13;i++) {
                    const x=-88+4*i, y=-43-13*sin(i*.29);
                    at(x,y,.73+.5*rnd(),.25+rnd()*.55,()=>{
                        const curl='M25 -10 C-8 -18 -9 5 -1 9 Q11 15 -2 24 Q-15 32 -3 44 T-8 66 T-11 84';
                        line(curl,'#311b15e8',6);line(curl,'#e7a76d73',2);
                    });
                }
            } else {
                for(let i=0;i<24;i++) {
                    const x=-44+rnd()*26;
                    line('M'+x+' 19 l-1 '+(5+rnd()*7),'#3820189a',3);
                }
            }
        }
        if(!old) {
            eye(-22,-15,o.look??(o.sad ? .48 : 1),o.gaze||0,o.sad?1.07:.95,o.closed);
            if(o.sad) {
                line('M-37 -27 Q-31 -37 -16 -36','#49251d',3.1);
                line('M-30 -1 Q-23 2 -17 -1','#753e2766',1.5);
            } else if(!o.closed)line('M-34 -31 Q-25 -40 -16 -32',ink,2.1);
        }
        oval(-6,-2,1.6,2.1,ink);
        if(o.mouth) oval(-14,12,5.4,o.mouth,ink);
        else line(o.sad?'M-28 13 Q-20 5 -12 12':'M-31 6 Q-23 17 -12 10',ink,2.4);
    }
    function flipper(x,y,length,angle,color) {
        at(x,y,length/80,angle,()=>{
            paint(new Path2D('M-7 -13 Q21 -21 61 -12 Q85 -7 78 6 Q74 21 48 15 Q26 10 -3 14 Q-16 9 -7 -13Z'),color,'#61351e');
        });
    }
    function bow(x,y,s) {
        at(x,y,s,.14,()=>{
            path('M0 0 Q-28 -29 -25 1 Q-25 28 0 4 Q29 26 25 0 Q24 -25 0 0','#e68d7d','#9f4740');
            oval(0,2,7,7,'#ca6b5d');
        });
    }
    function bracelet(x,y,r) {
        at(x,y,1,r,()=>{
            for(const j of [-15,-8,0,8,15]) {
                oval(-abs(j)*.22,j,5,5,'#ffe5cf');
                oval(-abs(j)*.22-1,j-1,2.6,2.6,white);
            }
        });
    }
    // The shoulder is on the chest, forward of the shell rim. All close
    // views, including the two layers of the hug, use this same pivot.
    function reach(who,len,angle,wrist=0) {
        at(-49,94,1,angle,()=>{
            const elbow=len*.57, tip=len-elbow;
            const q=(u,v)=>[elbow+u*cos(wrist)-v*sin(wrist),u*sin(wrist)+v*cos(wrist)];
            const p=new Path2D();
            p.moveTo(-6,-13);
            const shift=Math.tan(wrist/2)*16;
            p.bezierCurveTo(4,-18,elbow*.32,-16,elbow-33,-16);
            p.quadraticCurveTo(elbow+shift,-16,...q(26,-16));
            p.bezierCurveTo(...q(tip*.9,-15),...q(tip,-9),...q(tip,0));
            p.bezierCurveTo(...q(tip,11),...q(tip*.87,16),...q(26,16));
            p.quadraticCurveTo(elbow-shift,16,elbow-33,16);
            p.bezierCurveTo(elbow*.29,16,5,21,-6,14);
            p.bezierCurveTo(-15,8,-15,-6,-6,-13);
            fill(p,who);
            if(!simple)fill(p,paper);
            line('M-6 14 Q1 19 14 17','#75371977',2.1);
            if(who===mom)bracelet(elbow,4*sin(wrist),wrist*.5);
        });
    }
    function closeup(x,y,s,who,o={},insideHug) {
        const place=draw=>at(x,y,s,o.tilt||0,draw,o.flip);
        place(()=>{
            profile(who,o,0,0,1,o.head||0,(p,pt)=>{
                p.bezierCurveTo(...pt(-47,12),-37,72,-39,100);
                p.bezierCurveTo(-41,163,-132,198,-197,205);
                // The belly curves directly into the trailing hind foot.
                p.bezierCurveTo(-215,207,-243,244,-259,229);
                p.bezierCurveTo(-275,214,-240,191,-239,174);
                p.lineTo(-225,112);
                p.bezierCurveTo(-142,93,...pt(-75,37),...pt(-82,-14));
            });
            if(who===dad)bow(-65,45,.77);
            shell(-187,122,119,74,-.34,o.patch);
        });
        if(insideHug)insideHug();
        place(()=>reach(who,o.armLen||110,o.arm??-.48,o.wrist));
    }
    // Legs are drawn from under the rim. The near and far feet share a
    // baseline, including when Toby stretches to look up at the sky.
    function foot(x,front,near,step,who) {
        const far=!near;
        const rx=front?1:-1, swing=step*(near?1:-1);
        const stride=(near?31:6)+swing*23;
        const y=-2-Math.max(0,swing)*15;
        at(x,0,1,0,()=>{
            const p=new Path2D();
            p.moveTo(-14,-50);
            p.bezierCurveTo(-15,-23,stride-25,y,stride-7,y+1);
            p.bezierCurveTo(stride+17,y+3,stride+21,y-3,stride+12,y-12);
            p.bezierCurveTo(stride+3,y-21,14,-32,14,-52);
            p.closePath();
            paint(p,who,'#61351e');
            if(far)fill(p,'#67351850');
            for(const n of [0,6])line('M'+(stride+n)+' '+(y-1)+' l-2 -4','#69341f96',1.7);
            if(who===mom&&front&&near)at(stride*.51,-22,.82,1.02,()=>bracelet(0,0,0));
        },rx<0);
    }
    function dome(o) {
        const roof=new Path2D('M-110 -48 C-105 -146 61 -178 84 -53 Q-4 -10 -110 -48 Z');
        clip(roof,()=>{
            shell(-12,-76,110,81,-.07);
            if(o.crack)line('M-22 -138 L-14 -113 L-31 -97 L-12 -83 L-25 -63','#ffefbf',5);
        });
        stroke(roof,'#48291395',3);
        line('M-113 -53 Q-59 -20 51 -40 Q79 -43 86 -55','#351f15',12);
        line('M-109 -53 Q-37 -25 63 -45','#90613a',3);
        if(o.patch)bandage(-19,-86,.89);
    }
    function turtle(x,y,s,who=toby,o={}) {
        at(x,y,s,o.tilt||0,()=>{
            const step=o.step||0,angle=o.head||0;
            foot(-43,false,false,step,who);
            foot(25,true,false,-step,who);
            // Pivot below the cheek so a nod moves the nose, with the
            // underside of the throat sweeping smoothly into the belly.
            const nx=96+62*cos(angle)-14*sin(angle)+(o.lean||0);
            const ny=-118+62*sin(angle)+14*cos(angle)+(o.lower||0);
            profile(who,o,nx,ny,1,angle,(p,pt)=>{
                p.bezierCurveTo(...pt(-48,11),108,-43,63,-28);
                p.quadraticCurveTo(3,-8,-93,-33);
                p.lineTo(-94,-61);
                p.bezierCurveTo(25,-81,...pt(-72,49),...pt(-82,-14));
            });
            if(who===dad)bow(93,-70,.69);
            foot(-68,false,true,step,who);
            foot(60,true,true,-step,who);
            dome(o);
        },o.flip);
    }
    function swimmer(p) {
        const a=sin(tau*3*p);
        at(275+245*cue(p,.02,.95),277-56*cue(p,0,1)+8*a,1.23,-.47,()=>{
            for(const side of [-1,1]) {
                flipper(58,side*42,83,side*(1.1+.57*a),toby);
                flipper(-75,side*37,66,side*(2.2-.44*a),toby);
            }
            profile(toby,{},167,20,.94,.36,(p,pt)=>{
                p.bezierCurveTo(...pt(-47,12),94,35,55,24);
                p.lineTo(43,-28);
                p.bezierCurveTo(64,-21,...pt(-79,8),...pt(-82,-14));
            });
            shell(-9,0,116,77,-.03);
        });
        for(let i=0;i<(simple?5:11);i++) {
            const q=phase(p,.03+i*.063,.33+i*.063),a=sin(pi*q);
            if(a<.001)continue;
            const x=425+i*17+sin(q*6+i)*18,y=190-145*q-i*3;
            const r=(i%3*4+8)*Math.sqrt(a);
            oval(x,y,r,r,'#bceaff88');stroke(ellipse(x,y,r,r),'#f7ffff',2.6);
            oval(x-r*.29,y-r*.43,r*.29,r*.22,white,-.5);
        }
    }
    function sleepy() {
        // Resting side profiles. Toby's chin nestles on his folded forefoot.
        // Bella's hocks tuck under her haunches, ears laid along her back.
        at(294,357,.99,0,()=>{
            paint(ellipse(-49,-12,39,12),toby,'#75371d');
            paint(ellipse(67,-12,48,12),toby,'#75371d');
            profile(toby,{closed:true},126,-29,.84,.24,(p,pt)=>{
                p.bezierCurveTo(...pt(-47,14),57,0,-75,-19);
                p.lineTo(-69,-54);
                p.bezierCurveTo(-18,-46,...pt(-78,10),...pt(-82,-14));
            });
            at(0,11,.92,0,()=>{c.scale(1,.87);dome({});});
            line('M91 -6 q-2 -6 -8 -7 M100 -8 q-1 -4 -6 -5','#7b361fa8',1.8);
        });
        at(533,357,1.04,0,()=>{
            paint(ellipse(105,-43,21,20),'#fff6ed','#b6a797');
            bunnyPart('M-49 -27 C-50 -87 17 -117 69 -93 C110 -74 111 -12 80 -6 Q15 7 -41 -6 Z');
            bunnyPart('M65 -71 C24 -82 8 -41 22 -25 C-22 -28 -21 -1 3 -2 L58 -3 Q88 -6 89 -31 Q91 -59 65 -71Z');
            bunnyPart('M-27 -32 C-46 -35 -88 -22 -78 -9 Q-70 2 -23 -4 Q-5 -14 -27 -32Z');
            bunnyPart('M-82 -29 C-90 -42 -75 -81 -43 -86 C-6 -92 17 -56 -1 -29 Q-11 -10 -52 -13 Q-75 -12 -82 -29Z');
            for(const j of [0,1])at(-30,-76,1,-.18+.41*j,()=>{
                bunnyPart('M-17 6 C-9 -22 81 -61 91 -38 C105 -14 27 -4 -1 14Z');
                path('M-1 1 Q67 -47 83 -35 Q91 -26 4 5Z','#4877a3');
            });
            eye(-46,-39,0,0,1,true);
            path('M-82 -33 Q-76 -36 -70 -32 L-77 -27Z',ink);
            line('M-77 -28 Q-71 -20 -62 -26',blue,1.65);
            whiskers(-60,-31,.85);
        });
    }

    function leaf(x,y,s,r,col='#ce732f') {
        at(x,y,s,r,()=>{
            path('M0 13 Q-19 8 -11 -14 Q9 -10 0 13',col);
            line('M2 19 Q-1 5 -7 -7','#90502a',1.3);
            line('M-3 6 l-6 -3 M-5 0 l2 -4','#fdd387',1);
        });
    }
    function tree(x,y,s) {
        at(x,y,s,0,()=>{
            const rnd=random(87);
            if(!simple){
                for(const dir of [-1,1])at(0,-321,1,0,()=>{
                    line('M69 27 Q169 -4 207 -102 M150 -19 Q233 -25 266 -64 M218 -34 L249 -8','#523323',14);
                    for(let j=0;j<63;j++){
                        const a=100+166*rnd();
                        leaf(a,48-153*rnd()-(a-140)*.21,.52+.65*rnd(),rnd()*2-1,['#c47a39','#e7a349','#ba621e'][j%3]);
                    }
                },dir<0);
            }
            if(simple){
                for(const side of [-1,1])at(0,-338,1,0,()=>{
                    line('M75 38 Q159 -15 174 -73 M145 -20 L204 -42','#8b5431',18);
                    leaf(174,-59,1.5,.3);leaf(199,-39,1.4,.6);
                },side<0);
            }
            // Draw the trunk in one piece all the way beyond the portrait frame.
            const crown=simple?'Q-24 -467 121 -435':'Q-114 -729 -209 -1730 H177 Q112 -840 121 -435';
            const trunk=new Path2D('M-151 -8 Q-95 -80 -115 -212 Q-113 -277 -134 -448 '+crown+' Q99 -182 132 -39 L163 0 Q16 23 -151 -8Z');
            paint(trunk,ramp(-356,356,'#64402a','#573322','#754329'),'#46241a');
            if(!simple)clip(trunk,()=>{
                for(let k=0;k<96;k++){
                    const u=-147+rnd()*299;
                    const v=-292-rnd()*201;
                    line('M'+u+' '+v+' q'+(rnd()*72-36)+' -160 -7 -652',k%2?'#43271c67':'#96603a73',rnd()*4+1);
                }
                for(let i=0;i<218;i++) {
                    const a=rnd()*278-138,b=-400*rnd();
                    at(a,b,.55+1.7*rnd(),a*.0015,()=>path('M0 0 Q-9 -41 1 -65 Q-3 -25 0 0',i%3?'#2f191451':'#d18b514f'));
                }
            });
            const hole=path('M-85 1 Q-63 -152 -12 -158 Q47 -172 87 2 Q-2 12 -85 1','#261710','#3b2115',8);
            if(simple)stroke(hole,'#ecad70',5);
        });
    }
    function log(x,y,s,r) {
        at(x,y,s,r,()=>{
            line('M-95 -9 L-183 -39 L-214 -62 M-188 -43 L-217 -40 M-158 -33 L-166 -58 M-141 7 L-224 1 M-212 2 L-237 16','#473022',7);
            path('M-160 -34 Q-39 -25 147 -33 L157 32 Q-20 42 -148 30 Q-168 -6 -160 -34',ramp(-35,70,'#8b5738','#56301e','#39251e'));
            const rnd=random(823);
            for(let j=0;j<26;j++){
                const x=rnd()*225-147,y=-23+52*rnd();
                line('M'+x+' '+y+' q40 3 68 -2',j%2?'#3b201678':'#c78c564e',1.3+rnd()*3.1);
            }
            oval(149,0,19,33,'#cb915c',-.08);
            for(const k of [6,12,18])stroke(ellipse(149,0,k,1.8*k,-.08),'#683820',2);
        });
    }
    function butterfly(x,y,s,r,flap,col) {
        if(s<.005)return;
        at(x,y,s,r,()=>{
            for(const dir of [1,-1])at(0,0,1,0,()=>{
                c.scale(.36+.64*flap,1);
                path('M0 -3 C5 -27 42 -38 33 -15 Q29 -3 17 0 C35 16 8 28 2 7Z',col,'#281922',3.5);
                line('M2 -4 Q13 -13 30 -21 M13 -13 L13 -22 M4 0 L26 -6 M3 4 Q16 6 17 15 M5 -1 L14 0',ink,1.8);
                oval(29,-24,2,2,white);
            },dir<0);
            oval(0,2,2.8,15,ink);line('M0 -9 L-6 -18 M0 -9 L5 -18',ink,1.7);
        });
    }
    function flight(p,sky) {
        const rnd=random(726);
        const count=simple?(sky?6:4):(sky?19:17);
        for(let i=0;i<count;i++){
            const delay=i/count*.42, t=sky?cue(p,delay,delay+.55):1;
            const n=sky?(simple?3:7):(simple?2:5);
            // Stagger the two high-contrast rows so the wings stay
            // distinct at rest and leave room for Bella's ears.
            const spaced=simple&&sky;
            const x=spaced ? [241,421,607,160,340,520][i] :
                400+(i%n-(n-1)*.5)*(simple?446:118)+(rnd()-.5)*52;
            const y=spaced ? (i<3?54:135) :
                (sky?51+Math.floor(i/n)*51+rnd()*12:60+Math.floor(i/n)*102+rnd()*39);
            const wing=.55+.45*cos(p*tau*(4+i%3)+i*.3);
            const size=spaced ? 1.15 : (simple?1.08:.54)+rnd()*.37;
            if(!sky && !simple && x>151 && x<624 && y>118)continue;
            const drift=spaced?1-.75*t:1;
            butterfly(mix(400,x,t)+sin(p*pi*3+i)*13*drift, mix(234,y,t)+11*sin(p*tau+i)*drift,size*sat(t*3),.34*cos(i+p*5),wing,['#f8be24','#cc662d','#af633d'][i%3]);
        }
    }
    function berries(x,y,scale,r=0) {
        const rnd=random(376);
        at(x,y,scale,r,()=>{
            for(let i=0;i<8;i++) {
                const a=(rnd()-.5)*156,b=45+rnd()*62;
                line('M0 0 Q'+(a*.75)+' 6 '+a+' '+b,'#704e2e',2.3);
                for(let j=0;j<6;j++){
                    const xx=a*(.56+j*.084)+rnd()*16-8,yy=b*(.4+j*.115)+rnd()*9;
                    oval(xx,yy,4.7,5.6,j%4?'#233857':'#d28c47');
                    oval(xx-1.3,yy-2,1.4,1.4,'#eff0fc');
                }
            }
        });
    }
    function berrySprig(x,y,s,flip=false) {
        at(x,y,s,0,()=>{
            oval(0,0,45,6,'#74361728');
            berries(0,0,.85,2.67);
            leaf(-12,-10,1.3,-.49,'#8c993e');
            leaf(13,-10,1.12,.95,'#9ea246');
            for(const u of [25,39]){
                oval(u,-3,6,6,'#233857');
                oval(u-1,-5,2,2,'#f2f3ff');
            }
        },flip);
    }
    function waves(x,y,w) {
        line('M'+(x-w)+' '+y+' q'+w*.7+' 10 '+(2*w)+' -2','#acdfee',5);
        line('M'+(x-w*.6)+' '+(y+12)+' q'+w*.6+' 9 '+1.2*w+' 0','#f9fcff',3);
    }
    function splash(x,y,p) {
        if(p<=0||p>=1)return;
        for (let i=0;i<11;i++) {
            const a=tau*i/11;
            oval(x+cos(a)*130*p,y-4*p*(1-p)*(60+53*abs(sin(5*a))),6,15*sin(pi*p),'#99dcff',cos(a)*.8);
        }
    }
    // Keep the central sky clear for the rising Zs and the closing title.
    const skyText=(x,y)=>x>240 && x<602 && y>43;
    function moon(x,y,r) {
        at(x,y,r/45,-.14,()=>path('M20 -44 C-11 -17 0 27 35 35 C-7 67 -69 23 -42 -23 Q-22 -54 20 -44','#fff3a3'));
    }
    function stars(p) {
        const points=[[106,40],[115,153],[276,56],[375,26],[499,28],[625,56],[698,145]];
        for(const [i,[x,y]] of points.entries()) {
            gleam(x,y,(simple?12:9)*(1+.38*sin(p*3*pi+i*2)),'#ffdc35');
        }
        if(simple)return;
        const rnd=random(526);
        for(let i=0;i<34;i++){
            const x=91+rnd()*624, y=22+rnd()*167;
            if(skyText(x,y)||Math.hypot(x-192,y-109)<70)continue;
            if(points.some(([a,b])=>Math.hypot(x-a,y-b)<23))continue;
            gleam(x,y,(3+rnd()*4)*(1+.5*sin(p*3*pi+i)),i%2?'#ffdc35':'#fff3a3');
        }
    }
    function sea(left,right,base,idx) {
        const rnd=random(699);
        for(let j=0;j<90;j++) {
            const x=mix(left,right,rnd()),y=base+260*rnd();
            oval(x,y,5+43*rnd(),1+rnd()*3,j%2?'#a4e7fa7a':'#16326858');
        }
        if(idx===13){
            oval(318,199,88,77,'#febe58');
            rect(left,201,right-left,360,ramp(201,240,'#387fc1','#4f98cc'));
            for(let j=0;j<12;j++)oval(318+rnd()*80-40,205+rnd()*40,rnd()*97,1.6,'#ffe8af87');
        }
    }
    function backdrop(i,box) {
        const [l,t,r,b]=box, width=r-l;
        const rnd=random(282);
        const wet=[1,3,4].includes(i),night=i===12||i===20;
        const colors=wet?['#408ec3','#255994']:night?['#334966','#6b87a3']:
            i===19?['#75aad8','#4984bc']:i===0?['#f8b543','#efa641']:
            [6,8,13].includes(i)?['#f7fbf8','#bce6f3']:['#fffefb','#fff9ef'];
        rect(l,t,width,b-t,ramp(Math.min(t,0),Math.max(415,410-t),...colors));
        if(wet) {
            for (let j=0;j<67;j++) {
                at(mix(l,r,rnd()),mix(t,492,rnd()),.45+rnd(),rnd()*.38-.19,()=>{
                    oval(0,0,17,8,'#183b6749');path('M-10 0 L-24 -9 L-24 7Z','#183b6749');
                },j%2);
            }
            for(let k=0;k<14;k++){
                const x=(k<7?100:700)+(k<7?-1:1)*(k%7)*46;
                at(x,535,.7+rnd(),0,()=>line('M0 0 Q-58 -90 0 -140 T-5 -236','#142d5261',9+rnd()*19));
            }
        } else if(night) {
            for(let j=0;j<180;j++){
                const x=mix(l,r,rnd()),y=mix(t,249,rnd());
                if(!skyText(x,y))oval(x,y,1,1,'#fff1a4bb');
            }
            path('M'+l+' 287 L-70 254 L92 280 L177 221 L222 248 L254 202 L380 271 L531 217 L556 235 L584 209 L766 282 L899 211 L'+r+' 266 V'+b+' H'+l+' Z','#1c2b40');
            rect(l,299,width,b-299,ramp(299,230,'#192738','#101e30'));
            for(let i=0;i<650;i++) {
                const x=mix(l,r,rnd()),y=314+rnd()*210;
                line('M'+x+' '+y+' l'+(rnd()*9-4)+' -10','#c2d4ea47',1.6);
            }
            oval(403,355,266,28,'#14202d');
        } else if(i===6||i===13){
            const level=i===6?310:201;
            rect(l,level,width,b-level,ramp(level,185,'#478aca','#2365ad'));
            sea(l,r,level,i);
            if(i===6)path('M'+r+' 269 Q415 252 321 343 Q254 414 '+r+' 427Z','#c87030');
            else path('M'+l+' 216 Q365 215 239 318 Q174 387 408 466 L'+r+' 518 V'+b+' H'+l+'Z','#c87537');
        } else if(i===19) {
            for (let j=0;j<9;j++) {
                const x=mix(l,r,rnd()),y=10+220*rnd();
                line('M'+x+' '+y+' q-12 -10 -19 -9 M'+x+' '+y+' q11 -14 16 -13','#45638049',2.1);
            }
        } else if(i===11){
            brush(400,250,345,210,'#edac6d');
            berrySprig(201,336,.83);
            berrySprig(593,336,.83,true);
            oval(279,351,66,8,'#75391e2b');
            oval(511,351,72,8,'#75391e2b');
        } else {
            if(i===0)brush(395,221,360,251,'#fff8e9',53,520);
            const base=i===9?418:409;
            if(i===18){
                tree(895,292,.94);
                brush(401,354,529,166,'#dd8e42',284,420);
                // Carry the clearing behind the whole back row.
                path('M-40 241 Q-28 192 117 208 Q254 212 426 202 Q612 190 829 205 Q899 227 896 286 Q877 372 588 372 H166 Q-37 369 -40 241Z','#dd8e42');
                for(let j=0;j<375;j++){
                    const a=tau*rnd(),r=Math.sqrt(rnd());
                    line('M'+(395+cos(a)*r*419)+' '+(347+sin(a)*r*146)+' l6 -7',j%2?'#fac053a9':'#9435194c',1.5);
                }
            }
            if([0,2,5,7,9].includes(i)){
                brush(405,base,i===0?251:343,44,'#d98336',91,240);
                for(let j=0;j<446;j++){
                    const a=tau*rnd(),x=395+cos(a)*rnd()*(i===0?219:304),y=base+sin(a)*rnd()*43;
                    line('M'+x+' '+y+' l5 -9',j%2?'#fac053a9':'#9435195c',1+rnd()*3);
                }
                if([2,5,9].includes(i))tree(578,401,1.08);
            }
            if([10,15].includes(i)) {
                oval(414,411,252,18,'#74422420');
                if(i===10){
                    berrySprig(193,395,.8);
                    berrySprig(560,395,.9,true);
                    line('M511 36 Q573 8 597 '+(t-18),'#704424',8);
                    leaf(546,19,1.25,1.2,'#819b38');
                    leaf(554,29,1.05,2.1,'#b7ad57');
                }
            }
        }
        if([7,14,15,16,17].includes(i)){
            for(let n=0;n<14;n++) {
                const right=n%2;
                leaf(right?r-32-rnd()*101:l+26+rnd()*87,t+Math.min(210,(b-t)*.22)+126*rnd(),.5+rnd(),rnd()*3);
            }
        }
    }

    function rider(x,y,s,lean=0,grip=false) {
        at(x,y,s,lean,()=>{
            shell(14,-68,52,81,.19);
            at(0,0,1,0,()=>{
                profile(toby,{closed:grip},61,-150,.79,-.18,(p,pt)=>{
                    p.bezierCurveTo(...pt(-49,13),64,-33,33,-14);
                    p.quadraticCurveTo(-39,11,-16,-97);
                    p.bezierCurveTo(-9,-115,...pt(-78,16),...pt(-82,-14));
                });
            },true);
            flipper(-29,-36,54,2.53,toby);flipper(-9,-29,57,1.96,toby);
            flipper(-14,-97,grip?73:54,grip?3.56:3.22,toby);
            flipper(0,-91,grip?80:68,grip?-.18:2.78,toby);
        });
    }
    function swing(p,cover) {
        const cycles=cover?2:3;
        const angle=-(cover ? 0.318:.34)*cos(tau*cycles*p);
        const sway=sin(tau*cycles*p);
        const reach=cue(-angle,-.11,.27);
        const x=314,y=-42,len=373;
        // Both the twig seat and Toby rotate around the overhead anchor.
        at(x,y,1,angle,()=>{
            for(const a of [-84,77]){
                line('M'+a+' -132 V382','#754829',7);
                line('M'+(a-1.3)+' -132 V382','#b48050',2.1);
            }
            at(0,len,1,0,()=>{
                line('M-135 -2 Q-65 6 123 1','#42281a',12);
                line('M-118 -1 l-27 -21 M-115 1 l-28 14 M110 1 l25 -17 M98 3 l28 11','#56311e',4);
                for(const u of [-84,77])for(let i=-1;i<=1;i++)line('M'+(u+5*i)+' -6 l4 14','#ab7854',3);
                rider(0,0,1,0,true);
            });
        });
        // Lean from the feet to push the rope at the back of its arc.
        bunny(594,405,.98,{tilt:-.22*reach,near:-.82+.99*reach,
            far:-.58+.91*reach,head:.16,ears:.04*sway});
        if(!simple&&!cover)for(let j=0;j<10;j++){
            const q=phase(p,j*.062,.42+j*.062);
            if(q>0)leaf((j%2?106:720)+sin(q*6+j)*34,42+369*q,.8+.2*sin(j),q*4+j);
        }
    }
    function knock(p) {
        if(simple)tree(578,401,.85);
        const t=cue(p,.23,.67), blink=1-.93*(pulse(p,.025,.10)+pulse(p,.125,.20));
        if(t<.39)fade(1-t*3,()=>{
            for(const x of [553,587]) {
                oval(x,311,12,15*blink,white);oval(x-3,311,6,8*blink,ink);
            }
        });
        if(t>0) {
            const hop=sin(pi*t),wave=phase(p,.66,.98);
            at(575-257*t,394-68*hop,.29+.74*t,0,()=>{
                bunny(0,0,1,{far:-1.22,wave:-.84+.77*cue(p,.59,.73)+.25*sin(4*pi*wave),jump:hop,ears:hop*.25,head:.09});
            });
        }
    }
    function thought(p) {
        closeup(simple?327:349,300,.82,dad,{sad:true,gaze:-.5,arm:-.37,armLen:93});
        if(!simple)closeup(469,300,.82,mom,{sad:true,gaze:-.5,flip:true,arm:-.48,armLen:91});
        for (let j=0;j<2;j++){
            const a=cue(p,.025+.12*j,.12+.12*j);
            if(a>0)oval(248+j*47,211-32*j,(11+6*j)*a,(11+6*j)*a,white);
        }
        const appear=cue(p,.23,.43);
        if(appear>0)at(440,119,appear+.065*pulse(p,.35,.49),0,()=>{
            oval(0,0,160,90,white);
            for(let j=0;j<10;j++)oval(127*cos(tau*j/10),68*sin(tau*j/10),50,39,white);
            at(0,-4,.7,.12*sin(phase(p,.42,1)*tau*1.9),()=>{
                turtle(9,-67,.91,grandma,{sad:true,tilt:pi,crack:true});
            });
        });
    }
    function hug(p) {
        const t=cue(p,.04,.64);
        const x=530-209*t;
        // Toby slides between Mom and her bracelet. Both flippers stay
        // the same length as they bend into the embrace.
        closeup(321,227,1.03,mom,{arm:-.46+.74*t,armLen:96,wrist:-.54*t,head:.05*t,closed:t>.93},()=>{
            closeup(x,246,.79,toby,{flip:true,arm:-.39,wrist:.19*t,closed:t>.93});
        });
        heart(369,175-125*cue(p,.58,.99),34*cue(p,.55,.72));
    }
    function invite(p) {
        const a=cue(p,.025,.32),b=cue(p,.32,.65);
        const rise=sin(pi*a)+sin(pi*b),wave=phase(p,.63,1);
        log(263,374,1,0);
        const waveAngle=-.71+.65*cue(p,.50,.74)+.21*sin(tau*wave*2);
        bunny(535-114*a-182*b,405-63*b-rise*69,.86,{
            both:true,wave:waveAngle,head:.1,ears:.2*rise,jump:.57*rise
        });
    }
    function climb(p) {
        const t=cue(p,.02,.69),a=sin(tau*3*t);
        const x=180+224*t, y=405-53*t-abs(a)*13;
        if(simple)oval(527,351,211,26,'#df8435');
        c.save();
        const level=367+65*t;
        c.beginPath();c.rect(-100,-200,970,level+200);c.clip();
        turtle(x,y,.83,toby,{tilt:-.48*sin(pi*t),step:a*.51});
        c.restore();
        if(t<.75)fade(1-t*1.33,()=>waves(173,level,116));
        splash(265,359,phase(p,.2,.56));
        bunny(681,344,.78,{head:-.04,far:-1.04,wave:-.86+.79*cue(p,.68,.78)+.24*sin(4*pi*phase(p,.76,1))});
    }
    function lookUp(p) {
        if(!simple)brush(408,428,293,22,'#d89045');
        turtle(232,422,1,toby,{head:-.36,gaze:-1});
        bunny(535,438,.86,{head:.48,gaze:-1,near:-1.03,far:-1.18,sit:true});
        flight(p,true);
    }
    function horse(p) {
        const wave=sin(tau*3*p), bump=40*(.5-.5*cos(6*pi*p));
        at(365+wave*16,365-bump,1,.15*wave,()=>{
            log(0,0,1.32,0);
            rider(-93,-46,1,.09*wave);
            bunny(83,-16,.88,{sit:true,far:.17,near:-.02,head:.18,ears:-.1*wave,tilt:.05*wave});
        });
    }
    function lunch(p) {
        const chew=phase(p,.27,.94), n=sin(tau*3*chew);
        const x0=342,floor=404,size=1.10,head=.12*n,lower=5*n;
        turtle(x0,floor,size,toby,{head,lower,mouth:chew>0&&chew<1?3+n*2:0});
        bunny(x0-14,floor-119*size,1.01,{flip:true,head:-.26,near:-.22,far:.21,sit:true});
        berries(512,36,1.08,.03);
        // Follow the chewing pose rather than aiming at a fixed screen point.
        const mouthX=x0+size*(96+48*cos(head)-26*sin(head));
        const mouthY=floor+size*(-118+48*sin(head)+26*cos(head)+lower);
        for(let j=0;j<9;j++){
            const t=phase(p,.025+j*.079,.32+j*.079);
            if(t>0 && t<1) {
                const x=mix(542+sin(j)*30,mouthX,t)+sin(pi*t)*51;
                const y=mix(122,mouthY,t*t);
                oval(x,y,7,7,'#2b426b'); oval(x-2,y-2,2,2,white);
            }
        }
    }
    function full(p) {
        // Both friends sit facing the reader. Shape the tummy with the
        // torso's own contour, so the paws stay resting on the same surface.
        const a=phase(p,.05,.43), b=phase(p,.51,.9);
        const wriggle=t=>sin(6*pi*t)*sin(pi*t);
        const u=wriggle(a),v=wriggle(b);
        at(279,350,1.04,0,()=>{
            const sway=10*u;
            const body=new Path2D();
            body.moveTo(-29,-145);
            body.bezierCurveTo(-42,-118,-52+sway,-90,-50+sway,-54);
            body.bezierCurveTo(-47+sway,5,46+sway,5,49+sway,-55);
            body.bezierCurveTo(52+sway,-85,41,-121,24,-146);
            paint(ellipse(-44+sway,-44,16,15),'#fff6ec','#b6a797');
            paint(body,fur,'#335e8c',true);
            for(const j of [-1,1])at(0,0,1,0,()=>{
                bunnyPart('M22 -31 Q41 -48 50 -28 C61 -5 40 4 27 -1 Q14 -7 22 -31Z');
                line('M28 -3 l1 -6 M36 -3 l1 -6',blue,1.35);
                at(sway*j*.58,0,1,0,()=>{
                    bunnyPart('M26 -118 Q45 -123 49 -91 Q48 -71 14 -70 Q-1 -73 10 -85 Q33 -94 26 -118Z');
                    line('M26 -108 Q31 -95 10 -85 Q-1 -73 14 -70 Q39 -71 46 -83','#355b8c95',1.7);
                });
            },j<0);
            bunnyHead(7+u*3,-167-7*sin(pi*a),-.13+.035*u,.08,-.62,.4,a>0&&a<1);
        },true);
        at(511,350,1,0,()=>{
            shell(0,-88,73,92);
            const width=54+4*sin(pi*b);
            const lift=8*sin(pi*b);
            // The chin, short neck and chest share one continuous contour.
            at(0,-lift,1,0,()=>{
                const outline=new Path2D('M-34 -157 C-76 -246 74 -247 34 -157 Q23 -144 42 -118 Q60 -24 0 -24 Q-60 -24 -42 -118 Q-23 -144 -34 -157Z');
                paint(outline,toby,'#75371d');
                for(const j of [-1,1]){
                    eye(j*18,-188,-.43,.11,.9,b>0&&b<1);
                    oval(j*6,-172,1.8,2,ink);
                    oval(j*32,-174,4,3,'#ac521f97');
                    oval(j*23,-207,3,3,'#ac521f97');
                }
                if(b>0&&b<1)oval(0,-159,6,3+5*sin(pi*b),ink);
                else line('M-11 -161 Q0 -154 11 -161',ink,2.6);
            });
            const belly=new Path2D();
            belly.moveTo(-32,-127);
            belly.bezierCurveTo(-width+v*10,-108,-width+v*11,-14,0,-13);
            belly.bezierCurveTo(width+v*11,-14,width+v*10,-108,32,-127);
            belly.quadraticCurveTo(0,-138,-32,-127);
            paint(belly,'#f1ae62','#a65425');
            clip(belly,()=>{
                for(let y=-113;y<-31;y+=21)line('M-70 '+y+' q70 14 140 0','#ae5b2c8f',2);
                line('M0 -131 q'+(16*v)+' 50 0 116','#ae5b2c80',2);
            });
            for(const j of [-1,1])at(0,0,1,0,()=>{
                at(j*v*4,0,1,0,()=>paint(new Path2D('M39 -124 Q61 -127 60 -97 Q59 -79 26 -76 C9 -73 7 -90 22 -94 Q43 -99 39 -124Z'),toby,'#754228'));
                paint(ellipse(42,-20,16,22,.45),toby,'#754228');
                for(const k of [0,6,12])line('M'+(34+k)+' -3 l-1 -5','#87402399',1.7);
            },j<0);
        });
        for(const [t,x,y] of [[a,350,192],[b,555,170]])fade(sin(pi*t),()=>{
            for(let j=0;j<3;j++)stroke(ellipse(x+15*j,y-16*j-21*t,6+j*2,6+j*2),'#37668e',3);
        });
    }
    function night(p,last) {
        const glow=last?0:pulse(p,0,1);
        if(!simple){
            const g=c.createRadialGradient(192,109,24,192,109,112);
            g.addColorStop(0,'#ffe051bf');g.addColorStop(1,'#fff2a400');
            fade(.31+.69*glow,()=>rect(78,-4,229,226,g));
        }
        moon(192,109,42+7*glow);
        stars(last?0:p);
        sleepy();
        if(last){
            const q=cue(p,.04,.84);
            if(q>0&&q<1){
                const x=102+592*q,y=23+78*q;
                const tail=Math.min(147,x-82);
                const g=c.createLinearGradient(x-tail,y,x,y);
                g.addColorStop(0,'#fef3b600');g.addColorStop(1,'#ffd32c');
                fade(sin(pi*q),()=>{
                    line('M'+(x-tail)+' '+(y-tail*78/592)+' L'+x+' '+y,g,7);
                    gleam(x,y,28,'#fff389');
                });
            }
            c.font='800 74px "Baloo 2", "Trebuchet MS", sans-serif';c.textAlign='center';
            c.fillStyle=white;c.fillText('The End',410,182,371);
        }else{
            for(let j=0;j<3;j++){
                const q=cue(p,.04+.18*j,.56+.18*j);
                if(q===0)continue;
                at(367+82*j,251-49*q-j*41,Math.sqrt(q),-.11,()=>{
                    c.font='900 '+(47+j*11)+'px "Baloo 2", "Trebuchet MS", sans-serif';
                    c.textAlign='center';
                    c.fillStyle=white;
                    c.fillText('Z',0,0);
                });
            }
        }
    }

    function morning(p) {
        if(!simple){
            oval(130,273,91,9,'#8835164a');
            oval(151,414,78,9,'#8835164a');
            turtle(131,273,.56);
            bunny(123,424,.49,{flip:true,sit:true,near:-1.13,far:-1.19,head:.12});
        }
        for(const [j,who] of [mom,dad,grandma].entries()) {
            const t=cue(p,0,1),x=530+j*96-t*(190-j*3);
            const y=(simple ? 224+j*123 : 248+j*101)-9*t+4*sin(p*6*pi+j*2);
            c.save();c.beginPath();c.rect(x-115,y-147,221,132);c.clip();
            turtle(x,y,.52+.04*t,who,{flip:true,patch:j===2,step:.5*sin(p*6*pi+j)});
            c.restore();
            waves(x,y-13,67);
        }
    }
    function boop(p) {
        const t=cue(p,.05,.63);
        // Feet stay put. The two noses meet precisely at full extension.
        const contact=386, floor=374, adult=1.25, child=1.08;
        const heightDifference=104*(1-child/adult);
        if(!simple) {
            oval(405,floor,393,17,'#8d542927');
            bunny(765,floor,.93,{head:.12,far:-1.2,near:-1.43});
            butterfly(499,113,.79,.2,.8,'#eaa02e');
            butterfly(587,58,.59,-.35,.7,'#bc6332');
        }
        turtle(contact-200*adult,floor,adult,grandma,{patch:true,lean:42*t,lower:heightDifference*t,closed:t>.94});
        turtle(contact+158*child,floor,child,toby,{flip:true,closed:t>.94});
        heart(contact,152,33*cue(p,.6,.78)+7*pulse(p,.7,.87));
    }
    function better(p) {
        at(365,402,1.99,0,()=>{
            turtle(0,0,1,grandma,{patch:true,look:.75});
            for(let j=0;j<7;j++){
                const a=j*tau/7;
                const light=pulse(p,.02+j*.09,.46+j*.09);
                gleam(-19+52*cos(a),-86+40*sin(a),15*light,simple?'#fff864':'#ffc230');
            }
        });
    }
    function hooray(p) {
        const q=phase(p,.16,.82);
        const raise=cue(p,.01,.18)-cue(p,.82,.99);
        closeup(332,155,1.22,mom,{arm:-.12-.16*raise,armLen:119,
            wrist:raise*(-.57+.56*sin(q*3*tau)),flip:true,head:.06});
        const count=simple?5:13;
        for(let j=0;j<count;j++){
            const t=phase(p,(j/count)*.39,.66+(j/count)*.36);
            if(t<=0)continue;
            const x=(j%2?592:65)+(j*79)%102+22*sin(t*5+j);
            if(j%3)heart(x,42+320*t,18*sin(pi*t));
            else gleam(x,42+321*t,32*sin(pi*t),simple?'#ffff72':'#f59828');
        }
    }
    function flute(x,y,s,angle) {
        at(x,y,s,angle,()=>{
            const shape=new Path2D();shape.roundRect(-74,-9,148,18,5);
            fill(shape,ramp(-10,20,'#fff3a0','#e1bd40','#a97820'));stroke(shape,'#7d501f',1.6);
            for(const u of [-64,60,66])rect(u,-9,3,18,'#865825');
            for(let j=0;j<6;j++)oval(j*16-43,-2,3.6,3,ink);
        });
    }
    function gift(p) {
        const t=cue(p,.06,.69);
        closeup(247,227,.85,toby,{arm:-.18,gaze:.38});
        closeup(571,227,.91,grandma,{arm:-.19,flip:true,patch:true,gaze:.39});
        if(!simple) {
            butterfly(332,99,.78,-.2,.7,'#ffbb1d');
            butterfly(428,74,.55,.18,.82,'#be6c25');
        }
        const x=516-214*t, y=275-111*sin(pi*t)-6*t;
        flute(x,y,1.12,-.045-.22*sin(pi*t));
        for(let j=0;j<2;j++) {
            const q=cue(p,.64+.14*j,.85+.15*j);
            note(337+j*49,239-q*73-j*41,q*1.27,.12+j*.22,simple?'#ffec56':'#336190');
        }
    }
    function party(p) {
        const a=sin(tau*3*p), b=sin(pi*3*p)**2;
        // Leave a full head's worth of space for Bella's hop. The feet
        // of the grownups stay planted while they sway to the music.
        if(!simple) {
            for(const x of [123,452,735])oval(x,230,109,10,'#6e331d51');
            oval(248,449,89,10,'#74321b48');
            oval(548,458,65,9,'#74321b48');
        }
        for(const [k,who] of [mom,dad,grandma].entries()){
            const move=sin(3*p*tau+k*.64)*sin(pi*p);
            turtle([123,452,735][k],228,.88,who,{flip:k!==0,head:.15+.2*move,lean:10*move,patch:k===2});
        }
        bunny(550,456-b*36,.55,{jump:b,ears:.09*a,wave:-.08+.23*a,both:true});
        at(245,456,.79,0,()=>{
            shell(-29,-79,58,83,-.19);
            const nose=69+3*a, level=-161-4*a;
            profile(toby,{closed:true,mouth:3},nose,level,.88,0,(s,pt)=>{
                s.bezierCurveTo(...pt(-48,9),79,-16,7,-15);
                s.quadraticCurveTo(-68,-32,-22,-111);
                s.bezierCurveTo(-13,-128,...pt(-79,5),...pt(-82,-14));
            });
            // Bent knees and toes point forward from the seated hips.
            for(const [x,y] of [[23,-39],[-21,-32]])at(x,y,1,0,()=>{
                paint(new Path2D('M-10 -12 Q18 -28 31 -1 Q59 0 62 13 C66 29 -4 21 -12 12 Q-23 2 -10 -12'),toby,'#75371d');
                line('M45 21 l-1 -6 M53 20 l-2 -6','#a05528',2);
            });
            const angle=.23+.05*a;
            flipper(37,-95,89,-.39-.04*a,toby);
            flute(nose+60,level+10+60*sin(angle),.91,angle);
            flipper(7,-93,92,-.56-.02*a,toby);
        });
        for(let j=0;j<(simple?4:9);j++){
            const q=phase(p,.06*j,.48+.06*j);
            if(!q||q>=1)continue;
            note(391+q*359,356-104*sin(pi*q)-7*(j%2),(.72+j%2*.19)*sin(pi*q),.22*sin(5*q+j),simple?'#ffe737':'#17365d');
        }
    }
    function squirrel(p) {
        flight(p,false);
        const wiggle=sin(tau*4*p)*sin(pi*p);
        const coat='#a75b32',light='#efbd79',umber='#66311d';
        const furShape=(d,color=coat)=>paint(new Path2D(d),color,umber);
        at(443,392,1.12,0,()=>{
            if(!simple)brush(-30,1,144,13,'#325d874b',123,80);
            // Both ends of the tail contour extend inside the haunch.
            // Turn about the hip, with the outer curl trailing the body.
            at(-39,-54,1,-.105*sin(tau*4*p-.5)*sin(pi*p),()=>{
                const tail=new Path2D('M20 1 C-21 4 -48 45 -108 12 C-146 -10 -164 -50 -161 -98 L-168 -84 Q-178 -141 -144 -172 L-158 -164 C-121 -220 -29 -196 -45 -135 Q-49 -110 -81 -107 Q-69 -119 -81 -128 C-113 -135 -114 -99 -99 -73 L-101 -86 C-88 -52 -67 -44 -45 -44 Q-19 -43 22 -9Z');
                paint(tail,coat,umber);
                clip(tail,()=>{
                    line('M-134 -189 C-78 -219 -16 -156 -79 -112',light,29);
                    const rnd=random(77);
                    for(let k=0;k<15;k++){
                        const x=-162+4.5*k;
                        line('M'+x+' '+(-99-k*3)+' C'+(x+2)+' -22 -106 '+(60-k*5)+' -15 '+(-9-k),k%2?'#f3ac5c86':'#65352583',1.5+k%3);
                        line('M'+x+' -124 q15 -69 77 -50',k%2?'#63322378':'#f0b56985',1.7);
                        for(let j=0;j<12;j++){
                            const y=-205+rnd()*220, u=-163+rnd()*123;
                            line('M'+u+' '+y+' l'+(y<-160?8:y>-85?9:-3)+' '+(y<-160?-7:9),j%2?'#703b229a':'#ffe3a580',1+rnd());
                        }
                    }
                });
            });
            furShape('M15 -54 Q44 -42 42 -14 C91 -16 91 4 62 1 L12 -2Z');
            at(0,-42,1,.19*wiggle,()=>{
                // Long cheek, pointed nose, and swept ears in profile.
                at(36,-93,1,.05+.35*wiggle,()=>{
                    furShape('M-4 -11 Q30 2 57 -22 Q76 -28 72 -14 Q40 31 0 12Z');
                });
                furShape('M-53 12 C-72 -24 -22 -83 -25 -123 Q4 -152 36 -123 C24 -86 79 -59 35 -4 C11 19 -23 18 -53 12Z');
                path('M11 -114 C8 -73 53 -64 22 1 Q74 -36 34 -98 L29 -117Z',light);
                at(10,-132,1,-.08*wiggle,()=>{
                    furShape('M11 -16 Q11 -51 30 -63 Q38 -49 30 -24Z');
                    furShape('M-36 4 C-43 -41 14 -60 42 -25 L66 -4 Q70 13 46 20 C30 26 5 36 -18 25 Q-33 21 -36 4Z');
                    furShape('M-31 -15 Q-50 -47 -34 -71 Q-12 -60 -6 -24Z');
                    path('M-29 -27 Q-40 -43 -33 -58 Q-20 -49 -16 -29Z','#72311e');
                    path('M-9 11 Q2 0 31 1 L63 -4 Q71 10 41 21 Q8 34 -9 11Z',light);
                    eye(22,-14,.85,-.5,1.08);
                    path('M56 -6 Q75 -14 69 0 L63 4Z',ink);
                    line('M62 3 Q46 18 34 6 M46 6 l30 6 M42 8 l30 14',umber,1.7);
                });
                at(-14,-80,1,.44*wiggle,()=>{
                    furShape('M-8 -7 Q-4 -18 12 -6 Q20 1 33 3 Q70 -11 67 6 C68 21 19 29 -3 15 Q-14 10 -8 -7');
                    line('M56 5 l10 -1 M54 11 l10 -1',umber,1.65);
                });
            });
            // Carry the coat across the joint, with short tufts growing
            // out from the back of the hip into the longer tail hairs.
            const root=-66+5*wiggle;
            at(-48,root,1,0,()=>{
                const tuft=path('M20 -9 Q-5 -14 -25 -14 L-15 -9 L-29 -9 Q-16 -1 -32 3 L-17 4 L-27 10 Q-7 16 13 11Z',coat);
                if(!simple)fill(tuft,paper);
                line('M-9 -7 l-14 -4 M-12 -1 l-13 -2 M-6 4 l-14 3','#7d3e28a3',1.65);
            });
            furShape('M-58 -27 C-71 -77 -12 -99 6 -58 Q15 -35 -11 -14 C31 -15 47 2 14 3 H-33 Q-54 2 -58 -27');
            line('M16 2 l-6 -6 M24 1 l-6 -5 M58 0 l-5 -5 M66 0 l-6 -5',umber,1.7);
            for(let j=0;j<14;j++)line('M'+(-45+j%5*8)+' '+(-46+9*Math.floor(j/5))+' l-2 4','#68352385',1.75);
        });
    }

    // The bounds include every pose. Each scene keeps a single uniform scale
    // for the entire action. Extra space belongs to the paper, sea or sky.
    const scenes=[
        [p=>swing(p,true),29,1,744,423],
        [swimmer,88,10,760,455],
        [knock,128,-29,778,449,[183,20,775,435]],
        [thought,76,-3,719,498,[80,-4,630,497]],
        [hug,-3,4,762,471],
        [invite,14,-25,765,439,[16,32,645,440]],
        [climb,31,15,743,460],
        [p=>swing(p,false),19,1,782,435,[26,1,744,433]],
        [lookUp,-43,0,841,469,[84,0,698,468]],
        [horse,36,-20,757,464,[31,4,696,464]],
        [lunch,133,-56,663,445],
        [full,109,6,664,411],
        [p=>night(p,false),55,1,751,437],
        [morning,18,36,823,496,[190,80,835,505]],
        [boop,-47,4,887,437,[-46,56,714,445]],
        [better,92,-28,726,460],
        [hooray,5,7,766,460],
        [gift,-10,32,862,437,[-4,79,849,440]],
        [party,-32,10,878,502],
        [squirrel,23,-10,773,453,[77,-13,724,451]],
        [p=>night(p,true),55,1,751,437]
    ];
    let plate, subject, outline, ground, backdropKey, last;
    function draw(target,w,ph,page,st) {
        const n=page.number, scene=scenes[n], h=st.h||ph;
        simple=NSS.Settings.cvi();
        const large=NSS.Settings.characterScale()>1;
        const edge=simple&&!NSS.Settings.is('outline','off')?(NSS.Settings.option('outline').color||'#ffe633'):null;
        const p=st.cover?0:sat(st.p||0);
        let right=Math.min(st.pictureW||w,w),top=0;
        for(const r of st.controls||[]) {
            if(r.left>=right||r.right<=0)continue;
            if(w/ph<1.32 && ph>r.bottom*2.5)top=Math.max(top,r.bottom+4);
            else if(w/ph<2.18||r.left<w*.8)right=Math.min(right,Math.max(w*.53,r.left-6));
        }
        const ratio=Math.min(target.getTransform().a||1,Math.max(1,2050/Math.max(w,h)));
        const key=[n,w,ph,h,right,top,ratio,simple,large,edge,!!st.cover,document.fonts.status].join('|');
        const stamp=key+'|'+p;
        if(last!==stamp){
            const W=Math.max(1,Math.round(w*ratio)),H=Math.max(1,Math.round(h*ratio));
            const box=st.cover&&n===0?[184,53,734,429]:simple&&scene[5]?scene[5]:scene.slice(1,5);
            const [x0,y0,x1,y1]=box;
            const pad=Math.min(right,ph-top)*(st.cover ? 0.014:simple ? 0.045:.027);
            const k=Math.max(.01,Math.min((right-2*pad)/(x1-x0),(ph-top-2*pad)/(y1-y0)))*
                (simple&&!large&&!st.cover ? 0.84:1);
            const tx=(right-(x1+x0)*k)/2,ty=(top+ph-(y1+y0)*k)/2;
            const left=-tx/k,high=-ty/k,limit=(w-tx)/k,low=(h-ty)/k;
            plate=canvas(plate,W,H);const dest=plate.getContext('2d');
            c=dest;if(!marks)patterns();
            if(simple)rect(0,0,W,H,'#000');
            else {
                if(backdropKey!==key){
                    ground=canvas(ground,W,H);c=ground.getContext('2d');
                    c.save();c.scale(ratio,ratio);c.translate(tx,ty);c.scale(k,k);
                    backdrop(n,[left-2,high-2,limit+2,low+2]);
                    c.restore();
                    c.globalAlpha=.55;c.fillStyle=paper;c.fillRect(0,0,W,H);c.globalAlpha=1;
                    backdropKey=key;
                }
                dest.drawImage(ground,0,0);
            }
            subject=canvas(subject,W,Math.min(H,Math.ceil(ph*ratio)));
            c=subject.getContext('2d');
            c.save();c.scale(ratio,ratio);c.translate(tx,ty);c.scale(k,k);
            // The upper ropes continue to the top of the page.
            if(n===0||n===7) {
                const a=-(n===0 ? 0.318:.34)*cos(tau*(n===0?2:3)*p);
                at(314,-42,1,a,()=>{
                    for(const u of [-84,77])line('M'+u+' '+(high-300)+' V-124','#754829',7);
                });
            }
            scene[0](p);
            c.restore();
            if(!simple) {
                c.globalCompositeOperation='source-atop';c.fillStyle=paper;
                c.fillRect(0,0,W,subject.height);c.globalCompositeOperation='source-over';
            }
            if(edge){
                outline=canvas(outline,W,subject.height);
                const pen=outline.getContext('2d'),r=Math.max(1.4,Math.min(right,ph-top)*.008*ratio);
                for(let j=0;j<12;j++)pen.drawImage(subject,cos(tau*j/12)*r,sin(tau*j/12)*r);
                pen.globalCompositeOperation='source-in';pen.fillStyle=edge;pen.fillRect(0,0,W,subject.height);
                dest.drawImage(outline,0,0);
            }
            dest.drawImage(subject,0,0);
            last=stamp;
        }
        target.drawImage(plate,0,0,w,h);
        return {s:1};
    }
    return {draw};
})();

NSS.registerStory({
    folder: 'come-stay-with-me',
    title: 'Come Stay With Me',
    availableOn: '2026-12-22',
    description: 'Toby Turtle is spending the night with Bella Bunny. What will the two friends discover between playtime and bedtime?',
    storyType: 'adapted',
    readingTag: 'Short passages',
    tags: ['Friendship', 'Animals', 'Sound Effects'],
    requireFreshTurn: true,
    credits: {
        "text": "By Nasrin Siege • Art by Subi Bosa • Design by Job Mubinya • Edited by Nabeela Kalla. © Book Dash, 2019. NARBE LLC adapted the text and artwork and added switch animations and sound effects. Created to expand access to stories for people who use switches and support a wider range of accessibility needs.",
        "links": [
            {
                "label": "Book Dash",
                "url": "https://bookdash.org/books/come-stay-with-me/"
            },
            {
                "label": "StoryWeaver",
                "url": "https://storyweaver.org.in/stories/109714-come-stay-with-me"
            },
            {
                "label": "CC BY 4.0",
                "url": "https://creativecommons.org/licenses/by/4.0/"
            },
            {
                "label": "Disclaimer",
                "url": "https://storyweaver.org.in/terms_and_conditions"
            }
        ]
    },
    // Use the shared reader's existing silent animation clocks. Each file
    // contains the full cue sequence, so a page change stops it in one go.
    pages: [
        ["swing", "bookopen","Come Stay With Me"],
        ["bubbles", "proudjump","This is Toby Turtle. He loves to swim. Splish, splash!"],
        ["tree-door", "bookopen","This is Toby's best friend, Bella Bunny. She lives in a big, tall tree.","Knock, knock! Are you home, Bella?"],
        ["thought", "canesweep","Uh-oh! Grandma Turtle hurt her shell. Poor Grandma!"],
        ["hug", "proudjump","Mom says, \"Dad and I need to help Grandma.","Would you like to stay with Bella?\""],
        ["two-hops", "canesweep","After a hug, Bella asks, \"Want to play and have a sleepover?\"","Toby says, \"Yes!\""],
        ["shore", "bookopen","Toby climbs out of the water. Up, up, up!","\"Let's play, Bella!\""],
        ["three-swings", "beachwalk","First, they swing. Higher, Bella, higher! Whee!"],
        ["flutter", "beachwalk","Next, they look up at the sky. What will they see?"],
        ["clip-clop", "canesweep","Then, they ride a log. Giddy up, horsey!","Bumpity, bumpity, bump!"],
        ["munch", "bookopen","All that playing made them hungry. Yummy berries!","Munch, munch, munch!"],
        ["burps", "proudjump","Oh no! They ate too many berries. Burp! Excuse me!"],
        ["lullaby", "beachwalk","The stars are out. It's time for bed.","Good night, Toby. Good night, Bella."],
        ["return", "beachwalk","Good morning! Look who's back! It's Mom, Dad, and Grandma!"],
        ["boop", "proudjump","\"Grandma! I missed you!\" says Toby. Nose to nose. Boop!"],
        ["bandage", "canesweep","\"I feel all better now!\" says Grandma.","\"Look at my big bandage!\""],
        ["hooray", "canesweep","\"We fixed her shell,\" says Mom. Hip, hip, hooray!"],
        ["toots", "bookopen","Grandma has a surprise for Toby. It's her special flute!","Toot, toot!"],
        ["dance", "beachwalk","Toby plays a happy song. Everybody dance!"],
        ["squeaks", "canesweep","Look! Squirrel is dancing too! Wiggle, wiggle, wiggle!"],
        ["star", "bookopen","The End. Good night, friends!"]
    ].map(([sound, action, ...parts]) => ({
        action, actionSound: 'sounds/' + sound + '.wav',
        ...(parts.length > 1 ? {textParts: parts} : {text: parts[0]})
    }))
});

