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
