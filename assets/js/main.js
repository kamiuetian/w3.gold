(function(){
  const cfg = window.W3_CONFIG || {};
  const $ = (sel, root=document) => root.querySelector(sel);
  const $$ = (sel, root=document) => Array.from(root.querySelectorAll(sel));

  // Language
  const html = document.documentElement;
  if(cfg.languages && cfg.languages.length){
    const stored = localStorage.getItem("w3_lang");
    const initial = stored && cfg.languages.includes(stored) ? stored : (cfg.defaultLang || "en");
    html.setAttribute("data-lang", initial);
  } else {
    html.setAttribute("data-lang","en");
  }

  const toast = $("#toast");
  function showToast(msg){
    if(!toast) return;
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(()=>toast.classList.remove("show"), 2200);
  }

  // Copy helpers
  $$(".copy-domain").forEach(btn=>{
    btn.addEventListener("click", async ()=>{
      try{
        await navigator.clipboard.writeText(cfg.domain || "");
        showToast("Copied: " + (cfg.domain || ""));
      }catch(e){
        showToast("Copy not available");
      }
    });
  });

  // Inquiry modal
  const modal = $("#inquiryModal");
  const openBtns = $$(".open-inquiry");
  const closeBtns = $$(".close-modal");
  function openModal(){ if(modal){ modal.classList.add("show"); } }
  function closeModal(){ if(modal){ modal.classList.remove("show"); } }

  openBtns.forEach(b=>b.addEventListener("click", (e)=>{ e.preventDefault(); openModal(); }));
  closeBtns.forEach(b=>b.addEventListener("click", (e)=>{ e.preventDefault(); closeModal(); }));
  if(modal){
    modal.addEventListener("click",(e)=>{ if(e.target === modal) closeModal(); });
    document.addEventListener("keydown",(e)=>{ if(e.key==="Escape") closeModal(); });
  }

  // Mailto builder (email-only)
  function buildMailto(payload){
    const to = cfg.contactEmail || "inquiries@ranzotech.com";
    const subject = encodeURIComponent(`Confidential Inquiry — ${cfg.domain}`);
    const lines = [];
    lines.push(`Domain of interest: ${cfg.domain}`);
    lines.push(`Displayed acquisition mailbox: ${cfg.displayEmail}`);
    lines.push("");
    lines.push("Buyer details:");
    lines.push(`- Name: ${payload.name || ""}`);
    lines.push(`- Organization: ${payload.org || ""}`);
    lines.push(`- Role/Title: ${payload.role || ""}`);
    lines.push(`- Buyer type: ${payload.type || ""}`);
    lines.push(`- Intended use: ${payload.use || ""}`);
    lines.push(`- Budget band: ${payload.budget || ""}`);
    lines.push("");
    lines.push("Acquisition notes:");
    lines.push("- Price: Price upon request to qualified buyers.");
    lines.push("- Preferred process: NDA → proof-of-funds → escrow → transfer.");
    lines.push("");
    lines.push("Message:");
    lines.push(payload.msg || "");
    lines.push("");
    lines.push(`Sent from: ${location.href}`);
    const body = encodeURIComponent(lines.join("\n"));
    return `mailto:${to}?subject=${subject}&body=${body}`;
  }

  const form = $("#inquiryForm");
  if(form){
    form.addEventListener("submit", (e)=>{
      e.preventDefault();
      const payload = {
        name: $("#f_name")?.value.trim(),
        org: $("#f_org")?.value.trim(),
        role: $("#f_role")?.value.trim(),
        type: $("#f_type")?.value,
        use: $("#f_use")?.value.trim(),
        budget: $("#f_budget")?.value,
        msg: $("#f_msg")?.value.trim(),
      };
      const url = buildMailto(payload);
      window.location.href = url;
      closeModal();
      showToast("Opening your email client…");
    });
  }

  // Language toggle button
  const langBtn = $("#langToggle");
  if(langBtn && cfg.languages && cfg.languages.length){
    langBtn.addEventListener("click", ()=>{
      const current = html.getAttribute("data-lang") || "en";
      const next = current === "en" ? (cfg.languages.includes("de") ? "de" : "en") : "en";
      html.setAttribute("data-lang", next);
      localStorage.setItem("w3_lang", next);
      showToast(next === "de" ? "Deutsch" : "English");
    });
  }

  // Hero parallax (subtle)
  const hero = $(".hero .bg");
  if(hero){
    let ticking = false;
    window.addEventListener("scroll", ()=>{
      if(ticking) return;
      ticking = true;
      window.requestAnimationFrame(()=>{
        const y = window.scrollY || 0;
        hero.style.backgroundPosition = `center ${Math.min(30, y*0.08)}px`;
        ticking = false;
      });
    }, {passive:true});
  }

  // Market strip: placeholder values; API-ready hook
  function setTicker(sym, price){
    document.querySelectorAll(`[data-ticker="${sym}"]`).forEach(el=>{ el.textContent = price; });
  }

  // Default placeholders (no external calls by design)
  setTicker("BTC","—");
  setTicker("ETH","—");
  setTicker("AUX","—");

  // If developer later injects window.W3_MARKET_DATA, we render it
  if(window.W3_MARKET_DATA){
    const md = window.W3_MARKET_DATA;
    if(md.BTC) setTicker("BTC", md.BTC);
    if(md.ETH) setTicker("ETH", md.ETH);
    if(md.AUX) setTicker("AUX", md.AUX);
  }

})();
