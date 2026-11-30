(() => {
  const config = window.NAVTIDE_CONFIG || {};
  const apkUrl = typeof config.apkUrl === "string" ? config.apkUrl.trim() : "";
  const links = document.querySelectorAll(".download-link");
  const status = document.getElementById("download-state");
  const heroStatus = document.getElementById("hero-download-status");
  const versionEl = document.getElementById("app-version");
  const sizeEl = document.getElementById("app-size");
  const yearEl = document.getElementById("year");

  if (yearEl) yearEl.textContent = new Date().getFullYear();
  if (versionEl && config.version) versionEl.textContent = config.version;

  // لا نستخدم fetch/HEAD لفحص رابط خارجي؛ بعض مزودي الملفات يمنعون فحص CORS.
  // بمجرد ضبط رابط HTTPS حقيقي في site-config.js يتم تفعيل زر التحميل.
  const isConfiguredUrl = (() => {
    try {
      const parsed = new URL(apkUrl);
      return parsed.protocol === "https:" &&
        !/YOUR-SITE|YOUR-REPO|OWNER|REPOSITORY|example\.com/i.test(apkUrl);
    } catch (_) {
      return false;
    }
  })();

  if (isConfiguredUrl) {
    links.forEach((link) => {
      link.href = apkUrl;
      link.removeAttribute("aria-disabled");
      link.classList.remove("is-disabled");
      link.setAttribute("target", "_blank");
      link.setAttribute("rel", "noopener noreferrer");
      link.removeAttribute("download");
    });
    if (sizeEl) sizeEl.textContent = config.apkSize || "سيظهر أثناء التنزيل";
    if (status) status.textContent = "رابط تنزيل APK جاهز. تأكد من اسم التطبيق ومصدر الملف قبل التثبيت.";
    if (heroStatus) heroStatus.textContent = "ملف التثبيت الرسمي متاح للتنزيل.";
  } else {
    links.forEach((link) => {
      link.href = "#download";
      link.setAttribute("aria-disabled", "true");
      link.classList.add("is-disabled");
      link.removeAttribute("target");
      link.removeAttribute("rel");
      link.removeAttribute("download");
    });
    if (sizeEl) sizeEl.textContent = "غير متاح حالياً";
    if (status) status.textContent = "أضف رابط APK المباشر في ملف site-config.js لتفعيل التحميل.";
    if (heroStatus) heroStatus.textContent = "سيظهر رابط التحميل بعد إضافة رابط APK الرسمي.";
  }
})();

(() => {
  const v = document.getElementById("guide-video");
  document.querySelectorAll(".chapters button").forEach((b) => b.addEventListener("click", () => {
    if (!v) return; const t = Number(b.dataset.t) || 0;
    const go = () => { v.currentTime = t; v.play().catch(() => {}); };
    if (v.readyState >= 1) go(); else { v.addEventListener("loadedmetadata", go, { once: true }); v.load(); }
    v.scrollIntoView({ behavior: "smooth", block: "center" });
  }));
  const copy = document.getElementById("copy-sha"), code = document.getElementById("sha-code");
  if (copy && code) copy.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(code.textContent.trim()); copy.textContent = "تم النسخ ✓"; }
    catch (_) { const r = document.createRange(); r.selectNodeContents(code); const s = getSelection(); s.removeAllRanges(); s.addRange(r); copy.textContent = "حدّد النص وانسخه"; }
    setTimeout(() => (copy.textContent = "نسخ البصمة"), 2200);
  });
  // أحدث إصدار من version.json (نفس النطاق، فلا مشكلة CORS). عند الفشل تبقى قيم site-config.js
  fetch("version.json", { cache: "no-cache" }).then((r) => r.ok ? r.json() : null).then((j) => {
    if (!j || !j.version) return;
    const set = (id, val) => { const el = document.getElementById(id); if (el && val) el.textContent = val; };
    set("app-version", j.version);
    set("download-lead", "الإصدار " + j.version + " متاح الآن للتنزيل. حمّل ملف APK من رابط الإصدار الرسمي.");
    if (j.sha256) set("sha-code", j.sha256);
    if (j.sizeBytes) set("app-size", Math.round(j.sizeBytes / 1048576) + " MB");
    if (j.notes) { set("release-notes", j.notes); const w = document.getElementById("release-notes-wrap"); if (w) w.hidden = false; }
  }).catch(() => {});
})();
