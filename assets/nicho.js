(function(){
  var b=document.getElementById("burger"),m=document.getElementById("mnav");
  if(b&&m){b.addEventListener("click",function(){var o=m.classList.toggle("open");b.setAttribute("aria-expanded",String(o));b.setAttribute("aria-label",o?"Cerrar menú":"Abrir menú")});}
  var h=document.querySelector(".hero");
  if(h&&"IntersectionObserver" in window){new IntersectionObserver(function(es){es.forEach(function(e){document.body.classList.toggle("hero-in",e.isIntersecting)})},{rootMargin:"0px 0px -15% 0px"}).observe(h);}
  var c=document.getElementById("chat");if(c)c.classList.add("play");
  /* aparecer al bajar, igual que en la portada */
  if(matchMedia("(prefers-reduced-motion: reduce)").matches||!("IntersectionObserver" in window))return;
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("on");io.unobserve(e.target)}})},{rootMargin:"0px 0px -8% 0px"});
  [".shead",".range>li",".cmp",".faq",".close .in"].forEach(function(g){document.querySelectorAll(g).forEach(function(el){var i=Array.prototype.indexOf.call(el.parentElement.children,el);el.style.setProperty("--d",(Math.min(i,4)*.06)+"s");el.classList.add("rv");io.observe(el)})});
})();
