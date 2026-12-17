/* ==========================================================================
   Kavitha Portfolio — Interactive Scripts
   ========================================================================== */

/*
  OPTIONAL QUICK CONFIG:
  Paste your real links or email here (or edit href="..." directly in index.html).
  Leave empty ("") to keep the built-in interactive modals active.
*/
const PORTFOLIO_CONFIG = {
  email: "", // e.g. "your-email@gmail.com"
  githubUrl: "", // e.g. "https://github.com/your-username"
  itchUrl: "", // e.g. "https://your-username.itch.io"
  cubeGamePlayUrl: "", // e.g. "https://your-username.itch.io/cube-game"
  cubeGameCodeUrl: "", // e.g. "https://github.com/your-username/cube-game"
  orderAppUrl: "", // e.g. "https://your-username.github.io/order-management"
  orderCodeUrl: "", // e.g. "https://github.com/your-username/order-management"
};

(() => {
  const navToggle = document.getElementById("nav-toggle");
  const navMenu = document.getElementById("nav-menu");
  const navLinks = document.querySelectorAll(".nav-link");
  const sections = document.querySelectorAll("main section[id]");
  const revealItems = document.querySelectorAll(".reveal");
  const toast = document.getElementById("toast");

  const modal = document.getElementById("app-modal");
  const modalKicker = document.getElementById("modal-kicker");
  const modalTitle = document.getElementById("modal-title");
  const modalBody = document.getElementById("modal-body");
  const modalClose = document.getElementById("modal-close");

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let activeCleanup = null;

  /* -------------------- Mobile Navigation Menu -------------------- */
  function setMenuOpen(isOpen) {
    if (!navToggle || !navMenu) return;
    navToggle.setAttribute("aria-expanded", String(isOpen));
    navMenu.classList.toggle("is-open", isOpen);
  }

  if (navToggle && navMenu) {
    navToggle.addEventListener("click", () => {
      const expanded = navToggle.getAttribute("aria-expanded") === "true";
      setMenuOpen(!expanded);
    });

    navLinks.forEach((link) => {
      link.addEventListener("click", () => setMenuOpen(false));
    });

    document.addEventListener("click", (event) => {
      const isClickInside =
        navMenu.contains(event.target) || navToggle.contains(event.target);
      if (!isClickInside && navMenu.classList.contains("is-open")) {
        setMenuOpen(false);
      }
    });
  }

  /* -------------------- Active Nav Link on Scroll -------------------- */
  if ("IntersectionObserver" in window && sections.length > 0) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute("id");
          navLinks.forEach((link) => {
            const isMatch = link.getAttribute("href") === `#${id}`;
            link.classList.toggle("active", isMatch);
          });
        });
      },
      {
        rootMargin: "-35% 0px -55% 0px",
        threshold: 0,
      }
    );

    sections.forEach((section) => navObserver.observe(section));
  }

  /* -------------------- Scroll Reveal Animations -------------------- */
  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealItems.forEach((el) => el.classList.add("is-visible"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    revealItems.forEach((el) => revealObserver.observe(el));
  }

  /* -------------------- Toast Helper -------------------- */
  let toastTimeout;

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      toast.hidden = true;
    }, 3200);
  }

  /* -------------------- Modal Framework -------------------- */
  function closeModal() {
    if (!modal) return;
    if (typeof activeCleanup === "function") {
      activeCleanup();
      activeCleanup = null;
    }
    modal.hidden = true;
    modalBody.innerHTML = "";
  }

  function openModal({ kicker, title, render }) {
    if (!modal || !modalBody) return;
    if (typeof activeCleanup === "function") {
      activeCleanup();
      activeCleanup = null;
    }
    modalKicker.textContent = kicker;
    modalTitle.textContent = title;
    modalBody.innerHTML = "";
    activeCleanup = render(modalBody) || null;
    modal.hidden = false;
    if (modalClose) modalClose.focus();
  }

  if (modalClose) {
    modalClose.addEventListener("click", closeModal);
  }

  if (modal) {
    modal.addEventListener("click", (event) => {
      if (event.target === modal) closeModal();
    });
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      setMenuOpen(false);
      if (modal && !modal.hidden) closeModal();
    }
  });

  /* -------------------- 1. Playable Cube Game Modal -------------------- */
  const CUBE_GAME_SNIPPET = `// Cube Game - Core Jump & Obstacle Loop
const player = { x: 64, y: 170, size: 28, vy: 0, grounded: true };
const gravity = 0.65;
const jumpForce = -11.5;

function jump() {
  if (player.grounded) {
    player.vy = jumpForce;
    player.grounded = false;
  }
}

function update(obstacles, groundY) {
  player.vy += gravity;
  player.y += player.vy;
  if (player.y + player.size >= groundY) {
    player.y = groundY - player.size;
    player.vy = 0;
    player.grounded = true;
  }
  obstacles.forEach((obs) => (obs.x -= obs.speed));
}`;

  function launchCubeGameModal() {
    openModal({
      kicker: "PLAYABLE DEMO",
      title: "Cube Game",
      render(container) {
        container.innerHTML = `
          <div class="cube-hud">
            <span>SCORE: <strong id="cg-score">0</strong></span>
            <span>BEST: <strong id="cg-best">0</strong></span>
          </div>
          <canvas class="cube-canvas" id="cg-canvas" width="540" height="240"></canvas>
          <div class="cube-controls">
            <span class="cube-hint">Press <code>Space</code> / <code>↑</code> or tap Jump</span>
            <div class="modal-actions">
              <button type="button" class="btn btn-primary btn-sm" id="cg-jump">Jump</button>
              <button type="button" class="btn btn-secondary btn-sm" id="cg-restart">Restart</button>
            </div>
          </div>
        `;

        const canvas = document.getElementById("cg-canvas");
        const ctx = canvas.getContext("2d");
        const scoreEl = document.getElementById("cg-score");
        const bestEl = document.getElementById("cg-best");
        const jumpBtn = document.getElementById("cg-jump");
        const restartBtn = document.getElementById("cg-restart");

        const groundY = 200;
        let best = 0;
        let score = 0;
        let gameOver = false;
        let frameId = null;
        let spawnTimer = 0;
        let obstacles = [];

        const player = { x: 64, y: groundY - 28, size: 28, vy: 0, grounded: true };

        function resetGame() {
          score = 0;
          gameOver = false;
          spawnTimer = 30;
          obstacles = [];
          player.y = groundY - player.size;
          player.vy = 0;
          player.grounded = true;
          scoreEl.textContent = "0";
        }

        function jump() {
          if (gameOver) {
            resetGame();
            return;
          }
          if (player.grounded) {
            player.vy = -11.5;
            player.grounded = false;
          }
        }

        function step() {
          if (!gameOver) {
            player.vy += 0.62;
            player.y += player.vy;
            if (player.y + player.size >= groundY) {
              player.y = groundY - player.size;
              player.vy = 0;
              player.grounded = true;
            }

            spawnTimer -= 1;
            if (spawnTimer <= 0) {
              const h = 24 + Math.floor(Math.random() * 22);
              obstacles.push({
                x: canvas.width + 10,
                w: 22,
                h,
                speed: 4.3 + Math.min(score * 0.04, 3),
                color: obstacles.length % 2 === 0 ? "#ff6b6b" : "#fbbf24",
              });
              spawnTimer = 58 + Math.floor(Math.random() * 40);
            }

            for (let i = obstacles.length - 1; i >= 0; i -= 1) {
              const obs = obstacles[i];
              obs.x -= obs.speed;

              const hitX = player.x < obs.x + obs.w && player.x + player.size > obs.x;
              const hitY = player.y + player.size > groundY - obs.h;
              if (hitX && hitY) {
                gameOver = true;
              } else if (obs.x + obs.w < 0) {
                obstacles.splice(i, 1);
                score += 1;
                if (score > best) best = score;
                scoreEl.textContent = String(score);
                bestEl.textContent = String(best);
              }
            }
          }

          // Render
          ctx.clearRect(0, 0, canvas.width, canvas.height);

          // Subtle grid
          ctx.strokeStyle = "rgba(34, 211, 238, 0.09)";
          ctx.lineWidth = 1;
          for (let gx = 0; gx < canvas.width; gx += 30) {
            ctx.beginPath();
            ctx.moveTo(gx, 0);
            ctx.lineTo(gx, groundY);
            ctx.stroke();
          }

          // Ground
          ctx.fillStyle = "#1d2354";
          ctx.fillRect(0, groundY, canvas.width, canvas.height - groundY);
          ctx.fillStyle = "#22d3ee";
          ctx.fillRect(0, groundY, canvas.width, 3);

          // Obstacles
          obstacles.forEach((obs) => {
            ctx.fillStyle = obs.color;
            ctx.fillRect(obs.x, groundY - obs.h, obs.w, obs.h);
          });

          // Cube player
          const grad = ctx.createLinearGradient(
            player.x,
            player.y,
            player.x + player.size,
            player.y + player.size
          );
          grad.addColorStop(0, "#22d3ee");
          grad.addColorStop(1, "#a855f7");
          ctx.fillStyle = grad;
          ctx.fillRect(player.x, player.y, player.size, player.size);
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 2;
          ctx.strokeRect(player.x, player.y, player.size, player.size);

          if (gameOver) {
            ctx.fillStyle = "rgba(11, 13, 31, 0.72)";
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.fillStyle = "#f8fafc";
            ctx.font = "bold 22px sans-serif";
            ctx.textAlign = "center";
            ctx.fillText("Game Over!", canvas.width / 2, 108);
            ctx.fillStyle = "#fbbf24";
            ctx.font = "14px monospace";
            ctx.fillText("Press Space or Click Restart to Play Again", canvas.width / 2, 138);
          }

          frameId = requestAnimationFrame(step);
        }

        function onKeyDown(e) {
          if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") {
            e.preventDefault();
            jump();
          }
        }

        window.addEventListener("keydown", onKeyDown);
        canvas.addEventListener("pointerdown", jump);
        jumpBtn.addEventListener("click", jump);
        restartBtn.addEventListener("click", resetGame);

        frameId = requestAnimationFrame(step);

        return () => {
          cancelAnimationFrame(frameId);
          window.removeEventListener("keydown", onKeyDown);
        };
      },
    });
  }

  /* -------------------- 2. Code Viewer Modal -------------------- */
  const ORDER_APP_SNIPPET = `// Order Management - Filter & Status Update
const STATUS_CYCLE = ["Pending", "Shipped", "Delivered"];

function cycleOrderStatus(order) {
  const nextIndex = (STATUS_CYCLE.indexOf(order.status) + 1) % STATUS_CYCLE.length;
  order.status = STATUS_CYCLE[nextIndex];
}

function filterOrders(orders, statusFilter, query) {
  return orders.filter((order) => {
    const matchesStatus = statusFilter === "All" || order.status === statusFilter;
    const text = (order.id + " " + order.customer + " " + order.item).toLowerCase();
    return matchesStatus && text.includes(query.toLowerCase());
  });
}`;

  function launchCodeModal({ title, description, snippet }) {
    openModal({
      kicker: "SOURCE PREVIEW",
      title,
      render(container) {
        container.innerHTML = `
          <p class="modal-note" id="code-desc"></p>
          <pre class="code-block"><code id="code-snippet"></code></pre>
          <div class="modal-actions">
            <button type="button" class="btn btn-primary btn-sm" id="copy-code-btn">Copy Code</button>
          </div>
        `;
        document.getElementById("code-desc").textContent = description;
        document.getElementById("code-snippet").textContent = snippet;

        document.getElementById("copy-code-btn").addEventListener("click", async () => {
          try {
            await navigator.clipboard.writeText(snippet);
            showToast("Code copied to clipboard!");
          } catch {
            showToast("Select and copy the code block above.");
          }
        });
      },
    });
  }

  /* -------------------- 2b. Interactive Order Management Modal -------------------- */
  function launchOrderAppModal() {
    openModal({
      kicker: "INTERACTIVE WEB APP",
      title: "Order Management Website",
      render(container) {
        const STATUS_CYCLE = ["Pending", "Shipped", "Delivered"];
        let nextOrderNum = 104;
        let activeFilter = "All";
        let searchQuery = "";
        let orders = [
          { id: "#ORD-101", customer: "Ananya", item: "Starter Kit", status: "Delivered" },
          { id: "#ORD-102", customer: "Karthik", item: "Game Controller", status: "Shipped" },
          { id: "#ORD-103", customer: "Meera", item: "Pixel Desk Mat", status: "Pending" },
        ];

        container.innerHTML = `
          <div class="om-stats">
            <div class="om-stat">
              <span class="om-stat-label">Total Orders</span>
              <span class="om-stat-val" id="om-total">0</span>
            </div>
            <div class="om-stat">
              <span class="om-stat-label">Pending</span>
              <span class="om-stat-val" id="om-pending">0</span>
            </div>
            <div class="om-stat">
              <span class="om-stat-label">Delivered</span>
              <span class="om-stat-val" id="om-delivered">0</span>
            </div>
          </div>

          <form class="om-add-form" id="om-add-form">
            <input type="text" class="form-input" id="om-customer" placeholder="Customer name" required />
            <input type="text" class="form-input" id="om-item" placeholder="Item name" required />
            <button type="submit" class="btn btn-primary btn-sm">+ Add Order</button>
          </form>

          <div class="om-toolbar">
            <div class="om-filters" id="om-filters">
              <button type="button" class="om-filter-btn is-active" data-filter="All">All</button>
              <button type="button" class="om-filter-btn" data-filter="Pending">Pending</button>
              <button type="button" class="om-filter-btn" data-filter="Shipped">Shipped</button>
              <button type="button" class="om-filter-btn" data-filter="Delivered">Delivered</button>
            </div>
            <input type="search" class="om-search" id="om-search" placeholder="Search order or customer..." />
          </div>

          <div class="om-list" id="om-list"></div>
        `;

        const totalEl = document.getElementById("om-total");
        const pendingEl = document.getElementById("om-pending");
        const deliveredEl = document.getElementById("om-delivered");
        const listEl = document.getElementById("om-list");
        const formEl = document.getElementById("om-add-form");
        const customerInput = document.getElementById("om-customer");
        const itemInput = document.getElementById("om-item");
        const searchInput = document.getElementById("om-search");
        const filterBtns = document.querySelectorAll("#om-filters .om-filter-btn");

        function renderOrders() {
          totalEl.textContent = String(orders.length);
          pendingEl.textContent = String(orders.filter((o) => o.status === "Pending").length);
          deliveredEl.textContent = String(orders.filter((o) => o.status === "Delivered").length);

          const filtered = orders.filter((order) => {
            const matchStatus = activeFilter === "All" || order.status === activeFilter;
            const hay = `${order.id} ${order.customer} ${order.item}`.toLowerCase();
            return matchStatus && hay.includes(searchQuery.toLowerCase());
          });

          listEl.innerHTML = "";
          if (filtered.length === 0) {
            const empty = document.createElement("p");
            empty.className = "modal-note";
            empty.textContent = "No matching orders found.";
            listEl.appendChild(empty);
            return;
          }

          filtered.forEach((order) => {
            const row = document.createElement("div");
            row.className = "om-row";

            const info = document.createElement("div");
            info.className = "om-row-info";

            const title = document.createElement("span");
            title.className = "om-row-title";
            title.textContent = `${order.id} — ${order.item}`;

            const sub = document.createElement("span");
            sub.className = "om-row-sub";
            sub.textContent = `Customer: ${order.customer}`;

            info.append(title, sub);

            const actions = document.createElement("div");
            actions.className = "om-row-actions";

            const statusBtn = document.createElement("button");
            statusBtn.type = "button";
            statusBtn.className = `om-status-btn om-status-btn--${order.status}`;
            statusBtn.title = "Click to update status";
            statusBtn.textContent = order.status;
            statusBtn.addEventListener("click", () => {
              const nextIdx = (STATUS_CYCLE.indexOf(order.status) + 1) % STATUS_CYCLE.length;
              order.status = STATUS_CYCLE[nextIdx];
              renderOrders();
            });

            const delBtn = document.createElement("button");
            delBtn.type = "button";
            delBtn.className = "om-del-btn";
            delBtn.ariaLabel = `Delete ${order.id}`;
            delBtn.textContent = "Remove";
            delBtn.addEventListener("click", () => {
              orders = orders.filter((o) => o.id !== order.id);
              renderOrders();
            });

            actions.append(statusBtn, delBtn);
            row.append(info, actions);
            listEl.appendChild(row);
          });
        }

        formEl.addEventListener("submit", (e) => {
          e.preventDefault();
          const customer = customerInput.value.trim();
          const item = itemInput.value.trim();
          if (!customer || !item) return;
          orders.unshift({
            id: `#ORD-${nextOrderNum++}`,
            customer,
            item,
            status: "Pending",
          });
          customerInput.value = "";
          itemInput.value = "";
          renderOrders();
          showToast("New order added!");
        });

        filterBtns.forEach((btn) => {
          btn.addEventListener("click", () => {
            activeFilter = btn.getAttribute("data-filter") || "All";
            filterBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
            renderOrders();
          });
        });

        searchInput.addEventListener("input", () => {
          searchQuery = searchInput.value.trim();
          renderOrders();
        });

        renderOrders();
      },
    });
  }

  /* -------------------- 3. Email & Gmail Access Modal -------------------- */
  function launchEmailModal(presetEmail) {
    openModal({
      kicker: "DIRECT EMAIL & GMAIL ACCESS",
      title: "Send or Search Email",
      render(container) {
        const initialEmail = presetEmail || PORTFOLIO_CONFIG.email || "";
        container.innerHTML = `
          <p class="modal-note">
            Compose an email, open Gmail directly, or search an email address/keyword in Gmail.
          </p>
          <form class="modal-form" id="email-form">
            <label class="form-field">
              <span class="form-label">Email Address (To or Search)</span>
              <input
                type="text"
                class="form-input"
                id="email-to"
                placeholder="Enter email address (e.g. name@gmail.com)"
                value="${initialEmail.replace(/"/g, "&quot;")}"
              />
            </label>
            <label class="form-field">
              <span class="form-label">Subject</span>
              <input
                type="text"
                class="form-input"
                id="email-subject"
                placeholder="Hello Kavitha!"
              />
            </label>
            <label class="form-field">
              <span class="form-label">Message</span>
              <textarea
                class="form-textarea"
                id="email-message"
                rows="3"
                placeholder="Write your message here..."
              ></textarea>
            </label>
            <div class="modal-actions">
              <button type="button" class="btn btn-primary btn-sm" id="btn-gmail-compose">
                Open in Gmail
              </button>
              <button type="button" class="btn btn-secondary btn-sm" id="btn-gmail-search">
                Search in Gmail
              </button>
              <button type="button" class="btn btn-secondary btn-sm" id="btn-mailto">
                Open Mail App
              </button>
              <button type="button" class="btn btn-secondary btn-sm" id="btn-copy-email">
                Copy Email
              </button>
            </div>
          </form>
        `;

        const toInput = document.getElementById("email-to");
        const subjectInput = document.getElementById("email-subject");
        const bodyInput = document.getElementById("email-message");

        document.getElementById("btn-gmail-compose").addEventListener("click", () => {
          const to = encodeURIComponent(toInput.value.trim());
          const su = encodeURIComponent(subjectInput.value.trim());
          const body = encodeURIComponent(bodyInput.value.trim());
          window.open(
            `https://mail.google.com/mail/?view=cm&fs=1&to=${to}&su=${su}&body=${body}`,
            "_blank",
            "noopener,noreferrer"
          );
        });

        document.getElementById("btn-gmail-search").addEventListener("click", () => {
          const query = encodeURIComponent(toInput.value.trim() || subjectInput.value.trim());
          const url = query
            ? `https://mail.google.com/mail/#search/${query}`
            : "https://mail.google.com/mail/";
          window.open(url, "_blank", "noopener,noreferrer");
        });

        document.getElementById("btn-mailto").addEventListener("click", () => {
          const to = toInput.value.trim();
          const su = encodeURIComponent(subjectInput.value.trim());
          const body = encodeURIComponent(bodyInput.value.trim());
          window.location.href = `mailto:${to}?subject=${su}&body=${body}`;
        });

        document.getElementById("btn-copy-email").addEventListener("click", async () => {
          const to = toInput.value.trim();
          if (!to) {
            showToast("Enter an email address first to copy it.");
            toInput.focus();
            return;
          }
          try {
            await navigator.clipboard.writeText(to);
            showToast(`Copied: ${to}`);
          } catch {
            showToast("Could not copy automatically — please copy from the field.");
          }
        });
      },
    });
  }

  /* -------------------- 4. GitHub / itch.io Quick Access Modal -------------------- */
  function launchProfileModal(platform) {
    const isGitHub = platform === "github";
    const label = isGitHub ? "GitHub" : "itch.io";
    openModal({
      kicker: `${label.toUpperCase()} ACCESS`,
      title: `Open or Search ${label}`,
      render(container) {
        container.innerHTML = `
          <p class="modal-note">
            Enter a ${label} username to jump directly to the profile, or search ${label} right away.
            (To save your link permanently, update <code>href="#"</code> in <code>index.html</code> or <code>PORTFOLIO_CONFIG</code> in <code>script.js</code>.)
          </p>
          <form class="modal-form" id="profile-form">
            <label class="form-field">
              <span class="form-label">${label} Username or Search Term</span>
              <input
                type="text"
                class="form-input"
                id="profile-query"
                placeholder="${isGitHub ? "e.g. kavitha-dev" : "e.g. kavitha"}"
              />
            </label>
            <div class="modal-actions">
              <button type="submit" class="btn btn-primary btn-sm">Open Profile</button>
              <button type="button" class="btn btn-secondary btn-sm" id="profile-search-btn">
                Search on ${label}
              </button>
            </div>
          </form>
        `;

        const form = document.getElementById("profile-form");
        const input = document.getElementById("profile-query");
        const searchBtn = document.getElementById("profile-search-btn");

        form.addEventListener("submit", (e) => {
          e.preventDefault();
          const name = input.value.trim();
          if (!name) {
            window.open(isGitHub ? "https://github.com" : "https://itch.io", "_blank", "noopener,noreferrer");
            return;
          }
          const url = isGitHub
            ? `https://github.com/${encodeURIComponent(name)}`
            : `https://${encodeURIComponent(name)}.itch.io`;
          window.open(url, "_blank", "noopener,noreferrer");
        });

        searchBtn.addEventListener("click", () => {
          const q = encodeURIComponent(input.value.trim() || "Kavitha");
          const url = isGitHub
            ? `https://github.com/search?q=${q}&type=users`
            : `https://itch.io/search?q=${q}`;
          window.open(url, "_blank", "noopener,noreferrer");
        });
      },
    });
  }

  /* -------------------- Wire Up Action Links -------------------- */
  document.querySelectorAll("[data-action]").forEach((el) => {
    el.addEventListener("click", (event) => {
      const href = (el.getAttribute("href") || "").trim();
      const action = el.getAttribute("data-action");

      // If the user replaced href="#" with a real external URL, let it work directly
      if (href && href !== "#") {
        if (action === "open-email" && href.startsWith("mailto:")) {
          event.preventDefault();
          launchEmailModal(href.replace(/^mailto:/i, ""));
        }
        return;
      }

      event.preventDefault();

      if (action === "play-cube-game") {
        if (PORTFOLIO_CONFIG.cubeGamePlayUrl) {
          window.open(PORTFOLIO_CONFIG.cubeGamePlayUrl, "_blank", "noopener,noreferrer");
        } else {
          launchCubeGameModal();
        }
      } else if (action === "view-cube-code") {
        if (PORTFOLIO_CONFIG.cubeGameCodeUrl) {
          window.open(PORTFOLIO_CONFIG.cubeGameCodeUrl, "_blank", "noopener,noreferrer");
        } else {
          launchCodeModal({
            title: "Cube Game — Code Preview",
            description:
              'Preview of the Cube Game loop. Replace href="#" in index.html (or cubeGameCodeUrl in script.js) to link your full GitHub repository.',
            snippet: CUBE_GAME_SNIPPET,
          });
        }
      } else if (action === "open-order-app") {
        if (PORTFOLIO_CONFIG.orderAppUrl) {
          window.open(PORTFOLIO_CONFIG.orderAppUrl, "_blank", "noopener,noreferrer");
        } else {
          launchOrderAppModal();
        }
      } else if (action === "view-order-code") {
        if (PORTFOLIO_CONFIG.orderCodeUrl) {
          window.open(PORTFOLIO_CONFIG.orderCodeUrl, "_blank", "noopener,noreferrer");
        } else {
          launchCodeModal({
            title: "Order Management Website — Code Preview",
            description:
              'Preview of the Order Management logic. Replace href="#" in index.html (or orderCodeUrl in script.js) to link your full GitHub repository.',
            snippet: ORDER_APP_SNIPPET,
          });
        }
      } else if (action === "open-email") {
        launchEmailModal(PORTFOLIO_CONFIG.email);
      } else if (action === "open-github") {
        if (PORTFOLIO_CONFIG.githubUrl) {
          window.open(PORTFOLIO_CONFIG.githubUrl, "_blank", "noopener,noreferrer");
        } else {
          launchProfileModal("github");
        }
      } else if (action === "open-itch") {
        if (PORTFOLIO_CONFIG.itchUrl) {
          window.open(PORTFOLIO_CONFIG.itchUrl, "_blank", "noopener,noreferrer");
        } else {
          launchProfileModal("itch");
        }
      }
    });
  });
})();
