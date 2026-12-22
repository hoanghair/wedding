(() => {
  "use strict";
  const C = window.WEDDING || {};
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const esc = (s = "") => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const pad = (n) => String(n).padStart(2, "0");
  const f1 = (n) => n.toFixed(1);
  const params = new URLSearchParams(location.search);
  const EDIT = params.has("edit");
  const REDUCE = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const WEEKDAYS = ["Chủ Nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"];

  const groom = C.groom || {}, bride = C.bride || {}, fam = C.families || {};
  const wDate = new Date(C.date);
  const D = {
    d: pad(wDate.getDate()), m: pad(wDate.getMonth() + 1), y: wDate.getFullYear(),
    wd: WEEKDAYS[wDate.getDay()], hh: pad(wDate.getHours()), mm: pad(wDate.getMinutes()),
  };
  const dots = `${D.d}.${D.m}.${D.y}`;
  const lastWord = (s = "") => s.trim().split(/\s+/).pop() || "";
  const shortNames = `${lastWord(groom.name)} & ${lastWord(bride.name)}`;
  const guest = (params.get("to") || C.guestDefault || "Quý khách").slice(0, 60);
  const events = C.events || [];
  const mainEv = events.find((e) => /tiệc|thành hôn/i.test(e.title)) || events[0];
  const gallery = (C.gallery || []).map((g) => (typeof g === "string" ? { src: g, caption: "" } : g));
  const gifts = C.gifts || [];

  // Số ngẫu nhiên có hạt giống: bố cục giống nhau mỗi lần tải
  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* =========================================================
     ẢNH: ảnh mẫu khi thiếu file + ảnh thay trong trình duyệt
     ========================================================= */
  const TONES = [["#d8cdbf", "#9f8f7f"], ["#d3cbc0", "#8f877c"], ["#dcd1c4", "#ad9886"], ["#cec7bc", "#8c867b"], ["#d6c9bb", "#a48e7a"]];
  function placeholder(label, i, kind) {
    const hero = kind === "hero", qr = kind === "qr";
    const w = hero ? 1600 : 800, h = 1000;
    const [a, b] = hero ? ["#5d4c43", "#1f1816"] : qr ? ["#f4f1ec", "#e4ded6"] : TONES[i % TONES.length];
    const txt = hero ? "" : `<text x='50%' y='${qr ? 52 : 82}%' text-anchor='middle' font-family='Times New Roman, serif' font-style='italic' font-size='${qr ? 64 : 38}' fill='${qr ? "#8a7f78" : "#fff"}' fill-opacity='.9'>${esc(label)}</text>`;
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'><defs><radialGradient id='g' cx='40%' cy='35%' r='85%'><stop offset='0' stop-color='${a}'/><stop offset='1' stop-color='${b}'/></radialGradient><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .2 0'/></filter></defs><rect width='100%' height='100%' fill='url(#g)'/><rect width='100%' height='100%' filter='url(#n)'/>${txt}</svg>`;
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }
  const imgTag = (key, src, label, { kind = "", eager = false, fallback = "" } = {}) =>
    `<img data-key="${esc(key)}" data-src="${esc(src || "")}" data-label="${esc(label)}"${kind ? ` data-kind="${kind}"` : ""}${fallback ? ` data-fallback="${fallback}"` : ""} alt="${esc(label)}"${eager ? "" : ' loading="lazy"'} decoding="async">`;

  const store = {
    db: null,
    open() {
      return new Promise((res) => {
        try {
          const r = indexedDB.open("wedding-images", 1);
          r.onupgradeneeded = () => r.result.createObjectStore("img");
          r.onsuccess = () => { this.db = r.result; res(); };
          r.onerror = () => res();
        } catch { res(); }
      });
    },
    all() {
      return new Promise((res) => {
        const out = {};
        if (!this.db) return res(out);
        try {
          const req = this.db.transaction("img").objectStore("img").openCursor();
          req.onsuccess = () => { const c = req.result; if (c) { out[c.key] = c.value; c.continue(); } else res(out); };
          req.onerror = () => res(out);
        } catch { res(out); }
      });
    },
    write(fn) {
      return new Promise((res) => {
        if (!this.db) return res();
        try {
          const t = this.db.transaction("img", "readwrite");
          fn(t.objectStore("img"));
          t.oncomplete = t.onerror = () => res();
        } catch { res(); }
      });
    },
    set(k, v) { return this.write((s) => s.put(v, k)); },
    clear() { return this.write((s) => s.clear()); },
  };
  let overrides = {};
  const blobUrls = {};
  const urlFor = (k) => (blobUrls[k] ||= URL.createObjectURL(overrides[k]));

  function applyImages(root = document) {
    $$("img[data-key]", root).forEach((el, i) => {
      const k = el.dataset.key, fb = el.dataset.fallback;
      const ph = placeholder(el.dataset.label, i, el.dataset.kind);
      el.onerror = () => { el.onerror = null; el.src = ph; };
      if (overrides[k]) el.src = urlFor(k);
      else if (fb && overrides[fb]) el.src = urlFor(fb);
      else el.src = el.dataset.src || ph;
    });
  }

  /* =========================================================
     HÌNH VẼ: cành lá, con dấu sáp, dấu bưu điện, vòng tròn bút
     ========================================================= */
  function leaf(b, ang, len, w) {
    const dx = Math.cos(ang), dy = Math.sin(ang), nx = -dy, ny = dx;
    const tx = b[0] + dx * len, ty = b[1] + dy * len;
    const mx = b[0] + dx * len * 0.45, my = b[1] + dy * len * 0.45;
    return `M${f1(b[0])} ${f1(b[1])}Q${f1(mx + nx * w)} ${f1(my + ny * w)} ${f1(tx)} ${f1(ty)}Q${f1(mx - nx * w)} ${f1(my - ny * w)} ${f1(b[0])} ${f1(b[1])}`;
  }
  function branch(pt, R, leaves = 10, size = 21, spread = 0.8) {
    let stem = "";
    for (let i = 0; i <= 36; i++) { const p = pt(i / 36); stem += (i ? "L" : "M") + f1(p[0]) + " " + f1(p[1]); }
    const out = [[stem, 0]];
    for (let k = 0; k < leaves; k++) {
      const t = 0.1 + (k / (leaves - 1)) * 0.82;
      const p = pt(t), q = pt(t + 0.01);
      const tan = Math.atan2(q[1] - p[1], q[0] - p[0]);
      const len = size * (1.05 - t * 0.45) * (0.88 + R() * 0.24);
      const side = k % 2 ? 1 : -1;
      out.push([leaf(p, tan + side * (spread + (R() - 0.5) * 0.3), len, len * (0.28 + R() * 0.06)), 0.12 + t * 0.4]);
    }
    const e = pt(1), e0 = pt(0.985);
    out.push([leaf(e, Math.atan2(e[1] - e0[1], e[0] - e0[0]), size * 0.62, size * 0.17), 0.5]);
    return out;
  }
  function wreath(seed) {
    const R = rng(seed), cx = 100, cy = 100, r = 76;
    const arc = (a0, a1) => (t) => {
      const a = ((a0 + (a1 - a0) * t) * Math.PI) / 180;
      return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
    };
    const paths = [...branch(arc(76, 236), R), ...branch(arc(104, -56), R)];
    return `<svg class="draw" viewBox="0 0 200 200" aria-hidden="true">${paths.map(([d, dl]) => `<path pathLength="1" style="--d:${dl.toFixed(2)}" d="${d}"/>`).join("")}</svg>`;
  }
  function sealSVG(text, id) {
    const R = rng(17), N = 30, pts = [];
    for (let i = 0; i < N; i++) {
      const a = (i / N) * Math.PI * 2;
      const rad = 45 + (R() - 0.5) * 4 + Math.sin(a * 4 + 1) * 1.3;
      pts.push([50 + rad * Math.cos(a), 50 + rad * Math.sin(a)]);
    }
    const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    let d = "M" + mid(pts[N - 1], pts[0]).map(f1).join(" ");
    for (let i = 0; i < N; i++) {
      const p = pts[i], m = mid(p, pts[(i + 1) % N]);
      d += `Q${f1(p[0])} ${f1(p[1])} ${f1(m[0])} ${f1(m[1])}`;
    }
    return `<svg viewBox="-4 -4 108 110" aria-hidden="true"><defs><radialGradient id="${id}" cx="36%" cy="30%" r="80%"><stop offset="0" stop-color="#f6e1a6"/><stop offset=".5" stop-color="#cda253"/><stop offset="1" stop-color="#8a6225"/></radialGradient></defs>
      <path d="${d}Z" fill="#3a0d08" fill-opacity=".28" transform="translate(0 2.6)"/>
      <path d="${d}Z" fill="url(#${id})"/>
      <circle cx="50" cy="50" r="33" fill="none" stroke="#6f4c19" stroke-opacity=".45" stroke-width="1.6"/>
      <circle cx="50" cy="50" r="31" fill="none" stroke="#fff6d8" stroke-opacity=".35" stroke-width=".8"/>
      <text x="50" y="58.7" text-anchor="middle" class="seal-t" fill="#fff6d8" fill-opacity=".4">${esc(text)}</text>
      <text x="50" y="58" text-anchor="middle" class="seal-t" fill="#62420f" fill-opacity=".8">${esc(text)}</text></svg>`;
  }
  function postmark(city, date) {
    const waves = [0, 1, 2, 3].map((k) => `<path d="M104 ${34 + k * 10}q8 -5 16 0t16 0t16 0t16 0t16 0"/>`).join("");
    return `<svg viewBox="0 0 200 100" aria-hidden="true"><defs><path id="pmT" d="M15 50A35 35 0 0 1 85 50"/><path id="pmB" d="M11 50A39 39 0 0 0 89 50"/></defs>
      <g fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="50" cy="50" r="45"/><circle cx="50" cy="50" r="28"/>${waves}</g>
      <g fill="currentColor" class="pm-t"><text><textPath href="#pmT" startOffset="50%" text-anchor="middle">${esc(city.toUpperCase())}</textPath></text>
      <text><textPath href="#pmB" startOffset="50%" text-anchor="middle">${esc(date)}</textPath></text>
      <text x="50" y="55" text-anchor="middle" class="pm-c">${D.y}</text></g></svg>`;
  }
  const RING = `<svg class="draw ring" viewBox="0 0 100 100" aria-hidden="true"><path pathLength="1" d="M28 24C48 9 84 14 90 42C96 70 70 92 44 89C18 86 5 64 10 42C14 25 34 13 58 15"/></svg>`;

  // Túi phong bì (phần có khe chữ V) vẽ bằng SVG, không dùng clip-path: khi thiệp đang trượt ra,
  // Chrome có lúc bỏ qua clip-path của túi nằm đè lên, làm túi che kín thiệp.
  // viewBox xấp xỉ kích thước thật (px) để hạt giấy to bằng hạt giấy --grain trong CSS.
  const GRAIN = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .25 0 0 0 0 .18 0 0 0 0 .15 0 0 0 .6 -.2'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E";
  document.body.insertAdjacentHTML("beforeend", `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
    <linearGradient id="pocketFill" x1=".45" y1="0" x2=".55" y2="1"><stop offset="0" stop-color="#9d2629"/><stop offset="1" stop-color="#851a1d"/></linearGradient>
    <pattern id="paperGrain" width="220" height="220" patternUnits="userSpaceOnUse"><image href="${GRAIN}" width="220" height="220"/></pattern></defs></svg>`);
  function pocket(w, h, apex, seam) {
    const r = f1(w * 0.012), ax = f1(w / 2), ay = f1(h * apex), b = f1(h - r);
    const d = `M0 0L${ax} ${ay}L${w} 0V${b}Q${w} ${h} ${f1(w - r)} ${h}H${r}Q0 ${h} 0 ${b}Z`;
    return `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true">` +
      `<path class="pk-shadow" d="M0 0L${ax} ${ay}L${w} 0"/>` +
      `<path class="pk" d="${d}" fill="url(#pocketFill)"/><path d="${d}" fill="url(#paperGrain)"/>` +
      `<path class="pk-seam" d="M0 ${h}L${ax} ${f1(h * seam)}L${w} ${h}"/></svg>`;
  }

  /* =========================================================
     DỰNG NỘI DUNG TỪ CONFIG
     ========================================================= */
  document.title = `Thiệp cưới ${groom.name} & ${bride.name}`;

  // Phong bì
  $("#fSender").innerHTML = `<b>${esc(shortNames)}</b><span class="num">${dots}</span>`;
  $("#stampImg").innerHTML = imgTag("stamp", C.stamp || C.hero, "Con tem", { kind: "hero", eager: true, fallback: C.stamp ? "" : "hero" });
  if (C.city) $("#fPostmark").innerHTML = postmark(C.city, dots);
  $("#fName").textContent = guest;
  // Link riêng (?to=): điền sẵn tên khách vào form hồi âm, khách vẫn sửa được
  if (params.get("to")) $("#f-name").defaultValue = guest;
  $("#bCard").innerHTML = `<p class="bc-k">Thiệp mời</p><p class="bc-n">${esc(groom.name)} &amp; ${esc(bride.name)}</p><p class="bc-d num">${dots}</p>`;
  $(".b-pocket").innerHTML = pocket(420, 280, 0.55, 0.57);
  $("#bSeal").innerHTML = sealSVG(`${lastWord(groom.name)[0] || ""}&${lastWord(bride.name)[0] || ""}`, "sealG");

  // Ảnh bìa
  $("#heroPhoto").innerHTML = imgTag("hero", C.hero, "Ảnh bìa", { kind: "hero", eager: true });
  $("#heroNames").innerHTML = `<span>${esc(groom.name)}</span><span class="l2"><i>&amp;</i> ${esc(bride.name)}</span>`;
  $("#heroWhen").innerHTML = `${D.wd}<b>${D.d} · ${D.m} · ${D.y}</b>${esc(C.city || "")}`;

  // Thiệp mời
  const famBlock = (label, f = {}) => `<div class="fam"><p class="who">${label}</p>${f.father ? `<p>${esc(f.father)}</p>` : ""}${f.mother ? `<p>${esc(f.mother)}</p>` : ""}${f.address ? `<p class="addr">${esc(f.address)}</p>` : ""}</div>`;
  const crestMark = C.doubleHappiness === false
    ? `<span class="mono">${esc(lastWord(groom.name)[0] || "")}&amp;${esc(lastWord(bride.name)[0] || "")}</span>`
    : `<span class="hz">囍</span>`;
  $("#card").innerHTML = `
    <div class="crest">${wreath(5)}${crestMark}</div>
    <div class="families">${famBlock("Nhà trai", fam.groom)}<span class="rule"></span>${famBlock("Nhà gái", fam.bride)}</div>
    <p class="announce">Trân trọng báo tin lễ thành hôn của con chúng tôi</p>
    <div class="c-names">
      <p class="nm">${esc(groom.fullName || groom.name)}</p>${groom.role ? `<p class="role">${esc(groom.role)}</p>` : ""}
      <p class="amp">&amp;</p>
      <p class="nm">${esc(bride.fullName || bride.name)}</p>${bride.role ? `<p class="role">${esc(bride.role)}</p>` : ""}
    </div>
    <p class="when">${esc(C.inviteLine || "Hôn lễ được tổ chức vào lúc")} <b>${D.hh} giờ ${D.mm}</b><br>${D.wd}, ngày ${D.d} tháng ${D.m} năm ${D.y}</p>
    ${C.lunar ? `<p class="lunar">(${esc(C.lunar)})</p>` : ""}
    ${mainEv ? `<p class="venue">tại <b>${esc(mainEv.place)}</b></p>` : ""}
    <div class="invitee"><span class="lbl">Trân trọng kính mời</span><span class="slot">${esc(guest)}</span></div>
    <p class="tail">tới dự bữa tiệc chung vui cùng gia đình chúng tôi</p>`;

  // Cô dâu & chú rể
  const person = (p, cls, label) => `
    <figure class="person ${cls}" data-p>
      <div class="ph">${imgTag(cls, p.image, "Ảnh " + label.toLowerCase())}</div>
      <figcaption>
        <p class="lbl">${label}</p>
        <h3>${esc(p.name)}</h3>
        <p class="full">${esc(p.fullName || "")}</p>
        ${p.bio ? `<p class="bio">${esc(p.bio)}</p>` : ""}
      </figcaption>
    </figure>`;
  $("#coupleGrid").innerHTML = person(groom, "groom", "Chú rể") + `<p class="amp" aria-hidden="true">&amp;</p>` + person(bride, "bride", "Cô dâu");

  // Chuyện tình
  if ((C.story || []).length) {
    $("#chapters").innerHTML = C.story.map((s, i) => `
      <article class="chapter" data-p>
        <figure class="ch-photo">${imgTag("story." + i, s.image, s.title)}</figure>
        <div class="ch-text">
          <p class="ch-date">${esc(s.date)}</p>
          <h3 class="ch-title">${esc(s.title)}</h3>
          <p class="ch-desc">${esc(s.text)}</p>
        </div>
      </article>`).join("");
  } else $("#story").remove();

  // Album
  if (gallery.length) {
    $("#pile").innerHTML = gallery.map((g, i) =>
      `<figure class="print" data-i="${i}">${imgTag("gallery." + i, g.src, "Ảnh " + (i + 1), { eager: true })}<figcaption>${esc(g.caption || "")}</figcaption></figure>`).join("");
  } else $("#album").remove();

  // Lịch + đếm ngược
  (function calendar() {
    const y = wDate.getFullYear(), m = wDate.getMonth();
    const off = (new Date(y, m, 1).getDay() + 6) % 7, days = new Date(y, m + 1, 0).getDate();
    let h = `<p class="cal-head">Tháng ${m + 1}, ${y}</p><div class="cal-grid">`;
    h += ["T2", "T3", "T4", "T5", "T6", "T7", "CN"].map((d) => `<span class="dow">${d}</span>`).join("");
    h += "<span></span>".repeat(off);
    for (let d = 1; d <= days; d++) h += d === wDate.getDate() ? `<span class="d on">${d}${RING}</span>` : `<span class="d">${d}</span>`;
    $("#cal").innerHTML = h + "</div>";
  })();
  const gcal = (title, start, hours, location) => {
    const f = (d) => d.toISOString().replace(/[-:]|\.\d{3}/g, "");
    const end = new Date(start.getTime() + hours * 3600e3);
    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&dates=${f(start)}/${f(end)}&location=${encodeURIComponent(location || "")}`;
  };
  $("#dinfo").innerHTML = `
    <p class="wd">${D.wd}</p>
    <p class="big">${dots}</p>
    ${C.lunar ? `<p class="lunar">${esc(C.lunar)}</p>` : ""}
    <div class="count" id="count"></div>
    <a class="link" target="_blank" rel="noopener" href="${esc(gcal(`Đám cưới ${groom.name} & ${bride.name}`, wDate, 4, mainEv ? `${mainEv.place}, ${mainEv.address}` : ""))}">Lưu ngày này vào Google Calendar</a>`;

  // Lễ cưới
  if (events.length) {
    $("#eventsGrid").innerHTML = events.map((e) => {
      const d = new Date(`${e.date}T${e.time || "00:00"}:00`);
      return `
      <article class="ev" data-p>
        <p class="lbl">${esc(e.side || "")}</p>
        <h3>${esc(e.title)}</h3>
        <p class="time">${esc(e.time || "")}</p>
        <p class="day">${WEEKDAYS[d.getDay()]}, ${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()}</p>
        <p class="place">${esc(e.place)}</p>
        <p class="addr">${esc(e.address)}</p>
        <p class="links">
          ${e.map ? `<a class="link" href="${esc(e.map)}" target="_blank" rel="noopener">Chỉ đường</a>` : ""}
          ${e.phone ? `<a class="link" href="tel:${esc(e.phone.replace(/[^\d+]/g, ""))}">Gọi ${esc(e.phone)}</a>` : ""}
          <a class="link" href="${esc(gcal(`${e.title} · ${groom.name} & ${bride.name}`, d, 3, `${e.place}, ${e.address}`))}" target="_blank" rel="noopener">Lưu lịch</a>
        </p>
      </article>`;
    }).join("");
  } else $("#events").remove();

  // Mừng cưới
  if (gifts.length) {
    const giftPocket = pocket(341, 220, 0.52, 0.54);
    $("#giftsRow").innerHTML = gifts.map((g, i) => `
      <div class="gift" data-p>
        <div class="gift-top"><p class="gift-label">${esc(g.side)}</p></div>
        <div class="genv" role="button" tabindex="0" aria-expanded="false" aria-label="Mở phong bì: ${esc(g.side)}">
          <div class="g-back"></div>
          <div class="g-card">
            <div class="g-qr">${imgTag("qr." + i, g.qr, "Mã QR", { kind: "qr" })}</div>
            <div class="g-info">
              <p class="g-bank">${esc(g.bank)}</p>
              <p class="g-acc">${esc(g.account)}</p>
              <p class="g-holder">${esc(g.holder)}</p>
              <button type="button" class="g-copy" data-acc="${esc(g.account)}">Sao chép STK</button>
            </div>
          </div>
          <div class="g-pocket">${giftPocket}${C.doubleHappiness === false ? "" : '<span class="hz">囍</span>'}</div>
          <div class="g-flap"></div>
        </div>
        <p class="gift-hint">Chạm để mở phong bì</p>
      </div>`).join("");
  } else $("#gifts").remove();

  // Hồi âm + lời cảm ơn
  $("#rsvpNote").textContent = C.rsvpDeadline
    ? `Xin vui lòng hồi âm trước ngày ${C.rsvpDeadline} để gia đình chuẩn bị được chu đáo.`
    : "Xin vui lòng hồi âm để gia đình chuẩn bị được chu đáo.";
  $("#outroPhoto").innerHTML = imgTag("footer", C.footerImage, "Ảnh cuối thiệp");
  $("#outroText").textContent = C.thanks || "";
  $("#signature").textContent = C.signature || shortNames;
  $("#outroDate").textContent = [dots, C.city].filter(Boolean).join(" · ");

  /* =========================================================
     NHẠC
     ========================================================= */
  const audio = $("#music"), musicBtn = $("#musicBtn");
  if (C.music) {
    audio.addEventListener("loadedmetadata", () => (musicBtn.hidden = false));
    audio.addEventListener("play", () => musicBtn.classList.add("playing"));
    audio.addEventListener("pause", () => musicBtn.classList.remove("playing"));
    musicBtn.addEventListener("click", () => (audio.paused ? audio.play().catch(() => {}) : audio.pause()));
    audio.preload = "metadata";
    audio.src = C.music;
  }

  /* =========================================================
     ENGINE CUỘN 3D
     Mỗi phần tử [data-p] nhận --p từ 0 → 1 khi đi vào màn hình.
     Vị trí đo bằng offsetTop nên không bị transform làm sai.
     ========================================================= */
  const hero = $("#hero");
  const album = $("#album");
  const pileEl = $("#pile");
  const prints = pileEl ? $$(".print", pileEl) : [];
  const countEl = $("#albumCount");
  let tracked = [], vh = innerHeight, albTop = 0, albH = 0;
  const absTop = (el) => { let y = 0; while (el) { y += el.offsetTop; el = el.offsetParent; } return y; };

  // Vị trí ảnh nằm trên chồng và hướng ảnh bay vào
  const R2 = rng(42);
  const land = prints.map((_, i) => ({ x: (R2() - 0.5) * 34, y: (R2() - 0.5) * 22, r: i ? (R2() - 0.5) * 12 : -2 }));
  const from = prints.map(() => ({ x: (R2() - 0.5) * 0.7, r: (R2() - 0.5) * 50, ry: (R2() - 0.5) * 40 }));

  function measure() {
    vh = innerHeight;
    tracked = $$("[data-p]").map((el) => {
      const old = tracked.find((t) => t.el === el);
      return { el, top: absTop(el), cur: old ? old.cur : REDUCE ? 1 : 0, set: old ? old.set : -1 };
    });
    if (prints.length) {
      album.style.height = REDUCE ? "100vh" : 100 + prints.length * 62 + "vh";
      const pw = Math.round(Math.min(innerWidth * 0.74, 380, (vh - 230) / 1.42));
      pileEl.style.setProperty("--pw", Math.max(150, pw) + "px");
      albTop = absTop(album);
      albH = album.offsetHeight;
    }
  }

  function layPile(g) {
    const n = prints.length;
    const s = clamp(g / 0.9) * (n - 1);
    let top = 0;
    prints.forEach((el, i) => {
      const t = i === 0 ? 1 : clamp((s - (i - 1)) / 0.8);
      if (t >= 0.5) top = i;
      if (t <= 0) {
        if (!el._hid) { el.style.visibility = "hidden"; el._hid = true; }
        return;
      }
      if (el._hid) { el.style.visibility = ""; el._hid = false; }
      const e = 1 - (1 - t) ** 3, u = 1 - e, lift = Math.sin(Math.PI * t);
      const L = land[i], F = from[i];
      const x = L.x + u * F.x * innerWidth;
      const y = L.y + u * vh * 1.05;
      const z = i * 0.5 + lift * 140;
      el.style.transform = `translate3d(${f1(x)}px,${f1(y)}px,${f1(z)}px) rotateX(${(u * 58).toFixed(2)}deg) rotateY(${(u * F.ry).toFixed(2)}deg) rotate(${(L.r + u * F.r).toFixed(2)}deg)`;
    });
    return top;
  }

  let heroCur = 0, galCur = -1, galSet = -1, lastTop = -1;
  function frame() {
    const y = scrollY;

    const h = REDUCE ? 0 : clamp(y / vh);   // giảm chuyển động: ảnh bìa đứng yên
    heroCur += (h - heroCur) * 0.18;
    if (Math.abs(h - heroCur) < 0.0005) heroCur = h;
    hero.style.setProperty("--h", heroCur.toFixed(4));
    hero.style.visibility = y > vh * 1.6 ? "hidden" : "";

    for (const t of tracked) {
      const target = REDUCE ? 1 : clamp((vh - (t.top - y)) / (vh * 0.62));
      t.cur += (target - t.cur) * (REDUCE ? 1 : 0.12);
      if (Math.abs(target - t.cur) < 0.001) t.cur = target;
      if (Math.abs(t.cur - t.set) > 0.0005) { t.set = t.cur; t.el.style.setProperty("--p", t.cur.toFixed(4)); }
    }

    if (albH && !REDUCE) {
      const g = clamp((y - albTop) / (albH - vh));
      galCur = galCur < 0 ? g : galCur + (g - galCur) * 0.12;
      if (Math.abs(g - galCur) < 0.0002) galCur = g;
      if (galCur !== galSet) {
        galSet = galCur;
        const top = layPile(galCur);
        if (top !== lastTop) { lastTop = top; countEl.textContent = `${top + 1} / ${prints.length}`; }
      }
    }
    requestAnimationFrame(frame);
  }

  // Ảnh bìa nghiêng nhẹ theo chuột / độ nghiêng điện thoại
  let mx = 0, my = 0, tmx = 0, tmy = 0;
  addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    tmx = e.clientX / innerWidth - 0.5;
    tmy = e.clientY / innerHeight - 0.5;
  });
  addEventListener("deviceorientation", (e) => {
    if (e.gamma == null) return;
    tmx = clamp(e.gamma / 40, -0.5, 0.5);
    tmy = clamp((e.beta - 45) / 40, -0.5, 0.5);
  });
  function parallax() {
    if (!REDUCE && scrollY < vh * 1.5) {
      mx += (tmx - mx) * 0.06; my += (tmy - my) * 0.06;
      hero.style.setProperty("--mx", mx.toFixed(4));
      hero.style.setProperty("--my", my.toFixed(4));
    }
    requestAnimationFrame(parallax);
  }

  // Chữ ký tự viết khi cuộn tới (quan sát dòng chữ phía trên: phần tử đang bị clip-path che kín được coi là không nhìn thấy)
  const sig = $("#signature");
  const sigObserver = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting) { sig.classList.add("write"); sigObserver.disconnect(); }
  }, { threshold: 1 });
  sigObserver.observe($("#outroText"));

  /* =========================================================
     PHONG BÌ → MỞ THIỆP
     ========================================================= */
  const intro = $("#intro");
  let introState = 0;
  const timers = [];
  function finishIntro() {
    timers.forEach(clearTimeout);
    intro.classList.add("flip", "open", "done");
    // Mờ xong thì ẩn hẳn. Nếu chỉ trong suốt, mặt sau phong bì (visibility: visible)
    // vẫn nằm giữa màn hình và chặn mọi cú chạm vào nội dung bên dưới.
    setTimeout(() => (intro.hidden = true), 750);
    document.body.classList.remove("locked");
    introState = 2;
    measure();
  }
  function openIntro() {
    if (introState === 2) return;
    if (introState === 1) return finishIntro(); // chạm lần nữa để bỏ qua
    introState = 1;
    if (C.music) audio.play().catch(() => {});
    if (REDUCE) return finishIntro();
    intro.classList.add("flip");
    timers.push(setTimeout(() => intro.classList.add("open"), 760));
    timers.push(setTimeout(finishIntro, 2350));
  }
  intro.addEventListener("click", openIntro);
  intro.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openIntro(); }
  });

  /* =========================================================
     ĐẾM NGƯỢC
     ========================================================= */
  const cd = $("#count");
  const units = [["d", "ngày"], ["h", "giờ"], ["m", "phút"], ["s", "giây"]];
  cd.innerHTML = units.map(([k, l]) => `<div><b data-u="${k}">00</b><span>${l}</span></div>`).join("");
  const cdEls = Object.fromEntries(units.map(([k]) => [k, $(`[data-u="${k}"]`, cd)]));
  function tick() {
    const diff = Math.max(0, wDate - Date.now()) / 1000;
    const v = { d: Math.floor(diff / 86400), h: Math.floor(diff / 3600) % 24, m: Math.floor(diff / 60) % 60, s: Math.floor(diff) % 60 };
    for (const k in v) {
      const txt = pad(v[k]), el = cdEls[k];
      if (el.textContent !== txt) {
        el.textContent = txt;
        el.classList.remove("tick"); void el.offsetWidth; el.classList.add("tick");
      }
    }
  }
  tick();
  setInterval(tick, 1000);

  /* =========================================================
     XEM ẢNH LỚN
     ========================================================= */
  const lb = $("#lightbox"), lbImg = $("img", lb), lbCap = $("figcaption", lb);
  let lbIndex = 0;
  const lbShow = (i) => {
    if (!prints.length) return;
    lbIndex = (i + prints.length) % prints.length;
    const p = prints[lbIndex];
    lbImg.src = $("img", p).src;
    lbImg.alt = $("img", p).alt;
    lbCap.textContent = $("figcaption", p).textContent;
    lb.classList.add("show"); lb.setAttribute("aria-hidden", "false");
  };
  const lbHide = () => { lb.classList.remove("show"); lb.setAttribute("aria-hidden", "true"); };
  prints.forEach((p) => p.addEventListener("click", () => !EDIT && lbShow(+p.dataset.i)));
  $(".lb-close").addEventListener("click", lbHide);
  $(".lb-prev").addEventListener("click", () => lbShow(lbIndex - 1));
  $(".lb-next").addEventListener("click", () => lbShow(lbIndex + 1));
  lb.addEventListener("click", (e) => e.target === lb && lbHide());
  addEventListener("keydown", (e) => {
    if (!lb.classList.contains("show")) return;
    if (e.key === "Escape") lbHide();
    if (e.key === "ArrowLeft") lbShow(lbIndex - 1);
    if (e.key === "ArrowRight") lbShow(lbIndex + 1);
  });

  /* =========================================================
     MỪNG CƯỚI: mở phong bì + sao chép số tài khoản
     ========================================================= */
  async function copyText(btn) {
    const text = btn.dataset.acc;
    try { await navigator.clipboard.writeText(text); }
    catch {
      const ta = Object.assign(document.createElement("textarea"), { value: text });
      document.body.appendChild(ta); ta.select(); document.execCommand("copy"); ta.remove();
    }
    btn.textContent = "Đã sao chép ✓";
    setTimeout(() => (btn.textContent = "Sao chép STK"), 1800);
  }
  $$(".genv").forEach((env) => {
    const hint = $(".gift-hint", env.closest(".gift"));
    const toggle = () => {
      const open = env.classList.toggle("open");
      env.setAttribute("aria-expanded", String(open));
      hint.textContent = open ? "Chạm để đóng lại" : "Chạm để mở phong bì";
    };
    env.addEventListener("click", (e) => {
      if (EDIT) return;
      const copy = e.target.closest(".g-copy");
      if (copy) { e.stopPropagation(); copyText(copy); return; }
      toggle();
    });
    env.addEventListener("keydown", (e) => {
      if (e.target !== env) return;
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(); }
    });
  });

  /* =========================================================
     HỒI ÂM
     ========================================================= */
  $("#rsvpForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const form = e.currentTarget, done = $("#rsvpDone"), btn = $(".send", form);
    const data = Object.fromEntries(new FormData(form));
    data.time = new Date().toLocaleString("vi-VN");
    btn.disabled = true; btn.textContent = "Đang gửi…";
    try {
      if (C.rsvpEndpoint) await fetch(C.rsvpEndpoint, { method: "POST", mode: "no-cors", body: new URLSearchParams(data) });
      const list = JSON.parse(localStorage.getItem("rsvp") || "[]");
      list.push(data); localStorage.setItem("rsvp", JSON.stringify(list));
      done.textContent = data.attend === "no"
        ? `Cảm ơn ${data.name} đã gửi lời chúc!`
        : `Cảm ơn ${data.name}, hẹn gặp bạn ngày vui!`;
      form.reset();
    } catch {
      done.textContent = "Chưa gửi được, bạn thử lại giúp mình nhé.";
    }
    btn.disabled = false; btn.textContent = "Gửi hồi âm";
  });

  /* =========================================================
     CHẾ ĐỘ THAY ẢNH (?edit)
     ========================================================= */
  function setupEdit() {
    document.body.classList.add("editing");
    $$(".genv").forEach((env) => env.classList.add("open"));
    const bar = document.createElement("div");
    bar.className = "edit-bar";
    bar.innerHTML = `<span>Chế độ thay ảnh: nhấn vào ảnh bất kỳ để chọn ảnh mới. Ảnh chỉ lưu trong trình duyệt này.</span>
      <span><button type="button" data-a="reset">Xoá ảnh đã thay</button> <button type="button" data-a="exit">Xem thử</button></span>`;
    document.body.appendChild(bar);
    const input = Object.assign(document.createElement("input"), { type: "file", accept: "image/*", hidden: true });
    document.body.appendChild(input);
    let currentKey = null;

    document.addEventListener("click", (e) => {
      if (e.target.closest(".edit-bar, .lightbox")) return;
      const holder = e.target.closest(".print, .genv, .hero-stage, .ph, .ch-photo, .keep");
      const img = e.target.closest("img[data-key]") || (holder && $("img[data-key]", holder));
      if (!img) return;
      e.preventDefault(); e.stopPropagation();
      currentKey = img.dataset.key;
      input.value = "";
      input.click();
    }, true);

    input.addEventListener("change", async () => {
      const file = input.files[0];
      if (!file || !currentKey) return;
      overrides[currentKey] = file;
      if (blobUrls[currentKey]) { URL.revokeObjectURL(blobUrls[currentKey]); delete blobUrls[currentKey]; }
      await store.set(currentKey, file);
      applyImages();
    });
    bar.addEventListener("click", async (e) => {
      const a = e.target.dataset.a;
      if (a === "reset" && confirm("Xoá tất cả ảnh đã thay và quay về ảnh trong thư mục images/?")) {
        await store.clear();
        overrides = {};
        for (const k in blobUrls) { URL.revokeObjectURL(blobUrls[k]); delete blobUrls[k]; }
        applyImages();
      }
      if (a === "exit") location.href = location.pathname;
    });
  }

  /* =========================================================
     KHỞI ĐỘNG
     ========================================================= */
  (async () => {
    await store.open();
    overrides = await store.all();
    applyImages();
    if (EDIT) setupEdit();
    if (EDIT || params.has("skip")) finishIntro();
    measure();
    if (REDUCE && prints.length) {
      layPile(1);
      countEl.textContent = `${prints.length} ảnh`;
      $("#albumHint").textContent = "chạm vào ảnh để xem cả album";
    }
    addEventListener("resize", measure);
    addEventListener("load", measure);
    const layoutObserver = new ResizeObserver(() => measure());
    layoutObserver.observe($("main"));
    requestAnimationFrame(frame);
    requestAnimationFrame(parallax);
  })();
})();
