(() => {
  "use strict";
  const $ = (s) => document.querySelector(s),
    $$ = (s) => Array.from(document.querySelectorAll(s));
  const texts = $$("[data-en]");
  texts.forEach((el) => (el.dataset.ko = el.textContent));
  let lang = "ko",
    activeTab = 0;
  const tr = (ko, en) => (lang === "en" ? en : ko);
  const drawer = $("#drawer"),
    menu = $("#menuToggle"),
    home = $("#homePage"),
    faq = $("#faqPage"),
    inquiry = $("#inquiry"),
    legal = $("#legal"),
    overview = $("#overview");
  const madApp = $("#madApp"),
    madLeftDrawer = $("#madLeftDrawer"),
    madDrawerToggle = $("#madDrawerToggle"),
    madLockScreen = $("#madLockScreen"),
    madDockInput = $("#madDockInput");
  let lastTrigger = null,
    lastLegalTrigger = null,
    overviewTrigger = null;

  const captions = [
    [
      "2단 그리드로 내 업무 위젯을 배치하고, 하단 도크에서 여러 업무 창과 명령어 창을 오가며 일합니다.",
      "Arrange widgets in a 2-tier grid, open multiple task windows in the bottom dock, and run quick commands from the center bar.",
    ],
    [
      "메일로 온 요청도 클릭 한 번으로 커피 업무로 넘기고, 댓글과 스마트 일정까지 한 흐름으로 남깁니다.",
      "Convert incoming emails into tracked Coffee requests and keep comments and calendar deadlines together.",
    ],
    [
      "회사별 정산·발주·재고 화면은 전용 모듈로 붙이고, AI 명령은 담당자 권한과 승인 범위 안에서만 실행합니다.",
      "Plug company-specific modules into the workspace and run AI only within each user's permissions and explicit approval.",
    ],
    [
      "역할·부서별 메뉴 권한과 외부 협력사 인증키, 허용 IP, 2단계 인증, 월간 AI 예산을 한곳에서 관리합니다.",
      "Manage role-based menu permissions, external partner keys, IP allowlists, 2FA and monthly AI budgets in one place.",
    ],
  ];
  const dockCmds = [
    ["오늘 받은 긴급 요청 보여줘", "Show urgent requests received today"],
    ["REQ-2026-0412 일정에 추가해줘", "Add REQ-2026-0412 to my schedule"],
    ["12월 운송비 단가 차이 항목 검수", "Check December freight rate mismatches"],
    ["이번 달 AI 사용량과 예산 현황", "Show monthly AI usage and budget"],
  ];

  function closeMenu() {
    drawer.hidden = true;
    menu.setAttribute("aria-expanded", "false");
    menu.setAttribute("aria-label", tr("메뉴 열기", "Open menu"));
  }
  menu.addEventListener("click", () => {
    if (!drawer.hidden) {
      closeMenu();
      return;
    }
    drawer.hidden = false;
    menu.setAttribute("aria-expanded", "true");
    menu.setAttribute("aria-label", tr("메뉴 닫기", "Close menu"));
  });
  function route(scroll = true) {
    const hash = location.hash || "#home",
      isFAQ = hash === "#faq";
    home.hidden = isFAQ;
    faq.hidden = !isFAQ;
    $$(".nav a,.mobile-drawer a").forEach((a) => {
      if (a.hash === hash) a.setAttribute("aria-current", isFAQ ? "page" : "location");
      else a.removeAttribute("aria-current");
    });
    closeMenu();
    if (!scroll) return;
    requestAnimationFrame(() => {
      if (isFAQ || hash === "#home" || hash === "#main") {
        window.scrollTo({ top: 0, behavior: "instant" });
      } else {
        const target = document.getElementById(hash.slice(1));
        if (target) target.scrollIntoView({ block: "start" });
      }
    });
  }
  window.addEventListener("hashchange", () => route());
  $$('a[href^="#"]').forEach((a) =>
    a.addEventListener("click", () => {
      if (a.hash === location.hash) route();
    }),
  );

  function syncPreviewText() {
    const cap = $("#demoCaptionText");
    if (cap) cap.textContent = tr(captions[activeTab][0], captions[activeTab][1]);
    if (madDockInput) {
      madDockInput.value = tr(dockCmds[activeTab][0], dockCmds[activeTab][1]);
      madDockInput.placeholder = tr(
        "명령어 또는 업무 내용을 입력하세요...",
        "Type a command or ask MyAiDeck...",
      );
    }
  }

  function syncLang() {
    document.documentElement.lang = lang;
    texts.forEach((el) => (el.textContent = el.dataset[lang]));
    document.title = tr("네자리컴퍼니 | 내자리(MyAiDeck)", "4zahri company | MyAiDeck");
    $$("[data-lang]").forEach((b) => {
      b.textContent = tr("EN", "한국어");
      b.setAttribute("aria-label", tr("Switch to English", "한국어로 변경"));
    });
    $$("[data-close]").forEach((b) => b.setAttribute("aria-label", tr("닫기", "Close")));
    $(".brand").setAttribute("aria-label", tr("4zahri 홈", "4zahri home"));
    $(".nav").setAttribute("aria-label", tr("주요 메뉴", "Main navigation"));
    drawer.setAttribute("aria-label", tr("모바일 메뉴", "Mobile navigation"));
    $(".tabs").setAttribute("aria-label", tr("제품 기능 예시", "Product examples"));
    $("#product").setAttribute(
      "aria-label",
      tr("내자리 제품 소개", "MyAiDeck product introduction"),
    );
    $("#formStatus").textContent = "";
    $("#emailDomain").setAttribute("aria-label", tr("이메일 도메인", "Email domain"));
    $("#emailDomainCustom").setAttribute(
      "aria-label",
      tr("도메인 직접 입력", "Enter the domain"),
    );
    syncPreviewText();
    closeMenu();
  }
  $$("[data-lang]").forEach((b) =>
    b.addEventListener("click", () => {
      lang = lang === "ko" ? "en" : "ko";
      syncLang();
    }),
  );

  const tabs = $$("[role=tab]");
  function setMadDrawer(open) {
    madLeftDrawer.classList.toggle("is-open", open);
    madDrawerToggle.classList.toggle("is-active", open);
    madDrawerToggle.setAttribute("aria-expanded", String(open));
  }
  function selectTab(i, focus = false) {
    activeTab = i;
    tabs.forEach((tab, j) => {
      tab.setAttribute("aria-selected", String(j === i));
      tab.tabIndex = j === i ? 0 : -1;
      document.getElementById(tab.getAttribute("aria-controls")).hidden = j !== i;
    });
    $$(".mad-win-chip").forEach((c) =>
      c.classList.toggle("is-on", Number(c.dataset.demoTarget) === i),
    );
    $$(".mad-drawer-btn").forEach((b) =>
      b.classList.toggle("is-current", Number(b.dataset.demoTarget) === i),
    );
    madLockScreen.hidden = true;
    setMadDrawer(false);
    syncPreviewText();
    if (focus) tabs[i].focus();
  }
  tabs.forEach((tab, i) => {
    tab.addEventListener("click", () => selectTab(i));
    tab.addEventListener("keydown", (e) => {
      let n = i;
      if (e.key === "ArrowRight") n = (i + 1) % tabs.length;
      else if (e.key === "ArrowLeft") n = (i + tabs.length - 1) % tabs.length;
      else if (e.key === "Home") n = 0;
      else if (e.key === "End") n = tabs.length - 1;
      else return;
      e.preventDefault();
      selectTab(n, true);
    });
  });
  $$("[data-demo-target]").forEach((b) =>
    b.addEventListener("click", () => {
      const i = Number(b.dataset.demoTarget);
      if (!Number.isNaN(i) && tabs[i]) selectTab(i);
    }),
  );

  /* Inner Desk Card Tabs (SoTalk/Notice/Mail & Inbox/Sent) */
  $$("[data-deck-group]").forEach((group) => {
    const gName = group.dataset.deckGroup;
    const btns = Array.from(group.querySelectorAll("[data-deck-tab]"));
    btns.forEach((btn) =>
      btn.addEventListener("click", () => {
        const key = btn.dataset.deckTab;
        btns.forEach((b) => b.classList.toggle("is-on", b === btn));
        $$(`[data-deck-pane^="${gName}:"]`).forEach((p) => {
          p.hidden = p.dataset.deckPane !== `${gName}:${key}`;
        });
      }),
    );
  });

  /* Left Drawer, Theme Toggle, Lock Screen Preview, AI Approval Preview */
  madDrawerToggle.addEventListener("click", () =>
    setMadDrawer(!madLeftDrawer.classList.contains("is-open")),
  );
  $("#madSeatBtn").addEventListener("click", () =>
    setMadDrawer(!madLeftDrawer.classList.contains("is-open")),
  );
  $("#madThemeToggle").addEventListener("click", () => {
    const isDark = madApp.classList.toggle("dark");
    $("#madThemeToggle").classList.toggle("is-active", isDark);
  });
  $("#madLockTrigger").addEventListener("click", () => {
    setMadDrawer(false);
    madLockScreen.hidden = !madLockScreen.hidden;
  });
  $("#madUnlockBtn").addEventListener("click", () => {
    madLockScreen.hidden = true;
  });
  $("#madApproveBtn").addEventListener("click", () => {
    $("#madApproveToast").hidden = false;
  });
  $("#madApproveReset").addEventListener("click", () => {
    $("#madApproveToast").hidden = true;
  });

  function openInquiry(kind, trigger) {
    lastTrigger = trigger;
    closeMenu();
    $("#inquiryKind").value = "";
    $("#formStatus").textContent = "";
    $("#formStatus").classList.remove("is-ok", "is-err");
    $("#sendConfirm").hidden = true;
    $("#formActions").hidden = false;
    clearRequiredErrors();
    if (kind === "brochure" && !$("#message").value.trim())
      $("#message").value = tr(
        "내자리 제품 소개 자료를 요청합니다.",
        "Please send me information about MyAiDeck.",
      );
    inquiry.showModal();
    document.body.style.overflow = "hidden";
  }
  $$("[data-inquiry]").forEach((b) =>
    b.addEventListener("click", () => openInquiry(b.dataset.inquiry, b)),
  );
  const legalContent = {
    privacy: {
      ko: [
        "문의 개인정보 안내",
        "도입 문의에 입력한 회사명, 담당자 성함, 이메일, 문의 내용은 admin@4zahri.com으로 전달됩니다. 문의 내용은 이 웹사이트 서버에 저장하지 않습니다.",
        "전달된 정보는 도입 상담과 회신에만 사용되며, 상담이 끝난 뒤 관련 법령상 보존 의무가 없는 경우 지체 없이 파기합니다. 개인정보 관련 문의: admin@4zahri.com",
      ],
      en: [
        "Inquiry privacy notice",
        "Company name, contact name, email, and inquiry details entered here are delivered to admin@4zahri.com. They are not stored on this website.",
        "The information is used only to respond to your consultation request and is deleted once no longer needed unless retention is required by law. Contact: admin@4zahri.com",
      ],
    },
    terms: {
      ko: [
        "이용 안내",
        "본 웹사이트는 주식회사 네자리컴퍼니와 업무 플랫폼 내자리(MyAiDeck)를 소개하기 위해 운영됩니다. 화면 내 미리보기는 이해를 돕기 위해 가상 데이터로 구성했습니다.",
        "실제 서비스 도입, 구독, 사내 설치, 기술지원 및 유지보수 조건은 개별 공급 계약에 따릅니다.",
      ],
      en: [
        "Terms",
        "This website introduces 4zahri company Inc. and the MyAiDeck workspace platform. Screen previews use sample data for illustration.",
        "Actual adoption, subscription, on-premises installation and support terms follow individual service agreements.",
      ],
    },
    email: {
      ko: [
        "이메일무단수집거부",
        "본 웹사이트에 게시된 이메일 주소를 전자우편 수집 프로그램이나 그 밖의 기술적 장치를 이용해 무단으로 수집하는 행위를 거부합니다.",
      ],
      en: [
        "Email collection policy",
        "Unauthorized automated harvesting of email addresses published on this website is prohibited.",
      ],
    },
  };
  $$("[data-legal]").forEach((b) =>
    b.addEventListener("click", () => {
      lastLegalTrigger = b;
      const [title, ...body] = legalContent[b.dataset.legal][lang];
      $("#legalTitle").textContent = title;
      $("#legalBody").replaceChildren(
        ...body.map((s) => {
          const p = document.createElement("p");
          p.textContent = s;
          return p;
        }),
      );
      legal.showModal();
      document.body.style.overflow = "hidden";
    }),
  );
  $$("[data-overview]").forEach((b) =>
    b.addEventListener("click", () => {
      overviewTrigger = b;
      overview.showModal();
      document.body.style.overflow = "hidden";
    }),
  );
  $("#printOverview").addEventListener("click", () => {
    document.body.classList.add("print-overview");
    window.print();
  });
  window.addEventListener("afterprint", () =>
    document.body.classList.remove("print-overview"),
  );
  $$("[data-close]").forEach((b) =>
    b.addEventListener("click", () => b.closest("dialog").close()),
  );
  [inquiry, legal, overview].forEach((d) => {
    d.addEventListener("click", (e) => {
      if (e.target === d) {
        const r = d.getBoundingClientRect();
        if (
          e.clientX < r.left ||
          e.clientX > r.right ||
          e.clientY < r.top ||
          e.clientY > r.bottom
        )
          d.close();
      }
    });
    d.addEventListener("close", () => {
      if (!inquiry.open && !legal.open && !overview.open) document.body.style.overflow = "";
      if (d === overview) document.body.classList.remove("print-overview");
      const t =
        d === inquiry ? lastTrigger : d === legal ? lastLegalTrigger : overviewTrigger;
      if (t?.offsetParent) t.focus();
      else menu.focus();
    });
  });
  const form = $("#contactForm");
  function summary() {
    const data = new FormData(form);
    const kind = $("#inquiryKind").selectedOptions[0].textContent.trim();
    const msg = String(data.get("message")).trim();
    if (!msg || !$("#inquiryKind").value) return null;
    const parts = [tr("문의 유형: ", "Inquiry type: ") + kind];
    if (String(data.get("company")).trim())
      parts.push(tr("회사명: ", "Company: ") + String(data.get("company")).trim());
    if (String(data.get("name")).trim())
      parts.push(tr("담당자: ", "Name: ") + String(data.get("name")).trim());
    if (String(data.get("email")).trim())
      parts.push(tr("이메일: ", "Email: ") + String(data.get("email")).trim());
    parts.push("", msg);
    return {
      subject: tr("[내자리 문의] ", "[MyAiDeck inquiry] ") + kind,
      body: parts.join("\n"),
    };
  }
  $("#message").addEventListener("input", () => {
    $("#message").setCustomValidity("");
    syncRequiredErrors(false);
  });
  const emailLocal = $("#emailLocal");
  const emailDomain = $("#emailDomain");
  const emailDomainCustom = $("#emailDomainCustom");
  function syncEmailDomain() {
    const custom = emailDomain.value === "custom";
    emailDomainCustom.hidden = !custom;
    emailDomainCustom.required = custom;
    emailDomainCustom.classList.toggle("email-domain-custom", custom);
    if (!custom) {
      emailDomainCustom.value = "";
      emailDomainCustom.setCustomValidity("");
    }
  }
  function composeEmail() {
    emailLocal.setCustomValidity("");
    emailDomain.setCustomValidity("");
    emailDomainCustom.setCustomValidity("");
    let local = emailLocal.value.trim();
    if (local.includes("@")) {
      const [id, domain] = local.split("@");
      local = id.trim();
      emailLocal.value = local;
      const domainName = (domain || "").trim();
      const known = Array.from(emailDomain.options).some(
        (option) => option.value && option.value !== "custom" && option.value === domainName,
      );
      emailDomain.value = known ? domainName : "custom";
      if (!known) emailDomainCustom.value = domainName;
      syncEmailDomain();
    }
    const domain =
      emailDomain.value === "custom" ? emailDomainCustom.value.trim() : emailDomain.value;
    if (!local) {
      emailLocal.setCustomValidity(tr("이메일을 입력해 주세요.", "Please enter your email."));
      return false;
    }
    if (/\s/.test(local)) {
      emailLocal.setCustomValidity(
        tr("@ 앞 아이디만 입력해 주세요.", "Enter only the part before @."),
      );
      return false;
    }
    if (emailDomain.value === "custom" && !domain.includes(".")) {
      emailDomainCustom.setCustomValidity(
        tr("도메인을 입력해 주세요. 예: company.com", "Enter a domain, such as company.com."),
      );
      return false;
    }
    $("#emailFull").value = local + "@" + domain;
    return true;
  }
  const requiredWatch = { kind: false, email: false, message: false };
  function emailRequiredOk() {
    const local = emailLocal.value.trim();
    const domainOk = emailDomain.value !== "custom" || emailDomainCustom.value.trim();
    return Boolean(local) && domainOk;
  }
  function syncRequiredErrors(reveal) {
    const checks = {
      kind: Boolean($("#inquiryKind").value),
      email: emailRequiredOk(),
      message: Boolean($("#message").value.trim()),
    };
    if (reveal) {
      requiredWatch.kind = !checks.kind;
      requiredWatch.email = !checks.email;
      requiredWatch.message = !checks.message;
    } else {
      if (checks.kind) requiredWatch.kind = false;
      if (checks.email) requiredWatch.email = false;
      if (checks.message) requiredWatch.message = false;
    }
    $("#kindError").hidden = !requiredWatch.kind;
    $("#emailError").hidden = !requiredWatch.email;
    $("#messageError").hidden = !requiredWatch.message;
    $("#inquiryKind").setAttribute("aria-invalid", String(requiredWatch.kind));
    emailLocal.setAttribute("aria-invalid", String(requiredWatch.email));
    $("#message").setAttribute("aria-invalid", String(requiredWatch.message));
    return checks.kind && checks.email && checks.message;
  }
  function clearRequiredErrors() {
    requiredWatch.kind = false;
    requiredWatch.email = false;
    requiredWatch.message = false;
    $("#kindError").hidden = true;
    $("#emailError").hidden = true;
    $("#messageError").hidden = true;
    $("#inquiryKind").setAttribute("aria-invalid", "false");
    emailLocal.setAttribute("aria-invalid", "false");
    $("#message").setAttribute("aria-invalid", "false");
  }
  emailDomain.addEventListener("change", () => {
    syncEmailDomain();
    syncRequiredErrors(false);
  });
  emailLocal.addEventListener("input", () => {
    emailLocal.setCustomValidity("");
    syncRequiredErrors(false);
  });
  emailDomainCustom.addEventListener("input", () => {
    emailDomainCustom.setCustomValidity("");
    syncRequiredErrors(false);
  });
  $("#inquiryKind").addEventListener("change", () => syncRequiredErrors(false));
  form.addEventListener("reset", () => {
    requestAnimationFrame(() => {
      syncEmailDomain();
      clearRequiredErrors();
    });
  });
  syncEmailDomain();
  function prepareInquiry() {
    const filled = syncRequiredErrors(true);
    const composed = composeEmail();
    if (!filled) {
      const first = form.querySelector(".field-error:not([hidden])");
      if (first) first.scrollIntoView({ block: "nearest" });
      return false;
    }
    if (!composed || !form.reportValidity()) return false;
    return true;
  }
  let sending = false;
  function setStatus(text, kind) {
    const el = $("#formStatus");
    el.textContent = text;
    el.classList.toggle("is-ok", kind === "ok");
    el.classList.toggle("is-err", kind === "err");
  }
  function resetSendConfirm() {
    $("#sendConfirm").hidden = true;
    $("#formActions").hidden = false;
    $("#sendYes").disabled = false;
    $("#sendNo").disabled = false;
  }
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (sending || !$("#sendConfirm").hidden) return;
    if (!prepareInquiry()) return;
    if (!summary()) return;
    $("#formActions").hidden = true;
    $("#sendConfirm").hidden = false;
    setStatus("");
    $("#sendYes").focus();
  });
  $("#sendNo").addEventListener("click", () => {
    if (sending) return;
    resetSendConfirm();
  });
  $("#sendYes").addEventListener("click", async () => {
    if (sending) return;
    if (!prepareInquiry()) return;
    const kind = $("#inquiryKind").selectedOptions[0].textContent.trim();
    const data = new FormData(form);
    ["company", "name", "email", "message"].forEach((key) => {
      const value = String(data.get(key) || "").trim();
      if (value) data.set(key, value);
      else data.delete(key);
    });
    data.set("inquiry_type", kind);
    data.delete("kind");
    data.set("_subject", tr("[내자리 문의] ", "[MyAiDeck inquiry] ") + kind);
    data.set("_replyto", String(data.get("email") || ""));
    if (form.action.includes("/f/xxxxxxxx")) {
      resetSendConfirm();
      setStatus(
        tr(
          "문의 접수 주소가 아직 설정되지 않았습니다.",
          "The inquiry address is not configured yet.",
        ),
        "err",
      );
      return;
    }
    sending = true;
    $("#sendYes").disabled = true;
    $("#sendNo").disabled = true;
    setStatus(tr("보내는 중입니다.", "Sending…"));
    try {
      const res = await fetch(form.action, {
        method: "POST",
        body: data,
        headers: { Accept: "application/json" },
      });
      if (res.ok) {
        form.reset();
        resetSendConfirm();
        setStatus(
          tr(
            "문의가 접수되었습니다. 남겨 주신 이메일로 회신드리겠습니다.",
            "Your inquiry has been received. We will reply to the email you provided.",
          ),
          "ok",
        );
        return;
      }
      resetSendConfirm();
      setStatus(
        res.status === 429
          ? tr(
              "접수가 잠시 제한되었습니다. 잠시 후 다시 시도해 주세요.",
              "Too many submissions. Please try again in a little while.",
            )
          : tr(
              "전송하지 못했습니다. 잠시 후 다시 시도해 주세요.",
              "Could not send your inquiry. Please try again.",
            ),
        "err",
      );
    } catch {
      resetSendConfirm();
      setStatus(
        tr(
          "전송하지 못했습니다. 네트워크 연결을 확인한 뒤 다시 시도해 주세요.",
          "Could not send your inquiry. Check your connection and try again.",
        ),
        "err",
      );
    } finally {
      sending = false;
      $("#sendYes").disabled = false;
      $("#sendNo").disabled = false;
    }
  });
  $("#copyBtn").addEventListener("click", async () => {
    if (!prepareInquiry()) return;
    const s = summary();
    if (!s) return;
    const value = s.subject + "\n\n" + s.body;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(value);
      } else {
        const el = document.createElement("textarea");
        el.value = value;
        el.style.position = "fixed";
        el.style.opacity = "0";
        inquiry.append(el);
        el.select();
        const ok = document.execCommand("copy");
        el.remove();
        if (!ok) throw Error("copy");
      }
      setStatus(
        tr(
          "복사했습니다. admin@4zahri.com으로 보내 주세요.",
          "Copied. Please email admin@4zahri.com.",
        ),
      );
    } catch {
      let el = $("#manualCopy");
      if (!el) {
        el = document.createElement("textarea");
        el.id = "manualCopy";
        el.readOnly = true;
        el.style.cssText = "width:100%;margin-top:12px;padding:8px;min-height:100px";
        $("#formStatus").after(el);
      }
      el.value = value;
      el.focus();
      el.select();
      setStatus(
        tr("아래 내용을 직접 복사해 주세요.", "Please copy the text below manually."),
      );
    }
  });
  window.addEventListener("resize", () => {
    if (window.innerWidth > 740) closeMenu();
  });
  syncLang();
  route(false);
  if (location.hash) route();
})();
