const header=document.getElementById("siteHeader");
const mobileMenu=document.getElementById("mobileMenu");
const menuOpen=document.getElementById("menuOpen");
const menuClose=document.getElementById("menuClose");
window.addEventListener("scroll",()=>header.classList.toggle("is-scrolled",window.scrollY>35),{passive:true});
function closeMenu(){mobileMenu.classList.remove("is-open");mobileMenu.setAttribute("aria-hidden","true");menuOpen.setAttribute("aria-expanded","false");document.body.style.overflow=""}
menuOpen.addEventListener("click",()=>{mobileMenu.classList.add("is-open");mobileMenu.setAttribute("aria-hidden","false");menuOpen.setAttribute("aria-expanded","true");document.body.style.overflow="hidden"});
menuClose.addEventListener("click",closeMenu);
mobileMenu.querySelectorAll("a").forEach(a=>a.addEventListener("click",closeMenu));
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeMenu()});

const customCursor=document.getElementById("customCursor");
const customCursorMedia=window.matchMedia("(hover: hover) and (pointer: fine)");
const cursorMotionPreference=window.matchMedia("(prefers-reduced-motion: reduce)");
if(customCursor&&customCursorMedia.matches&&!cursorMotionPreference.matches){
  const cursorDot=customCursor.querySelector(".custom-cursor__dot");
  const cursorRing=customCursor.querySelector(".custom-cursor__ring");
  document.body.classList.add("has-custom-cursor");
  document.addEventListener("pointermove",event=>{
    if(event.pointerType==="touch")return;
    const position=`translate3d(${event.clientX}px,${event.clientY}px,0) translate(-50%,-50%)`;
    cursorDot.style.transform=position;
    cursorRing.style.transform=position;
    customCursor.classList.add("is-visible");
    const target=event.target;
    customCursor.classList.toggle("is-hovering",target instanceof Element&&Boolean(target.closest("a,button,.moving-image,[role='button'],input,textarea,select,summary")));
  },{passive:true});
  document.addEventListener("pointerout",event=>{
    if(!event.relatedTarget)customCursor.classList.remove("is-visible","is-hovering");
  });
}

const intro=document.querySelector(".intro");
const introMotionPreference=window.matchMedia("(prefers-reduced-motion: reduce)");
if(intro&&window.matchMedia("(hover: hover) and (pointer: fine)").matches){
  const introTrail=intro.querySelector(".intro-image-trail");
  const trailImages=Array.from(document.querySelectorAll(".image-column .moving-image img")).slice(0,12).map(image=>image.currentSrc||image.src).filter(Boolean);
  let activeTrailCards=[];
  let lastTrailX=null;
  let lastTrailY=null;
  let trailImageIndex=-1;
  let trailZIndex=20;
  if(introTrail&&trailImages.length){
    intro.addEventListener("pointermove",event=>{
      if(event.pointerType==="touch"||introMotionPreference.matches)return;
      const bounds=intro.getBoundingClientRect();
      const relativeX=event.clientX-bounds.left;
      const relativeY=event.clientY-bounds.top;
      if(lastTrailX!==null&&Math.hypot(relativeX-lastTrailX,relativeY-lastTrailY)<68)return;
      lastTrailX=relativeX;
      lastTrailY=relativeY;
      trailImageIndex=(trailImageIndex+1)%trailImages.length;
      const card=document.createElement("div");
      card.className="intro-trail-card";
      card.style.zIndex=String(trailZIndex++);
      card.style.transition="none";
      const image=document.createElement("img");
      image.src=trailImages[trailImageIndex];
      image.alt="";
      image.decoding="async";
      card.append(image);
      introTrail.append(card);
      const halfWidth=card.offsetWidth/2;
      const halfHeight=card.offsetHeight/2;
      const x=Math.max(halfWidth+8,Math.min(bounds.width-halfWidth-8,relativeX));
      const y=Math.max(halfHeight+8,Math.min(bounds.height-halfHeight-8,relativeY));
      const normalizedX=(relativeX/bounds.width-.5)*2;
      const normalizedY=(relativeY/bounds.height-.5)*2;
      const rotation=(Math.random()-.5)*14;
      const transform=`translate3d(${x}px,${y}px,0) translate(-50%,-50%) perspective(700px) rotateX(${-normalizedY*5}deg) rotateY(${normalizedX*6}deg) rotateZ(${rotation}deg)`;
      card.style.transform=`${transform} scale(.82)`;
      void card.offsetWidth;
      card.style.removeProperty("transition");
      activeTrailCards.push(card);
      while(activeTrailCards.length>12)activeTrailCards.shift().remove();
      window.requestAnimationFrame(()=>{
        card.style.opacity="1";
        card.style.transform=`${transform} scale(1)`;
      });
      window.setTimeout(()=>{
        if(!card.isConnected)return;
        card.style.opacity="0";
        card.style.transform=`${transform} scale(.92)`;
        window.setTimeout(()=>{
          card.remove();
          activeTrailCards=activeTrailCards.filter(activeCard=>activeCard!==card);
        },280);
      },760);
    },{passive:true});
    intro.addEventListener("pointerleave",()=>{
      lastTrailX=null;
      lastTrailY=null;
    });
  }
}

