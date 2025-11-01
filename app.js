// app.js
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, signInWithEmailAndPassword, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getDatabase, ref, onValue, push, remove, set, update } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";
import { getStorage, ref as sRef, uploadBytes, getDownloadURL } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-storage.js";
import { firebaseConfig } from "./firebase-config.js";
import { THEMES } from "./themes.js";
import { awardSVG } from "./icons.js";

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getDatabase(app);
const storage = getStorage(app);

const $ = (s)=>document.querySelector(s);

// ---- Shared theme toggle & apply vars ----
document.addEventListener("DOMContentLoaded", ()=>{
  const localTheme = localStorage.getItem("theme") || "light";
  const localText = localStorage.getItem("textColor");
  const localPrimary = localStorage.getItem("primaryColor");
  const localBtnColor = localStorage.getItem("btnColor") || localPrimary || "#2150ff";
  const localBtnStyle = localStorage.getItem("btnStyle") || "solid";
  const localFont = localStorage.getItem("fontFamily") || "'Tajawal',system-ui,Arial";

  document.documentElement.setAttribute("data-theme", localTheme);
  if (localPrimary) document.documentElement.style.setProperty('--primary', localPrimary);
  if (localText) document.documentElement.style.setProperty('--text-override', localText);
  document.documentElement.style.setProperty('--btn-color', localBtnColor);
  document.body.setAttribute("data-btn-style", localBtnStyle);
  document.body.style.fontFamily = localFont;

  const tgl = document.getElementById("modeToggle");
  if (tgl){
    tgl.checked = localTheme === "dark";
    tgl.addEventListener("change",(e)=>{
      const t = e.target.checked ? "dark":"light";
      document.documentElement.setAttribute("data-theme", t);
      localStorage.setItem("theme", t);
      set(ref(db,"settings/theme"), { theme: t,
        primary: getComputedStyle(document.documentElement).getPropertyValue('--primary').trim(),
        text: getComputedStyle(document.documentElement).getPropertyValue('--text-override').trim(),
        btnColor: getComputedStyle(document.documentElement).getPropertyValue('--btn-color').trim(),
        btnStyle: document.body.getAttribute("data-btn-style"),
        font: localFont
      });
    });
  }
});

