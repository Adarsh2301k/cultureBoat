const header=document.getElementById("siteHeader");
const mobileMenu=document.getElementById("mobileMenu");
const menuOpen=document.getElementById("menuOpen");
const menuClose=document.getElementById("menuClose");

window.addEventListener("scroll",()=>header.classList.toggle("is-scrolled",window.scrollY>35),{passive:true});

function closeMenu(){
  mobileMenu.classList.remove("is-open");
  mobileMenu.setAttribute("aria-hidden","true");
  menuOpen.setAttribute("aria-expanded","false");
  document.body.style.overflow="";
}

menuOpen.addEventListener("click",()=>{
  mobileMenu.classList.add("is-open");
  mobileMenu.setAttribute("aria-hidden","false");
  menuOpen.setAttribute("aria-expanded","true");
  document.body.style.overflow="hidden";
});
menuClose.addEventListener("click",closeMenu);
mobileMenu.querySelectorAll("a").forEach(link=>link.addEventListener("click",closeMenu));
document.addEventListener("keydown",event=>{
  if(event.key==="Escape")closeMenu();
});

const waterCanvas=document.getElementById("contactWater");
const waterContext=waterCanvas?.getContext("2d");
const waterMotionPreference=window.matchMedia("(prefers-reduced-motion: reduce)");

if(waterCanvas&&waterContext){
  let waterImage;
  let animationFrame=0;
  let lastFrameTime=0;

  function drawWater(timestamp){
    const width=Math.max(1,Math.ceil(waterCanvas.clientWidth/7));
    const height=Math.max(1,Math.ceil(waterCanvas.clientHeight/7));
    if(!waterImage||waterCanvas.width!==width||waterCanvas.height!==height){
      waterCanvas.width=width;
      waterCanvas.height=height;
      waterImage=waterContext.createImageData(width,height);
    }

    const pixels=waterImage.data;
    const time=timestamp*.00135;
    for(let y=0;y<height;y++){
      const vertical=y/height*Math.PI*4.5;
      for(let x=0;x<width;x++){
        const horizontal=x/width*Math.PI*6;
        const flowX=horizontal+Math.sin(vertical*.68+time*.55)*.9+Math.cos(vertical*1.2-time*.32)*.4;
        const flowY=vertical+Math.sin(horizontal*.55-time*.42)*.75+Math.cos(horizontal*1.05+time*.3)*.35;
        const waveA=Math.sin(flowX*.78+Math.sin(flowY*.65+time*.3)*.75);
        const waveB=Math.cos(flowY*.82+Math.sin(flowX*.58-time*.25)*.7);
        const waveC=Math.sin((flowX+flowY)*.48+time*.18);
        const shade=(waveA+waveB+waveC+3)/6;
        const index=(y*width+x)*4;
        pixels[index]=42+shade*55;
        pixels[index+1]=88+shade*60;
        pixels[index+2]=110+shade*65;
        pixels[index+3]=145;
      }
    }
    waterContext.putImageData(waterImage,0,0);
  }

  function updateWater(){
    if(animationFrame)cancelAnimationFrame(animationFrame);
    animationFrame=0;
    lastFrameTime=0;
    drawWater(0);
    if(!waterMotionPreference.matches&&!document.hidden)animationFrame=requestAnimationFrame(animateWater);
  }

  function animateWater(timestamp){
    animationFrame=0;
    if(document.hidden)return;
    if(!lastFrameTime||timestamp-lastFrameTime>=40){
      drawWater(waterMotionPreference.matches?0:timestamp);
      lastFrameTime=timestamp;
    }
    if(!waterMotionPreference.matches)animationFrame=requestAnimationFrame(animateWater);
  }

  window.addEventListener("resize",updateWater,{passive:true});
  document.addEventListener("visibilitychange",updateWater);
  waterMotionPreference.addEventListener("change",updateWater);
  updateWater();
}

document.getElementById("contact-form").addEventListener("submit",event=>{
  event.preventDefault();
  const formData=new FormData(event.currentTarget);
  const name=formData.get("name");
  const body=[
    `Name: ${name}`,
    `Email: ${formData.get("email")}`,
    `Phone: ${formData.get("phone")||"Not provided"}`,
    "",
    "Project details:",
    formData.get("project")
  ].join("\n");
  const subject=`Project enquiry from ${name}`;
  window.location.href=`mailto:hello@cultreboat.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
});
