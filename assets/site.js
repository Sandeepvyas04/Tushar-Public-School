const schoolEmail = "tusharpublicschool12@gmail.com";
const admissionPhone = "919846222226";

document.addEventListener("DOMContentLoaded", () => {
  const toggle = document.querySelector(".menu-toggle");
  const links = document.querySelector(".nav-links");
  if (toggle && links) toggle.addEventListener("click", () => links.classList.toggle("open"));

  document.querySelectorAll("[data-count]").forEach((el) => animateCount(el));
  initTabs();
  initFilters();
  initAccordion();
  initTestimonials();
  initForms();
  initCountdown();
  initHeroSlideshow();
  renderAdminData();
});

function animateCount(el) {
  const target = Number(el.dataset.count);
  const suffix = el.dataset.suffix || "";
  let current = 0;
  const step = Math.max(1, Math.ceil(target / 80));
  const timer = setInterval(() => {
    current += step;
    if (current >= target) {
      current = target;
      clearInterval(timer);
    }
    el.textContent = current + suffix;
  }, 18);
}

function initTabs() {
  document.querySelectorAll("[data-tabs]").forEach((scope) => {
    const buttons = scope.querySelectorAll(".tab-button");
    const panels = scope.querySelectorAll(".tab-panel");
    buttons.forEach((button) => button.addEventListener("click", () => {
      buttons.forEach((b) => b.classList.remove("active"));
      panels.forEach((p) => p.classList.remove("active"));
      button.classList.add("active");
      scope.querySelector(`#${button.dataset.tab}`)?.classList.add("active");
    }));
  });
}

function initFilters() {
  const buttons = document.querySelectorAll(".filter-btn");
  const cards = document.querySelectorAll("[data-category]");
  buttons.forEach((button) => button.addEventListener("click", () => {
    buttons.forEach((b) => b.classList.remove("active"));
    button.classList.add("active");
    const filter = button.dataset.filter;
    cards.forEach((card) => {
      card.style.display = filter === "All" || card.dataset.category === filter ? "" : "none";
    });
  }));
}

function initAccordion() {
  document.querySelectorAll(".accordion-item button").forEach((button) => {
    button.addEventListener("click", () => button.parentElement.classList.toggle("open"));
  });
}

function initTestimonials() {
  const items = document.querySelectorAll(".testimonial");
  if (!items.length) return;
  let index = 0;
  setInterval(() => {
    items[index].style.display = "none";
    index = (index + 1) % items.length;
    items[index].style.display = "block";
  }, 5000);
}

function initCountdown() {
  const target = document.querySelector("[data-countdown]");
  if (!target) return;
  const end = new Date(target.dataset.countdown).getTime();
  const tick = () => {
    const diff = Math.max(0, end - Date.now());
    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    const minutes = Math.floor((diff % 3600000) / 60000);
    target.textContent = `${days} days ${hours} hrs ${minutes} min`;
  };
  tick();
  setInterval(tick, 60000);
}

function initHeroSlideshow() {
  const hero = document.querySelector(".hero-with-slideshow");
  if (!hero) return;
  const slides = [...hero.querySelectorAll(".hero-slide")];
  if (slides.length < 2) return;

  let index = 0;
  setInterval(() => {
    slides[index].classList.remove("active");
    index = (index + 1) % slides.length;
    slides[index].classList.add("active");
  }, 4800);
}

function initForms() {
  document.querySelectorAll("form[data-form]").forEach((form) => {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!validateForm(form)) return;
      const data = Object.fromEntries(new FormData(form).entries());
      const key = form.dataset.form === "admission" ? "tpsAdmissions" : "tpsInquiries";
      const rows = JSON.parse(localStorage.getItem(key) || "[]");
      rows.unshift({ ...data, submittedAt: new Date().toLocaleString() });
      localStorage.setItem(key, JSON.stringify(rows));
      form.querySelector(".success-message").style.display = "block";
      if (form.dataset.form === "admission") {
        const subject = encodeURIComponent(`Admission Application - ${data.studentName || ""}`);
        const body = encodeURIComponent(formatAdmissionEmail(data));
        window.location.href = `mailto:${schoolEmail}?subject=${subject}&body=${body}`;
      }
      form.reset();
    });

    form.addEventListener("input", (event) => {
      const field = event.target.closest(".field");
      if (field) field.classList.remove("invalid");
    });
  });
}

function validateForm(form) {
  let ok = true;
  form.querySelectorAll("[required]").forEach((input) => {
    const field = input.closest(".field");
    const valid = input.type === "checkbox" ? input.checked : input.value.trim();
    if (!valid) {
      field?.classList.add("invalid");
      ok = false;
    }
  });
  form.querySelectorAll('input[type="email"]').forEach((input) => {
    if (input.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value)) {
      input.closest(".field")?.classList.add("invalid");
      ok = false;
    }
  });
  return ok;
}

function formatAdmissionEmail(data) {
  return `New admission inquiry for Tushar Public School

Student: ${data.studentName || ""}
DOB: ${data.dob || ""}
Gender: ${data.gender || ""}
Current Class: ${data.currentClass || ""}
Desired Class: ${data.desiredClass || ""}

Father: ${data.fatherName || ""}, ${data.fatherPhone || ""}, ${data.fatherEmail || ""}
Mother: ${data.motherName || ""}, ${data.motherPhone || ""}, ${data.motherEmail || ""}

Address: ${data.address || ""}, ${data.city || ""}, ${data.state || ""} - ${data.pincode || ""}
Landmark: ${data.landmark || ""}
Previous School: ${data.previousSchool || ""}
Heard About: ${data.source || ""}
Special Requirements: ${data.specialNeeds || ""}
Medical Information: ${data.medical || ""}`;
}

function renderAdminData() {
  const admissionTable = document.querySelector("[data-admin-admissions]");
  if (!admissionTable) return;
  const admissions = JSON.parse(localStorage.getItem("tpsAdmissions") || "[]");
  admissionTable.innerHTML = admissions.length
    ? admissions.map((item) => `<tr><td>${item.submittedAt}</td><td>${item.studentName || ""}</td><td>${item.desiredClass || ""}</td><td>${item.fatherPhone || ""}</td></tr>`).join("")
    : `<tr><td colspan="4">No browser-stored applications yet.</td></tr>`;
}
