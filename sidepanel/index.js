class SidePanel {
  constructor() {
    this.currentTab = "summary";
    this.setupEventListeners();
    this.setupMessageListener();
  }

  setupEventListeners() {
    document.querySelectorAll(".tab").forEach((tab) => {
      tab.addEventListener("click", () => this.switchTab(tab.dataset.tab));
    });
  }

  setupMessageListener() {
    chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
      if (message.type === "PAPER_ANALYZED") {
        this.updateContent(message.data);
      }
    });
  }

  switchTab(tabName) {
    document.querySelectorAll(".tab-content").forEach((content) => {
      content.classList.remove("active");
    });
    document.querySelectorAll(".tab").forEach((tab) => {
      tab.classList.remove("active");
    });

    document.querySelector(`[data-tab="${tabName}"]`).classList.add("active");
    document.getElementById(tabName).classList.add("active");
    this.currentTab = tabName;
  }

  updateContent(data) {
    if (data.summary) {
      this.renderMarkdown(".summary-content", data.summary);
    }
    if (data.analysis) {
      this.renderMarkdown(".methodology-content", data.analysis);
    }
    if (data.citations && data.citations.length > 0) {
      this.updateCitations(data.citations);
    }
    document.querySelector(".loading").hidden = true;
  }

  // marked is loaded from the CDN in index.html. Guard anyway so a blocked
  // script shows the raw markdown instead of throwing.
  renderMarkdown(selector, markdown) {
    const target = document.querySelector(selector);
    if (!target) return;
    if (typeof marked === "undefined" || typeof marked.parse !== "function") {
      target.textContent = markdown;
      return;
    }
    target.innerHTML = DOMPurify.sanitize(marked.parse(markdown));
  }

  updateCitations(citations) {
    const container = document.querySelector(".citations-content");
    if (!container) return;

    container.textContent = "";
    citations.forEach((citation) => {
      const card = document.createElement("div");
      card.className = "citation-card";

      const title = document.createElement("h3");
      title.textContent = citation.title ?? "Untitled paper";

      const authors = document.createElement("p");
      authors.textContent = citation.authors ?? "Unknown authors";

      const citedBy = document.createElement("p");
      citedBy.textContent =
        citation.citations != null
          ? `Cited by ${citation.citations}`
          : "Cited by 0";

      card.append(title, authors, citedBy);
      container.appendChild(card);
    });
  }
}

new SidePanel();
