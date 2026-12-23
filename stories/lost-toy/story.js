/** Lost Toy. Scene coordinates are independent of screen size and elapsed wall time.
 * Each picture is a function of the reader's progress, so pausing freezes even a
 * mid-stride foot. Both looks share the same poses, contacts and timing.
 */
NSS.LostToy = (() => {
    'use strict';
    const PI = Math.PI, TAU = 2 * PI, sin = Math.sin, cos = Math.cos;
    const clamp = t => Math.max(0, Math.min(1, t));
    const mix = (a, b, t) => a + (b - a) * t;
    const phase = (t, a, b) => clamp((t - a) / (b - a));
    const ease = t => (3 - 2 * t) * t * t;
    const cue = (t, a, b) => ease(phase(t, a, b));
    const arc = t => 4 * t * (1 - t);
    const ink = '#302538', paper = '#fff9e6', berry = '#e84238', jade = '#007978';
    let c, simple;
    function at(x, y, s, tilt, paint, flip = false) {
        c.save(); c.translate(x, y); c.rotate(tilt); c.scale(flip ? -s : s, s);
        paint(); c.restore();
    }
    function paintShape(shape, fill, stroke, width) {
        if (fill) { c.fillStyle = fill; c.fill(shape); }
        if (stroke && width) { c.strokeStyle = stroke; c.lineWidth = width; c.stroke(shape); }
    }
    function path(d, fill, stroke = ink, width = 3) { paintShape(new Path2D(d), fill, stroke, width); }
    function line(d, color = ink, width = 3) { path(d, null, color, width); }
    function dot(x, y, w, h, fill, stroke, width = 3, a = 0) {
        const p = new Path2D(); p.ellipse(x, y, w, h, a, 0, TAU);
        paintShape(p, fill, stroke, width);
    }
    function box(x, y, w, h, r, fill, stroke = ink, width = 3) {
        const p = new Path2D(); p.roundRect(x, y, w, h, r);
        paintShape(p, fill, stroke, width);
    }
    function thread(d, color, width, edge = 3) {
        line(d, ink, width + 2 * edge); line(d, color, width);
    }
    function shadow(x, y, w, h = 14) {
        if (!simple) dot(x, y, w, h, 'rgba(97,49,53,.19)');
    }
    function heart(x, y, s, angle = 0) {
        at(x, y, s, angle, () => {
            path('M0 23 C-7 16 -34 -1 -22 -16 Q-11 -28 0 -11 Q10 -29 23 -16 C34 -2 10 17 0 23Z', simple ? '#fe3762' : '#f04a52', '#9c2944', 2.4);
            line('M-16 -9 Q-14 -14 -10 -13', '#ffbac1', 4);
        });
    }
    function sparks(x, y, s, angle, color = '#f54133') {
        at(x, y, s, angle, () => {
            line('M-21 -4 L-37 -22 M0 -10 L1 -41 M21 -4 L39 -24', simple ? '#fff' : color, 7);
        });
    }
    function orange(x, y, r, a = 0, leaf = true) {
        at(x, y, r / 50, a, () => {
            path('M-47 9 C-54 -19 -34 -49 -5 -47 C29 -51 53 -27 49 6 C47 36 22 52 -6 49 Q-40 45 -47 9Z', '#ff9323', '#9f4021', 3);
            path('M-43 17 Q-15 50 23 20 Q42 6 44 -12 Q55 19 25 39 Q-17 64 -43 17', '#f26621', null);
            line('M-30 -14 Q-25 -27 -12 -29', '#ffd475', 7);
            for (const [a,b] of [[12,21],[20,14],[25,23],[9,30],[-5,21]]) dot(a,b,1.8,2.3,'#b54816');
            if (leaf) {
                line('M0 -40 Q-4 -47 -1 -54', '#543b28', 4);
                path('M-1 -47 Q11 -70 38 -58 Q26 -36 -1 -47Z', '#37a570', '#15564c', 2);
                line('M0 -47 L23 -54', '#185d50', 2);
            } else line('M-6 -40 L1 -37 L7 -42', '#934e27', 3);
        });
    }

    // The plush is always drawn around its belly. Neck, legs, tail and cap
    // react to the landing at slightly different points in the motion.
    function toy(x, y, s, tilt = 0, stride = 0, nod = 0, flip = false, reach = 0, motion = {}) {
        at(x, y, s, tilt, () => {
            const fur = '#ffa332', spot = '#8f3e2e', seam = '#76332a';
            at(-38, -1, 1, stride * .29 - 1.57*(motion.tuck||0), () => {
                line('M0 0 Q-31 2 -33 -25', seam, 5);
                path('M-33 -18 Q-49 -27 -38 -40 Q-21 -32 -33 -18Z', spot, ink, 2);
            });
            function hoof(a,b,bend,far) {
                if(motion.gait) {
                    const offset=(a>0?.5:0)+(far?.5:0);
                    const [x,y]=step(motion.d,82,offset,motion.gait);
                    bend=-Math.asin(x/42)+(a>0?-.1:.1);
                    b+=motion.bob+y+42*(1-cos(bend));
                }
                at(a,b,1,bend,()=>{
                    box(-10,-7,20,49,10,far ? '#dc6a24' : fur,ink,3.3);
                    path('M-10 27 Q-2 23 10 27 L10 35 Q9 47 -6 42 Q-11 39 -10 27Z',spot,ink,2.5);
                });
            }
            hoof(-23,8,stride*.58+.1,true);
            hoof(27,6,-stride*.63-.13-reach*.8,true);
            path('M-39 -18 Q-27 -32 8 -26 Q34 -24 38 -7 Q46 22 17 25 L-26 24 Q-54 18 -39 -18Z',fur,ink,4);
            path('M-35 8 Q-9 25 29 7 Q28 24 -5 23 Q-30 25 -35 8Z','#f27c26',null);
            at(20,-12,1,nod*.48,()=>{
                path('M-7 -13 Q-30 -15 -19 -27 Q-37 -33 -20 -44 Q-35 -57 -17 -62 Q-26 -75 -9 -82 L8 -77 L10 -12Z',spot,ink,3);
                path('M-15 -7 L-11 -78 Q5 -91 21 -76 L16 9',fur,ink,3.8);
                path('M-8 -58 L5 -60 L8 -50 L1 -43 L-9 -46Z M15 -36 L8 -38 L2 -26 L14 -22Z M-9 -23 L-1 -18 L-4 -9 L-12 -12Z',spot,null);
                at(5,-84,1,nod*.69,()=>{
                    path('M-16 -8 Q-53 -14 -48 -37 Q-19 -39 -10 -19Z',fur,ink,3.4);
                    line('M-39 -31 L-23 -20','#cf5e35',5);
                    path('M-21 -13 Q-17 -38 12 -32 Q29 -31 38 -19 L56 -9 Q70 22 39 30 Q14 35 -10 17 Q-25 4 -21 -13Z',fur,ink,3.8);
                    path('M29 -8 Q63 -21 67 6 C69 27 49 36 31 29 Q12 23 17 6 Q19 -3 29 -8Z','#ffdf92',ink,3);
                    dot(48,0,3,4,seam);dot(57,4,2.4,3.1,seam);
                    line('M34 17 Q43 24 52 17',seam,3);
                    dot(6,-6,6,8,ink);dot(7,-9,2.1,2.4,'white');
                    dot(0,8,8,5,'#f27545');
                    // Soft teal baseball cap, brim and little felt horns.
                    at(-1,-27,1,-.18+nod*.22,()=>{
                        for(const k of [-11,8]){
                            thread('M'+k+' -6 l-3 -23',fur,6,2);
                            dot(k-3,-29,6,6,spot,ink,2);
                        }
                        path('M-26 3 Q-24 -21 -3 -21 Q20 -22 25 5 Q-3 0 -26 3Z','#18a7a0',ink,3);
                        line('M-2 -18 Q-11 -12 -11 1','#86e6cf',3);
                        path('M-5 1 Q29 -1 44 8 Q37 17 -6 7Z','#1b747b',ink,3);
                        dot(-1,-22,5,4,'#f64338',ink,2);
                    });
                });
            });
            path('M-32 -13 L-22 -22 L-12 -18 L-14 -8 L-27 -5Z M-9 -1 L1 -10 L11 -4 L8 9 L-6 10Z',spot,null);
            hoof(-26,10,-stride*.65+.1,false);
            hoof(25,9,stride*.55-.12-reach*1.05,false);
            if (!simple) {
                c.setLineDash([3,5]); line('M-35 3 Q-20 9 -11 13',seam,1.8); c.setLineDash([]);
            }
        }, flip);
    }

    // A foot stays put for the supporting half of a stride. The sketched
    // shoes, wrists and paws move with their respective joints.
    function step(distance, length, offset, strength) {
        const f = ((distance / length + offset) % 1 + 1) % 1;
        const t = clamp((f - .5) * 2);
        return [(f < .5 ? .25 - f : ease(t) * .5 - .25) * length * strength,
            -sin(PI * t) * length * .13 * strength];
    }
    function dog(x,y,s,options={}) {
        const {distance=0,gait=0,surprise=0,look=0,wag=0,rider=false}=options;
        const white='#fffdf4', dark='#293242', bob=-(sin(distance/125*TAU)**2)*5*gait;
        at(x,y,s,0,()=>{
            shadow(-8,1,169);
            at(0,bob,1,0,()=>{
                // Trace from the back edge of a leg, around the paw and
                // back up its front edge. The nearer legs share the tummy
                // and chest outline, so there is no joint across the fur.
                function paw(root,phase,front) {
                    const [dx,dy]=step(distance,125,phase,gait);
                    const x=root+dx, y=dy-bob, heel=x+dx*-.2+(front?-2:-12);
                    return {
                        x,y,
                        edge:' Q'+heel+' '+(y-42)+' '+(x-14)+' '+(y-15)+
                            ' q-4 15 8 15 h33 c15 0 7 -22 -12 -23'+
                            ' Q'+(heel+19)+' '+(y-45)+' '+(root+17+dx*.35)+' -76',
                    };
                }
                const hind=paw(-110,0,false), fore=paw(78,.5,true);
                const rear=paw(-59,.54,false), far=paw(118,.04,true);
                path('M-79 -103 L-75 -65'+rear.edge+' L-40 -120Z M95 -142 L100 -67'+far.edge+' L136 -150Z','#c5d6de',ink,4);
                at(-118,-142,1,wag*.43,()=>{
                    path('M12 13 C-67 -4 -108 -100 -67 -106 C-32 -114 -64 -63 -9 -29 L18 -22Z',white,ink,4);
                    path('M-74 -58 Q-98 -99 -67 -104 Q-53 -108 -52 -92 L-54 -69Z',dark,null);
                });
                path('M-139 -145 C-122 -196 -57 -171 -4 -177 Q60 -175 76 -231 L143 -207 '+
                    'Q135 -175 148 -139 Q159 -82 105 -72 L96 -76 '+
                    'Q96 -54 '+(fore.x+14)+' '+(fore.y-23)+
                    ' c19 1 27 23 12 23 h-33 q-12 0 -8 -15 '+
                    'Q'+(fore.x-9)+' -37 57 -81 C18 -99 -12 -73 -65 -76 '+
                    'C-74 -49 '+(hind.x+14)+' -59 '+(hind.x+15)+' '+(hind.y-23)+
                    ' c19 1 27 23 12 23 h-33 q-12 0 -8 -15 '+
                    'Q'+(hind.x-11)+' -32 '+(-133+(hind.x+110)*.45)+' -46 C-139 -66 -166 -98 -139 -145Z',white,ink,4.5);
                for(const {x,y} of [rear,far,hind,fore]) {
                    line('M'+(x+10)+' '+(y-1)+' q1 -7 -4 -9 m15 9 q1 -6 -4 -9',ink,2.5);
                }
                path('M-135 -148 C-122 -176 -97 -179 -66 -176 Q-45 -170 -52 -145 Q-58 -116 -92 -116 Q-122 -113 -135 -148Z M-7 -104 Q-19 -125 3 -136 Q22 -143 26 -120 Q26 -96 6 -97Z',dark,null);
                dot(43,-151,8,9,dark); dot(-24,-148,8,6,dark);
                line('M-65 -76 Q-54 -88 -59 -103 M57 -81 Q53 -90 56 -102 M96 -76 Q96 -86 99 -92',ink,3.4);
                path('M66 -204 Q101 -182 143 -189 L144 -166 Q98 -157 57 -187Z',berry,ink,4);
                dot(129,-164,11,13,'#ffcb38',ink,3);
                if (rider) toy(-14,-207,1.02,-.16,gait*.25*cos(distance/19),.08*cos(distance/18),false,.55);
                at(114,-226,1,-look*.25,()=>{
                    // The far ear rises from behind the head. The near one
                    // swings out past the back of the head, clear of both eyes.
                    const alert=cue(surprise,.02,.91);
                    if(alert>0) {
                        at(14,-46-64*alert,1,.26*alert,()=>{
                            path('M-21 38 C-26 8 -23 -36 1 -37 C25 -38 22 2 12 39Z',dark,ink,4);
                            line('M-11 -11 Q-9 -24 -3 -25','#505b70',5);
                        });
                    }
                    path('M-59 -35 Q-40 -101 20 -84 Q58 -76 73 -36 Q78 -22 111 -28 C161 -37 145 32 116 47 Q89 72 39 54 Q-34 46 -56 4Z',white,ink,4.5);
                    if (surprise < .75) path('M27 16 Q65 32 109 12 Q93 62 57 53 Q39 51 27 16Z',ink,ink,3);
                    else dot(66,36,11,14,ink);
                    if(surprise < .75) {
                        path('M62 37 Q83 28 95 31 C99 40 102 73 81 77 Q59 80 62 37Z','#fa7169',ink,3);
                        line('M79 41 L81 58','#b64146',3);
                    }
                    path('M116 -33 C153 -44 153 -1 132 3 Q106 -3 108 -25Z',dark,ink,3);
                    dot(122,-25,7,4,'#7e899b');
                    at(-41,-54,1,-.12+2.67*alert+.09*wag,()=>{
                        path('M9 1 C-3 -28 -36 -20 -43 15 Q-50 72 -23 75 Q8 79 9 1Z',dark,ink,4);
                        line('M-31 12 Q-38 31 -31 44','#505b70',5);
                    });
                    for (const k of [5,51]) {
                        dot(k,-26,11+surprise*4,15+surprise*5,'#fff',ink,3);
                        dot(k+3,-25-6*look,7+surprise,10,ink);
                        dot(k+5,-29-6*look,2.4,3,'white');
                        at(k,-51-surprise*10,1,0,()=>line('M-9 2 Q-1 -6 8 -2',ink,4));
                    }
                    dot(3,6,13,8,'#ffac85');
                    for (const [a,b] of [[89,1],[98,5],[95,-6]]) dot(a,b,2,2,ink);
                });
            });
        });
    }

    const people = {
        boy: {skin:'#a95534', shade:'#713627', hair:'#2a2030', coat:'#ffbf1c', trim:'#e17b19', pants:'#216294', shoe:'#e54034'},
        mom: {skin:'#8b432f', shade:'#633024', hair:'#281f30', coat:'#13a79c', trim:'#086d71', pants:'#233b66', shoe:'#fff3db'},
        dad: {skin:'#743a2b', shade:'#522632', hair:'#282032', coat:'#345699', trim:'#203c71', pants:'#335368', shoe:'#98452d'}
    };
    function hairPuff(x,y,r,hair) {
        dot(x,y,r,r,hair);
        for (let i=0; i<11; i++) {
            const a=i*TAU/11, k=r*(.31+.07*sin(11*i));
            dot(x+cos(a)*r*.83,y+sin(a)*r*.83,k,k,hair);
        }
    }
    function face(who,x,y,angle,mood,look,blink = 0,cry = 0) {
        const {skin,hair,shade} = people[who];
        const child = who === 'boy', mum = who === 'mom';
        const sad = mood === 'sad', happy = mood === 'happy';
        at(x,y,child ? 1 : .86,angle,()=>{
            if (mum) {
                hairPuff(-27,-74,42,hair);
                line('M-53 -64 Q-37 -78 -14 -68','#fda42c',9);
            }
            dot(0,-15,69,68,hair,ink,3);
            for (const j of [-1,1]) {
                dot(j*64,11,15,19,skin,ink,3); dot(j*67,13,7,10,shade);
                if(mum) dot(j*69,33,6,9,'#ffca3e',ink,2);
            }
            path('M-64 -11 Q-68 -66 0 -65 Q64 -66 65 -3 Q76 69 2 72 Q-71 69 -64 -11Z',skin,ink,3.5);
            path('M-61 11 Q-54 61 12 64 Q-57 76 -61 11Z',shade,null);
            if (child) {
                for (let i=0;i<9;i++) {
                    const t=(i/8)*PI;
                    hairPuff(cos(t)*54, -26-37*sin(t)+sin(21*i)*4, 18+sin(16*i)*3, hair);
                }
                hairPuff(-7,-79,16,hair);
                for (const [a,b] of [[-51,-53],[-24,-68],[16,-71],[43,-53],[-4,-47]]) {
                    at(a,b,1,0,()=>line('M-7 3 Q-6 -5 2 -5 Q8 -5 8 0','#483145',3));
                }
            } else if(who==='dad') {
                path('M-65 -30 Q-73 -91 -20 -98 Q61 -114 67 -33Z',berry,ink,3.5);
                box(-70,-53,140,31,12,'#fb5838',ink,3);
                for(let i=-55;i<=52;i+=14) line('M'+i+' -46 l-1 16','#c03532',3);
                box(31,-49,21,19,3,paper,null);line('M36 -36 l6 -9 6 9',jade,2.5);
                path('M-63 -1 Q-44 40 -30 32 Q-4 15 27 30 Q48 46 63 4 Q66 72 6 80 Q-63 80 -63 -1Z',hair,null);
            } else {
                path('M-68 5 Q-80 -76 -8 -82 Q68 -85 66 6 Q49 -2 34 -42 Q-5 -12 -54 -20 L-61 11Z', hair,null);
                if(mum) {
                    line('M-60 -25 Q-28 -71 51 -50','#ffbb28',7);
                    for(let i=0;i<5;i++)dot(-48+19*i,-37-sin(i*.64)*15,2,2,paper);
                }
            }
            at(look*10,4,1,0,()=>{
                for(const j of [-1,1]){
                    const ex=j*26;
                    dot(ex*1.48,20,12,7,child ? '#d56847' : '#b95741');
                    at(ex,0,1,0,()=>{
                        if(blink>.7 || mood==='hug' || (sad&&cry>.15)) {
                            line(sad?'M-12 0 L2 4 L11 -2':'M-11 1 Q-2 12 10 1',ink,4.5);
                        } else {
                            dot(0,0,child?10:8,child?13:11,paper,ink,2.3);
                            dot(look*3,0,child?7:6,child?10:9,'#241c2b');
                            dot(look*3+2,-4,2.6,3,'#fff');
                        }
                        at(0,-19-(sad?2:0),1,sad ? j*.40 : j*.07,()=>line('M-10 1 Q1 -5 10 0',hair,4));
                        if (cry>0) {
                            for(let k=0;k<3;k++){
                                const f=clamp(cry*3.4-k);
                                if (f<=0 || f>=1) continue;
                                at(j*f*9,6+f*69,1.26*Math.min(1,6*f,6*(1-f)),0,()=>{
                                    path('M0 -9 C-2 -4 -14 8 -5 13 C5 20 14 9 0 -9Z','#66e8ff','#17678a',1.6);
                                    dot(-2,7,2.4,3.6,'white');
                                });
                            }
                        }
                    });
                }
                line('M-4 15 q3 5 9 0',shade,3);
                if (sad && cry>.13) {
                    path('M-22 44 Q-19 20 0 21 Q20 20 22 45 Q19 54 0 50 Q-20 53 -22 44Z',ink,ink,2);
                    path('M-15 46 Q0 32 16 46 Q2 52 -15 46Z','#fc8c83',null);
                } else if (happy) {
                    path('M-23 28 Q-3 35 24 26 Q21 54 0 54 Q-17 53 -23 28Z',ink,ink,3);
                    path('M-19 30 Q-2 36 20 29 Q18 41 4 40 Q-14 42 -19 30Z',paper,null);
                    path('M-10 49 Q-3 42 11 47 Q2 54 -10 49','#ff9287',null);
                } else line(sad ? 'M-13 40 Q0 27 13 40' : 'M-14 32 Q-1 46 15 31',who==='dad'?paper:ink,4);
            });
        });
    }

    // One outline runs from shoulder to wrist (or hip to ankle). Round the
    // outside of the bend and taper the inside, even when the elbow folds up.
    function garment(a,b,d,r0,r1,r2,fill,shade) {
        const angle=(p,q)=>Math.atan2(q[1]-p[1],q[0]-p[0]);
        const u=angle(a,b), v=angle(b,d), turn=Math.atan2(sin(v-u),cos(v-u));
        const edge=(p,dir,r)=>[p[0]-sin(dir)*r,p[1]+cos(dir)*r];
        const mid=(p,q,t)=>[mix(p[0],q[0],t),mix(p[1],q[1],t)];
        // In a tight fold the forearm passes in front of the upper arm.
        // Keep the inner seam out of the overlapping fabric.
        if(Math.abs(turn)>2.28) {
            const fold=new Path2D();
            fold.arc(...a,r0,u-PI/2,u-PI*1.5,true);
            fold.arc(...b,r1,u+PI/2,u-PI/2,true);
            fold.closePath();
            const front=new Path2D();
            front.arc(...b,r1,v-PI/2,v-PI*1.5,true);
            front.lineTo(...edge(d,v,r2));
            front.lineTo(...edge(d,v,-r2));
            front.closePath();
            paintShape(fold,fill,ink,3.3);
            paintShape(front,null,ink,3.3);
            c.fill(fold);
            paintShape(front,fill,null,0);
            return;
        }
        const shape=new Path2D();
        shape.moveTo(...edge(a,u,r0));
        function side(k,first,last,from,to,ra,rb) {
            const start=edge(first,from,k*ra), end=edge(last,to,k*rb);
            if(k*turn<0) {
                shape.arc(...b,r1,from+k*PI/2,to+k*PI/2,true);
            } else {
                const corner=edge(b,u+turn/2,k*r1/Math.max(.67,cos(turn/2)));
                shape.lineTo(...mid(start,corner,.78));
                shape.quadraticCurveTo(...corner,...mid(corner,end,.22));
            }
            shape.lineTo(...end);
        }
        side(1,a,d,u,v,r0,r2);
        shape.lineTo(...edge(d,v,-r2));
        side(-1,d,a,v,u,r2,r0);
        shape.arc(...a,r0,u-PI/2,u-PI*1.5,true);
        paintShape(shape,fill,ink,3.3);
        c.save(); c.clip(shape);
        c.translate(2,-5); c.strokeStyle=shade; c.lineWidth=9; c.stroke(shape);
        c.restore();
        if(Math.abs(turn)>.45) {
            const k=Math.sign(turn);
            const crease=new Path2D();
            crease.moveTo(...edge(b,u+turn*.5,k*r1*.32));
            crease.lineTo(...edge(b,u+turn*.68,k*r1*.9));
            paintShape(crease,null,shade,2.6);
        }
    }

    // Hands are drawn wrist first in the cuff's frame. The four fingertips
    // have different lengths, with the thumb lower on the side of the palm.
    function hand(who,pose) {
        const {skin,shade}=people[who];
        const child=who==='boy';
        const wave=typeof pose==='number';
        const hold=pose==='hold', cheek=pose==='cheek';
        const s=wave?pose:cheek?.24:pose==='shoulder'?.14:0;
        const turn=pose==='shoulder'?.53:pose==='knee'?-.32:cheek?.22:0;
        c.save();
        c.beginPath(); c.rect(-40,-1,80,60); c.clip();
        at(0,0,child?.84:1,turn,()=>{
            const fingers=new Path2D();
            fingers.moveTo(-10,-7);
            fingers.bezierCurveTo(-10,4,-17,6,-21-5*s,15+4*s);
            fingers.bezierCurveTo(-24-5*s,21+3*s,-18-4*s,24+4*s,-14-3*s,18+3*s);
            // As Dad waves, keep a broad palm below the fingers. The
            // thumb web and the inside edge of the index move apart.
            const dadWave=who==='dad'&&wave;
            if(dadWave) fingers.lineTo(-12-4*s,16+3*s);
            else fingers.lineTo(-12,16);
            const tips=[[-10-6*s,34+8*s],[-2-2*s,38+10*s],[6+4*s,35+9*s],[13+9*s,29+7*s]];
            const gaps=dadWave
                ? [[-6-s,30-6*s],[2,31-6*s],[10,26-5*s]]
                : [[-6-3*s,30-10*s],[2,31-10*s],[10+4*s,26-8*s]];
            for(let i=0;i<4;i++){
                const [x,y]=tips[i];
                const r=i===3?3.4:4;
                fingers.lineTo(x-r,y-4);
                fingers.bezierCurveTo(x-r,y+1,x+r,y+1,x+r,y-4);
                if(i<3) fingers.lineTo(...gaps[i]);
            }
            fingers.bezierCurveTo(17+s*3,13,11,9,10,-7);
            fingers.closePath();
            c.save();
            if(hold) c.scale(1,.82);
            paintShape(fingers,skin,ink,2.35);
            const crease=dadWave?1-s:1;
            if(crease>0) gaps.forEach(([x,y],i)=>{
                at(x,y,crease,0,()=>line('M0 0 q0 -4 '+(-1-i*.5)+' '+(-10+7*s),ink,1.8));
            });
            line('M-12 16 q2 -5 5 -6',shade,2);
            c.restore();
        },wave||cheek||pose==='shoulder');
        c.restore();
    }
    // The jacket and sleeve share an open edge from collar to armpit.
    // Tailor each side in the torso's frame so the shoulders follow a lean.
    const smallCoat={collar:[23,-89],pit:[43,-44],shoulder:[49,-65],elbow:13,cuff:11.5};
    const largeCoat={collar:[27,-162],pit:[52,-100],shoulder:[60,-130],elbow:16,cuff:14};

    function sleeve(who,side,tilt,elbow,palm,pose='rest',between) {
        const child=who==='boy', {coat,trim}=people[who];
        const {collar,pit,shoulder,elbow:r,cuff}=child?smallCoat:largeCoat;
        // Keep hands on their targets as the shoulders follow the torso.
        // Work in the right sleeve's frame for either side of the coat.
        const local=([x,y])=>[side*(x*cos(tilt)+y*sin(tilt)),y*cos(tilt)-x*sin(tilt)];
        const [ex,ey]=local(elbow), [px,py]=local(palm);
        // When the boy turns toward the pavement we see the side of his
        // jacket. Bring the underarm across the shirt as the arm reaches.
        const lean=pose.lean||0;
        const root=[mix(shoulder[0],28,lean),shoulder[1]];
        const insideSeam=[mix(pit[0],6,lean),mix(pit[1],-66,lean)];
        const upper=Math.atan2(ey-root[1],ex-root[0]);
        const lower=Math.atan2(py-ey,px-ex);
        const wx=px-(child?12:14)*cos(lower), wy=py-(child?12:14)*sin(lower);
        const length=Math.hypot(ex-root[0],ey-root[1]);
        const outside=upper-PI/2, inside=upper+PI/2;
        const top=new Path2D();
        top.moveTo(...collar);
        top.bezierCurveTo(collar[0]+r*2.35,collar[1]+6,
            ex+r*sin(upper)-length*.66*cos(upper),ey-r*cos(upper)-length*.66*sin(upper),
            ex+r*sin(upper),ey-r*cos(upper));
        top.arc(ex,ey,r,outside,inside);
        top.quadraticCurveTo(ex-r*sin(upper)-length*.40*cos(upper),
            ey+r*cos(upper)-length*.40*sin(upper),...insideSeam);

        const bottom=new Path2D();
        bottom.arc(ex,ey,r,lower+PI/2,lower+PI*1.5);
        bottom.lineTo(wx+cuff*sin(lower),wy-cuff*cos(lower));
        bottom.lineTo(wx-cuff*sin(lower),wy+cuff*cos(lower));
        bottom.closePath();
        const paint=fn=>at(0,0,1,tilt,fn,side<0);
        paint(()=>paintShape(top,coat,ink,3.4));
        if(between) between();
        paint(()=>{
            // The two sleeve edges share a curved elbow. Remove only the
            // outline under the overlap, including when the arm doubles back.
            paintShape(bottom,null,ink,3.4);
            c.fillStyle=coat;
            if(between) {
                c.save(); c.clip(top);
                c.strokeStyle=coat; c.lineWidth=4; c.stroke(bottom);
                c.restore();
            } else c.fill(top);
            c.fill(bottom);
            const turn=Math.atan2(sin(lower-upper),cos(lower-upper));
            const len=Math.hypot(wx-ex,wy-ey);
            at(wx,wy,1,lower-PI/2,()=>{
                // Short fold on the inside of the elbow, fading into the cuff.
                if(Math.abs(turn)>.65) {
                    const k=Math.sign(turn);
                    const depth=Math.min(len*.82,5+r*1.7*(Math.abs(turn)-.65));
                    line('M'+(-k*(cuff-1))+' -5 Q'+(-k*r)+' '+(-depth*.7)+' '+(-k*(r-3))+' '+(-depth),trim,2.3);
                }
                if(typeof pose==='object') {
                    // Bend at the wrist as the palms take his weight. Keep the
                    // full hand silhouette and spread the fingers a little.
                    const frame=side*tilt+lower-PI/2;
                    const turn=side*1.03-frame;
                    c.save();
                    c.rotate(pose.plant*Math.atan2(sin(turn),cos(turn)));
                    hand(who,.18*pose.plant);
                    c.restore();
                } else if(pose!=='link') hand(who,pose);
                path('M-'+cuff+' -8 Q0 -5 '+cuff+' -8 L'+cuff+' 1 Q0 5 -'+cuff+' 1Z',trim,ink,2.1);
            });
        });
    }
    function jacket(who,tilt=0,profile=false) {
        const {coat,trim,skin}=people[who], child=who==='boy';
        const {collar:[x,y],pit:[a,b]}=child?smallCoat:largeCoat;
        at(0,0,1,tilt,()=>{
            const w=child?1:1.17, h=child?1:1.7;
            c.save(); c.scale(w,h);
            path('M-36 -83 Q-62 -111 -28 -115 L27 -115 Q60 -111 37 -82Z',trim,ink,3);
            c.restore();
            const hem='M-'+a+' '+b+' Q-'+(a+1)+' -22 -'+(w*53)+' 5 Q0 '+(16*h)+' '+(w*53)+' 5 Q'+(a+1)+' -22 '+a+' '+b;
            const neck=' Q'+(a+5)+' '+y+' '+x+' '+y+' L0 '+(y-10)+' L-'+x+' '+y+' Q-'+(a+5)+' '+y+' -'+a+' '+b;
            path(hem+neck,coat,null);
            line(profile?hem+' Q'+(a+5)+' '+y+' '+x+' '+y:hem,ink,3.2);
            c.scale(w,h);
            path('M-50 -16 Q-45 6 50 -1 L51 3 Q6 13 -50 4Z',trim,null);
            path('M-21 -95 L-15 1 L17 1 L21 -95Z',paper,ink,2);
            for(let i=0;i<5;i++)line('M'+(-18+i)+' '+(-84+18*i)+' l'+(37-i*2)+' 0',child?berry:trim,6);
            path('M-19 -96 Q0 -75 19 -96 L16 -128 L-15 -128Z',skin,ink,2.4);
            line('M-24 -91 L-17 4 M25 -91 L19 3',trim,3.1);
            path('M-42 -29 L-28 -38 L-25 -15 L-40 -10Z M29 -38 L42 -28 L41 -10 L27 -14Z',coat,trim,2.4);
            if(!simple) {
                line('M-30 -79 L-30 -63 M30 -79 L30 -63',paper,2.7);
                dot(-31,-63,3,4,trim); dot(31,-63,3,4,trim);
            }
        });
    }

    // Heel and toe sit on the same ground line. Draw the trouser hem over
    // the shoe collar so it stays tucked in when the heel lifts.
    function sneaker(who,x,y,angle=0,flip=false) {
        const {shoe}=people[who];
        at(x,y,who==='boy'?.91:1,angle,()=>{
            path('M-19 -5 Q-22 -18 -17 -39 L13 -39 L17 -25 Q21 -20 33 -17 Q44 -14 43 -5Z',shoe,ink,3.4);
            path('M-19 -9 Q10 -5 43 -10 Q46 -1 38 0 L-16 0 Q-23 0 -19 -9Z',paper,ink,2.6);
            line('M19 -23 l-8 6 M26 -19 l-7 5',who==='mom'?jade:paper,3);
            line('M-14 -20 l6 1',paper,3);
        },flip);
    }
    function leg(who,side,knee,foot,angle=0,flip=false) {
        const {pants}=people[who], child=who==='boy', r=child?18:21;
        const [x,y]=foot, hem=child?26:29;
        const ankle=[x+sin(angle)*hem,y-cos(angle)*hem];
        sneaker(who,x,y,angle,flip);
        garment([side*(child?22:26),-6],knee,ankle,r+6,r+3,r,pants,'#132b493b');
        at(...ankle,1,Math.atan2(knee[0]-ankle[0],ankle[1]-knee[1]),()=>{
            path('M-'+r+' -9 Q0 -6 '+r+' -9 L'+r+' 0 Q0 4 -'+r+' 0Z','#5686a4',ink,2.2);
        });
    }
    function stand(who) {
        const r=who==='boy'?29:36, h=who==='boy'?130:204;
        for(const k of [-1,1]) leg(who,k,[k*r,h*.41],[k*(r+4),h],0,k<0);
    }
    function walk(who,x,ground,s,o={}) {
        const {distance=0,gait=0,stepUp=0,flip=false,look=.65,mood='',left,right,carry}=o;
        const child=who==='boy', h=child?130:204, stride=child?139:175;
        const swing=cos(TAU*distance/stride)*gait;
        const rise=cue(stepUp,.52,1);
        const bob=(4*cos(2*TAU*distance/stride)-1)*gait-20*rise;
        const lean=(6+2*swing)*gait+8*stepUp;
        at(x,ground,s,0,()=>{
            shadow(0,1,78);
            at(0,-h+bob,1,0,()=>{
                for(const side of [1,-1]){
                    const [dx,dy]=step(distance,stride,side<0?0:.5,gait);
                    const lift=side===1?stepUp:0;
                    const px=side*(child?25:32)+dx+28*lift;
                    const py=h+dy-bob-84*lift-18*sin(PI*lift);
                    const kneeX=side*(child?24:29)+dx*.53-dy*.89+66*lift;
                    const kneeY=(h-30)*.47+dy*.54-58*lift;
                    leg(who,side,[kneeX,kneeY],[px,py],dy*.009*sin(TAU*distance/stride)*side-.18*sin(PI*lift));
                }
                const tilt=lean/h;
                jacket(who,tilt);
                const pose=(k,held)=>{
                    const target=k<0?left:right;
                    const to=target?[target[0],target[1]-bob]:
                        [k*79+k*swing*34+4,8-13*Math.abs(swing)];
                    let elbow;
                    if(target?.[2]) elbow=target[2];
                    else if(child) {
                        // With a parent's hand on each side, the elbows hang
                        // below the wrists. Let each bend follow the step.
                        elbow=[k*85+lean,-52+.28*(to[1]+85)];
                    } else {
                        elbow=[mix(60*k+lean,to[0],.48)+k*8-3,-67+.38*to[1]];
                    }
                    sleeve(who,k,tilt,elbow,to,target?.[3],held);
                };
                pose(1);
                pose(-1,carry);
                face(who,lean*1.5,child?-173:-235,o.tilt||0,mood,look);
            });
        },flip);
    }

    function van(x,y,s) {
        // Extra passenger bay ahead of the sliding door. The step stays
        // fixed under Dad and the wheels keep the same radius in every view.
        at(x,y,s,0,()=>{
            shadow(410,0,430,22);
            box(26,-252,769,202,27,'#16414c',ink,5);
            path('M5 -71 L4 -450 Q4 -514 61 -521 Q345 -535 613 -518 Q667 -516 689 -462 L758 -264 Q812 -253 822 -179 L825 -76 Q814 -46 752 -49 L8 -49Z','#4cc5b4',ink,5);
            path('M4 -449 Q3 -518 61 -521 Q362 -534 613 -518 Q667 -516 689 -462 L691 -455 Q339 -472 4 -449Z','#fff3cf',ink,4);
            path('M5 -221 L813 -218 L824 -131 L5 -131Z','#fff3cf',null);
            line('M7 -136 H818','#f6a422',11);
            box(24,-425,96,186,14,'#225572',ink,4);
            box(346,-425,137,186,14,'#225572',ink,4);
            box(502,-425,106,186,14,'#214c64',ink,4);
            path('M629 -423 L671 -423 L737 -240 L630 -240Z','#285671',ink,4);
            for(const u of [36,358,514,640])path('M'+u+' -410 h31 l-30 100 h-8Z','#6196a3',null);
            box(137,-449,190,398,14,'#174154',ink,6);
            box(153,-429,157,254,12,'#265771',null);
            line('M309 -404 V-122','#fbd777',8);
            box(151,-101,160,36,5,'#55818a',ink,3);
            box(135,-65,194,15,5,'#ffbd31',ink,3.5);
            box(10,-188,16,42,5,berry,ink,3);
            box(769,-203,45,38,9,'#fff298',ink,3);
            box(783,-81,49,26,8,'#244059',ink,3);
            box(518,-210,39,11,5,ink,null);
            for(const z of [83,698]) {
                dot(z,-60,60,60,'#25303f',ink,5);
                dot(z,-60,36,36,'#c6e4e4',ink,4);
                dot(z,-60,13,13,'#65798a',ink);
                for(let j=0;j<5;j++)dot(z+cos(j*TAU/5)*24,-60+sin(j*TAU/5)*24,3,3,ink);
            }
        });
    }

    function bench() {
        shadow(0,188,299);
        for(const side of [-1,1]){
            box(side*217-13,-111,25,300,7,'#14596a',ink,4);
            box(side*217-31,179,63,13,6,'#124555',ink,3);
        }
        for(let i=0;i<3;i++) {
            const y=-165+i*50;
            box(-267,y,534,44,9,'#bf622d','#703929',4);
            line('M-255 '+(y+9)+' h506','#f6a957',5);
            for(const j of [-1,1])dot(j*217,y+23,5,5,'#663832');
        }
        path('M-267 -12 L267 -12 L296 36 L-296 36Z','#feb459','#7f4227',4);
        line('M-272 10 H272','#b96933',3);
        box(-295,34,590,28,7,'#cc6636','#7e3b27',4);
    }

    function climb(p,cover) {
        // First reach over the haunch, pull up, then pad along the back.
        // The little pause at each foothold makes the climb easy to follow.
        const grab=cue(p,0,.21), pull=cue(p,.17,.49), walk=cue(p,.45,.92);
        const lean=sin(PI*pull), stride=sin(TAU*walk*2);
        const x=-183+38*grab+46*pull+85*walk;
        const y=-49-40*grab-135*pull+17*cue(walk,.64,1)-8*lean-7*Math.abs(stride);
        if(!simple && !cover) {
            orange(221,-38,38,.32); orange(285,-26,29,-.6,false);
        }
        dog(0,0,1,{look:.1+.7*cue(p,.48,.9),wag:sin(p*TAU*2)*sin(PI*p)});
        toy(x,y,.99,-.36*grab-.12*lean+.21*walk, stride*.8+lean, -.19*lean+.15*stride, false,
            grab*(1-.87*pull)+.52*walk);
        if(p>.8 && !simple) sparks(33,-384,.58*sin(PI*phase(p,.8,1)),.22);
    }
    function endTitle(text,x,y,size,scale=1) {
        if(scale<=0) return;
        at(x,y,scale,0,()=>{
            c.font='800 '+size+'px "Baloo 2", "Trebuchet MS", sans-serif';
            c.textAlign='center'; c.textBaseline='middle';
            const width=c.measureText(text).width;
            if(!simple) {
                c.lineWidth=size*.16; c.strokeStyle='#bd552d'; c.strokeText(text,0,size*.067);
                c.strokeStyle=paper; c.strokeText(text,0,0);
            }
            c.fillStyle=simple?'#fff':'#12405a'; c.fillText(text,0,0);
            if(!simple) {
                sparks(-width/2-size*.13,-size*.11,size*.007,-1.3,'#b74533');
                sparks(width/2+size*.14,-size*.11,size*.007,1.3,'#b74533');
            }
        });
    }
    // Pace the plush by distance. Each hoof stays down for the support
    // half of its step and folds up as it swings past its partner.
    function padAcross(p,from,to,s) {
        const t=cue(p,0,.96), d=(to-from)*t/s, x=mix(from,to,t);
        const gait=cue(t,0,.09)*(1-cue(t,.9,1));
        const a=TAU*d/82, bob=gait*4*sin(a)**2;
        shadow(x,1,65*s,9*s);
        toy(x,-s*(51+bob),s,.047*gait*sin(a),gait*cos(a),.10*gait*sin(a)+.13*cue(p,.75,1),false,0,{d,gait,bob});
    }

    function patterned(p) {
        const amount=sin(PI*p);
        const fruit=simple?[[-176,-343,46],[4,-345,49],[193,-341,50]]:
            [[-248,-396,48],[-115,-402,43],[23,-404,48],[163,-390,46],[274,-376,36],
             [-182,-291,31],[-37,-297,35],[99,-287,32],[213,-284,30]];
        fruit.forEach(([x,y,r],i)=>{
            const a=i*2.15;
            orange(x+amount*14*sin(a+p*TAU),y+amount*13*cos(a+p*TAU),r,
                .57*sin(a)+amount*.37*sin(a+p*TAU),i%3!==1);
        });
        padAcross(p,-204,190,1.12);
    }

    function seatedBoy() {
        // Keep the lap level on the bench. The knees turn down at its
        // front edge, with one foot swinging slightly farther forward.
        shadow(0,30,64,11);
        sneaker('boy',-36,106,.12,true);
        sneaker('boy',34,115,-.06);
        path('M-43 -19 Q-49 5 -50 24 L-54 81 Q-37 86 -20 84 L-11 36 '+
            'Q-10 33 -7 33 L8 33 Q11 33 11 37 L17 91 Q35 94 51 89 L50 28 '+
            'Q50 8 44 -19Z',people.boy.pants,ink,3.3);
        path('M-47 3 Q-20 13 45 1 L47 14 Q6 21 -47 14Z '+
            'M-22 81 L-18 37 L-24 33 L-7 33 L-12 37 L-20 81Z '+
            'M9 33 L23 33 L18 38 L19 86 L12 38Z','#144b74',null);
        path('M-53 71 Q-37 76 -18 74 L-20 84 Q-37 86 -54 81Z '+
            'M16 81 Q33 84 51 79 L51 89 Q35 94 17 91Z','#6192b1',ink,2.3);
        line('M-42 28 l11 -2 M28 28 l12 2','#498ab8',3);
    }

    function cuddle(p,benchScene) {
        if(benchScene) bench();
        const reach=benchScene?cue(p,.02,.31):1;
        const lift=benchScene?cue(p,.31,.78):1;
        const wrap=benchScene?cue(p,.49,.80):1;
        const hug=cue(p,benchScene?.72:.12,.94);
        const lean=reach*(1-lift);
        at(benchScene?70:40,benchScene?-5:0,1,0,()=>{
            if(benchScene) seatedBoy();
            else {shadow(0,130,83); stand('boy');}
            const tx=mix(-151,-48,lift)+15*hug, ty=mix(-35,-59,lift)-14*hug-24*sin(PI*lift);
            const bend=-.34*lean-.06*hug;
            const hx=168*sin(bend)+9*hug;
            const hy=-173*cos(bend)+5*hug;
            if(benchScene) shadow(-151,14,58*(1-lift),10*(1-lift));
            jacket('boy',bend);
            face('boy',hx,hy,-.32*lean-.15*hug,hug>.53?'hug':'happy',-.83);
            // Reach along the seat with one hand. Keep that elbow below
            // the toy as it rises, then bring the other hand off the knee.
            const scoop=sin(PI*lift);
            const palm=[mix(-33,tx+8-9*lift,reach)-12*sin(PI*reach),
                mix(21,ty+13+13*lift,reach)+7*sin(PI*reach)];
            const elbow=[mix(-63,-94,reach)+14*sin(PI*reach)+27*lift-4*hug+25*lift*(1-hug),
                -17+16*reach+5*scoop+5*lift-9*hug];
            sleeve('boy',-1,bend,elbow,palm,'hold',()=>{
                toy(tx,ty,.93,-.04-.25*lift+.11*hug,.12*lean,.1*hug,true,0,{tuck:1.46*cue(reach,.44,1)});
            });
            const other=[mix(35-8*lean,tx+23,wrap),mix(20,ty+3,wrap)-9*sin(PI*wrap)];
            sleeve('boy',1,bend,[mix(64-14*lean,42,wrap),mix(-19,ty+56,wrap)],other,'hold');
        });
        if(!benchScene) {
            const hearts=[[-174,-146,.96],[169,-169,1.17],[-124,-269,.62],[113,-282,.67],
                [-151,-4,.66],[162,-31,.64],[-17,-313,.58]];
            hearts.slice(0,simple?3:hearts.length).forEach(([x,y,s],i)=>{
                const a=TAU*p+i, drift=sin(p*PI);
                heart(x+23*sin(a)*drift,y-29*drift+19*cos(a)*drift,s*(1+.24*sin(a)*drift),sin(a)*.29);
            });
        }
    }

    function board(p) {
        van(48,0,1);
        const go=cue(p,0,.8), mount=cue(p,.72,.98), travel=224*go;
        const gait=cue(go,0,.09)*(1-cue(go,.9,1));
        const dad=travel+22+9*mount, boy=travel-123, mom=boy-144;
        const y=-145-10*mount-5*gait*sin(travel/22);
        const link=(x,hip,s,h)=>[(h-x)/s,y/s+hip,undefined,'link'];
        const a=boy-74, b=boy+74+4*mount;
        walk('mom',mom,0,.74,{gait,distance:travel/.74,right:link(mom,204,.74,a)});
        walk('dad',dad,0,.77,{gait,distance:travel/.77,left:link(dad,204,.77,b),stepUp:mount});
        walk('boy',boy,0,.66,{gait,distance:travel/.66,left:link(boy,130,.66,a),right:link(boy,130,.66,b),mood:'happy'});
        clasp(a,y,'mom'); clasp(b,y,'dad');
    }

    function clasp(x,y,who) {
        const adult=people[who], child=people.boy;
        at(x,y,.7,0,()=>{
            // The smaller hand wraps around the parent's fingers between cuffs.
            path('M-15 -12 L5 -19 Q16 -11 14 -2 Q12 9 2 14 Q-13 10 -15 -12Z',adult.skin,ink,2.5);
            path('M-3 15 L-10 7 Q-16 3 -13 -1 Q-10 -3 -6 0 Q-14 -6 -10 -9 Q-8 -11 -4 -8 '+
                'Q-7 -14 -2 -14 Q2 -14 4 -11 Q7 -15 11 -10 L18 4 L12 12Z',child.skin,ink,2.4);
            line('M-6 0 l4 4 M-4 -8 l6 6 M4 -11 l4 6',ink,1.7);
            path('M-14 -10 Q-17 3 -8 10 Q-2 13 -3 7 L-7 -3',adult.skin,ink,2.3);
        },who==='dad');
    }

    function kneelingMom(drawBoy) {
        at(-242,12,1,0,()=>{
            shadow(-6,111,162);
            // One shin folded along the ground, the other knee raised.
            sneaker('mom',-137,74,1.36);
            path('M-54 -17 Q-60 20 -46 65 L-116 59 L-120 100 Q-62 117 -15 114 Q14 113 12 78 L7 -11Z',people.mom.pants,ink,4);
            line('M-45 65 Q-26 65 -18 79 M-104 63 L-109 99','#426285',5);
            sneaker('mom',96,117);
            path('M-20 -11 Q30 -44 78 -39 Q110 -38 111 -3 L118 90 L76 91 L60 14 Q-10 48 -23 15',people.mom.pants,ink,3.8);
            line('M76 82 Q97 85 116 80 M60 14 L55 2','#426285',5);
            jacket('mom',.14);
            sleeve('mom',-1,.14,[-42,-55],[57,-34],'knee');
            face('mom',38,-229,.24,'sad',.95);
            // Her upper arm is behind him. Her hand rests on his shoulder.
            sleeve('mom',1,.14,[102,-58],[142,-88],'shoulder',()=>at(198,-12,1,0,drawBoy));
        });
    }
    function tears(p) {
        const sob=sin(PI*cue(p,.05,.95))*sin(p*TAU*3);
        const rise=cue(p,.02,.27), wipe=cue(p,.13,.46)-.68*cue(p,.75,.98);
        function drawBoy() {
            shadow(0,130,88);
            stand('boy');
            jacket('boy');
            face('boy',0,-165+sob*4,-.07+sob*.04,'sad',.35,0,p*.76);
            sleeve('boy',-1,0,[-65,-13],[-15,-36+3*sob],'rest');
            sleeve('boy',1,0,[70+17*wipe,-13-43*wipe],
                [31+13*wipe,-39-94*wipe+4*sob],'cheek');
        }
        if(simple) at(-44,0,1,0,drawBoy);
        else kneelingMom(drawBoy);
        const bubble=simple?'#fff':'#fff9dc';
        dot(45,-235,8,8,bubble,ink,2); dot(66,-249,13,13,bubble,ink,2.5);
        at(203,-236,1,0,()=>{
            path('M-100 -54 C-104 -120 -27 -133 -3 -109 C31 -144 101 -121 98 -76 C153 -58 155 9 121 24 Q138 95 64 99 C31 133 -17 126 -42 108 Q-115 118 -117 59 C-163 24 -157 -40 -100 -54Z',simple?'#132742':bubble,simple?'#fff':'#5c4140',4);
            const drift=sin(PI*p);
            toy(0,47-18*drift,.8,.16*sin(p*TAU*2)*drift,drift*sin(TAU*p*2),.16*sob,true);
            for(const [x,y,i] of [[-94,-9,0],[79,-50,1],[83,41,2]]){
                const a=p*TAU+i*2;
                at(x+drift*15*cos(a),y+drift*18*sin(a),.86+.15*rise,drift*.41*sin(a),()=>{
                    line('M-13 -15 C-12 -37 25 -34 16 -9 Q15 -6 4 0 Q0 4 1 13',simple?'#ffec1e':'#174c60',9);
                    dot(0,29,5,5,simple?'#ffec1e':'#174c60');
                });
            }
        });
    }
    function search(p) {
        // Align the front bumper with the boy's reach.
        van(-573,-32,.82);
        const down=cue(p,.01,.76), peek=cue(p,.62,.98);
        shadow(236,0,172,13);
        at(252,-84,.84,0,()=>{
            // The boy rocks forward from his knees, with his toes tucked
            // under. Rotate the jacket, shoulders and neck around one hip.
            for(const far of [true,false]){
                at(far?-15:12,far?-19:0,1,0,()=>{
                    // The denim narrows into a turned cuff. A raised heel
                    // and a rounded toe show the sneaker in side view.
                    path('M-24 -13 Q-34 32 -28 79 Q-26 100 1 99 Q32 99 71 90 '+
                        'L76 56 Q48 56 19 54 L26 -7Z',far?'#144770':people.boy.pants,ink,3.5);
                    path('M62 61 Q64 47 77 40 Q84 36 90 45 L116 88 '+
                        'Q116 100 104 99 Q93 99 86 89 Q82 83 65 85Z',people.boy.shoe,ink,3.4);
                    path('M78 42 Q75 37 81 35 Q86 33 89 39 C97 57 108 72 118 86 '+
                        'Q122 94 114 98 Q105 89 96 73 Q85 54 78 42Z',paper,ink,2.6);
                    line('M81 76 l8 -5 M87 83 l8 -5 M75 49 l2 4',paper,3);
                    path('M65 56 Q66 73 60 92 L71 90 Q78 72 76 55Z','#6390ae',ink,2.4);
                    line('M19 55 L10 66 M-17 79 Q-14 88 -7 88','#4b83af',4);
                });
            }
            const angle=-.13-1.24*down-.08*peek;
            const point=(x,y)=>[x*cos(angle)-y*sin(angle),x*sin(angle)+y*cos(angle)];
            const reach=cue(down,.04,.76);
            const brace=cue(down,.18,.98);
            jacket('boy',angle,true);
            sleeve('boy',-1,angle,[-86-49*down,-33+78*down],
                [-43-143*reach,19+65*reach],{plant:cue(reach,.25,1)});
            const neck=point(0,-164);
            face('boy',neck[0]-9*peek,neck[1]+16*down,-.17-.65*down,'sad',-1);
            sleeve('boy',1,angle,[66-95*down,-17+39*down],
                [34-114*brace,28+57*brace],{plant:cue(brace,.22,1),lean:cue(down,.24,.86)});
        });
    }

    function basket(x,y,w,h,fruit) {
        at(x,y,w/220,0,()=>{
            path('M-108 0 L-92 '+h+' H92 L108 0Z','#c17438','#642f22',4);
            for(let i=-2;i<=2;i++) {
                const u=i*39;
                path('M'+(u-16)+' 0 h33 L'+(u*.91+12)+' '+(h-3)+' h-27Z','#e7a354',null);
            }
            box(-109,-8,218,20,6,'#f5bc70','#793921',3);
            box(-98,h-17,196,17,5,'#9d512a','#6c3829',3);
            if(!simple) {
                for(let i=-2;i<=2;i++)dot(i*38,2,3,3,'#834129');
                // Leave a white margin above the stems as well as below
                // the fruit. The basket in the back row is behind the apples.
                if(fruit!=='pear') {
                    box(-40,16,80,42,5,'#fffef6','#9a562c',2.5);
                    if(fruit==='orange')orange(0,39,12,-.25);
                    else produce(0,40,.38,fruit);
                }
            }
        });
    }

    function produce(x,y,s,kind,angle=0) {
        at(x,y,s,angle,()=>{
            const apple=kind==='apple';
            path(apple?'M0 -20 C-34 -37 -43 1 -21 24 Q-14 32 0 26 Q21 35 29 6 Q36 -28 0 -20Z':
                'M-13 -27 Q-2 -47 13 -27 Q15 -11 25 0 C54 54 -49 53 -25 2 Q-15 -12 -13 -27Z',
                apple?'#dc323a':'#bed53f',apple?'#882638':'#407834',3);
            line(apple?'M-2 -15 L4 -35':'M1 -30 L5 -45','#693a24',4);
            path('M0 -28 Q-25 -24 -30 -43 Q-8 -45 0 -28Z','#299469','#1a6548',2.5);
            line('M-16 -4 L-19 3','#ffdc93',5);
        });
    }
    function fruitStand(ripple=0) {
        // Same front corner, shelf, baskets and pyramid on all three pages.
        const end=simple?264:494;
        shadow((end+12)/2,0,end*.55);
        for(const x of [33,end-59])box(x,-123,31,125,4,'#aa5927','#643324',4);
        box(37,-65,end-69,28,3,'#d4823e','#703821',4);
        path('M8 -125 L45 -258 H'+(end-33)+' L'+end+' -125Z','#e7984d','#71381b',4);
        box(4,-129,end+1,29,4,'#a1532c','#693626',4);
        line('M12 -122 H'+(end-7),'#fac07b',5);
        shadow(140,-148,108,8);
        if(!simple) {
            // Both front baskets sit at the same depth on the shelf, with
            // a strip of tabletop visible between their bases and the rim.
            shadow(371,-148,98,8);
            for(const [x,y,kind] of [[367,-321,'pear'],[371,-220,'apple']]) {
                // Stagger two rows so every piece of fruit has a clear stem.
                produce(x-30,y-53,.98,kind,-.2);
                produce(x+30,y-50,.98,kind,.22);
                for(let i=-1;i<=1;i++)produce(x+i*57,y-14,1.02,kind,i*.23);
                basket(x,y,201,78,kind);
            }
        }
        for(const [i,j] of [[0,3],[1,3],[0,2],[1,2],[2,2],[-1,1],[0,1],[1,1],[2,1],[0,0],[1,0],[2,0]]) {
            const x=140+60*(i-(j%2?.5:1));
            orange(x+5*ripple*sin(i+j),-226-j*48-8*ripple*cos(i*3+j),33,
                sin(i*7+j)*.62+ripple*.35,(i+j)%3===0);
        }
        basket(140,-219,233,67,'orange');
    }
    function approach(p) {
        fruitStand();
        padAcross(p,-384,-94,1.1);
    }
    function leap(p) {
        const jump=phase(p,.15,.79), flight=arc(jump);
        const land=sin(PI*phase(p,.79,.99)), crouch=sin(PI*phase(p,0,.15));
        const x=mix(-94,140,ease(jump)), y=mix(-51*1.1,-448,jump)+9*crouch-147*flight+9*land;
        fruitStand(land);
        shadow(x,1,71.5*(1-jump),9.9*(1-jump));
        shadow(140,-396,50*jump,8*jump);
        toy(x,y,1.1,.14*crouch-.27*sin(TAU*jump)+.13*land,.82*flight,.13-.25*flight+.18*land,false,.53*flight);
    }
    function tumble(p) {
        const tip=cue(p,0,.24), roll=phase(p,.18,.77), bounce=phase(p,.77,.99);
        const shock=cue(p,.18,.39)-.19*cue(p,.78,1);
        fruitStand(arc(phase(p,.09,.47)));
        dog(-378,1,.74,{surprise:shock,look:1-roll,wag:-shock*.56});
        const x=140-65*tip-132*roll-15*bounce;
        const y=-448+16*tip+374*roll*roll-52*arc(bounce);
        shadow(x,0,40+18*roll,8);
        toy(x,y,1.1,-.33*tip+.33*roll-.43*sin(TAU*roll)+.23*arc(bounce),
            .94*sin(TAU*roll),.16*sin(TAU*roll*2),true,.39*arc(roll));
        if(shock>.2) sparks(-271,-304,.87*shock,.23);
    }

    function greeting(p) {
        const w=cue(p,.01,.26), t=cue(p,.28,.98);
        const a=w*(2.99+.50*sin(TAU*2*phase(p,.22,.76)));
        const elbow=[77+65*w,-67-65*w];
        const wave=[elbow[0]+73*sin(a),elbow[1]+73*cos(a),elbow,cue(w,.07,.78)];
        walk('dad',244,0,.97,{right:wave,flip:true,look:.9,mood:'happy',tilt:.08});
        dog(-243+218*t,19,.78,{gait:cue(t,0,.1)*(1-cue(t,.9,1)),distance:t*218/.78,rider:true,
            look:.66,wag:sin(p*TAU*3)*sin(PI*p)});
    }

    function jump(p) {
        if(!simple) {
            van(-369,-102,.56);
            walk('mom',324,-36,.79,{flip:true,look:.87,mood:'happy',tilt:.09});
        }
        const dad=simple?-188:-242;
        walk('dad',dad,-12,.9,{look:.86,mood:'happy',
            right:[125,-63,[84,-55],'hold'],left:[59,-69,[-48,-47],'hold'],
            carry:()=>toy(101,-94,1.01,.11)});
        if(!simple)dog(-211,69,.72,{look:.82,wag:sin(4*PI*p)*.5});
        const beat=2*phase(p,.02,.98), u=beat-Math.floor(beat);
        const up=arc(phase(u,.17,.82)), squat=arc(phase(u,0,.17))+arc(phase(u,.82,1));
        const arms=cue(u,.07,.39)*(1-cue(u,.61,.93));
        const x=simple?116:93, y=-109.2-108*up+18*squat;
        shadow(x,0,83-26*up);
        at(x,y,.84,0,()=>{
            for (const k of [-1,1]){
                const tuck=up*(k===1?35:22);
                leg('boy',k,[k*(29+20*squat+12*up),55-9*squat-tuck*.53],
                    [k*(32+22*up),130-21.43*squat-tuck],k*.37*up,k<0);
            }
            jacket('boy');
            for(const k of [-1,1]) {
                const theta=.42+1.56*arms, swing=.24+2.57*arms;
                const elbow=[k*(49+50*sin(theta)),-65+50*cos(theta)];
                sleeve('boy',k,0,elbow,[elbow[0]+k*49*sin(swing),elbow[1]+49*cos(swing)],
                    cue(arms,.04,.64));
            }
            face('boy',-6,-173,.1*sin(PI*up),'happy',-.9);
        });
    }
    function finale(p) {
        const t=phase(p,0,.74), beat=t*3, f=beat-Math.floor(beat);
        const h=arc(f)*(Math.floor(beat)===1?201:149);
        const x=-334+668*t;
        shadow(x,0,78-h*.14);
        toy(x,-64-h,1.22,-.09+.32*sin(f*TAU-PI/2)*sin(PI*f),sin(TAU*f)*1.12,sin(f*TAU)*.2);
        const pop=phase(p,.74,.96);
        endTitle('The End',-14,-207,114,cue(pop,0,.65)+.12*arc(phase(pop,.5,1)));
    }

    // Page bounds include all extremes of the action. Never refit to the
    // current pose: a landing or an outstretched hand must not move the camera.
    const marketView={box:[-552,-656,528,45],simpleBox:[-552,-656,300,45],bg:'stall'};
    const scenes=[
        {art:p=>climb(p,true),box:[-280,-414,282,29],color:'#ffd25e',action:'beachwalk'},
        {art:patterned,box:[-316,-472,333,32],color:'#fff2cf',action:'beachwalk'},
        {art:p=>cuddle(p,true),box:[-319,-304,319,218],bg:'waterfront',action:'bookopen'},
        {art:board,box:[-352,-554,903,38],bg:'waterfront',action:'beachwalk'},
        {art:tears,box:[-418,-394,376,164],simpleBox:[-166,-394,376,164],color:'#bfe5e6',action:'breeze'},
        {art:search,box:[-602,-488,416,33],bg:'waterfront',action:'breeze'},
        {art:approach,...marketView,action:'beachwalk'},
        {art:leap,...marketView,action:'hopout'},
        {art:tumble,...marketView,action:'breeze'},
        {art:p=>climb(p,false),box:[-281,-420,351,33],simpleBox:[-281,-420,285,33],bg:'stall',action:'beachwalk'},
        {art:greeting,box:[-440,-557,351,56],bg:'market',action:'beachwalk'},
        {art:jump,box:[-396,-509,420,99],simpleBox:[-286,-509,276,45],bg:'waterfront',action:'proudjump'},
        {art:p=>cuddle(p,false),box:[-241,-386,247,166],color:'#ffe1c6',action:'sharewarmth'},
        {art:finale,box:[-442,-496,471,40],color:'#ffdb74',action:'bookopen'}
    ];

    let art, plate, outline, texture, lastFrame;
    function layer(previous,width,height) {
        const canvas = previous || document.createElement('canvas');
        if (canvas.width!==width) canvas.width=width;
        if (canvas.height!==height) canvas.height=height;
        const ctx=canvas.getContext('2d');
        ctx.setTransform(1,0,0,1,0,0); ctx.clearRect(0,0,width,height);
        ctx.lineCap=ctx.lineJoin='round';
        return canvas;
    }
    // Stationary, faint paper fibres connect the foreground paint to the scenery.
    function grain() {
        if(texture) return texture;
        texture=layer(null,180,180);
        const brush=texture.getContext('2d');
        let seed=1521;
        const random=()=>((seed=seed*16807%2147483647)/2147483647);
        for(let i=0;i<13000;i++) {
            brush.fillStyle=random()<.5?'rgba(255,251,217,.13)':'rgba(61,28,25,.09)';
            brush.fillRect(180*random(),180*random(),.4+random()*2,.4+random());
        }
        return texture;
    }

    function scenery(page, img, w, h, ph) {
        const scene=scenes[page.number];
        c.fillStyle=simple?'#000':scene.color||'#ffdda3'; c.fillRect(0,0,w,h);
        if(simple) return;
        if(img) {
            // Align the painted horizon to the action floor. Extend only
            // featureless paving under the caption on very short devices.
            const H=Math.max(ph*1.17,w/2.25), W=Math.max(w,H*1.5);
            const y=Math.min(0,ph*.7-H*.57);
            const anchor=scene.bg==='waterfront'?.27:scene.bg==='market'?.60:.44;
            const x=(w-W)*anchor;
            c.drawImage(img,x,y,W,H);
            if(y+H<h)c.drawImage(img,0,img.height-48,img.width,48,x,y+H-1,W,h-y-H+1);
            c.fillStyle='rgba(255,246,215,.10)'; c.fillRect(0,0,w,h);
        } else {
            const wash=c.createRadialGradient(w*.48,ph*.44,0,w*.5,ph*.43,Math.max(w,ph)*.64);
            wash.addColorStop(0,'rgba(255,255,238,.54)'); wash.addColorStop(1,'rgba(255,245,209,0)');
            c.fillStyle=wash; c.fillRect(0,0,w,h);
            if(page.number===0||page.number===scenes.length-1) {
                // A few printed leaves and oranges at the edges of the endpapers.
                for (const side of [0,1]) {
                    const r=Math.min(w,ph)*.14;
                    at(side?w:0,side?ph*.83:ph*.21,r/50,side?.58:-.6,()=>{
                        orange(0,0,48,.25);
                        orange(-43,79,31,-.2);
                        path('M-14 55 Q25 39 38 81 Q-3 90 -14 55Z','#199480','#156352',2);
                        line('M-6 59 L26 76','#6ed0a2',2.5);
                    },!!side);
                }
            }
            c.fillStyle=c.createPattern(grain(),'repeat'); c.fillRect(0,0,w,h);
        }
    }

    function draw(target,imageFor,w,ph,page,st) {
        const index=page.number, scene=scenes[index], h=st.h||ph;
        simple=NSS.Settings.cvi();
        const img=!simple&&page.background?imageFor(page.background):null;
        const p=st.cover||st.state==='end'?1:clamp(st.p||0);
        const edge=simple?NSS.Settings.option('outline').color||'#ffe934':null;
        const unit=NSS.Settings.characterScale(), small=st.cover||!st.controls;
        const right=Math.min(w,st.pictureW||w);
        let top=0, width=right;
        if(!small) for(const r of st.controls) {
            if(r.left>=width||r.right<0)continue;
            if(ph>r.bottom*2.6 && w/ph<1.25)top=Math.max(top,r.bottom+5);
            else width=Math.min(width,Math.max(right*.55,r.left-9));
        }
        const dpr=Math.min(target.getTransform().a||1,Math.max(1,1830/Math.max(w,h)));
        const key=[index,w,ph,h,top,width,dpr,simple,edge,unit,p,!!img,!!st.cover,document.fonts.status].join('|');
        if(lastFrame!==key) {
            const W=Math.max(1,Math.round(w*dpr)),H=Math.max(1,Math.round(h*dpr));
            plate=layer(plate,W,H); c=plate.getContext('2d'); c.scale(dpr,dpr);
            scenery(page,img,w,h,ph);
            art=layer(art,W,Math.max(1,Math.ceil(dpr*ph)));
            c=art.getContext('2d'); c.scale(dpr,dpr);
            const pad=Math.min(width,ph-top)*(st.cover?.016:.038);
            const usable=ph-top-2*pad, title=index===0&&!st.cover;
            const side=title&&width>usable*1.95;
            const titleH=title&&!side?Math.min(usable*.23,width*.21):0;
            const left=side?width*.4:0;
            if(title) {
                const size=side?Math.min(usable*.43,width*.079):Math.min(width*.156,titleH*.94);
                endTitle('Lost Toy',side?width*.239:width/2,side?top+usable*.53:top+pad+titleH*.58,size);
            }
            const [x0,y0,x1,y1]=simple&&scene.simpleBox?scene.simpleBox:scene.box;
            const factor=st.cover?1:simple?(unit>1?1:.83):1;
            const available=usable-titleH;
            const scale=Math.max(.01,Math.min((width-left-2*pad)/(x1-x0),available/(y1-y0)))*factor;
            const cx=(left+width)/2, cy=top+pad+titleH+available/2+(scene.bg&&!simple?Math.max(0,available-scale*(y1-y0))*.19:0);
            c.save(); c.translate(cx-scale*(x0+x1)/2,cy-scale*(y0+y1)/2);
            c.scale(scale,scale); scene.art(p); c.restore();
            if(!simple) {
                c.globalCompositeOperation='source-atop'; c.fillStyle=c.createPattern(grain(),'repeat');
                c.fillRect(0,0,w,ph); c.globalCompositeOperation='source-over';
            }
            const dest=plate.getContext('2d'); dest.setTransform(1,0,0,1,0,0);
            if(edge&&edge!=='#000000') {
                outline=layer(outline,W,art.height);
                const pen=outline.getContext('2d');
                const radius=Math.max(1,Math.min(width,ph-top)*.008*dpr);
                for(let j=0;j<12;j++)pen.drawImage(art,cos(j*TAU/12)*radius,sin(j*TAU/12)*radius);
                pen.globalCompositeOperation='source-in'; pen.fillStyle=edge; pen.fillRect(0,0,W,art.height);
                pen.globalCompositeOperation='source-over'; dest.drawImage(outline,0,0);
            }
            dest.drawImage(art,0,0);
            lastFrame=key;
        }
        target.drawImage(plate,0,0,w,h);
        return {s:1};
    }
    const pages=scenes.map(({action,bg},i)=>({
        text: i===0 ? 'A wordless book. Imagine your own story!' : '',
        action, actionSound:'none', background:bg && 'backgrounds/'+bg+'.webp'
    }));
    return {draw,pages};
})();

NSS.registerStory({
    folder: 'lost-toy',
    title: 'Lost Toy',
    description: 'A little boy’s toy giraffe goes missing in Seattle. Can you spot its tiny green cap in the busy market?',
    availableOn: '2026-12-20',
    storyType: 'adapted', readingTag: 'Wordless', tags: ['Family','Animals'],
    wordless: true, requireFreshTurn: true,
    credits: {
        text: 'By Sam Beckbessinger • Art by Amy Slatem • Design by Natalie Pierre-Eugene • Editor Glynis Lloyd. © Book Dash, 2020. NARBE LLC adapted the artwork and added switch animations to support a wider range of accessibility needs. This adaptation helps children and adults who use switches enjoy stories independently.',
        links: [
            {label:'Book Dash',url:'https://bookdash.org/books/lost-toy/'},
            {label:'StoryWeaver',url:'https://storyweaver.org.in/stories/233241-lost-toy'},
            {label:'CC BY 4.0',url:'https://creativecommons.org/licenses/by/4.0/'},
            {label:'Disclaimer',url:'https://storyweaver.org.in/terms_and_conditions'}
        ]
    },
    // Use the reader's existing 2.4–4.2 second clocks. Each press plays once.
    pages: NSS.LostToy.pages
});
