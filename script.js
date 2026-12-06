(() => {
  const root = document.documentElement;
  const scrollProgress = document.getElementById("scrollProgress");
  const themeToggle = document.getElementById("themeToggle");
  const mobileToggle = document.getElementById("mobileToggle");
  const navLinks = document.getElementById("navLinks");
  const photoInput = document.getElementById("photoInput");
  const profilePhoto = document.getElementById("profilePhoto");
  const copyEmailBtn = document.getElementById("copyEmailBtn");
  const emailValue = document.getElementById("emailValue");
  const contactForm = document.getElementById("contactForm");
  const formStatus = document.getElementById("formStatus");
  const toast = document.getElementById("toast");
  const currentYear = document.getElementById("currentYear");

  if (currentYear) {
    currentYear.textContent = String(new Date().getFullYear());
  }

  let toastTimer = null;
  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove("show");
    }, 2800);
  }

  // Theme initialization & toggle
  const savedTheme = localStorage.getItem("portfolio-theme");
  if (savedTheme === "light" || savedTheme === "dark") {
    root.setAttribute("data-theme", savedTheme);
  }

  themeToggle?.addEventListener("click", () => {
    const isLight = root.getAttribute("data-theme") === "light";
    const nextTheme = isLight ? "dark" : "light";
    root.setAttribute("data-theme", nextTheme);
    localStorage.setItem("portfolio-theme", nextTheme);
    showToast(`Switched to ${nextTheme} mode`);
  });

  // Mobile navigation
  mobileToggle?.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("open");
    mobileToggle.setAttribute("aria-expanded", String(isOpen));
  });

  navLinks?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navLinks.classList.remove("open");
      mobileToggle?.setAttribute("aria-expanded", "false");
    });
  });

  // Scroll progress & active nav link
  const sections = Array.from(document.querySelectorAll("main section[id]"));
  const navItems = Array.from(document.querySelectorAll(".nav-link"));

  function onScroll() {
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? (window.scrollY / docHeight) * 100 : 0;
    if (scrollProgress) {
      scrollProgress.style.width = `${Math.min(100, Math.max(0, progress))}%`;
    }

    const scrollPos = window.scrollY + 130;
    let activeId = "";
    for (const section of sections) {
      if (section.offsetTop <= scrollPos) {
        activeId = section.id;
      }
    }

    navItems.forEach((item) => {
      const target = item.getAttribute("href")?.slice(1);
      item.classList.toggle("active", target === activeId);
    });
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Scroll reveal
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealEls.length > 0) {
    root.classList.add("js-reveal");
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealEls.forEach((el) => observer.observe(el));
  }

  // Profile photo preview (persisted in localStorage for quick testing)
  const savedPhoto = localStorage.getItem("portfolio-photo");
  if (savedPhoto && profilePhoto) {
    profilePhoto.src = savedPhoto;
  }

  photoInput?.addEventListener("change", (event) => {
    const file = event.target.files?.[0];
    if (!file || !file.type.startsWith("image/")) {
      showToast("Please select a valid image file.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string" && profilePhoto) {
        profilePhoto.src = reader.result;
        try {
          localStorage.setItem("portfolio-photo", reader.result);
        } catch {
          // Ignore storage quota errors for large images
        }
        showToast("Profile photo updated!");
      }
    };
    reader.readAsDataURL(file);
  });

  // Copy email address
  copyEmailBtn?.addEventListener("click", async () => {
    const email = emailValue?.textContent?.trim();
    if (!email) return;

    try {
      await navigator.clipboard.writeText(email);
      showToast("Email copied to clipboard!");
    } catch {
      showToast("Could not copy automatically. Please copy manually.");
    }
  });

  // Contact form validation & submission
  contactForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!formStatus) return;

    const formData = new FormData(contactForm);
    const name = String(formData.get("name") || "").trim();
    const email = String(formData.get("email") || "").trim();
    const subject = String(formData.get("subject") || "").trim();
    const message = String(formData.get("message") || "").trim();

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!name || !email || !subject || !message) {
      formStatus.textContent = "Please fill in all fields before sending.";
      formStatus.className = "form-status error";
      return;
    }

    if (!emailPattern.test(email)) {
      formStatus.textContent = "Please enter a valid email address.";
      formStatus.className = "form-status error";
      return;
    }

    formStatus.textContent = `Thanks, ${name}! Your message is ready — thank you for reaching out.`;
    formStatus.className = "form-status success";
    contactForm.reset();
    showToast("Message sent successfully!");
  });
})();
