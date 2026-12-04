(() => {
  const WHATSAPP_NUMBER = "919506090609";
  // Optional: Paste your Meta Pixel ID here if not triggered via GTM-TW8DMHR9
  const META_PIXEL_ID = "";
  // Optional: Connect your backend/CRM webhook endpoint here
  const CRM_WEBHOOK_URL = "";

  // Initialize standalone Meta Pixel if META_PIXEL_ID is provided
  if (META_PIXEL_ID && typeof window.fbq !== "function") {
    ((f, b, e, v, n, t, s) => {
      if (f.fbq) return;
      n = f.fbq = function () {
        n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
      };
      if (!f._fbq) f._fbq = n;
      n.push = n;
      n.loaded = true;
      n.version = "2.0";
      n.queue = [];
      t = b.createElement(e);
      t.async = true;
      t.src = v;
      s = b.getElementsByTagName(e)[0];
      s.parentNode.insertBefore(t, s);
    })(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
    window.fbq("init", META_PIXEL_ID);
    window.fbq("track", "PageView");
  }

  // Set current year in footer
  const yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // Clone media coverage logos once for seamless infinite sliding marquee
  const mediaTrack = document.getElementById("mediaTrack");
  if (mediaTrack) {
    const items = Array.from(mediaTrack.children);
    items.forEach((node) => {
      const clone = node.cloneNode(true);
      clone.setAttribute("aria-hidden", "true");
      clone.setAttribute("tabindex", "-1");
      mediaTrack.appendChild(clone);
    });
  }

  // Prevent past dates in travelDate picker
  const dateInput = document.getElementById("travelDate");
  if (dateInput) {
    const today = new Date().toISOString().split("T")[0];
    dateInput.setAttribute("min", today);
  }

  // Capture URL params (ad intent + UTM/fbclid/gclid attribution)
  const urlParams = new URLSearchParams(window.location.search);

  function getAttributionParams() {
    const keys = [
      "utm_source",
      "utm_medium",
      "utm_campaign",
      "utm_term",
      "utm_content",
      "gclid",
      "fbclid",
    ];
    const stored = JSON.parse(sessionStorage.getItem("luxo_ad_attr") || "{}");

    keys.forEach((key) => {
      const val = urlParams.get(key);
      if (val) stored[key] = val;
    });

    sessionStorage.setItem("luxo_ad_attr", JSON.stringify(stored));
    return stored;
  }

  const attribution = getAttributionParams();

  // Fire GTM dataLayer, GA4 & Meta Pixel events safely
  function trackConversion(eventName, details = {}, eventId) {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({
      event: `luxo_${eventName}`,
      ...(eventId ? { event_id: eventId } : {}),
      ...details,
    });
    if (typeof window.gtag === "function") {
      window.gtag("event", eventName, details);
    }
    if (typeof window.fbq === "function") {
      const metaMap = {
        lead_submit: "Lead",
        form_start: "InitiateCheckout",
        view_fleet: "ViewContent",
        cta_click: "Contact",
      };
      const metaEvent = metaMap[eventName] || "Contact";
      if (eventId) {
        window.fbq("track", metaEvent, details, { eventID: eventId });
      } else {
        window.fbq("track", metaEvent, details);
      }
    }
  }

  document.querySelectorAll("[data-track]").forEach((el) => {
    el.addEventListener("click", () => {
      trackConversion("cta_click", { content_name: el.getAttribute("data-track") });
    });
  });

  // Build WhatsApp URL helper
  function buildWhatsAppUrl(text) {
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
  }

  // City synchronization across form, pills, and WhatsApp CTAs
  const citySelect = document.getElementById("city");
  const cityPills = document.querySelectorAll(".city-pill");
  const formCityBadge = document.getElementById("formCityBadge");
  const headerWhatsappBtn = document.getElementById("headerWhatsappBtn");
  const heroWhatsappBtn = document.getElementById("heroWhatsappBtn");
  const bottomWhatsappBtn = document.getElementById("bottomWhatsappBtn");
  const mobileWhatsappBtn = document.getElementById("mobileWhatsappBtn");
  const fleetWaBtns = document.querySelectorAll(".fleet-wa");

  let activeCity = "Delhi";

  function syncWhatsAppLinks(cityName) {
    const msg = `Hi Luxorides, I would like to request a quotation for a luxury car rental in ${cityName}.`;
    [headerWhatsappBtn, heroWhatsappBtn, bottomWhatsappBtn, mobileWhatsappBtn].forEach((btn) => {
      if (btn) btn.setAttribute("href", buildWhatsAppUrl(msg));
    });
    fleetWaBtns.forEach((btn) => {
      const cat = btn.getAttribute("data-category") || "luxury car";
      const catMsg = `Hi Luxorides, I would like a quotation for ${cat} in ${cityName}.`;
      btn.setAttribute("href", buildWhatsAppUrl(catMsg));
    });
  }

  function setSelectedCity(cityName) {
    if (!cityName) return;
    activeCity = cityName;
    if (citySelect) citySelect.value = cityName;
    if (formCityBadge) {
      formCityBadge.textContent = cityName === "Delhi" ? "Delhi NCR" : cityName;
    }
    cityPills.forEach((pill) => {
      pill.classList.toggle("active", pill.getAttribute("data-city") === cityName);
    });
    syncWhatsAppLinks(cityName);
  }

  fleetWaBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      trackConversion("cta_click", {
        content_name: "fleet_whatsapp",
        content_category: btn.getAttribute("data-category") || "",
        city: activeCity,
      });
    });
  });

  if (citySelect) {
    citySelect.addEventListener("change", () => {
      if (citySelect.value) setSelectedCity(citySelect.value);
    });
  }

  // Dynamic Ad-to-Page Message Match from URL query params (?city=...&occasion=...&category=...)
  const occasionSelect = document.getElementById("occasion");
  const categorySelect = document.getElementById("category");
  const heroEyebrow = document.getElementById("heroEyebrow");
  const heroHeading = document.getElementById("hero-heading");

  const cityMap = {
    delhi: "Delhi",
    ncr: "Delhi",
    mumbai: "Mumbai",
    bangalore: "Bangalore",
    bengaluru: "Bangalore",
    jaipur: "Jaipur",
    hyderabad: "Hyderabad",
    chandigarh: "Chandigarh",
    agra: "Agra",
    lucknow: "Lucknow",
    chennai: "Chennai",
  };

  const occasionMap = {
    wedding: "Wedding & Occasions",
    corporate: "Corporate & Executive",
    executive: "Corporate & Executive",
    airport: "Airport Transfers",
    vip: "Celebrity & VIP Guests",
    outstation: "Outstation & Leisure",
    mice: "MICE & Corporate",
  };

  const paramCity = (urlParams.get("city") || "").toLowerCase().trim();
  if (cityMap[paramCity]) {
    setSelectedCity(cityMap[paramCity]);
    if (heroEyebrow) {
      heroEyebrow.textContent = `Chauffeur-Driven Luxury Cars in ${cityMap[paramCity]}`;
    }
  } else {
    setSelectedCity(activeCity);
  }

  const paramOccasion = (urlParams.get("occasion") || urlParams.get("service") || "")
    .toLowerCase()
    .trim();
  if (occasionMap[paramOccasion] && occasionSelect) {
    occasionSelect.value = occasionMap[paramOccasion];
    if (paramOccasion === "wedding" && heroHeading) {
      heroHeading.textContent = "Arrive in Unmatched Luxury on Your Wedding Day.";
    } else if (paramOccasion === "corporate" && heroHeading) {
      heroHeading.textContent = "Executive Chauffeur-Driven Mobility, Handled.";
    } else if (paramOccasion === "airport" && heroHeading) {
      heroHeading.textContent = "Seamless Luxury Airport Transfers Across India.";
    }
  }

  // Scroll & highlight helper for Quote Card
  const quoteCard = document.getElementById("quote-form");
  const fullNameInput = document.getElementById("fullName");

  function focusQuoteForm() {
    if (quoteCard) {
      quoteCard.scrollIntoView({ behavior: "smooth", block: "center" });
      quoteCard.classList.add("is-highlighted");
      window.setTimeout(() => quoteCard.classList.remove("is-highlighted"), 1400);
    }
    if (fullNameInput) {
      window.setTimeout(() => fullNameInput.focus({ preventScroll: true }), 450);
    }
  }

  cityPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      const city = pill.getAttribute("data-city");
      if (city) {
        setSelectedCity(city);
        focusQuoteForm();
      }
    });
  });

  // Fleet category filtering
  const tabButtons = document.querySelectorAll(".tab-btn");
  const fleetCards = document.querySelectorAll(".fleet-card");

  tabButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.getAttribute("data-filter");

      tabButtons.forEach((b) => {
        b.classList.remove("active");
        b.setAttribute("aria-selected", "false");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-selected", "true");

      fleetCards.forEach((card) => {
        const match = filter === "all" || card.getAttribute("data-category") === filter;
        card.classList.toggle("is-hidden", !match);
      });

      trackConversion("view_fleet", { content_category: filter || "all", city: activeCity });
    });
  });

  // Quick-select fleet or occasion into the quote form
  document.querySelectorAll(".select-fleet").forEach((btn) => {
    btn.addEventListener("click", () => {
      const cat = btn.getAttribute("data-category");
      if (categorySelect && cat) categorySelect.value = cat;
      focusQuoteForm();
    });
  });

  document.querySelectorAll(".service-card").forEach((card) => {
    card.addEventListener("click", () => {
      const trigger = card.querySelector(".select-occasion");
      const occ = trigger?.getAttribute("data-occasion");
      if (occasionSelect && occ) occasionSelect.value = occ;
      focusQuoteForm();
    });
  });

  // Track 50% scroll depth for ad engagement signal
  let scroll50Tracked = false;
  window.addEventListener(
    "scroll",
    () => {
      if (scroll50Tracked) return;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight > 0 && window.scrollY / docHeight >= 0.5) {
        scroll50Tracked = true;
        window.dataLayer = window.dataLayer || [];
        window.dataLayer.push({ event: "luxo_scroll_50", city: activeCity });
      }
    },
    { passive: true }
  );

  // Optional extra fields toggle (reduces mobile form friction)
  const toggleExtraBtn = document.getElementById("toggleExtraFields");
  const extraFields = document.getElementById("extraFields");
  if (toggleExtraBtn && extraFields) {
    toggleExtraBtn.addEventListener("click", () => {
      const isHidden = extraFields.hidden;
      extraFields.hidden = !isHidden;
      toggleExtraBtn.setAttribute("aria-expanded", String(isHidden));
      toggleExtraBtn.textContent = isHidden
        ? "− Hide Date & Preferred Car"
        : "+ Add Date & Preferred Car (Optional)";
    });
  }

  // FAQ Accordion
  document.querySelectorAll(".faq-trigger").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const expanded = trigger.getAttribute("aria-expanded") === "true";
      const panel = trigger.nextElementSibling;
      const icon = trigger.querySelector(".faq-icon");

      trigger.setAttribute("aria-expanded", String(!expanded));
      if (panel) panel.hidden = expanded;
      if (icon) icon.textContent = expanded ? "+" : "−";
    });
  });

  // Track Meta Pixel InitiateCheckout once when user starts filling the form
  const leadForm = document.getElementById("leadForm");
  let formStarted = false;
  if (leadForm) {
    leadForm.addEventListener("focusin", () => {
      if (!formStarted) {
        formStarted = true;
        trackConversion("form_start", { city: activeCity });
      }
    });
  }

  // Lead Form Submission -> Dual Mode (WhatsApp + Direct Callback/CRM)
  const formError = document.getElementById("formError");
  const formSuccess = document.getElementById("formSuccess");
  const successTitle = document.getElementById("successTitle");
  const successName = document.getElementById("successName");
  const successRef = document.getElementById("successRef");
  const successSummary = document.getElementById("successSummary");
  const successWhatsappLink = document.getElementById("successWhatsappLink");
  const resetFormBtn = document.getElementById("resetFormBtn");

  async function saveEnquiry(payload) {
    if (CRM_WEBHOOK_URL) {
      try {
        await fetch(CRM_WEBHOOK_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      } catch {
        // Fallback saved locally
      }
    }
    const existing = JSON.parse(localStorage.getItem("luxo_crm_enquiries") || "[]");
    existing.push(payload);
    localStorage.setItem("luxo_crm_enquiries", JSON.stringify(existing));
  }

  if (leadForm) {
    leadForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (formError) {
        formError.hidden = true;
        formError.textContent = "";
      }

      const mode = e.submitter?.getAttribute("data-mode") || "whatsapp";
      const data = new FormData(leadForm);
      const city = String(data.get("city") || "").trim();
      const occasion = String(data.get("occasion") || "").trim();
      const category = String(data.get("category") || "").trim();
      const travelDate = String(data.get("travelDate") || "").trim();
      const fullName = String(data.get("fullName") || "").trim();
      const phone = String(data.get("phone") || "").trim();
      const notes = String(data.get("notes") || "").trim();

      if (!fullName || !phone || !city || !occasion || !category) {
        if (formError) {
          formError.textContent = "Please complete all required fields marked with *.";
          formError.hidden = false;
        }
        return;
      }

      const digitsOnly = phone.replace(/\D/g, "");
      if (digitsOnly.length < 10) {
        if (formError) {
          formError.textContent = "Please enter a valid 10-digit phone or WhatsApp number.";
          formError.hidden = false;
        }
        return;
      }

      const refId = `LUX-${Math.floor(10000 + Math.random() * 90000)}`;
      const campaignTag = attribution.utm_campaign
        ? `${attribution.utm_source || "meta_ads"} / ${attribution.utm_campaign}`
        : attribution.fbclid
        ? "Meta Ads"
        : attribution.gclid
        ? "Google Ads"
        : "Direct / Landing Page";

      await saveEnquiry({
        refId,
        fullName,
        phone,
        city,
        occasion,
        category,
        travelDate,
        notes,
        mode,
        source: campaignTag,
        attribution,
        submittedAt: new Date().toISOString(),
      });

      const messageLines = [
        `Hi Luxorides Reservations (${refId}), I'd like a quotation:`,
        `• Name: ${fullName}`,
        `• Phone: ${phone}`,
        `• City: ${city}`,
        `• Occasion: ${occasion}`,
        `• Fleet Category: ${category}`,
      ];
      if (travelDate) messageLines.push(`• Date Required: ${travelDate}`);
      if (notes) messageLines.push(`• Preferences: ${notes}`);
      messageLines.push(`• Source: ${campaignTag}`);

      const waUrl = buildWhatsAppUrl(messageLines.join("\n"));

      trackConversion(
        "lead_submit",
        { content_category: category, content_name: occasion, city, mode },
        refId
      );

      if (successTitle) {
        successTitle.textContent =
          mode === "callback" ? "Callback Request Logged" : "Quote Request Ready!";
      }
      if (successName) successName.textContent = fullName;
      if (successRef) successRef.textContent = refId;
      if (successSummary) {
        successSummary.textContent = `${category} in ${city}${travelDate ? ` (${travelDate})` : ""}`;
      }
      if (successWhatsappLink) successWhatsappLink.setAttribute("href", waUrl);

      leadForm.hidden = true;
      if (formSuccess) formSuccess.hidden = false;

      if (mode === "whatsapp") {
        window.open(waUrl, "_blank", "noopener,noreferrer");
      }
    });
  }

  if (resetFormBtn && leadForm && formSuccess) {
    resetFormBtn.addEventListener("click", () => {
      leadForm.reset();
      setSelectedCity(activeCity);
      formSuccess.hidden = true;
      leadForm.hidden = false;
    });
  }
})();