// ---- INDEX ----
if (location.pathname.endsWith("index.html") || location.pathname.endsWith("/")){
  const linksBox = $("#links");
  const adsSec = $("#adsSec");
  const adsText = $("#adsText");
  const honorsSec = $("#honorsSec");
  const honorGrid = $("#honorGrid");

  // live theme
  onValue(ref(db,"settings/theme"), (snap)=>{
    const v=snap.val(); if(!v) return;
    document.documentElement.setAttribute("data-theme", v.theme||"light");
    if (v.primary) document.documentElement.style.setProperty('--primary', v.primary);
    if (v.text) document.documentElement.style.setProperty('--text-override', v.text);
    if (v.btnColor) document.documentElement.style.setProperty('--btn-color', v.btnColor);
    if (v.btnStyle) document.body.setAttribute('data-btn-style', v.btnStyle);
    if (v.font) document.body.style.fontFamily=v.font;
    localStorage.setItem("theme", v.theme||"light");
    localStorage.setItem("primaryColor", v.primary||"");
    localStorage.setItem("textColor", v.text||"");
    localStorage.setItem("btnColor", v.btnColor||"");
    localStorage.setItem("btnStyle", v.btnStyle||"solid");
    localStorage.setItem("fontFamily", v.font||"'Tajawal',system-ui,Arial");
  });

  // links
  onValue(ref(db,"links"), (snap)=>{
    linksBox.innerHTML = "";
    const data = snap.val() || {};
    const arr = Object.entries(data).map(([id,v])=>({id,...v})).sort((a,b)=>(a.order||0)-(b.order||0));
    const fallback = [
      {label:"جدول القطاع", url:"#", icon:"🗓️"},
      {label:"حجز الإجازات", url:"#", icon:"🌴"},
      {label:"تبديل المناوبات", url:"#", icon:"🔄"},
      {label:"التشييك اليومي", url:"#", icon:"☀️"},
      {label:"الاقتراحات", url:"#", icon:"💡"}
    ];
    (arr.length?arr:fallback).forEach(v=>{
      const a = document.createElement("a");
      a.className="quick-link"; a.href=v.url; a.target="_blank";
      a.innerHTML = `<span class="quick-icon">${v.icon||"🔗"}</span><span class="quick-label">${v.label}</span>`;
      linksBox.appendChild(a);
    });
  });

  // ads
  onValue(ref(db,"ads"), (snap)=>{
    const data = snap.val()||{};
    const arr = Object.values(data);
    if (arr.length===0){ adsSec.classList.add("hidden"); return; }
    adsSec.classList.remove("hidden");
    adsText.textContent = " " + arr.map(a=>a.text).join("   •   ");
  });

  // honor
  onValue(ref(db,"honor"), (snap)=>{
    honorGrid.innerHTML="";
    const data = snap.val()||{};
    const arr = Object.values(data);
    if (arr.length===0){ honorsSec.classList.add("hidden"); return; }
    honorsSec.classList.remove("hidden");
    arr.forEach(h=>{
      const div = document.createElement("div");
      div.className = "honor " + (h.style ? ("honor--"+h.style) : "");
      const imgBlock = h.image ? `<div class="imgwrap"><img src="${h.image}" alt=""></div>` : "";
      div.innerHTML = `<div class="award">${awardSVG(h.badge||'crown')}</div>${imgBlock}
        <div class="title">${h.title||""}</div>
        <div class="sub">${h.center||""}</div>
        <div class="names">${(h.names||[]).join("\n")}</div>`;
      honorGrid.appendChild(div);
    });
  });
}

