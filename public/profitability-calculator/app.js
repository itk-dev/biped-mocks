(function () {
  "use strict";

  const wizard = document.getElementById("wizard");
  const steps = Array.from(wizard.querySelectorAll(".step"));
  const profileLabelEl = document.getElementById("active-profile");
  const profileNames = {
    private: "Private",
    company: "Company",
    organization: "Organization",
  };

  // Per-profile baseline demand (kWh/year) used to seed the Calculated demand field.
  const baselineDemand = {
    private: 3900,
    company: 45000,
    organization: 120000,
  };

  // Per-profile suggested cost defaults (€/kWh purchase, feed-in).
  const baselineCosts = {
    private: { cost: 0.32, feedIn: 0.082 },
    company: { cost: 0.21, feedIn: 0.07 },
    organization: { cost: 0.24, feedIn: 0.08 },
  };

  function getActiveProfile() {
    const checked = document.querySelector('input[name="profile"]:checked');
    return checked ? checked.value : "private";
  }

  function setActiveStep(target) {
    steps.forEach((s) => {
      const active = s === target;
      s.dataset.active = active ? "true" : "false";
      const header = s.querySelector(".step-header");
      header.setAttribute("aria-expanded", active ? "true" : "false");
    });
  }

  function applyProfile(profile) {
    profileLabelEl.textContent = profileNames[profile] || profile;

    // Toggle profile-specific input groups.
    document.querySelectorAll(".profile-inputs").forEach((group) => {
      group.hidden = group.dataset.for !== profile;
    });

    // Toggle profile-specific help blocks.
    document.querySelectorAll("[data-help]").forEach((el) => {
      el.hidden = el.dataset.help !== profile;
    });

    // Toggle profile-specific labels.
    document.querySelectorAll("[data-label]").forEach((el) => {
      el.hidden = el.dataset.label !== profile;
    });

    // Seed sensible defaults per profile.
    const demandInput = document.getElementById("demand-total");
    if (demandInput) demandInput.value = baselineDemand[profile];

    const costInput = document.getElementById("cost-per-kwh");
    const feedInput = document.getElementById("feed-in");
    const c = baselineCosts[profile];
    if (costInput) costInput.value = c.cost;
    if (feedInput) feedInput.value = c.feedIn;

    recomputeDemand();
  }

  function recomputeDemand() {
    const profile = getActiveProfile();
    const demandInput = document.getElementById("demand-total");
    if (!demandInput) return;

    let total = baselineDemand[profile];

    if (profile === "private") {
      const size = +document.getElementById("household-size").value;
      const heat = document.getElementById("heat-pump").checked;
      const ecar = document.getElementById("e-car").checked;
      total = 1500 + size * 800 + (heat ? 3500 : 0) + (ecar ? 2500 : 0);
    } else if (profile === "company") {
      const employees = +document.getElementById("employees").value;
      const hours = +document.getElementById("operating-hours").value;
      const cooling = document.getElementById("company-cooling").checked;
      const fleet = document.getElementById("company-fleet").checked;
      const type = document.getElementById("company-type").value;
      const typeFactor = {
        office: 1,
        retail: 1.2,
        manufacturing: 2.5,
        hospitality: 1.4,
        warehouse: 0.8,
      }[type] || 1;
      total = Math.round(
        employees * 1500 * typeFactor * (hours / 50) +
          (cooling ? 15000 : 0) +
          (fleet ? 12000 : 0)
      );
    } else if (profile === "organization") {
      const occ = +document.getElementById("occupancy").value;
      const days = +document.getElementById("operating-days").value;
      const type = document.getElementById("org-type").value;
      const round247 = document.getElementById("org-247").checked;
      const typeFactor = {
        school: 1,
        hospital: 3,
        municipal: 1.2,
        cultural: 1.5,
      }[type] || 1;
      total = Math.round(
        occ * 200 * typeFactor * (days / 220) * (round247 ? 1.6 : 1)
      );
    }

    demandInput.value = total;
  }

  // Wire profile cards.
  document.querySelectorAll('input[name="profile"]').forEach((r) => {
    r.addEventListener("change", () => applyProfile(getActiveProfile()));
  });

  // Wire wizard navigation.
  wizard.addEventListener("click", (e) => {
    const action = e.target.closest("[data-action]");
    if (!action) return;
    const current = action.closest(".step");
    const idx = steps.indexOf(current);
    if (action.dataset.action === "next" && idx < steps.length - 1) {
      current.dataset.completed = "true";
      setActiveStep(steps[idx + 1]);
    } else if (action.dataset.action === "prev" && idx > 0) {
      setActiveStep(steps[idx - 1]);
    } else if (action.dataset.action === "finish") {
      current.dataset.completed = "true";
      const p = getActiveProfile();
      alert(
        "Calculation submitted for profile: " +
          profileNames[p] +
          "\nDemand: " +
          document.getElementById("demand-total").value +
          " kWh/year"
      );
    }
  });

  // Allow clicking (or Enter/Space) on any step header to jump to that step.
  steps.forEach((s) => {
    const header = s.querySelector(".step-header");
    const activate = (e) => {
      if (e.target.closest(".help-btn")) return;
      setActiveStep(s);
    };
    header.addEventListener("click", activate);
    header.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        activate(e);
      }
    });

    // Help-icon toggles the help block within the step.
    s.dataset.helpOpen = "true";
    const helpBtn = s.querySelector(".help-btn");
    if (helpBtn) {
      helpBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const open = s.dataset.helpOpen !== "false";
        const next = open ? "false" : "true";
        s.dataset.helpOpen = next;
        helpBtn.setAttribute("aria-expanded", next === "true" ? "true" : "false");
      });
    }
  });

  // Reflect slider values into their <output> siblings and recompute demand.
  document.querySelectorAll(".slider").forEach((slider) => {
    const out = document.querySelector('output[for="' + slider.id + '"]');
    const update = () => {
      if (!out) return;
      const isPct = slider.id === "direct-consumption" || slider.id === "storage-consumption";
      out.textContent = isPct ? slider.value + " %" : slider.value;
    };
    slider.addEventListener("input", () => {
      update();
      recomputeDemand();
    });
    update();
  });

  // Recompute on relevant input changes.
  ["heat-pump", "e-car", "company-cooling", "company-fleet", "org-247"].forEach(
    (id) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener("change", recomputeDemand);
    }
  );
  ["company-type", "org-type"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener("change", recomputeDemand);
  });

  // Initial paint.
  applyProfile(getActiveProfile());
})();
