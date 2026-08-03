/**
 * FORMPULSE ENTERPRISE SaaS ARCHITECTURE
 * Core State Store, Router, Interactive Engine & Visualizations
 */

// Global State Store
const AppState = {
  currentUser: {
    name: "Alex Vance",
    email: "alex.vance@analytics.corp",
    role: "Enterprise Admin",
    authenticated: true
  },
  currentView: "dashboard",
  theme: "dark",
  
  // Real initial client data repository
  clients: [
    {
      id: "cli_101",
      name: "Apex Global Financial",
      logo: "https://placehold.co/180x60/111827/6366F1?text=APEX+GLOBAL",
      brandColor: "#6366F1",
      questionsFile: "apex_financial_intake.json",
      status: "Active",
      responsesCount: 612,
      createdDate: "2026-06-12",
      questions: [
        { id: "q1", label: "Primary Financial Objective", type: "select", options: ["Risk Management", "Capital Growth", "Tax Optimization"] },
        { id: "q2", label: "Annual Portfolio Turnover Rate (%)", type: "number", placeholder: "e.g. 15" },
        { id: "q3", label: "Upload Compliance Accreditation PDF", type: "file" }
      ]
    },
    {
      id: "cli_102",
      name: "Nexa Health Systems",
      logo: "https://placehold.co/180x60/111827/06B6D4?text=NEXA+HEALTH",
      brandColor: "#06B6D4",
      questionsFile: "nexa_clinical_audit.json",
      status: "Active",
      responsesCount: 420,
      createdDate: "2026-06-28",
      questions: [
        { id: "q1", label: "Hospital Wing / Facility ID", type: "text", placeholder: "e.g. WING-B" },
        { id: "q2", label: "Patient Data Encryption Compliance", type: "select", options: ["HIPAA Verified", "ISO 27001", "Pending Audit"] }
      ]
    },
    {
      id: "cli_103",
      name: "Vertex Capital Partners",
      logo: "https://placehold.co/180x60/111827/10B981?text=VERTEX+CAP",
      brandColor: "#10B981",
      questionsFile: "vertex_dd_survey.csv",
      status: "Pending",
      responsesCount: 389,
      createdDate: "2026-07-04",
      questions: [
        { id: "q1", label: "Target Acquisition Valuation ($M)", type: "number", placeholder: "50" }
      ]
    },
    {
      id: "cli_104",
      name: "Lumina Global Tech",
      logo: "https://placehold.co/180x60/111827/EC4899?text=LUMINA+TECH",
      brandColor: "#EC4899",
      questionsFile: "lumina_saas_metrics.xlsx",
      status: "Completed",
      responsesCount: 241,
      createdDate: "2026-07-15",
      questions: [
        { id: "q1", label: "Current ARR ($)", type: "number", placeholder: "1000000" }
      ]
    }
  ],

  // Form Creation Draft State
  draftClient: {
    name: "",
    logo: "",
    brandColor: "#6366F1",
    questionsFile: null,
    questions: []
  },

  // Active Multi-step Client Portal State
  activePortal: {
    client: null,
    currentStep: 0,
    answers: {}
  },

  // System Security Audit Trail
  auditLogs: [
    { time: "Just now", action: "User Session Validated", actor: "alex.vance@analytics.corp", ip: "192.168.1.104" },
    { time: "12 mins ago", action: "Generated Portal Link for Lumina Global Tech", actor: "System Engine", ip: "Internal" },
    { time: "1 hour ago", action: "Updated RBAC Roles & Permissions Matrix", actor: "alex.vance@analytics.corp", ip: "192.168.1.104" },
    { time: "3 hours ago", action: "Exported CSV Analytics Suite Dataset", actor: "alex.vance@analytics.corp", ip: "192.168.1.104" }
  ],

  // Initialization Handler
  init() {
    this.bindEvents();
    this.renderView(this.currentView);
    this.renderAuditLogs();
    this.initChartEngine();
    this.checkInitialURLRouting();
  },

  checkInitialURLRouting() {
    const params = new URLSearchParams(window.location.search);
    let clientId = params.get("client") || params.get("form") || params.get("id");

    if (!clientId && window.location.hash) {
      const hashMatch = window.location.hash.match(/(?:client|form)=([a-zA-Z0-9_\-]+)/);
      if (hashMatch) clientId = hashMatch[1];
    }

    if (clientId) {
      const matchedClient = this.clients.find(c => c.id === clientId || c.id.toLowerCase() === clientId.toLowerCase() || c.name.toLowerCase().includes(clientId.toLowerCase()));
      if (matchedClient) {
        this.openPortalPreview(matchedClient.id, false);
        this.showToast("Client Portal Loaded", `Loaded intake portal for ${matchedClient.name}`, "success");
      } else {
        this.showToast("Portal Not Found", `No active portal matching ID: ${clientId}`, "warning");
      }
    }
  },

  // SPA Navigation System
  navigateTo(viewId) {
    if (!this.currentUser.authenticated && viewId !== "login") {
      this.showToast("Authentication Required", "Please log in to access the platform", "danger");
      this.renderView("login");
      return;
    }

    this.currentView = viewId;
    this.renderView(viewId);
    window.scrollTo({ top: 0, behavior: "smooth" });
  },

  renderView(viewId) {
    // Hide all view panels
    document.querySelectorAll(".view-page").forEach(page => page.classList.add("hidden"));
    
    // Toggle Shell UI Elements based on Authentication & View Mode
    const sidebar = document.getElementById("sidebar");
    const topNav = document.getElementById("top-nav");
    const mainWrapper = document.getElementById("main-wrapper");

    if (viewId === "login" || viewId === "client-form") {
      sidebar.classList.add("hidden");
      topNav.classList.add("hidden");
      mainWrapper.classList.add("full-width");
    } else {
      sidebar.classList.remove("hidden");
      topNav.classList.remove("hidden");
      mainWrapper.classList.remove("full-width");
    }

    // Update Navigation Active Item state
    document.querySelectorAll(".nav-item").forEach(item => {
      if (item.getAttribute("data-view") === viewId) {
        item.classList.add("active");
      } else {
        item.classList.remove("active");
      }
    });

    // Update Breadcrumb
    const bcTitle = document.getElementById("current-view-title");
    if (bcTitle) {
      bcTitle.textContent = viewId.replace("-", " ").replace(/\b\w/g, l => l.toUpperCase());
    }

    // Target View Element Show
    const targetView = document.getElementById(`view-${viewId}`);
    if (targetView) {
      targetView.classList.remove("hidden");
    }

    // Trigger View-Specific Setup Logic
    if (viewId === "dashboard") this.renderDashboard();
    if (viewId === "client-management") this.renderClientDirectory();
    if (viewId === "live-preview") this.renderLivePreviewStage();
    if (viewId === "client-form") this.renderStandaloneClientForm();
    if (viewId === "analytics") this.renderAnalyticsCharts();
  },

  // Event Handlers Setup
  bindEvents() {
    // Navigation Routing triggers
    document.querySelectorAll("[data-view]").forEach(btn => {
      btn.addEventListener("click", (e) => {
        const view = e.currentTarget.getAttribute("data-view");
        this.navigateTo(view);
      });
    });

    // Theme Switcher Toggle
    const themeBtn = document.getElementById("theme-toggle");
    if (themeBtn) {
      themeBtn.addEventListener("click", () => {
        this.theme = this.theme === "dark" ? "light" : "dark";
        document.documentElement.setAttribute("data-theme", this.theme);
        document.getElementById("moon-icon").classList.toggle("hidden", this.theme === "light");
        document.getElementById("sun-icon").classList.toggle("hidden", this.theme === "dark");
        this.showToast("Theme Updated", `Switched to ${this.theme} mode`, "success");
      });
    }

    // Login Form Submit Simulation
    const loginForm = document.getElementById("login-form");
    if (loginForm) {
      loginForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const submitBtn = document.getElementById("login-submit-btn");
        submitBtn.querySelector(".btn-text").textContent = "Authenticating...";
        submitBtn.querySelector(".spinner").classList.remove("hidden");

        setTimeout(() => {
          this.currentUser.authenticated = true;
          submitBtn.querySelector(".btn-text").textContent = "Authenticate & Access Console";
          submitBtn.querySelector(".spinner").classList.add("hidden");
          this.showToast("Authentication Success", "Welcome back, Alex Vance", "success");
          this.navigateTo("dashboard");
        }, 1000);
      });
    }

    // Logout
    const logoutBtn = document.getElementById("logout-btn");
    if (logoutBtn) {
      logoutBtn.addEventListener("click", () => {
        this.currentUser.authenticated = false;
        this.showToast("Signed Out", "Session securely invalidated", "success");
        this.navigateTo("login");
      });
    }

    // Create Client Form: Brand Color Picker
    const colorPicker = document.getElementById("brand-color-picker");
    const colorHex = document.getElementById("brand-color-hex");
    const miniPreview = document.getElementById("mini-brand-preview");

    if (colorPicker && colorHex) {
      colorPicker.addEventListener("input", (e) => {
        const color = e.target.value;
        colorHex.value = color;
        this.draftClient.brandColor = color;
        if (miniPreview) miniPreview.style.backgroundColor = color;
      });

      colorHex.addEventListener("input", (e) => {
        const color = e.target.value;
        if (/^#[0-9A-F]{6}$/i.test(color)) {
          colorPicker.value = color;
          this.draftClient.brandColor = color;
          if (miniPreview) miniPreview.style.backgroundColor = color;
        }
      });
    }

    // Color Presets Click
    document.querySelectorAll(".color-dot").forEach(dot => {
      dot.addEventListener("click", (e) => {
        const color = e.currentTarget.getAttribute("data-color");
        colorPicker.value = color;
        colorHex.value = color;
        this.draftClient.brandColor = color;
        if (miniPreview) miniPreview.style.backgroundColor = color;
      });
    });

    // Create Client Form: Logo Upload Drag & Drop
    const logoDropzone = document.getElementById("logo-dropzone");
    const logoInput = document.getElementById("logo-file-input");
    if (logoDropzone && logoInput) {
      logoDropzone.addEventListener("click", () => logoInput.click());
      logoInput.addEventListener("change", (e) => {
        if (e.target.files && e.target.files[0]) {
          const reader = new FileReader();
          reader.onload = (evt) => {
            this.draftClient.logo = evt.target.result;
            document.getElementById("logo-dropzone-content").classList.add("hidden");
            const previewBox = document.getElementById("logo-preview-box");
            previewBox.classList.remove("hidden");
            document.getElementById("logo-img-element").src = evt.target.result;
          };
          reader.readAsDataURL(e.target.files[0]);
        }
      });
    }

    // Remove Logo Button
    const removeLogoBtn = document.getElementById("remove-logo-btn");
    if (removeLogoBtn) {
      removeLogoBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        this.draftClient.logo = "";
        document.getElementById("logo-preview-box").classList.add("hidden");
        document.getElementById("logo-dropzone-content").classList.remove("hidden");
      });
    }

    // Sample Schema Quick Load
    const loadSampleBtn = document.getElementById("load-sample-questions-btn");
    if (loadSampleBtn) {
      loadSampleBtn.addEventListener("click", () => {
        this.draftClient.questionsFile = "enterprise_data_analysis_schema.json";
        this.draftClient.questions = [
          { id: "q1", label: "Target Data Analysis Scope", type: "select", options: ["Predictive Financial Modeling", "Customer Behavioral Segmentation", "Operational Pipeline Optimization"] },
          { id: "q2", label: "Estimated Data Records Volume (Monthly)", type: "number", placeholder: "e.g. 500000" },
          { id: "q3", label: "Primary Data Warehouse Provider", type: "select", options: ["Snowflake", "Databricks", "Google BigQuery", "AWS Redshift"] },
          { id: "q4", label: "Upload Compliance & Data Governance Policy", type: "file" }
        ];
        document.getElementById("questions-dropzone-content").classList.add("hidden");
        const fileInfo = document.getElementById("questions-file-info");
        fileInfo.classList.remove("hidden");
        document.getElementById("questions-file-name").textContent = "enterprise_data_analysis_schema.json (4 Questions Parsed)";
        this.showToast("Schema Loaded", "Sample analysis questionnaire structure successfully parsed", "success");
      });
    }

    // Create Client Form Submit Trigger
    const createForm = document.getElementById("create-client-form");
    if (createForm) {
      createForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const clientName = document.getElementById("client-name-input").value;
        if (!clientName) {
          this.showToast("Validation Error", "Please provide a client organization name", "danger");
          return;
        }

        this.draftClient.name = clientName;
        if (!this.draftClient.logo) {
          this.draftClient.logo = `https://placehold.co/180x60/111827/${this.draftClient.brandColor.replace('#','')}` + `?text=${encodeURIComponent(clientName)}`;
        }
        if (this.draftClient.questions.length === 0) {
          this.draftClient.questions = [
            { id: "q1", label: "Data Scope Requirements", type: "select", options: ["Full Enterprise Audit", "Departmental Metrics"] },
            { id: "q2", label: "Target Delivery Deadline", type: "text", placeholder: "YYYY-MM-DD" }
          ];
          this.draftClient.questionsFile = "default_intake.json";
        }

        this.triggerGeneratorModal();
      });
    }

    // Publish Portal Event
    const publishBtn = document.getElementById("publish-portal-btn");
    if (publishBtn) {
      publishBtn.addEventListener("click", () => {
        const newClient = {
          id: `cli_${Date.now()}`,
          name: this.draftClient.name,
          logo: this.draftClient.logo,
          brandColor: this.draftClient.brandColor,
          questionsFile: this.draftClient.questionsFile || "custom_schema.json",
          status: "Active",
          responsesCount: 0,
          createdDate: new Date().toISOString().split("T")[0],
          questions: this.draftClient.questions
        };

        this.clients.unshift(newClient);
        this.activePortal.client = newClient;
        this.activePortal.currentStep = 0;
        this.activePortal.answers = {};

        this.showToast("Portal Provisioned!", "Client intake portal is live and ready for secure sharing", "success");
        this.navigateTo("client-management");
      });
    }

    // Search and Filter Listeners in Directory
    const searchInput = document.getElementById("client-search-input");
    const statusFilter = document.getElementById("status-filter-select");
    const sortFilter = document.getElementById("sort-select");

    if (searchInput) searchInput.addEventListener("input", () => this.renderClientDirectory());
    if (statusFilter) statusFilter.addEventListener("change", () => this.renderClientDirectory());
    if (sortFilter) sortFilter.addEventListener("change", () => this.renderClientDirectory());

    // Settings Tab Switching
    document.querySelectorAll(".settings-tabs .tab-btn").forEach(tab => {
      tab.addEventListener("click", (e) => {
        document.querySelectorAll(".settings-tabs .tab-btn").forEach(t => t.classList.remove("active"));
        document.querySelectorAll(".settings-content .tab-pane").forEach(p => p.classList.add("hidden"));
        
        e.currentTarget.classList.add("active");
        const targetTab = e.currentTarget.getAttribute("data-tab");
        document.getElementById(targetTab).classList.remove("hidden");
      });
    });

    // Analytics Exports
    const pdfBtn = document.getElementById("export-pdf-btn");
    const csvBtn = document.getElementById("export-csv-btn");

    if (pdfBtn) {
      pdfBtn.addEventListener("click", () => {
        this.showToast("Export Initiated", "Generating executive PDF summary report...", "success");
      });
    }
    if (csvBtn) {
      csvBtn.addEventListener("click", () => {
        this.showToast("CSV Downloaded", "Raw questionnaire responses dataset exported to CSV", "success");
      });
    }
  },

  // Automated Generator Pipeline Modal Simulation
  triggerGeneratorModal() {
    const modal = document.getElementById("generation-modal");
    const progressBar = document.getElementById("gen-progress-bar");
    const statusText = document.getElementById("gen-modal-status");

    modal.classList.remove("hidden");
    progressBar.style.width = "0%";

    const steps = [
      { progress: "25%", text: "Validating uploaded CSV/JSON schema integrity..." },
      { progress: "55%", text: "Compiling brand tokens and primary color CSS variables..." },
      { progress: "85%", text: "Provisioning SOC2 encrypted client portal endpoint..." },
      { progress: "100%", text: "Portal compilation complete!" }
    ];

    let current = 0;
    const interval = setInterval(() => {
      if (current < steps.length) {
        progressBar.style.width = steps[current].progress;
        statusText.textContent = steps[current].text;
        current++;
      } else {
        clearInterval(interval);
        setTimeout(() => {
          modal.classList.add("hidden");
          this.navigateTo("live-preview");
        }, 500);
      }
    }, 600);
  },

  // Dashboard Renderer
  renderDashboard() {
    // Total stats update
    document.getElementById("stat-total-clients").textContent = this.clients.length;
    const activeCount = this.clients.filter(c => c.status === "Active").length;
    document.getElementById("stat-active-forms").textContent = activeCount;
    
    const totalResp = this.clients.reduce((acc, c) => acc + c.responsesCount, 0);
    document.getElementById("stat-completed-responses").textContent = totalResp.toLocaleString();

    // Render Recent Timeline
    const timeline = document.getElementById("recent-timeline");
    timeline.innerHTML = `
      <li class="timeline-item">
        <div class="timeline-dot"></div>
        <div class="timeline-title">Generated new portal for ${this.clients[0].name}</div>
        <div class="timeline-time">Today, 2:14 PM</div>
      </li>
      <li class="timeline-item">
        <div class="timeline-dot" style="background:var(--secondary)"></div>
        <div class="timeline-title">Submitted 48 responses in Nexa Health Systems</div>
        <div class="timeline-time">Yesterday, 5:40 PM</div>
      </li>
      <li class="timeline-item">
        <div class="timeline-dot" style="background:var(--accent-success)"></div>
        <div class="timeline-title">SOC2 Type II Audit Compliance Log Verified</div>
        <div class="timeline-time">July 20, 2026</div>
      </li>
    `;

    // Render Latest Clients Table
    const tbody = document.getElementById("dashboard-clients-tbody");
    tbody.innerHTML = this.clients.slice(0, 3).map(client => `
      <tr>
        <td>
          <div style="font-weight:600;">${client.name}</div>
          <div style="font-size:0.75rem; color:var(--text-muted);">${client.id}</div>
        </td>
        <td>
          <div style="display:flex; align-items:center; gap:6px;">
            <span style="width:14px; height:14px; border-radius:50%; background:${client.brandColor}; display:inline-block;"></span>
            <span>${client.brandColor}</span>
          </div>
        </td>
        <td><code>${client.questionsFile}</code></td>
        <td><span class="status-pill ${client.status.toLowerCase()}">${client.status}</span></td>
        <td>${client.createdDate}</td>
        <td>
          <button class="btn btn-outline btn-sm" onclick="AppState.openPortalPreview('${client.id}')">Open Portal</button>
        </td>
      </tr>
    `).join('');

    this.renderDashboardTrendChart();
  },

  // Directory List Renderer
  renderClientDirectory() {
    const search = (document.getElementById("client-search-input")?.value || "").toLowerCase();
    const status = document.getElementById("status-filter-select")?.value || "all";
    const sort = document.getElementById("sort-select")?.value || "newest";

    let filtered = this.clients.filter(c => {
      const matchSearch = c.name.toLowerCase().includes(search) || c.id.toLowerCase().includes(search);
      const matchStatus = status === "all" || c.status === status;
      return matchSearch && matchStatus;
    });

    if (sort === "name") {
      filtered.sort((a,b) => a.name.localeCompare(b.name));
    } else if (sort === "oldest") {
      filtered.sort((a,b) => new Date(a.createdDate) - new Date(b.createdDate));
    } else {
      filtered.sort((a,b) => new Date(b.createdDate) - new Date(a.createdDate));
    }

    const tbody = document.getElementById("directory-clients-tbody");
    if (!tbody) return;

    tbody.innerHTML = filtered.map(client => `
      <tr>
        <td>
          <div style="font-weight:600;">${client.name}</div>
          <div style="font-size:0.75rem; color:var(--text-muted);">${client.id}</div>
        </td>
        <td>
          <div style="display:flex; align-items:center; gap:6px;">
            <span style="width:14px; height:14px; border-radius:50%; background:${client.brandColor};"></span>
            <span>${client.brandColor}</span>
          </div>
        </td>
        <td><span class="status-pill ${client.status.toLowerCase()}">${client.status}</span></td>
        <td><strong>${client.responsesCount}</strong> submissions</td>
        <td>${client.createdDate}</td>
        <td class="text-right">
          <button class="btn btn-outline btn-sm" onclick="AppState.openPortalPreview('${client.id}')">Launch Form</button>
          <button class="btn btn-secondary btn-sm" onclick="AppState.viewResponses('${client.id}')">Responses</button>
        </td>
      </tr>
    `).join('');
  },

  // Open Client Preview Helper
  openPortalPreview(clientId, updateUrl = true) {
    const client = this.clients.find(c => c.id === clientId);
    if (client) {
      this.activePortal.client = client;
      this.activePortal.currentStep = 0;
      this.activePortal.answers = {};
      this.activePortal.submitted = false;
      if (updateUrl && window.history && window.history.pushState) {
        const newUrl = `${window.location.pathname}?client=${client.id}`;
        window.history.pushState({ clientId: client.id }, "", newUrl);
      }
      this.navigateTo("client-form");
    }
  },

  copyPortalLink(clientId) {
    const client = this.clients.find(c => c.id === clientId) || this.activePortal.client;
    const cid = client ? client.id : clientId;
    const clientName = client ? client.name : "Client";
    const origin = (window.location.origin && window.location.origin !== "null") ? window.location.origin : (window.location.protocol + "//" + window.location.host);
    const pathname = window.location.pathname || "/";
    const portalUrl = `${origin}${pathname}?client=${cid}`;

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(portalUrl).then(() => {
        this.showToast("Link Copied!", `Direct link for ${clientName}: ${portalUrl}`, "success");
      }).catch(() => {
        this.fallbackCopy(portalUrl, clientName);
      });
    } else {
      this.fallbackCopy(portalUrl, clientName);
    }
  },

  fallbackCopy(text, clientName) {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand("copy");
    document.body.removeChild(textarea);
    this.showToast("Link Copied!", `Direct link for ${clientName} copied to clipboard!`, "success");
  },

  // View Responses Modal Trigger
  viewResponses(clientId) {
    const client = this.clients.find(c => c.id === clientId);
    if (!client) return;

    document.getElementById("resp-modal-title").textContent = `${client.name} — Submitted Data`;
    document.getElementById("resp-modal-subtitle").textContent = `Total Submissions: ${client.responsesCount} records`;
    
    const modalBody = document.getElementById("resp-modal-body");
    modalBody.innerHTML = `
      <div class="card glass-card">
        <h4 style="margin-bottom:12px;">Sample Submission #892 (Latest)</h4>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:16px;">
          <div>
            <span style="color:var(--text-muted); font-size:0.8rem;">Submitted At</span>
            <p>2026-07-22 14:32 EST</p>
          </div>
          <div>
            <span style="color:var(--text-muted); font-size:0.8rem;">Security Hash</span>
            <p><code>sha256_99a8f71120e</code></p>
          </div>
        </div>
        <hr style="border-color:var(--border-color); margin:16px 0;">
        <div style="display:flex; flex-direction:column; gap:12px;">
          ${client.questions.map(q => `
            <div>
              <strong style="font-size:0.85rem;">${q.label}</strong>
              <div style="background:var(--bg-main); padding:8px 12px; border-radius:6px; margin-top:4px; font-size:0.88rem;">
                ${q.type === 'file' ? '📄 enterprise_compliance_doc.pdf' : 'Verified Response Input Data Sample'}
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;

    document.getElementById("responses-modal").classList.remove("hidden");
  },

  closeModal(modalId) {
    document.getElementById(modalId).classList.add("hidden");
  },

  // Render Live Preview Stage (Step 4 Generator Preview)
  renderLivePreviewStage() {
    const stage = document.getElementById("preview-stage-container");
    const d = this.draftClient;

    stage.style.setProperty('--client-brand-accent', d.brandColor);

    stage.innerHTML = `
      <div class="client-portal-card">
        <div class="portal-brand-header">
          <div>
            <h2 style="font-size:1.3rem;">${d.name || "Client Organization Name"}</h2>
            <span style="font-size:0.75rem; color:var(--text-muted);">Custom Client Intake Questionnaire</span>
          </div>
          <img src="${d.logo || 'https://placehold.co/120x40'}" alt="Client Brand Logo" class="portal-logo-img">
        </div>

        <div class="portal-progress-bar">
          <div class="portal-progress-fill" style="width: 33%;"></div>
        </div>

        <div class="portal-form-step">
          <span style="font-size:0.75rem; color:var(--text-muted); font-weight:700;">STEP 1 OF 3</span>
          <h3 style="margin: 8px 0 20px 0;">Organization & Analysis Scope</h3>

          ${d.questions.map((q, idx) => `
            <div class="form-group">
              <label>${idx + 1}. ${q.label}</label>
              ${q.type === 'select' ? `
                <select class="form-control">
                  ${q.options.map(opt => `<option>${opt}</option>`).join('')}
                </select>
              ` : q.type === 'file' ? `
                <input type="file" class="form-control">
              ` : `
                <input type="${q.type}" class="form-control" placeholder="${q.placeholder || ''}">
              `}
            </div>
          `).join('')}

          <div style="display:flex; justify-content:space-between; margin-top:28px;">
            <button class="btn btn-outline" disabled>Previous</button>
            <button class="btn client-brand-btn">Save & Continue →</button>
          </div>
        </div>
      </div>
    `;
  },

  // Render Standalone Interactive Portal Page (Page 5)
  renderStandaloneClientForm() {
    const container = document.getElementById("standalone-client-portal");
    const portal = this.activePortal;
    const client = portal.client || this.clients[0];

    document.documentElement.style.setProperty('--client-brand-accent', client.brandColor);

    const totalSteps = 3;
    const currentStep = portal.currentStep;

    if (portal.submitted) {
      container.innerHTML = `
        <div class="client-portal-card text-center" style="margin:40px auto;">
          <div style="width:64px; height:64px; background:rgba(16, 185, 129, 0.15); color:var(--accent-success); border-radius:50%; display:inline-flex; align-items:center; justify-content:center; margin-bottom:16px;">
            <svg viewBox="0 0 24 24" width="32" height="32" stroke="currentColor" fill="none" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>
          </div>
          <h2>Response Submitted Successfully</h2>
          <p class="text-secondary margin-top-md">Thank you! Your responses for <strong>${client.name}</strong> have been encrypted and submitted to the data analysis platform.</p>
          <div style="margin-top:24px;">
            <button class="btn btn-outline" onclick="AppState.navigateTo('dashboard')">Back to Management Console</button>
          </div>
        </div>
      `;
      return;
    }

    container.innerHTML = `
      <div class="client-portal-card" style="margin:40px auto;">
        <div class="portal-brand-header">
          <div>
            <h2 style="font-size:1.3rem;">${client.name}</h2>
            <span style="font-size:0.75rem; color:var(--text-muted);">Secure Intake Portal</span>
          </div>
          <img src="${client.logo}" alt="Client Brand Logo" class="portal-logo-img">
        </div>

        <div class="portal-progress-bar">
          <div class="portal-progress-fill" style="width: ${((currentStep + 1) / totalSteps) * 100}%;"></div>
        </div>

        <div class="portal-form-step">
          <span style="font-size:0.75rem; color:var(--text-muted); font-weight:700;">STEP ${currentStep + 1} OF ${totalSteps}</span>
          <h3 style="margin: 8px 0 20px 0;">${currentStep === 0 ? 'Primary Questionnaire' : currentStep === 1 ? 'Technical & Compliance Details' : 'Final Verification & Confirmation'}</h3>

          ${currentStep === 0 ? `
            ${client.questions.map((q, idx) => `
              <div class="form-group">
                <label>${idx + 1}. ${q.label}</label>
                ${q.type === 'select' ? `
                  <select class="form-control">
                    ${q.options.map(opt => `<option>${opt}</option>`).join('')}
                  </select>
                ` : q.type === 'file' ? `
                  <input type="file" class="form-control">
                ` : `
                  <input type="${q.type}" class="form-control" placeholder="${q.placeholder || ''}">
                `}
              </div>
            `).join('')}
          ` : currentStep === 1 ? `
            <div class="form-group">
              <label>Additional Data Access Notes</label>
              <textarea class="form-control" rows="4" placeholder="Specify any data filtering parameters or date ranges..."></textarea>
            </div>
          ` : `
            <div class="card glass-card" style="background:var(--bg-main);">
              <p style="font-size:0.9rem; line-height:1.5;">By submitting this form, you confirm that the data provided for <strong>${client.name}</strong> is verified and authorized for enterprise analytics processing.</p>
            </div>
          `}

          <div style="display:flex; justify-content:space-between; margin-top:28px;">
            <button class="btn btn-outline" ${currentStep === 0 ? 'disabled' : ''} onclick="AppState.prevPortalStep()">Previous</button>
            <button class="btn client-brand-btn" onclick="AppState.nextPortalStep()">${currentStep === totalSteps - 1 ? 'Submit Response ✓' : 'Next Step →'}</button>
          </div>
        </div>
      </div>
    `;
  },

  nextPortalStep() {
    if (this.activePortal.currentStep < 2) {
      this.activePortal.currentStep++;
      this.renderStandaloneClientForm();
    } else {
      this.activePortal.submitted = true;
      this.renderStandaloneClientForm();
    }
  },

  prevPortalStep() {
    if (this.activePortal.currentStep > 0) {
      this.activePortal.currentStep--;
      this.renderStandaloneClientForm();
    }
  },

  // Custom SVG Chart Engine Logic
  initChartEngine() {
    this.renderDashboardTrendChart();
  },

  renderDashboardTrendChart() {
    const container = document.getElementById("dashboard-trend-chart");
    if (!container) return;

    container.innerHTML = `
      <svg class="chart-svg" viewBox="0 0 500 200" preserveAspectRatio="none">
        <defs>
          <linearGradient id="chart-gradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#6366F1" stop-opacity="0.5"/>
            <stop offset="100%" stop-color="#6366F1" stop-opacity="0"/>
          </linearGradient>
        </defs>
        <path class="chart-area" d="M0,160 Q100,80 200,120 T400,40 T500,70 L500,200 L0,200 Z" />
        <path class="chart-line" d="M0,160 Q100,80 200,120 T400,40 T500,70" />
        <circle cx="200" cy="120" r="5" fill="#6366F1" />
        <circle cx="400" cy="40" r="5" fill="#06B6D4" />
      </svg>
    `;
  },

  renderAnalyticsCharts() {
    const barContainer = document.getElementById("analytics-bar-chart");
    const pieContainer = document.getElementById("analytics-pie-chart");

    if (barContainer) {
      barContainer.innerHTML = `
        <svg class="chart-svg" viewBox="0 0 500 200">
          <rect x="30" y="40" width="35" height="140" fill="#6366F1" rx="4"/>
          <rect x="110" y="70" width="35" height="110" fill="#6366F1" rx="4"/>
          <rect x="190" y="20" width="35" height="160" fill="#06B6D4" rx="4"/>
          <rect x="270" y="90" width="35" height="90" fill="#6366F1" rx="4"/>
          <rect x="350" y="50" width="35" height="130" fill="#10B981" rx="4"/>
          <rect x="430" y="30" width="35" height="150" fill="#6366F1" rx="4"/>
        </svg>
      `;
    }

    if (pieContainer) {
      pieContainer.innerHTML = `
        <svg width="180" height="180" viewBox="0 0 32 32">
          <circle r="16" cx="16" cy="16" fill="transparent" stroke="#6366F1" stroke-width="32" stroke-dasharray="60 100" transform="rotate(-90 16 16)" />
          <circle r="16" cx="16" cy="16" fill="transparent" stroke="#06B6D4" stroke-width="32" stroke-dasharray="25 100" transform="rotate(125 16 16)" />
          <circle r="16" cx="16" cy="16" fill="transparent" stroke="#10B981" stroke-width="32" stroke-dasharray="15 100" transform="rotate(215 16 16)" />
        </svg>
      `;
    }
  },

  renderAuditLogs() {
    const list = document.getElementById("audit-log-list");
    if (!list) return;

    list.innerHTML = this.auditLogs.map(log => `
      <div class="audit-log-item">
        <div>
          <strong>${log.action}</strong>
          <div style="color:var(--text-muted); font-size:0.75rem;">Actor: ${log.actor} (${log.ip})</div>
        </div>
        <span style="color:var(--text-muted);">${log.time}</span>
      </div>
    `).join('');
  },

  // Toast Notification System
  showToast(title, message, type = "info") {
    const container = document.getElementById("toast-container");
    if (!container) return;

    const toast = document.createElement("div");
    toast.className = `toast ${type}`;
    toast.innerHTML = `
      <div>
        <div class="toast-title">${title}</div>
        <div class="toast-desc">${message}</div>
      </div>
    `;

    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateX(100%)";
      toast.style.transition = "all 0.3s ease";
      setTimeout(() => toast.remove(), 300);
    }, 3500);
  }
};

// Start application on DOM Ready
document.addEventListener("DOMContentLoaded", () => {
  AppState.init();
});