// Map scroll progress through the pinned section to staggered vertical image movement and title reveals.
const experience=document.querySelector(".scroll-experience");
const stage=document.querySelector(".experience-stage");
const leftCol=document.querySelector(".column-left");
const rightCol=document.querySelector(".column-right");
const titleWindow=document.getElementById("categoryTitleWindow");
const category=document.getElementById("activeCategory");
const nextCategory=document.getElementById("nextCategory");
const counter=document.getElementById("stageCounter");
const labels=["DESIGN","PR","SOCIAL"];
let lastIndex=labels.indexOf(category.textContent.trim());
let categoryChangeTimeout;
function updateExperience(){
  const rect=experience.getBoundingClientRect();
  const total=experience.offsetHeight-window.innerHeight;
  const progress=Math.max(0,Math.min(1,-rect.top/total));
  const stageHeight=stage.clientHeight;
  const leftTravel=Math.max(0,leftCol.scrollHeight-stageHeight);
  const rightTravel=Math.max(0,rightCol.scrollHeight-stageHeight);
  leftCol.style.transform=`translate3d(0,${-progress*leftTravel}px,0)`;
  rightCol.style.transform=`translate3d(0,${-(1-progress)*rightTravel}px,0)`;
  const index=Math.min(2,Math.floor(progress*3.01));
  if(index!==lastIndex){
    window.clearTimeout(categoryChangeTimeout);
    if(window.matchMedia("(prefers-reduced-motion: reduce)").matches){
      titleWindow.classList.remove("is-transitioning");
      category.textContent=labels[index];
      nextCategory.textContent="";
      counter.innerHTML=`0${index+1} <i>—</i> 03`;
    }else{
      category.style.transition="none";
      nextCategory.style.transition="none";
      titleWindow.classList.remove("is-transitioning");
      void titleWindow.offsetWidth;
      nextCategory.textContent=labels[index];
      category.style.removeProperty("transition");
      nextCategory.style.removeProperty("transition");
      void titleWindow.offsetWidth;
      titleWindow.classList.add("is-transitioning");
      categoryChangeTimeout=window.setTimeout(()=>{
        category.style.transition="none";
        category.textContent=labels[index];
        nextCategory.textContent="";
        titleWindow.classList.remove("is-transitioning");
        void titleWindow.offsetWidth;
        category.style.removeProperty("transition");
        counter.innerHTML=`0${index+1} <i>—</i> 03`;
      },700);
    }
    lastIndex=index;
  }
}
window.addEventListener("scroll",updateExperience,{passive:true});
window.addEventListener("resize",updateExperience);
updateExperience();
