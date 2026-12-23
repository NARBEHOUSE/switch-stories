/** Whose Button Is This? — the embedded Book Dash illustrations are used
 * unchanged. Coordinates below refer to the JPEGs in the StoryWeaver PDF.
 * The last title is a page entrance, never a switch action. */
NSS.WhoseButton = (() => {
    'use strict';
    const ink = '#242027';
    const stills = [
        'Whose Button Is This?',
        'Tinny Tim was sitting on the road when a button bounced his way.',
        '“I wonder where this comes from,” he said. He wanted to find out.',
        'It was busy on the side of the road. “Woah!” He nearly got squashed.',
        'He made a lucky escape. “It’s scary out here,” he said.',
        '“Hey there, is this yours?”',
        'The green man said nothing. He just turned red. “What a rude person.”',
        'Tinny Tim carried on looking. “Whose button is this?”',
        '“Woah..! ...at least he’s friendly.”',
        '“I’ve got to get to the other side. I’m sure that’s where this comes from.”',
        'SPLASH! “That was close.” He waited for the cars to pass before he carried on.',
        'Maybe this was who he was looking for. “Hello, who are you?”',
        '“I’m Ruby Rags.” “I think this is yours,” he said.',
        '“Thank you, little robot. Can we be friends?”',
        'The End'
    ];
    const pages = stills.map((text, i) => ({
        text, action: 'none', background: 'art/' + String(i + 1).padStart(2, '0') + '.jpg'
    }));

    // The important area on each sheet, including the marks showing motion.
    // The reader can use the surrounding blank paper as flexible margins.
    const focus = [
        [303, 28, 770, 486], [207, 170, 902, 655], [180, 147, 877, 690],
        [209, 76, 949, 694], [83, 50, 769, 687], [215, 135, 657, 770],
        [215, 135, 657, 770], [272, 73, 1061, 729], [276, 25, 999, 733],
        [175, 240, 846, 755], [206, 10, 1060, 763], [326, 163, 981, 731],
        [56, 139, 710, 770], [210, 215, 841, 716], [0, 0, 1073, 770]
    ];

    // The Simple High Contrast view uses windows onto the same pictures.
    // Trace the ink in source coordinates, keeping white details inside each
    // silhouette. No pixel reads are needed, including when opened offline.
    const simple = [
        // Cover. The thread and the two original buttons stay inside the card.
        [[302,27,771,489], 'M313 28 L771 28 L756 305 L762 490 L311 480 L315 372 Q301 369 305 325 L315 318 L315 272 Q292 247 316 226Z'],
        // A button bounces towards Tim.
        [[271,171,579,589],
         'M275 577 Q282 554 306 553 L315 519 L312 506 L320 495 L325 479 L308 471 L321 438 L305 464 L299 475 L273 465 L280 445 L293 438 L284 416 Q269 407 284 397 L307 374 L310 362 L341 348 Q320 341 310 337 Q280 311 306 298 Q309 251 344 236 L330 187 Q320 168 338 173 L341 188 L351 232 Q396 227 417 274 L433 271 L425 307 L442 323 L438 346 L443 402 Q442 422 426 407 L410 377 Q439 443 399 475 L412 506 L409 518 L429 547 Q454 550 463 572 L387 578 Q386 559 406 548 L397 522 L394 507 L381 485 L337 484 L326 520 L321 549 Q349 556 346 587 L277 587 Z M456 439 C458 366 568 359 577 445 C577 519 453 522 456 439Z'],
        // Running with the button.
        [[330,150,711,618],
         'M330 484 Q329 414 415 413 L436 377 L455 360 L468 354 L493 350 L483 337 Q457 306 485 292 Q493 239 523 224 L510 168 Q497 148 515 152 L519 166 L535 220 Q581 217 605 283 L618 270 Q615 312 581 339 L632 383 L650 355 L635 342 L649 324 L671 335 L672 353 L653 369 L634 400 L579 372 Q602 417 576 464 L628 490 L650 513 Q679 497 708 511 Q696 540 648 559 L633 526 L612 502 L557 484 L499 505 L480 544 L463 562 L443 580 Q464 587 470 612 L397 615 Q386 600 424 574 L458 538 L477 499 L477 484 L458 474 Q458 556 390 550 Q330 548 330 484 Z M435 415 L464 439 L494 369 L473 372Z'],
        // The sneaker and Tim's head.
        [[217,160,828,628],
         'M220 202 L240 204 L258 179 L281 196 L305 185 L345 218 L409 264 L484 310 L504 319 Q618 293 551 191 L565 177 Q634 303 514 341 L587 386 L667 404 Q644 384 667 382 Q678 331 703 330 L682 279 L694 273 L711 327 Q748 327 756 376 L771 362 Q764 413 728 427 Q820 449 826 501 L828 555 Q815 627 580 628 L218 599Z'],
        // The shoelace and the flying button.
        [[0,48,769,623], 'M0 249 C95 200 163 448 169 328 C188 277 125 176 211 172 C273 160 333 270 419 251 C486 276 528 110 588 89 L603 49 L625 51 L611 95 Q505 251 449 284 L458 299 L486 291 L486 308 L462 308 L496 340 L504 359 L522 341 Q522 392 497 413 L506 452 Q536 469 540 524 L543 538 L578 563 L603 571 Q629 533 648 565 L621 584 Q673 575 667 605 Q660 627 634 608 L609 596 L570 608 L547 615 L470 585 Q406 580 393 485 L381 469 L350 364 L350 345 L394 282 C321 284 233 171 209 210 C194 243 245 407 131 384 Q57 335 0 288Z M369 364 L390 422 L397 416 Q352 366 439 317 L432 288 L404 289Z M636 363 C645 288 762 283 766 371 C765 454 633 455 636 363Z'],
        // Only the signals, in a consistent position on both pages.
        [[230,139,526,542],'M254 139 L499 139 L525 517 Q521 544 497 542 L252 542 Q225 541 231 513 Z'],
        [[230,139,526,542],'M254 139 L499 139 L525 517 Q521 544 497 542 L252 542 Q225 541 231 513 Z'],
        // A nose, then a giant pink tongue.
        [[370,71,1064,674], 'M385 552 L397 522 L384 494 L424 435 L409 412 Q390 383 410 377 Q419 346 438 339 L441 317 L434 316 L443 295 L455 294 L452 314 L462 315 L450 337 Q484 325 518 383 L537 371 Q531 419 505 438 L528 456 L556 502 L538 524 L553 552 L531 565 L516 551 L495 571 L520 634 Q564 636 562 662 L486 669 L504 637 L478 574 L445 575 L425 640 Q450 651 444 672 L372 671 Q372 647 409 639 L430 560 L417 545 L406 565 Z M658 223 Q690 161 838 73 Q854 99 888 213 Q942 154 981 136 Q1063 225 1059 381 L1063 568 Q1039 561 1045 605 C1044 656 1002 639 1015 590 Q1001 490 1010 463 Q868 551 751 407 Q617 311 658 223Z'],
        [[281,25,1003,732], 'M280 657 Q287 626 418 623 Q293 584 390 582 Q391 428 534 299 L561 261 L546 226 Q461 164 558 50 Q683 6 793 43 Q915 95 984 214 Q973 273 857 282 Q749 447 783 596 C916 630 890 674 723 673 Q520 682 440 674 Q304 682 280 657Z M436 696 Q500 653 582 704 L581 730 L442 725Z'],
        // Waiting at the crossing, then the splash and the button.
        [[397,247,607,695], 'M430 416 Q420 399 434 385 Q430 310 500 301 L495 280 L501 279 L490 262 L492 252 L504 253 L516 295 L502 292 L508 302 Q549 307 566 344 L577 343 L575 384 L562 382 Q557 411 546 425 Q559 428 562 448 L604 485 Q610 496 595 505 L579 542 L598 558 L580 576 L554 555 L540 578 L567 644 Q605 663 592 683 Q555 694 527 678 Q527 659 549 647 L523 584 L476 581 L462 648 Q489 682 469 687 Q452 698 417 684 L443 650 L452 578 L439 573 L422 660 L399 658 L415 569 L408 555 L419 531 L401 500 Q395 488 417 478 L439 441 L448 426Z M537 578 L560 550 L571 557 L568 563 L553 561 L543 578Z M431 474 L416 493 L427 508Z M571 469 L580 512 L586 497Z'],
        [[259,266,790,756], 'M517 320 Q535 243 578 305 Q651 288 670 368 Q668 400 644 430 L667 449 L711 451 L769 472 L790 489 L777 506 L744 480 L669 467 Q687 537 646 570 L659 647 Q691 658 684 680 Q669 692 623 682 Q618 661 646 647 L630 576 L574 581 L559 646 Q597 671 562 689 Q500 700 519 665 L542 645 L555 575 Q531 564 525 516 Q504 498 512 561 Q514 600 488 595 C464 589 488 495 461 520 Q443 562 436 531 L428 466 L446 450 L525 442 L551 426 Q515 370 554 319 L541 303 L532 328Z M265 724 C263 679 447 684 448 723 Q455 761 304 749 Q264 754 265 724 Z'],
        // A button overhead.
        [[602,166,828,666], 'M606 196 C606 161 793 165 812 213 L807 268 L826 331 L765 396 Q788 500 754 540 L774 621 Q797 637 789 657 Q740 671 725 647 L759 621 L737 542 L685 541 L673 625 Q704 640 693 658 Q632 673 628 645 L658 620 L669 536 Q631 504 654 409 L603 318 L627 237 Q601 226 606 196Z M643 258 L628 313 L649 344 Q640 294 681 257Z M748 257 Q789 289 785 340 L803 321 L784 274Z'],
        // Ruby alone, and then the two friends together.
        [[56,139,706,770], 'M180 400 Q198 56 390 162 Q567 68 607 401 Q650 389 665 454 Q730 521 690 543 L673 543 Q689 589 631 577 Q605 627 566 584 L558 599 Q649 724 620 748 L577 770 L192 770 Q151 739 179 695 L226 615 L251 600 L193 585 L153 574 Q103 595 97 562 Q43 570 65 525 L122 475 Q117 381 156 398Z'],
        [[274,221,735,696], 'M277 634 L291 601 L278 589 L311 546 Q278 521 302 494 L321 484 L306 426 L322 419 L336 480 Q366 480 373 510 L384 505 L374 554 L397 596 L385 606 L398 642 Q385 676 345 656 Q314 673 277 634Z M349 455 L393 409 L413 384 Q447 169 549 242 Q659 177 671 382 Q693 375 702 427 Q751 484 726 489 L706 488 Q686 526 644 499 L673 560 Q704 615 658 618 Q662 671 605 680 Q565 688 547 667 Q489 723 450 644 L434 622 Q390 616 411 567 L447 508 L411 489 Q355 503 343 468Z']
    ];

    function cutout(ctx, img, path, scale) {
        const outline = NSS.Settings.option('outline');
        if (!NSS.Settings.is('outline','off')) {
            ctx.lineWidth = Math.max(4 / scale, 10);
            ctx.lineJoin = 'round';
            ctx.strokeStyle = outline.color || '#ffe934';
            ctx.stroke(path);
        }
        ctx.save();
        ctx.clip(path, 'evenodd');
        ctx.drawImage(img, 0, 0);
        ctx.restore();
    }

    function placement(box, room, size = 1) {
        const [l,t,r,b] = box;
        const k = size * Math.min(room.w/(r-l),room.h/(b-t));
        return { k, x: room.x+(room.w-(l+r)*k)/2, y: room.y+(room.h-(t+b)*k)/2 };
    }

    // Fill the extra paper with the original button print. Only tile the
    // empty green margin and complete buttons, never the robot or his card.
    function cover(ctx,img,left,top,right,bottom) {
        ctx.drawImage(img,5,40,8,8,left,top,right-left,bottom-top);
        for (let j=Math.floor(top/159)-1; j<bottom/159+1; j++) {
            for (let i=Math.floor(left/167)-1; i<right/167+1; i++) {
                const x=83+167*i, y=98+159*j+(i%2 ? -45:0);
                if (x>275 && x<798 && y>-26 && y<538) continue;
                const wide=(i+j)%3!==0;
                const d=wide?112:82;
                ctx.drawImage(img,28,53,116,116,x-d/2,y-d/2,d,d);
            }
        }
        ctx.save();
        ctx.clip(new Path2D(simple[0][1]));
        ctx.drawImage(img,0,0);
        ctx.restore();
    }

    // Continue the contours through the two points where each band of the
    // tire crosses the top and right edges. The JPEG is painted over this.
    function wheel(ctx) {
        function band(x,y,cy,color) {
            const cx=(x+1073)/2 + y*(y-2*cy)/(2*(1073-x));
            ctx.fillStyle=color;
            ctx.beginPath();
            ctx.arc(cx,cy,Math.hypot(cx-x,cy),0,2*Math.PI);
            ctx.fill();
        }
        band(821,535,43,ink);
        band(824,529,43,'#56595d');
        ctx.save();
        ctx.clip();
        band(875,508,60,'#6a6e71');
        band(993,278,9,'#59595d');
        band(1012,232,6,ink);
        band(1021,211,8,'#a4a7aa');
        band(1029,191,6,ink);
        band(1035,185,7,'#a6aaad');
        ctx.fillStyle='white';
        ctx.fill(new Path2D('M1064 91 Q1149 296 1356 344 Q1177 321 1064 106Z'));
        ctx.restore();
        ctx.fillStyle='#90b9d5';
        ctx.fill(new Path2D('M1067 530 Q1241 656 1441 645 Q1216 642 1067 560Z'));
        ctx.fill(new Path2D('M1067 654 Q1174 661 1336 653 Q1311 662 1158 667 L1067 666Z'));
        ctx.fillStyle='#397899';
        ctx.fill(new Path2D('M1067 659 Q1156 664 1266 659 L1067 666Z'));
    }

    function lace(ctx) {
        const draw=(path,fill)=>{
            const p=new Path2D(path);
            ctx.fillStyle=fill;ctx.fill(p);
            ctx.lineWidth=4;ctx.strokeStyle=ink;ctx.stroke(p);
        };
        draw('M4 251 C-63 287 -44 370 4 414 L4 356 Q-20 308 4 281Z','#a9abad');
        draw('M5 620 C-156 536 -202 194 -417 223 C-493 244 -472 318 -548 298 Q-447 352 -415 265 C-247 220 -245 582 5 672Z','#a9abad');
        ctx.fillStyle='#fff';
        ctx.fill(new Path2D('M5 625 C-96 583 -201 287 -303 268 C-198 303 -125 586 4 653Z'));
    }

    // Extend lines that cross the paper edge. The original drawing itself
    // is always rendered at a uniform scale.
    function paper(ctx,img,n,left,top,right,bottom) {
        if (n===1) { cover(ctx,img,left,top,right,bottom); return; }
        const w=img.width,h=img.height;
        if(n===4) {
            if(left<0) ctx.drawImage(img,0,0,5,h,left,0,1-left,h);
            if(top<0) ctx.drawImage(img,0,0,245,1,0,top,245,1-top);
            if(bottom>h) ctx.drawImage(img,0,h-1,245,1,0,h-1,245,bottom-h+1);
            if(left<0) ctx.drawImage(img,5,5,6,6,left,top,1-left,bottom-top);
        }
        if(n===5 && left<0) lace(ctx);
        if(n===10 || n===11) {
            if(left<0) ctx.drawImage(img,0,0,16,h,left,0,1-left,h);
            if(n===11) {
                // Continue the crosswalk behind the tire on wide screens.
                if(right>1240) {
                    ctx.save();
                    ctx.beginPath();
                    ctx.moveTo(1420,0); ctx.lineTo(1420,585);
                    ctx.quadraticCurveTo(1410,646,1240,663);
                    ctx.lineTo(right+1,677); ctx.lineTo(right+1,0);
                    ctx.clip();
                    ctx.drawImage(img,0,0,16,h,1240,0,right-1239,h);
                    ctx.restore();
                }
                wheel(ctx);
            } else if(right>w) ctx.drawImage(img,w-16,0,16,h,w-1,0,right-w+1,h);
        }
        ctx.drawImage(img,0,0);
    }

    function sheet(ctx,img,n,room,w,h,cvi,size,ph) {
        const [box,mask]=cvi?simple[n-1]:[focus[n-1]];
        const frame=placement(box,room,size);
        const k=frame.k;
        // These close-ups bleed off the bottom edge in the printed book.
        if(!cvi && [6,7,13].includes(n)) frame.y=Math.min(ph+12,h)-img.height*k;
        ctx.save();
        ctx.translate(frame.x,frame.y);
        ctx.scale(k,k);
        if(cvi) cutout(ctx,img,new Path2D(mask),k);
        else paper(ctx,img,n,-frame.x/k,-frame.y/k,(w-frame.x)/k,(h-frame.y)/k);
        ctx.restore();
    }

    // Use the actual red, blue and green buttons from page 15 for the
    // surrounding print and the little fasteners on the sewn end label.
    function button(ctx,img,x,y,r,i) {
        const [u,v,d]=[[432,305,64],[634,296,53],[841,321,51]][i];
        ctx.save();
        ctx.beginPath(); ctx.arc(x,y,r,0,2*Math.PI); ctx.clip();
        ctx.drawImage(img,u-d,v-d,2*d,2*d,x-r,y-r,2*r,2*r);
        ctx.restore();
    }

    function label(ctx,img,x,y,width,p,cvi) {
        if (p<=0) return;
        // Ease in and out so the label settles at full size without bouncing.
        const ease=p*p*(3-2*p);
        const s=width/560*ease;
        ctx.save();
        ctx.translate(x,y+(1-ease)*width*.06);
        ctx.rotate(-.052);
        ctx.scale(s,s);
        const patch=new Path2D('M-242 -81 Q-25 -92 235 -83 Q276 -83 275 -50 L276 49 Q276 82 234 83 Q36 91 -239 82 Q-277 80 -274 42 L-275 -45 Q-276 -82 -242 -81Z');
        ctx.lineJoin='round';
        ctx.translate(4,8);
        ctx.fillStyle=cvi?'#000':'#169fd8';ctx.fill(patch);
        ctx.lineWidth=5;ctx.strokeStyle=ink;ctx.stroke(patch);
        ctx.translate(-4,-8);
        ctx.fillStyle=cvi?'#ffec45':'#fff1ae';ctx.fill(patch);
        ctx.stroke(patch);
        if(!cvi) {
            ctx.save();ctx.scale(.957,.863);ctx.setLineDash([9,7]);
            ctx.lineWidth=2.8;ctx.strokeStyle='#ab6029';ctx.stroke(patch);ctx.restore();
            button(ctx,img,-236,-43,23,2);
            button(ctx,img,235,44,23,0);
        }
        ctx.font='800 120px "Baloo 2", "Trebuchet MS", sans-serif';
        ctx.textAlign='center';ctx.textBaseline='alphabetic';
        const m=ctx.measureText('The End');
        const typeScale=Math.min(403/m.width,100/(m.actualBoundingBoxAscent+m.actualBoundingBoxDescent || 100));
        ctx.scale(typeScale,typeScale);
        ctx.fillStyle=ink;
        ctx.fillText('The End',0,(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2);
        ctx.restore();
    }

    function lastPage(ctx,img,room,w,h,cvi,size,p) {
        const portrait=room.h>room.w*.92;
        const stage=portrait ? { ...room, h:room.h*.69 } : room;
        const {k,x,y}=placement(portrait ? [30,100,730,610] : [38,76,1028,625],stage,size);
        ctx.save();
        ctx.translate(x,y);ctx.scale(k,k);
        if(cvi) {
            cutout(ctx,img,new Path2D('M128 520 L154 500 L173 429 L155 418 L164 384 L124 355 L159 306 L183 300 L150 283 Q132 253 156 246 Q158 196 194 189 L173 130 L186 128 L202 187 Q245 183 261 247 L280 236 L278 257 L287 271 L282 298 L291 367 L273 355 L259 309 Q288 399 245 423 L274 491 L306 518 L236 526 L255 493 L224 431 L189 432 L172 492 L191 523 L128 526Z'),k);
            const row=portrait ? [[430,304,64,0],[614,199,53,1],[552,476,52,2]]
                : [[467,154,49,0],[687,142,46,1],[868,129,43,2]];
            for(const [u,v,r,i] of row) button(ctx,img,u,v,r,i);
        } else {
            // Finish the pattern beyond the trim on taller and wider displays.
            const left=-x/k,right=(w-x)/k,top=-y/k,bottom=(h-y)/k;
            for(let row=Math.floor(top/225);row<bottom/225;row++) {
                for(let col=Math.floor(left/253)-1;col<right/253;col++) {
                    const u=col*253+96+Math.abs(row%2)*93, v=row*225+85;
                    if(u>-60 && u<1190 && v>-100 && v<890) continue;
                    button(ctx,img,u,v,42+Math.abs((row+col)%3)*8,Math.abs(row+2*col)%3);
                }
            }
            button(ctx,img,634,11,54,1);
            button(ctx,img,521,721,54,1);
            button(ctx,img,808,738,95,2);
            button(ctx,img,1081,659,56,2);
            // At the trim the printer shows only part of four buttons.
            // Leave their complete counterparts visible on extended paper.
            ctx.clip(new Path2D('M0 0 H550 V70 H720 V0 H1073 V600 H430 V730 H0Z'));
            ctx.drawImage(img,0,0);
        }
        ctx.restore();
        const titleWidth=portrait?room.w*.84:Math.min(room.w*.545,room.h*1.48);
        label(ctx,img,room.x+room.w*(portrait ? .5 : .678),room.y+room.h*(portrait ? .79 : .5),titleWidth,p,cvi);
    }

    let elapsed=0;
    function draw(ctx,imageFor,w,ph,page,st) {
        if(w<=0 || ph<=0) return {s:1};
        const cvi=NSS.Settings.cvi(), n=page.number+1, h=st.h||ph;
        const img=imageFor(page.background);
        ctx.save();
        ctx.fillStyle=cvi?'#000':'#fff';ctx.fillRect(0,0,w,h);
        if(st.live && n!==15) elapsed=0;
        if(img) {
            // A portrait screen can use the space below Pause. On a short
            // landscape screen reserve the small strip to its left instead.
            let top=0, right=st.pictureW||w;
            for (const r of st.controls||[]) {
                if(r.left>=right || r.right<=0) continue;
                if(ph>r.bottom*2.6 && w/ph<1.18) top=Math.max(top,r.bottom+5);
                else if(r.left < right*.86) right=Math.min(right,Math.max(w*.6,r.left-9));
            }
            const pad=Math.min(right,ph-top)*(st.cover ? .022 : .053);
            const room={x:pad,y:top+pad,w:right-2*pad,h:ph-top-2*pad};
            const size=cvi && !st.cover && NSS.Settings.characterScale()===1 ? .8 : 1;
            if(n===15) {
                if(st.live && st.state!=='turning') elapsed+=st.dt||0;
                const skip=st.state==='idle'||window.matchMedia('(prefers-reduced-motion: reduce)').matches;
                lastPage(ctx,img,room,w,h,cvi,size,skip?1:Math.min(1,elapsed/1.5));
            } else sheet(ctx,img,n,room,w,h,cvi,size,ph);
        }
        ctx.restore();
        return {s:1};
    }

    return { pages, draw };
})();

NSS.registerStory({
    folder: 'whose-button-is-this',
    title: 'Whose Button Is This?',
    availableOn: '2026-12-21',
    description: 'A blue button bounces past a tiny robot. Can Tinny Tim find its owner on a street full of surprises?',
    readingTag: 'Short passages',
    tags: ['Adventure', 'Friendship', 'Robots'],
    storyType: 'adapted',
    numberedCover: true,
    autoReadParts: true,
    credits: {
        text: 'By Paul Kennedy • Art by James Woolley • Design by Louise Gale. © Book Dash, 2014. Adapted for switch access by NARBE LLC, with extended backgrounds and image descriptions. Created to expand access to stories for people who use switches and support a wider range of accessibility needs.',
        links: [
            { label: 'Book Dash', url: 'https://bookdash.org/books/whose-button-is-this/' },
            { label: 'StoryWeaver', url: 'https://storyweaver.org.in/stories/104875-whose-button-is-this' },
            { label: 'CC BY 4.0', url: 'https://creativecommons.org/licenses/by/4.0/' },
            { label: 'Disclaimer', url: 'https://storyweaver.org.in/terms_and_conditions' }
        ]
    },
    pages: NSS.WhoseButton.pages
});
