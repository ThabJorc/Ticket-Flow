(() => {
  const themeButton = document.getElementById("themeButton");
  const settingsButton = document.getElementById("settingsButton");
  const notificationsButton = document.getElementById("notificationsButton");
  const closeButtons = document.querySelectorAll("[data-close]");

  const settingsModal = document.getElementById("settingsModal");
  const notificationsModal = document.getElementById("notificationsModal");
  const createTicketModal = document.getElementById("createTicketModal");
  const editTicketModal = document.getElementById("editTicketModal");

  const themeStorageKey = "chamados-theme";

  function openModal(modal) {
    if (!modal) return;
    modal.classList.remove("hidden");
    document.body.style.overflow = "hidden";
  }

  function closeModal(modal) {
    if (!modal) return;
    modal.classList.add("hidden");
    document.body.style.overflow = "";
  }

  function applyTheme(theme) {
    const isDark = theme === "dark";
    document.body.classList.toggle("dark-theme", isDark);

    const icon = themeButton?.querySelector("i");
    if (icon) {
      icon.classList.toggle("fa-moon", !isDark);
      icon.classList.toggle("fa-sun", isDark);
    }
  }

  function initializeTheme() {
    const savedTheme = localStorage.getItem(themeStorageKey) || "light";
    applyTheme(savedTheme);
  }

  if (themeButton) {
    themeButton.addEventListener("click", () => {
      const nextTheme = document.body.classList.contains("dark-theme") ? "light" : "dark";
      applyTheme(nextTheme);
      localStorage.setItem(themeStorageKey, nextTheme);
    });
  }

  if (settingsButton && settingsModal) {
    settingsButton.addEventListener("click", () => openModal(settingsModal));
  }

  if (notificationsButton && notificationsModal) {
    notificationsButton.addEventListener("click", () => openModal(notificationsModal));
  }

  closeButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const modal = document.getElementById(button.dataset.close);
      closeModal(modal);
    });
  });

  [settingsModal, notificationsModal, createTicketModal, editTicketModal].forEach((modal) => {
    if (!modal) return;
    modal.addEventListener("click", (event) => {
      if (event.target === modal) {
        closeModal(modal);
      }
    });
  });

  window.appUI = {
    openModal,
    closeModal,
  };

  initializeTheme();
})();
