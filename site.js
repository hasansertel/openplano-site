// openplano.com: canlı ölçüm denemesi, iletişim formu, adres kopyalama, telefon menüsü. Çerez ve kayıt yok.
(() => {
  const kok = document.documentElement, dl = kok.dataset;
  // Kök adres: tarayıcının dili (bizde yoksa İngilizce). Seçim saklanmaz; /tr/ ve öteki diller hiç yönlendirmez
  if (dl.diller && !location.hash) { const v = dl.diller.split(" "), d = (navigator.languages || [navigator.language]).map(x => x.slice(0, 2).toLowerCase()).find(x => v.includes(x)) || "en"; if (d !== kok.lang) { location.replace(d + "/"); return; } }
  const $ = (s, k = document) => k.querySelector(s), $$ = (s, k = document) => [...k.querySelectorAll(s)];
  // Menü ve dil seçici: bağlantıya basınca, dışarı basınca ya da Esc ile kapanır; biri açılınca öteki kapanır
  const menuler = $$(".acilir"); document.addEventListener("click", e => menuler.forEach(m => { if (m.open && (e.target.closest(".acilir a") || !m.contains(e.target))) m.open = false; })); document.addEventListener("keydown", e => { if (e.key === "Escape") menuler.forEach(m => { if (m.open) { m.open = false; $("summary", m).focus(); } }); });
  // Bulunamayan sayfa: adresin dilinde yazar
  if (dl.yok) { const v = JSON.parse(dl.yok), d = location.pathname.split("/").find(x => v[x]); if (d && d !== kok.lang) { kok.lang = d; if (d === "ar") kok.dir = "rtl"; const a = $("main .dg"); $("main h1").textContent = v[d][0]; $("main .buyuk").textContent = v[d][1]; a.textContent = v[d][2]; a.href = a.getAttribute("href").replace("/tr/", `/${d}/`); } }
  // Bir odaya dokun: alan yazar, ölçüler çizilir
  const plan = $(".dene"); if (plan) {
    const odalar = $$(".oda", plan), sonuc = $(".sonuc", plan.closest("section") || document), ad = $(".sonuc .odaAd"), alan = $(".sonuc .odaAlan");
    const sec = o => { odalar.forEach(x => { x.classList.toggle("secili", x === o); x.setAttribute("aria-pressed", x === o); }); if (sonuc) { ad.textContent = o.dataset.ad; alan.textContent = o.dataset.alan; } };
    odalar.forEach(o => { o.addEventListener("click", () => sec(o)); o.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); sec(o); } }); });
  }
  // Adres kopyalama
  $$("[data-kopya]").forEach(b => b.addEventListener("click", async () => { try { await navigator.clipboard.writeText(b.dataset.kopya); } catch (_) { const t = document.createElement("textarea"); t.value = b.dataset.kopya; document.body.append(t); t.select(); document.execCommand("copy"); t.remove(); } const eski = b.textContent; b.textContent = b.dataset.oldu; setTimeout(() => { b.textContent = eski; }, 2200); }));
  // İletişim formu. data-uc doluysa oraya JSON gönderir ({ad, eposta, konu, mesaj}; 2xx = gitti), boşsa e-posta uygulamasında hazır mesaj açar
  const f = $("form.yaz"); if (f) {
    const durum = $(".durum", f), hata = (a, y) => { const k = a.closest(".alan"), h = $(".hata", k); h.textContent = y || ""; a.setAttribute("aria-invalid", y ? "true" : "false"); };
    const bak = a => { const y = !a.value.trim() ? f.dataset.eksik : a.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(a.value.trim()) ? f.dataset.yanlis : ""; hata(a, y); return !y; };
    const alanlar = $$("[required]", f); alanlar.forEach(a => a.addEventListener("blur", () => { if (a.value.trim() || a.getAttribute("aria-invalid") === "true") bak(a); }));
    f.addEventListener("submit", async e => {
      e.preventDefault(); const bozuk = alanlar.filter(a => !bak(a)); if (bozuk.length) { bozuk[0].focus(); return; } if (f.elements.site.value) return;
      const v = Object.fromEntries(["ad", "eposta", "konu", "mesaj"].map(k => [k, f.elements[k].value.trim()]));
      if (!f.dataset.uc) { location.href = `mailto:${f.dataset.adres}?subject=${encodeURIComponent(v.konu + ": OpenPlano")}&body=${encodeURIComponent(`${v.mesaj}\n\n${v.ad}\n${v.eposta}`)}`; durum.textContent = f.dataset.acildi; return; }
      const d = $("button[type=submit]", f); d.disabled = true; try { const r = await fetch(f.dataset.uc, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(v) }); if (!r.ok) throw 0; f.reset(); durum.textContent = f.dataset.gitti; } catch (_) { durum.textContent = f.dataset.gitmedi; } d.disabled = false;
    });
  }
})();