// ---- ADMIN ----
if (location.pathname.endsWith("admin.html")){
  const email = $("#email"), pass=$("#pass");
  const loginBtn = $("#loginBtn"), logoutBtn = $("#logoutBtn");
  const state = $("#authState");

  loginBtn.addEventListener("click", ()=>{
    signInWithEmailAndPassword(auth, email.value, pass.value).catch(e=>alert("فشل الدخول: "+e.message));
  });
  logoutBtn.addEventListener("click", ()=> signOut(auth));
  onAuthStateChanged(auth, (u)=>{ state.textContent = u? ("دخول: "+u.email):"غير مسجل دخول"; });

  // Populate Themes
  const themeSelect = $("#themeSelect"), themeGallery = $("#themeGallery");
  THEMES.forEach(t=>{
    const opt=document.createElement("option"); opt.value=t.id; opt.textContent=t.name; themeSelect.appendChild(opt);
    const card=document.createElement("div"); card.className="card"; card.style.cursor="pointer";
    card.innerHTML = `<div style="height:54px;border-radius:14px;background:linear-gradient(90deg, ${t.primary}, #ffffff33)"></div>
      <div style="margin-top:8px;font-weight:900">${t.name}</div>`;
    card.onclick=()=>{ document.documentElement.style.setProperty('--primary', t.primary); themeSelect.value=t.id; };
    themeGallery.appendChild(card);
  });

  const primaryColor = $("#primaryColor"), fontSelect = $("#fontSelect"), textPicker = $("#textColorPicker");
  const btnColorPicker = $("#btnColorPicker"), btnStyleSelect = $("#btnStyleSelect");

  $("#randomTheme").addEventListener("click", ()=>{
    const idx = Math.floor(Math.random()*THEMES.length);
    const t = THEMES[idx];
    themeSelect.value = t.id;
    document.documentElement.style.setProperty('--primary', t.primary);
  });

  $("#saveTheme").addEventListener("click", async ()=>{
    const id = themeSelect.value || 'light';
    const prim = primaryColor.value || '#2150ff';
    const font = fontSelect.value || "'Tajawal',system-ui,Arial";
    const text = textPicker.value || "";
    const btnColor = btnColorPicker.value || prim;
    const btnStyle = btnStyleSelect.value || "solid";
    localStorage.setItem("theme", id);
    localStorage.setItem("primaryColor", prim);
    localStorage.setItem("fontFamily", font);
    localStorage.setItem("textColor", text);
    localStorage.setItem("btnColor", btnColor);
    localStorage.setItem("btnStyle", btnStyle);
    document.documentElement.setAttribute("data-theme", id);
    document.documentElement.style.setProperty('--primary', prim);
    document.documentElement.style.setProperty('--text-override', text);
    document.documentElement.style.setProperty('--btn-color', btnColor);
    document.body.setAttribute("data-btn-style", btnStyle);
    document.body.style.fontFamily = font;
    await set(ref(db,"settings/theme"), {theme:id, primary:prim, font, text, btnColor, btnStyle});
    alert("تم حفظ وتطبيق الثيم.");
  });

  $("#resetTheme").addEventListener("click", async ()=>{
    const id='light', prim='#2150ff', font="'Tajawal',system-ui,Arial'", text='', btnColor='#2150ff', btnStyle='solid';
    localStorage.setItem("theme", id);
    localStorage.setItem("primaryColor", prim);
    localStorage.setItem("fontFamily", font);
    localStorage.setItem("textColor", text);
    localStorage.setItem("btnColor", btnColor);
    localStorage.setItem("btnStyle", btnStyle);
    document.documentElement.setAttribute("data-theme", id);
    document.documentElement.style.setProperty('--primary', prim);
    document.documentElement.style.setProperty('--text-override', text);
    document.documentElement.style.setProperty('--btn-color', btnColor);
    document.body.setAttribute("data-btn-style", btnStyle);
    document.body.style.fontFamily = font;
    await set(ref(db,"settings/theme"), {theme:id, primary:prim, font, text, btnColor, btnStyle});
  });

  onValue(ref(db,"settings/theme"), (snap)=>{
    const v=snap.val(); if(!v) return;
    themeSelect.value = v.theme || 'light';
    primaryColor.value = v.primary || '#2150ff';
    fontSelect.value = v.font || "'Tajawal',system-ui,Arial";
    if (v.text) textPicker.value = v.text;
    if (v.btnColor) btnColorPicker.value = v.btnColor;
    if (v.btnStyle) btnStyleSelect.value = v.btnStyle;
    document.documentElement.setAttribute("data-theme", v.theme||'light');
    if (v.primary) document.documentElement.style.setProperty('--primary', v.primary);
    if (v.text) document.documentElement.style.setProperty('--text-override', v.text);
    if (v.btnColor) document.documentElement.style.setProperty('--btn-color', v.btnColor);
    if (v.btnStyle) document.body.setAttribute("data-btn-style", v.btnStyle);
    document.body.style.fontFamily = v.font || "'Tajawal',system-ui,Arial";
  });

  // Ads
  $("#addAd").addEventListener("click", async ()=>{
    const txt = $("#adText").value.trim(); if(!txt) return;
    await push(ref(db,"ads"), {text:txt, ts:Date.now()});
    $("#adText").value="";
  });
  const adsList = $("#adsList");
  onValue(ref(db,"ads"), (snap)=>{
    adsList.innerHTML=""; const data=snap.val()||{};
    Object.entries(data).forEach(([id,v])=>{
      const row=document.createElement("div"); row.className="quick-link";
      row.innerHTML=`<span class="quick-label">${v.text}</span>`;
      const del=document.createElement("button"); del.className="chip ghost"; del.textContent="حذف";
      del.onclick=()=> remove(ref(db,"ads/"+id));
      row.appendChild(del); adsList.appendChild(row);
    });
  });

  // Honor + image upload
  let honorImageFile = null;
  const honorImageInput = document.getElementById("honorImage");
  honorImageInput.addEventListener("change",(e)=>{ honorImageFile = e.target.files[0] || null; });

  $("#addHonor").addEventListener("click", async ()=>{
    const title = $("#honorTitle").value.trim();
    const center = $("#honorCenter").value.trim();
    const names  = $("#honorNames").value.trim().split(",").map(s=>s.trim()).filter(Boolean);
    const badge  = $("#honorBadge").value;
    const style  = $("#honorStyle").value || "classic";
    if(!title) return alert("اكتب عنوان اللوحة");

    let imageURL = "";
    if (honorImageFile){
      const path = `honorImages/${Date.now()}_${honorImageFile.name.replace(/\s+/g,'_')}`;
      const storageRef = sRef(storage, path);
      await uploadBytes(storageRef, honorImageFile);
      imageURL = await getDownloadURL(storageRef);
    }

    await push(ref(db,"honor"), {title, center, names, badge, style, image: imageURL, ts:Date.now()});
    $("#honorTitle").value=$("#honorCenter").value=$("#honorNames").value="";
    if (honorImageInput) honorImageInput.value="";
    honorImageFile=null;
  });

  const honorList = $("#honorList");
  onValue(ref(db,"honor"), (snap)=>{
    honorList.innerHTML=""; const data=snap.val()||{};
    Object.entries(data).forEach(([id,v])=>{
      const row=document.createElement("div"); row.className="quick-link";
      row.innerHTML = `<span class="quick-label">${v.title}</span> <span class="quick-icon">🎖️</span>`;
      const del=document.createElement("button"); del.className="chip ghost"; del.textContent="حذف";
      del.onclick=()=> remove(ref(db,"honor/"+id));
      row.appendChild(del); honorList.appendChild(row);
    });
  });

  // Links + Drag & Drop
  const linksList=$("#linksList");
  $("#addLink").addEventListener("click", async ()=>{
    const label=$("#linkLabel").value.trim();
    const url=$("#linkURL").value.trim();
    const icon=$("#linkIcon").value.trim()||"🔗";
    if(!label||!url) return alert("أكمل الحقول");
    await push(ref(db,"links"), {label,url,icon, order:Date.now()});
    $("#linkLabel").value=$("#linkURL").value=$("#linkIcon").value="";
  });

  let dragId=null;
  function renderLinksAdmin(data){
    linksList.innerHTML="";
    const items=Object.entries(data).map(([id,v])=>({id,...v})).sort((a,b)=>(a.order||0)-(b.order||0));
    items.forEach((it)=>{
      const row=document.createElement("div"); row.className="quick-link"; row.draggable=true; row.dataset.id=it.id;
      row.innerHTML=`<span class="quick-icon">${it.icon||"🔗"}</span> <span class="quick-label">${it.label}</span>`;
      const del=document.createElement("button"); del.className="chip ghost"; del.textContent="حذف"; del.onclick=()=> remove(ref(db,"links/"+it.id));
      row.appendChild(del);

      row.addEventListener("dragstart", ()=>{ dragId=it.id; row.style.opacity=".6"; });
      row.addEventListener("dragend", ()=>{ row.style.opacity="1"; });
      row.addEventListener("dragover", (e)=>{ e.preventDefault(); row.style.outline="2px dashed var(--primary)"; });
      row.addEventListener("dragleave", ()=>{ row.style.outline="none"; });
      row.addEventListener("drop", async ()=>{
        row.style.outline="none"; if(!dragId || dragId===it.id) return;
        const ids=Array.from(linksList.children).map(n=>n.dataset.id);
        const updates={}; ids.forEach((id,idx)=> updates[id+'/order']=(idx+1)*1000 );
        await update(ref(db,'links'), updates);
      });

      linksList.appendChild(row);
    });
  }
  onValue(ref(db,"links"), (snap)=>{ renderLinksAdmin(snap.val()||{}); });
}
