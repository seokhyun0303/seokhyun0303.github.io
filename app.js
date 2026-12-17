(() => {
  "use strict";
  const $ = q => document.querySelector(q);
  const lang = document.documentElement.lang;
  const tr = (ko,en) => lang === "ko" ? ko : en;
  const sections = [...$("#nav").children].map(a => a.hash.slice(1));
  const papers = JSON.parse($("#bib-data").textContent);
  const dialog = $("#citation");
  const switcher = $("#language");
  if (location.protocol === "file:" && lang === "ko") switcher.href = "index.html";
  const requested = new URLSearchParams(location.search).get("lang");
  if (["en", "ko"].includes(requested) && requested !== lang) {
    location.replace(switcher.href + location.hash);
    return;
  }
  // Keep the reader's place and expanded projects across language changes.
  const stateKey = "research-portfolio:language";
  try {
    const saved = JSON.parse(sessionStorage.getItem(stateKey));
    sessionStorage.removeItem(stateKey);
    if (saved && saved.url === location.href && Date.now() - saved.time < 15000) {
      for (const item of document.querySelectorAll("details")) item.open = saved.open.includes(item.id);
    }
  } catch {}
  switcher.addEventListener("click", () => {
    const active = $("#nav a[aria-current]")?.hash;
    switcher.hash = active && active !== "#about" ? active : "";
    const open = [...document.querySelectorAll("details[open]")].map(item => item.id);
    try { sessionStorage.setItem(stateKey, JSON.stringify({open, url: switcher.href, time: Date.now()})); } catch {}
  });
  function menu(open) {
    $("#menu").setAttribute("aria-expanded", String(open));
    $(".site-head").classList.toggle("open",open);
  }
  function updateActive() {
    let active = "about";
    for (const id of sections) {
      if ($("#"+id).getBoundingClientRect().top <= 135) active = id;
    }
    if (scrollY + innerHeight >= document.documentElement.scrollHeight-2) active="projects";
    for (const a of $("#nav").children) {
      if(a.hash === "#"+active) a.setAttribute("aria-current","location");
      else a.removeAttribute("aria-current");
    }
  }
  $("#menu").onclick = () => menu(!$(".site-head").classList.contains("open"));
  document.addEventListener("click",e=>{ if(!e.target.closest("#menu"))menu(false) });
  document.addEventListener("keydown",e=>{
    if(e.key==="Escape" && $(".site-head").classList.contains("open")) {menu(false);$("#menu").focus()}
  });
  $("#publications").addEventListener("click",e=>{
    const btn=e.target.closest("[data-cite]");
    if(!btn)return;
    const a=papers[Number(btn.dataset.cite)];
    const key=a.authors[0].split(" ").pop().toLowerCase()+a.year+a.title.split(" ")[0].toLowerCase();
    $("#citation-text").value = `@article{${key},
  title = {{${a.title}}},
  author = {${a.authors.join(" and ")}},
  journal = {${a.journal}},
  year = {${a.year}},
  volume = {${a.volume}},
  number = {${a.issue}},
  pages = {${a.article}},
  doi = {${a.doi}}
}`;
    $("#copy-status").textContent="";
    dialog.showModal();
  });
  $(".dismiss").onclick=()=>dialog.close();
  dialog.onclick=e=>{if(e.target===dialog && !dialog.matches(":hover"))dialog.close()};
  $("#copy").onclick=async()=>{
    const field=$("#citation-text");
    let ok=false;
    try {await navigator.clipboard.writeText(field.value);ok=true}
    catch {field.select();try {ok=document.execCommand("copy")} catch {}}
    $("#copy-status").textContent=ok?tr("복사했습니다.","Copied."):tr("선택된 내용을 복사해 주세요.","Copy the selected text.");
  };
  updateActive();
  window.addEventListener("scroll",updateActive,{passive:true});
  window.addEventListener("resize",updateActive);
  window.addEventListener("load",updateActive);
})();
