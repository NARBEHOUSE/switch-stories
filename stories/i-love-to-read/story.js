/** I Love to Read! Original JPEGs from the StoryWeaver edition.
 * All pages, including the last one, are still illustrations. */
NSS.LoveToRead = (() => {
    'use strict';
    const W=452;
    // [left, top, right, bottom] around the subjects on the printed page.
    // The close-ups that reach the paper trim have a separate bottom edge.
    const focus = [
        [34,12,401,211], [62,69,399,324], [48,61,452,324],
        [0,39,452,324], [4,1,452,324], [3,47,442,324],
        [22,3,434,283], [21,18,425,267], [3,7,448,266],
        [29,36,429,285], [24,40,431,292], [33,33,416,269],
        [55,32,394,274], [0,107,452,324], [49,63,410,324]
    ];
    const bleed = new Set([2,3,4,5,6,9,14,15]);

    // Continue only the paper and scenery at the cut edges. Coordinates
    // stay in the original picture's space so the readers never stretch.
    function fill(ctx,color,path) {
        ctx.fillStyle=color;
        ctx.fill(new Path2D(path));
    }

    // Small open-book silhouettes follow the ones floating in the treetops.
    function book(ctx,x,y,r,k,color) {
        ctx.save();
        ctx.translate(x,y);ctx.rotate(r);ctx.scale(k,k);
        fill(ctx,color,'M0 12 Q-12 4 -32 8 L-28 -12 Q-13 -18 0 -9 Q11 -18 28 -12 L32 8 Q15 4 0 12');
        ctx.strokeStyle='rgba(255,255,255,.77)';
        ctx.lineWidth=1.5;
        ctx.stroke(new Path2D('M0 -9 L0 9 M-24 -7 Q-12 -10 -5 -4 M-24 -1 Q-13 -4 -5 2 M24 -7 Q12 -10 5 -4 M24 -1 Q13 -4 5 2'));
        ctx.restore();
    }

    function paper(ctx,img,n,h,left,top,right,bottom) {
        const wash=(color,y=top,depth=bottom-y)=>{
            ctx.fillStyle=color;
            ctx.fillRect(left-1,y-1,right-left+2,depth+2);
        };
        const scene=(sy,y,sh,dh,sx=0,sw=W)=>{
            ctx.drawImage(img,sx*img.width/W,sy*img.width/W,sw*img.width/W,sh*img.width/W,sx,y,sw,dh);
        };

        if(n===1) {
            wash('#d8468d');
            // Continue the stack where it meets the top of the cover.
            for(let y=0; y>top; y-=46) scene(0,y-46,46,46,45,172);
        } else if(n===3) {
            fill(ctx,'#fbd594','M450 214 Q478 248 509 340 L464 340 L450 299Z');
        } else if(n===4) {
            fill(ctx,'#bf9f8b','M3 168 Q-19 181 -25 145 L-19 142 Q-15 175 3 159Z');
            fill(ctx,'#819734','M8 69 C-14 62 -25 70 -25 81 C-71 69 -76 121 -52 123 C-58 153 -11 160 6 145Z');
            fill(ctx,'#8da43c','M7 71 C-38 49 -44 95 -35 101 C-60 103 -38 146 3 126Z');
            fill(ctx,'#ae864b','M6 90 L-46 90 L-45 101 L7 101Z');
            const arm=ctx.createLinearGradient(0,204,0,225);
            arm.addColorStop(0,'#fbd692');arm.addColorStop(1,'#fac66d');
            fill(ctx,arm,'M6 204 L-31 177 C-36 173 -31 159 -42 158 Q-45 157 -43 170 L-60 158 Q-67 155 -65 162 L-54 173 L-68 168 Q-75 167 -71 173 L-58 180 L-70 178 Q-77 179 -71 184 L-54 190 Q-59 192 -66 192 Q-71 199 -50 196 L-38 195 L3 227Z');
            fill(ctx,'#9b8145','M448 296 L458 310 L458 324 L452 324 L443 300Z');
        } else if(n===5) {
            fill(ctx,'#879d38','M449 28 C490 24 497 66 486 79 C514 72 532 136 497 147 C511 184 489 207 448 209Z');
            fill(ctx,'#90a43e','M449 31 Q476 23 482 49 Q459 41 451 71Z');
            fill(ctx,'#b69b8b','M450 167 L478 151 L479 155 L450 171Z');
        } else if(n===6) {
            wash('#f7f6c8');
            wash('#fff',210);
            wash('#dfecc0',281,31);
            fill(ctx,'#dfecc0','M448 312 L449 250 Q458 231 472 246 Q474 207 503 243 Q535 197 562 248 Q631 230 643 285 L643 312Z');
            fill(ctx,'#60b8d9','M7 210 C-65 213 -102 277 -92 325 H10Z');
            fill(ctx,'#2d2210','M8 68 Q-84 82 -69 173 C-65 228 -110 229 -112 250 Q-98 232 -79 233 Q-108 269 -74 302 C-83 265 -55 269 -65 310 Q-48 299 -51 280 L4 305Z');
            fill(ctx,'#1b170c','M5 62 Q-68 67 -75 132 Q-60 77 8 65Z');
            fill(ctx,'#6b4c1e','M5 270 H-77 L-94 325 H-60 L-54 293 H5Z');
        } else if(n===7) {
            wash('#d9efef');
            if(top<0) wash('#708c7d',top,2-top);
            wash('#73b091',269);
            fill(ctx,'#708c7d','M-180 0 Q-154 51 -115 22 Q-51 80 4 36 L4 -1Z');
            if(top<0) {
                ctx.strokeStyle='#819c90';ctx.lineWidth=1.5;
                ctx.stroke(new Path2D('M-24 -39 Q50 4 71 -44 C74 -70 51 -67 64 -45 Q88 -13 126 -62 M266 -31 Q355 -74 336 -83 Q319 -86 342 -63 Q375 -25 407 -53'));
            }
            fill(ctx,'#73b091','M-101 271 L-103 261 L-80 267 Q-86 252 -100 252 Q-71 251 -65 267 Q-27 257 5 265 V298 H-102Z M448 270 Q475 250 507 260 L489 266 L535 259 L533 271Z');
            for(const x of [left, W+18]) {
                const end=x===left ? 0:right;
                ctx.lineWidth=1.1;ctx.strokeStyle='#fff';ctx.beginPath();
                for(let a=x;a<end;a+=48) for(let y=70+Math.abs(a%63);y<245;y+=86) {
                    ctx.moveTo(a,y); ctx.lineTo(a-15,y+27);
                }
                ctx.stroke();
            }
        } else if(n===8) {
            wash('#1d3058');
            wash('#233872',180);
            fill(ctx,'#1d3058','M450 169 H1700 V276 Q621 263 450 207Z');
            wash('#fff',247);
        } else if(n===9) {
            wash('#e3f0f6');
            wash('#f6f5f3',188);
            ctx.fillStyle='#546a91';ctx.fillRect(343,top,right-342,281-top);
            if(top<0) {
                ctx.fillStyle='white';ctx.fillRect(340,top,3,2-top);
                // Little bathroom shelves continue into the taller wall.
                if(top < -125) {
                    ctx.drawImage(img,9*img.width/W,13*img.width/W,70*img.width/W,68*img.width/W,138,top*.50-29,70,68);
                }
            }
            fill(ctx,'#b3a7cb','M450 67 Q519 108 501 266 H450Z');
            fill(ctx,'#9adbf9','M450 132 Q508 170 492 265 H450Z');
            wash('#fff',265);
        } else if(n===13) {
            wash('#a5c9eb');
            wash('#5eaeb9',68);
            // The painting has a white printer margin. Leave it outside
            // the water and continue the same sky and sea around the art.
            scene(0,0,258,258,51,347);
            ctx.save();
            ctx.clip(new Path2D('M80 254 H126 L118 259 Q105 266 93 258 L86 257 L79 260Z M348 254 H381 L379 259 Q359 277 348 254Z'));
            ctx.drawImage(img,0,0,W,h);
            ctx.restore();
            for(const [x,y] of [[-40,107],[32,176],[426,108],[488,197],[133,304],[308,320]]) {
                ctx.strokeStyle='#9ed7dc';ctx.lineWidth=1.4;
                for(const [a,b,r] of [[0,0,8],[10,-18,4],[-7,-29,3]]) {
                    ctx.beginPath();ctx.arc(x+a,y+b,r,0,2*Math.PI);ctx.stroke();
                }
            }
            return;
        } else if(n===14) {
            fill(ctx,'#c8a57f','M448 119 L514 86 L514 325 H502 V215 L448 213 V201 H502 V104 L448 134Z');
            fill(ctx,'#85b8d4','M449 150 L468 148 L472 201 H449Z');
            fill(ctx,'#f9c452','M475 139 L496 137 L491 201 H473Z');
            fill(ctx,'#d4acbf','M451 323 V221 L469 218 L467 325Z');
        }

        // Skip the thin printer seam at the sides of the full-bleed scenes.
        if([4,5,6,7,8,9].includes(n)) scene(0,0,h,h,.55,W-1.1);
        else ctx.drawImage(img,0,0,W,h);
        // Quiet book motifs in otherwise empty paper, never over the children.
        if([1,2,3,4,5,10,11,12,14,15].includes(n)) {
            const colors=n===1?['#e477a7','#df699f']:['#faf6bd','#e2f3f4'];
            if(left < -140) book(ctx,left*.5-13,157,-.34,1.1,colors[0]);
            if(right > 600) book(ctx,452+(right-452)*.57,120,.29,.93,colors[1]);
            const ceiling=n===1 ? 0 : focus[n-1][1]-36;
            if(ceiling-top>108) {
                const y=(ceiling+top)*.5;
                if(n!==1) book(ctx,87,y+10,-.33,.91,colors[0]);
                book(ctx,297,y+22,.25,1.04,colors[1]);
            }
            if(bottom>h+120 && !bleed.has(n) && n!==1) book(ctx,275,h+70,-.18,.85,colors[0]);
        }
    }

    // On tall screens the picture can finish well above the caption.
    // Frame its lower trim as the edge of an open book, with a bookmark.
    function pageEdge(ctx,w,y,h) {
        ctx.save();
        ctx.translate(0,y);
        const rise=Math.min(13,w*.025);
        const edge=new Path2D();
        edge.moveTo(-1,-rise);
        edge.quadraticCurveTo(.27*w,-rise*1.65,w/2,0);
        edge.quadraticCurveTo(.73*w,-rise*1.65,w+1,-rise);
        edge.lineTo(w+1,h);
        edge.lineTo(-1,h);edge.closePath();
        const layer=(offset,color)=>{
            ctx.save();
            ctx.translate(0,offset);
            ctx.fillStyle=color;
            ctx.fill(edge);
            ctx.restore();
        };
        layer(-9,'#c89d5a');
        layer(-8,'#fffefa');
        layer(-4,'#ead4ab');
        layer(-3,'#fffefa');
        layer(1,'#d5b378');
        layer(3,'#fff9ed');
        ctx.translate(w*.79,-rise*1.12-9);
        const unit=Math.min(w*.055,29);
        ctx.scale(unit,unit);
        fill(ctx,'#da5158','M0 0 L1 -.02 L.91 1.9 L.48 1.55 L-.08 1.92Z');
        ctx.restore();
    }

    // The sisters finish the story together. Keep the lettering live so
    // it stays sharp even on very wide screens and at phone text sizes.
    function ending(ctx,img,w,h,right,top,ph,simple,size) {
        const height=ph-top;
        const wide=right>height*1.55;
        const s=Math.min(right/(wide?840:462),height/(wide?378:506));
        if(!simple) {
            ctx.fillStyle='#d8468d';ctx.fillRect(0,0,w,h);
            for(const [x,y,angle] of [[.07,.29,-.41],[.88,.13,.33],[.95,.76,-.43],[.14,.88,.29],[.38,.09,.15]]) {
                const u=w*x,v=ph*y;
                if(Math.abs(u-right/2)<s*(wide?443:231) && Math.abs(v-(top+height/2))<s*(wide?185:254))continue;
                book(ctx,u,v,angle,.84*s,'#ea7dac');
            }
        }
        ctx.save();
        ctx.translate(right/2,top+height/2);
        ctx.scale(s,s);
        if(img) fit(ctx,img,wide?-200:0,wide?0:-73,392*size,344*size);
        ctx.translate(wide?180:0,wide?0:156);
        if(!simple) {
            // The curved paper, little red bookmark and rays echo pages 3 and 15.
            const pages=new Path2D('M-192 -59 Q-103 -83 0 -56 Q101 -83 192 -59 L202 65 Q98 45 0 73 Q-98 45 -202 65Z');
            ctx.fillStyle='#97245b';ctx.save();ctx.translate(0,13);ctx.fill(pages);ctx.restore();
            ctx.fillStyle='#f7c674';ctx.save();ctx.translate(0,7);ctx.fill(pages);ctx.restore();
            ctx.fillStyle='#fff9e6';ctx.fill(pages);
            fill(ctx,'#eb5345','M121 53 L151 56 L155 91 L138 79 L125 92Z');
            ctx.strokeStyle='#fac963';ctx.lineWidth=5;ctx.lineCap='round';
            ctx.stroke(new Path2D(wide ?
                'M-94 -99 L-108 -134 M3 -96 L6 -136 M95 -100 L116 -129 M-85 102 L-101 137 M10 106 L14 141 M68 97 L83 125' :
                'M-175 -96 L-195 -118 M175 -96 L195 -118'));
        }
        ctx.fillStyle=simple?'#ffe630':'#57233a';
        ctx.textAlign='center';ctx.textBaseline='alphabetic';
        ctx.font='800 100px "Baloo 2", "Trebuchet MS", sans-serif';
        const m=ctx.measureText('The End');
        const typeSize=Math.min(346/m.width,89/((m.actualBoundingBoxAscent+m.actualBoundingBoxDescent)||100));
        ctx.scale(typeSize,typeSize);
        ctx.fillText('The End',0,(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2);
        ctx.restore();
    }

    function fit(ctx,img,cx,cy,w,h) {
        if(!img) return;
        const k=Math.min(w/img.width,h/img.height);
        const width=img.width*k,height=img.height*k;
        ctx.drawImage(img,cx-width/2,cy-height/2,width,height);
    }

    // Each Simple High Contrast illustration has its own transparent source.
    // The shared scene renderer applies the chosen outline at source resolution.
    function draw(ctx,imageFor,w,ph,page,st) {
        const simple=NSS.Settings.cvi(), i=page.number, n=i+1;
        const img=imageFor(simple ? page.story.objects[n] : page.background);
        const h=st.h||ph;
        ctx.save();
        ctx.fillStyle=simple?'black':'white';
        ctx.fillRect(0,0,w,h);
        if(w>0 && ph>0) {
            let top=0, right=st.pictureW||w;
            const controls=(st.controls||[]).filter(r=>r.left<right && r.right>0);
            for(const r of controls) {
                if(ph>r.bottom*2.3 && w<ph*1.34) top=Math.max(top,r.bottom+4);
                else if(r.left<right*.88) right=Math.max(w*.55,Math.min(right,r.left-9));
            }
            const height=ph-top;
            const size=simple && !st.cover && NSS.Settings.characterScale()===1 ? .79:1;
            if(n===16) {
                ending(ctx,img,w,h,right,top,ph,simple,size);
            } else if(simple) {
                const width=right*.96*size, available=height*.96*size;
                const cx=right/2,cy=top+height/2;
                if(n===5) {
                    // The bird and cat are separate pictures so both can stay large.
                    const cat=imageFor(page.story.objects.cat);
                    const wide=right>1.15*height;
                    const k=Math.min(width/(wide?2.22:1.3),available/(wide?1.05:2.12));
                    fit(ctx,img,cx-(wide ? .47 : 0)*k,cy-(wide?0:.55)*k,1.28*k,.99*k);
                    fit(ctx,cat,cx+(wide ? .66 : 0)*k,cy+(wide?0:.53)*k,.9*k,1.04*k);
                } else fit(ctx,img,cx,cy,width,available);
            } else if(img) {
                const margin=Math.min(right,height)*(st.cover ? .014 : .027);
                const [l,t,r,b]=focus[i];
                const k=Math.min((right-2*margin)/(r-l),(height-2*margin)/(b-t));
                const x=(right-(l+r)*k)/2;
                const portraitEdge=bleed.has(n) && height-(b-t)*k>Math.min(ph*.3,78);
                const y=bleed.has(n) && !portraitEdge ? Math.min(h,ph+9)-b*k : (top+ph-(t+b)*k)/2;
                ctx.save();
                ctx.translate(x,y);ctx.scale(k,k);
                paper(ctx,img,n,W*img.height/img.width,-x/k,-y/k,(w-x)/k,(h-y)/k);
                ctx.restore();
                if(portraitEdge) pageEdge(ctx,w,y+b*k+1,h);
            }
        }
        ctx.restore();
        return {s:1};
    }
    return {draw};
})();

NSS.registerStory({
    folder: 'i-love-to-read',
    title: 'I Love to Read!',
    availableOn: '2026-12-22',
    description: 'Under a tree, on the bus, even under the bed! Can you find the silliest place to read?',
    readingTag: 'Repetition',
    tags: ['Books', 'Friendship'],
    storyType: 'adapted',
    numberedCover: true,
    credits: {
        text: 'By Rohini Nilekani • Art by Angie & Upesh. © Pratham Books, 2026. Adapted for switch access by NARBE LLC, with revised text, extended backgrounds and image descriptions. Created to expand access to stories for people who use switches and support a wider range of accessibility needs.',
        links: [
            { label: 'Pratham Books', url: 'https://prathambooks.org/' },
            { label: 'StoryWeaver', url: 'https://storyweaver.org.in/stories/698069-i-love-to-read' },
            { label: 'CC BY 4.0', url: 'https://creativecommons.org/licenses/by/4.0/' },
            { label: 'Disclaimer', url: 'https://storyweaver.org.in/terms_and_conditions' }
        ]
    },
    cviOutline: 'alpha',
    objects: Object.fromEntries([...Array.from({length:16},(_,i)=>i+1),'cat'].map(n=>{
        const image=n===16 ? 'art/16.webp' : 'art/'+(n==='cat'?'05-cat':String(n).padStart(2,'0'))+'-simple.webp';
        return [n,{image,cviImage:image}];
    })),
    pages: [
        ["I Love to Read!"],
        ["Hi! I love books. Big books, little books, silly books too!"],
        ["When I read, my head fills up with stories. Pop, pop, pop!"],
        ["My friends love to read too. They read up high. They read down low.", "Shh! The puppy is sleeping."],
        ["Look! A bird is pouring tea. A cat has a book.", "What a silly place to read!"],
        ["Isabelle reads the newspaper with her mom.", "Peek, peek, peek! I see you, Isabelle!"],
        ["Ari reads under a big tree. Drip, drip, drop!", "His umbrella helps keep him dry."],
        ["Tom reads under his bed. Click! On goes his flashlight.", "The cat wants a story too. Read, read, read!"],
        ["Annie reads in the bathroom. Knock, knock, knock!", "\"Annie, it's our turn!\" Just one more page!"],
        ["Sam reads on the school bus. Bump, bump, bump!", "Hold on tight, Sam!"],
        ["Sarah reads at the library. Up, up, up goes her stack of books!", "Don't let them fall!"],
        ["Krista reads while she eats. Crunch, crunch, crunch!", "A good book and a yummy lunch. Read, read, read!"],
        ["I can read anywhere! Splish, splash, splosh!", "Uh-oh. My book is all wet! Maybe not here."],
        ["My little sister wants a story too. So many books!", "Which one should we read together?"],
        ["We all love to read! You can look. You can listen.", "You can read with a friend. Where do you like to read?"],
        ["The End"]
    ].map((textParts,i) => ({
        textParts, action: 'none', background: i===15 ? 'art/16.webp' : 'art/' + String(i+1).padStart(2,'0') + '.jpg'
    }))
});
