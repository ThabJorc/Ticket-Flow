(() => {
  const appShell = document.getElementById("appShell");
  const loginScreen = document.getElementById("loginScreen");
  const loginForm = document.getElementById("loginForm");
  const loginUsername = document.getElementById("loginUsername");
  const loginPassword = document.getElementById("loginPassword");
  const loginFeedback = document.getElementById("loginFeedback");

  const dashboardPage = document.getElementById("dashboardPage");
  const profilePage = document.getElementById("profilePage");
  const goDashboardButton = document.getElementById("goDashboardButton");
  const profileButton = document.getElementById("profileButton");
  const settingsProfileButton = document.getElementById("settingsProfileButton");
  const logoutButton = document.getElementById("logoutButton");

  const topbarAvatar = document.getElementById("topbarAvatar");
  const topbarUserName = document.getElementById("topbarUserName");
  const notificationList = document.getElementById("notificationList");

  const ticketsList = document.getElementById("ticketsList");
  const searchInput = document.getElementById("searchInput");
  const openTicketsCount = document.getElementById("openTicketsCount");
  const urgentTicketsCount = document.getElementById("urgentTicketsCount");
  const openCreateTicketModalButton = document.getElementById("openCreateTicketModalButton");

  const createTicketModal = document.getElementById("createTicketModal");
  const createTicketForm = document.getElementById("createTicketForm");
  const editTicketModal = document.getElementById("editTicketModal");
  const editTicketForm = document.getElementById("editTicketForm");

  const profileForm = document.getElementById("profileForm");
  const toggleProfileEditButton = document.getElementById("toggleProfileEditButton");
  const cancelProfileEditButton = document.getElementById("cancelProfileEditButton");
  const profileFormActions = document.getElementById("profileFormActions");
  const avatarGallery = document.getElementById("avatarGallery");
  const profileAvatarPreview = document.getElementById("profileAvatarPreview");
  const profileHeadlineName = document.getElementById("profileHeadlineName");
  const profileHeadlineRole = document.getElementById("profileHeadlineRole");

  const profileNameInput = document.getElementById("profileNameInput");
  const profileRoleInput = document.getElementById("profileRoleInput");
  const profileBirthDateInput = document.getElementById("profileBirthDateInput");
  const profileEmailInput = document.getElementById("profileEmailInput");

  const createRequesterInput = document.getElementById("createRequesterInput");
  const createAssigneeInput = document.getElementById("createAssigneeInput");
  const editRequesterInput = document.getElementById("editRequesterInput");
  const editAssigneeInput = document.getElementById("editAssigneeInput");

  const sessionKey = "chamados-current-user";

  const state = {
    users: structuredClone(window.appData?.users || []),
    tickets: structuredClone(window.appData?.tickets || []),
    currentUser: null,
    currentPage: "dashboard",
    profileEditMode: false,
    selectedAvatar: "",
  };

  function getStatusLabel(status) {
    return {
      open: "Aberto",
      in_progress: "Em andamento",
      resolved: "Resolvido",
    }[status] || status;
  }

  function getPriorityLabel(priority) {
    return {
      low: "Baixa",
      medium: "Média",
      high: "Alta",
    }[priority] || priority;
  }

  function getDisplayDate(dateString) {
    if (!dateString) return "-";
    if (dateString.includes("/")) return dateString;

    const [year, month, day] = dateString.split("-");
    if (!year || !month || !day) return dateString;
    return `${day}/${month}/${year}`;
  }

  function getCurrentDateTime() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    const hours = String(now.getHours()).padStart(2, "0");
    const minutes = String(now.getMinutes()).padStart(2, "0");
    return `${year}-${month}-${day} ${hours}:${minutes}`;
  }

  function populateUserSelect(selectElement, selectedName = "") {
    if (!selectElement) return;

    selectElement.innerHTML = state.users
      .map((user) => {
        const isSelected = user.name === selectedName ? "selected" : "";
        return `<option value="${user.name}" ${isSelected}>${user.name}</option>`;
      })
      .join("");
  }

  function initializeUserSelects() {
    const defaultUser = state.currentUser?.name || state.users[0]?.name || "";
    [createRequesterInput, createAssigneeInput, editRequesterInput, editAssigneeInput].forEach((selectElement) => {
      populateUserSelect(selectElement, defaultUser);
    });
  }

  function isUrgentTicket(ticket) {
    if (ticket.status === "resolved") return false;
    if (ticket.priority === "high") return true;

    if (!ticket.dueDate) return false;

    const today = new Date();
    const dueDate = new Date(`${ticket.dueDate}T23:59:59`);
    const diffInMs = dueDate - today;
    const diffInDays = Math.ceil(diffInMs / (1000 * 60 * 60 * 24));

    return diffInDays <= 2;
  }

  function updateQuickStats() {
    if (openTicketsCount) {
      openTicketsCount.textContent = state.tickets.filter((ticket) => ticket.status === "open").length;
    }

    if (urgentTicketsCount) {
      urgentTicketsCount.textContent = state.tickets.filter(isUrgentTicket).length;
    }
  }

  function renderNotifications() {
    if (!notificationList) return;

    const urgentTickets = state.tickets.filter(isUrgentTicket).slice(0, 4);

    if (!urgentTickets.length) {
      notificationList.innerHTML = '<p class="notification-empty">Nenhuma notificação importante no momento.</p>';
      return;
    }

    notificationList.innerHTML = urgentTickets
      .map(
        (ticket) => `
          <article class="notification-item">
            <div>
              <strong>#${ticket.id} • ${ticket.subject}</strong>
              <p>${ticket.requester} • prazo ${getDisplayDate(ticket.dueDate)}</p>
            </div>
            <span class="ticket-priority priority-${ticket.priority}">${getPriorityLabel(ticket.priority)}</span>
          </article>
        `
      )
      .join("");
  }

  function renderTickets(ticketItems = state.tickets) {
    if (!ticketsList) return;

    if (!ticketItems.length) {
      ticketsList.innerHTML = `
        <div class="empty-state">
          <p>Nenhum chamado encontrado.</p>
        </div>
      `;
      updateQuickStats();
      renderNotifications();
      return;
    }

    ticketsList.innerHTML = ticketItems
      .map((ticket) => {
        return `
          <article class="ticket-item ${isUrgentTicket(ticket) ? "ticket-item-urgent" : ""}">
            <div class="ticket-main">
              <div class="ticket-title-row">
                <div class="ticket-title-group">
                  <h4>#${ticket.id} • ${ticket.subject}</h4>
                  <span class="ticket-status status-${ticket.status}">${getStatusLabel(ticket.status)}</span>
                  ${isUrgentTicket(ticket) ? '<span class="ticket-priority priority-high">Urgente</span>' : ""}
                </div>

                <button
                  class="ticket-edit-button"
                  type="button"
                  data-edit-id="${ticket.id}"
                  aria-label="Editar chamado ${ticket.id}"
                >
                  <i class="fa-solid fa-pen"></i>
                </button>
              </div>

              <p class="ticket-description">${ticket.description}</p>

              <div class="ticket-meta">
                <span><strong>Solicitante:</strong> ${ticket.requester}</span>
                <span><strong>Categoria:</strong> ${ticket.category}</span>
                <span><strong>Responsável:</strong> ${ticket.assignee}</span>
                <span>
                  <strong>Prioridade:</strong>
                  <span class="ticket-priority priority-${ticket.priority}">${getPriorityLabel(ticket.priority)}</span>
                </span>
              </div>
            </div>

            <div class="ticket-side">
              <span><strong>Criado em:</strong> ${ticket.createdAt}</span>
              <span><strong>Atualizado em:</strong> ${ticket.updatedAt}</span>
              <span><strong>Prazo:</strong> ${getDisplayDate(ticket.dueDate)}</span>
            </div>
          </article>
        `;
      })
      .join("");

    updateQuickStats();
    renderNotifications();
  }

  function filterTickets(term) {
    const normalizedTerm = term.trim().toLowerCase();

    if (!normalizedTerm) {
      renderTickets(state.tickets);
      return;
    }

    const filteredTickets = state.tickets.filter((ticket) => {
      return (
        ticket.subject.toLowerCase().includes(normalizedTerm) ||
        ticket.requester.toLowerCase().includes(normalizedTerm) ||
        ticket.category.toLowerCase().includes(normalizedTerm) ||
        ticket.assignee.toLowerCase().includes(normalizedTerm)
      );
    });

    renderTickets(filteredTickets);
  }

  function switchPage(pageName) {
    state.currentPage = pageName;
    dashboardPage?.classList.toggle("hidden", pageName !== "dashboard");
    profilePage?.classList.toggle("hidden", pageName !== "profile");
  }

  function syncTopbarUser() {
    if (!state.currentUser) return;

    topbarUserName.textContent = state.currentUser.name;
    topbarAvatar.src = state.currentUser.avatar;
    topbarAvatar.alt = `Avatar de ${state.currentUser.name}`;
  }

  function setProfileEditMode(isEditing) {
    state.profileEditMode = isEditing;

    [profileNameInput, profileRoleInput, profileBirthDateInput, profileEmailInput].forEach((input) => {
      input.disabled = !isEditing;
    });

    profileFormActions?.classList.toggle("hidden", !isEditing);
    toggleProfileEditButton?.classList.toggle("hidden", isEditing);
    avatarGallery?.classList.toggle("gallery-disabled", !isEditing);
  }

  function renderAvatarGallery() {
    if (!avatarGallery) return;

    avatarGallery.innerHTML = (window.appData?.avatarOptions || [])
      .map((avatarPath) => {
        const isActive = avatarPath === state.selectedAvatar ? "is-active" : "";
        return `
          <button type="button" class="avatar-option ${isActive}" data-avatar-path="${avatarPath}">
            <img src="${avatarPath}" alt="Avatar disponível" />
          </button>
        `;
      })
      .join("");
  }

  function renderProfile() {
    if (!state.currentUser) return;

    profileHeadlineName.textContent = state.currentUser.name;
    profileHeadlineRole.textContent = state.currentUser.role;
    profileAvatarPreview.src = state.currentUser.avatar;
    profileAvatarPreview.alt = `Avatar de ${state.currentUser.name}`;

    profileNameInput.value = state.currentUser.name;
    profileRoleInput.value = state.currentUser.role;
    profileBirthDateInput.value = state.currentUser.birthDate;
    profileEmailInput.value = state.currentUser.email;

    state.selectedAvatar = state.currentUser.avatar;
    renderAvatarGallery();
    setProfileEditMode(false);
  }

  function normalizeUsername(value) {
    return value.trim().toLowerCase();
  }

  function showLoginFeedback(message) {
    if (!loginFeedback) return;
    loginFeedback.textContent = message;
    loginFeedback.classList.remove("hidden");
  }

  function hideLoginFeedback() {
    loginFeedback?.classList.add("hidden");
  }

  function getUserByUsername(username) {
    return state.users.find((user) => user.username === normalizeUsername(username));
  }

  function completeLogin(user) {
    state.currentUser = user;
    localStorage.setItem(sessionKey, user.username);

    loginScreen?.classList.add("hidden");
    appShell?.classList.remove("hidden");

    initializeUserSelects();
    syncTopbarUser();
    renderProfile();
    renderTickets(state.tickets);
    switchPage("dashboard");
  }

  function logout() {
    localStorage.removeItem(sessionKey);
    state.currentUser = null;
    searchInput.value = "";
    loginForm?.reset();
    hideLoginFeedback();

    appShell?.classList.add("hidden");
    loginScreen?.classList.remove("hidden");
    window.appUI?.closeModal(document.getElementById("settingsModal"));
  }

  function initializeSession() {
    const savedUsername = localStorage.getItem(sessionKey);
    if (!savedUsername) return;

    const savedUser = getUserByUsername(savedUsername);
    if (!savedUser) return;

    completeLogin(savedUser);
  }

  function getFormTicketData(prefix) {
    return {
      requester: document.getElementById(`${prefix}RequesterInput`).value,
      assignee: document.getElementById(`${prefix}AssigneeInput`).value,
      subject: document.getElementById(`${prefix}SubjectInput`).value.trim(),
      category: document.getElementById(`${prefix}CategoryInput`).value.trim(),
      status: document.getElementById(`${prefix}StatusInput`).value,
      priority: document.getElementById(`${prefix}PriorityInput`).value,
      dueDate: document.getElementById(`${prefix}DueDateInput`).value,
      description: document.getElementById(`${prefix}DescriptionInput`).value.trim(),
    };
  }

  function fillEditTicketForm(ticket) {
    document.getElementById("editTicketIdInput").value = ticket.id;
    document.getElementById("editRequesterInput").value = ticket.requester;
    document.getElementById("editAssigneeInput").value = ticket.assignee;
    document.getElementById("editSubjectInput").value = ticket.subject;
    document.getElementById("editCategoryInput").value = ticket.category;
    document.getElementById("editStatusInput").value = ticket.status;
    document.getElementById("editPriorityInput").value = ticket.priority;
    document.getElementById("editDueDateInput").value = ticket.dueDate;
    document.getElementById("editDescriptionInput").value = ticket.description;
  }

  function openEditTicketModal(ticketId) {
    const ticket = state.tickets.find((item) => item.id === Number(ticketId));
    if (!ticket) return;

    fillEditTicketForm(ticket);
    window.appUI?.openModal(editTicketModal);
  }

  if (loginForm) {
    loginForm.addEventListener("submit", (event) => {
      event.preventDefault();
      hideLoginFeedback();

      const username = normalizeUsername(loginUsername.value);
      const password = loginPassword.value.trim();
      const user = getUserByUsername(username);

      if (!user || user.password !== password) {
        showLoginFeedback("Usuário ou senha inválidos.");
        return;
      }

      completeLogin(user);
      loginForm.reset();
    });
  }

  goDashboardButton?.addEventListener("click", () => switchPage("dashboard"));
  profileButton?.addEventListener("click", () => {
    switchPage("profile");
    window.appUI?.closeModal(document.getElementById("settingsModal"));
  });
  settingsProfileButton?.addEventListener("click", () => {
    switchPage("profile");
    window.appUI?.closeModal(document.getElementById("settingsModal"));
  });
  logoutButton?.addEventListener("click", logout);

  openCreateTicketModalButton?.addEventListener("click", () => {
    createTicketForm?.reset();
    populateUserSelect(createRequesterInput, state.currentUser?.name || state.users[0]?.name || "");
    populateUserSelect(createAssigneeInput, state.currentUser?.name || state.users[0]?.name || "");
    window.appUI?.openModal(createTicketModal);
  });

  searchInput?.addEventListener("input", (event) => filterTickets(event.target.value));

  createTicketForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = getFormTicketData("create");
    const nextId = state.tickets.length ? Math.max(...state.tickets.map((ticket) => ticket.id)) + 1 : 1001;

    const newTicket = {
      id: nextId,
      ...formData,
      createdAt: getCurrentDateTime(),
      updatedAt: getCurrentDateTime(),
    };

    state.tickets = [newTicket, ...state.tickets];
    renderTickets(state.tickets);
    createTicketForm.reset();
    window.appUI?.closeModal(createTicketModal);
  });

  editTicketForm?.addEventListener("submit", (event) => {
    event.preventDefault();

    const ticketId = Number(document.getElementById("editTicketIdInput").value);
    const formData = getFormTicketData("edit");

    state.tickets = state.tickets.map((ticket) => {
      if (ticket.id !== ticketId) return ticket;

      return {
        ...ticket,
        ...formData,
        updatedAt: getCurrentDateTime(),
      };
    });

    renderTickets(state.tickets);
    window.appUI?.closeModal(editTicketModal);
  });

  ticketsList?.addEventListener("click", (event) => {
    const editButton = event.target.closest("[data-edit-id]");
    if (!editButton) return;

    openEditTicketModal(editButton.dataset.editId);
  });

  toggleProfileEditButton?.addEventListener("click", () => {
    state.selectedAvatar = state.currentUser?.avatar || state.selectedAvatar;
    renderAvatarGallery();
    setProfileEditMode(true);
  });

  cancelProfileEditButton?.addEventListener("click", () => renderProfile());

  avatarGallery?.addEventListener("click", (event) => {
    if (!state.profileEditMode) return;

    const avatarButton = event.target.closest("[data-avatar-path]");
    if (!avatarButton) return;

    state.selectedAvatar = avatarButton.dataset.avatarPath;
    profileAvatarPreview.src = state.selectedAvatar;
    renderAvatarGallery();
  });

  profileForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!state.currentUser) return;

    const updatedUser = {
      ...state.currentUser,
      name: profileNameInput.value.trim(),
      role: profileRoleInput.value.trim(),
      birthDate: profileBirthDateInput.value.trim(),
      email: profileEmailInput.value.trim(),
      avatar: state.selectedAvatar || state.currentUser.avatar,
    };

    state.users = state.users.map((user) => {
      if (user.username !== state.currentUser.username) return user;
      return updatedUser;
    });

    state.tickets = state.tickets.map((ticket) => {
      const updatedTicket = { ...ticket };

      if (ticket.requester === state.currentUser.name) {
        updatedTicket.requester = updatedUser.name;
      }

      if (ticket.assignee === state.currentUser.name) {
        updatedTicket.assignee = updatedUser.name;
      }

      return updatedTicket;
    });

    state.currentUser = updatedUser;
    syncTopbarUser();
    renderProfile();
    initializeUserSelects();
    renderTickets(state.tickets);
  });

  initializeSession();
})();
