"use strict";
const $ = (s) => document.querySelector(s);
const input = $("#videoUrl"), processBtn = $("#downloadBtn"), result = $("#result"), statusText = $("#statusText"), toast = $("#toast");
$("#year").textContent = new Date().getFullYear();

function notify(message){toast.textContent=message;toast.classList.add("show");clearTimeout(notify.timer);notify.timer=setTimeout(()=>toast.classList.remove("show"),2600)}
function validTikTokUrl(value){
  try { const u=new URL(value); return /(^|\.)tiktok\.com$/i.test(u.hostname) || /(^|\.)vm\.tiktok\.com$/i.test(u.hostname); }
  catch{return false;}
}
$("#pasteBtn").addEventListener("click",async()=>{
  try{const text=await navigator.clipboard.readText();if(!text)throw new Error();input.value=text.trim();notify("Link berhasil ditempel.");}
  catch{input.focus();notify("Clipboard tidak tersedia. Tempel link secara manual.");}
});
input.addEventListener("keydown",e=>{if(e.key==="Enter")processBtn.click()});
processBtn.addEventListener("click",async()=>{
  const url=input.value.trim();
  result.hidden=true;
  if(!url){notify("Masukkan link TikTok terlebih dahulu.");input.focus();return;}
  if(!validTikTokUrl(url)){notify("Link tidak valid. Gunakan tautan TikTok.");return;}
  // Connect a real, authorized downloader API here. See README.md.
  processBtn.disabled=true;processBtn.innerHTML='Memeriksa <span>…</span>';statusText.textContent="Memvalidasi tautan…";
  await new Promise(r=>setTimeout(r,650));
  processBtn.disabled=false;processBtn.innerHTML='Proses <span>→</span>';statusText.textContent="Menunggu konfigurasi API";
  result.innerHTML='<strong>Link valid ✓</strong><br>Frontend Snap Rafz siap. Untuk mengambil file MP4/MP3, hubungkan endpoint backend downloader pada <code>API_ENDPOINT</code> di <code>app.js</code>. Lihat petunjuk integrasi di README.';
  result.hidden=false;
});
document.querySelector(".menu-toggle").addEventListener("click",()=>document.querySelector(".topbar nav").classList.toggle("open"));
document.querySelectorAll(".topbar nav a").forEach(a=>a.addEventListener("click",()=>document.querySelector(".topbar nav").classList.remove("open")));
