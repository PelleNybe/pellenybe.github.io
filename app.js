(() => {
  'use strict';

  const GAP_VIEWS = {
    swarm: {
      src: 'images/swarm-gapbot-fisheye-group.jpg',
      alt: 'GAPbot autonomous hexapod swarm deployment in field environment',
      status: 'SYS.MODE: SWARM ROBOTICS · CBBA CONSENSUS',
      badge: 'ROS 2 · HAILO-8 EDGE AI',
      caption: 'Autonomous hexapod swarm coordinating inspection and resource optimization across unstructured environments via ROS 2 and CBBA task allocation.'
    },
    bridge: {
      src: 'images/gap_digital_bridge_between_old_industry_and_future_iot.png',
      alt: 'GAP digital bridge connecting industrial infrastructure and Edge IoT telemetry',
      status: 'SYS.MODE: GAP IOT BRIDGE · HYBRID EDGE CLOUD',
      badge: 'MQTT · EDGE TELEMETRY',
      caption: 'Digital bridge linking legacy industrial automation, agricultural sensors, and cloud orchestration to cut water, energy, and nutrient usage by 30–50%.'
    },
    security: {
      src: 'images/GAPenterprise_grade_sec.png',
      alt: 'GAP enterprise grade security and compliance-as-code architecture',
      status: 'SYS.MODE: COMPLIANCE-AS-CODE · EUDR TRACEABILITY',
      badge: 'ML-KEM-768 · ZERO TRUST',
      caption: 'Zero-trust edge telemetry secured with Post-Quantum Cryptography, Merkle audit trails, and end-to-end EUDR regulatory traceability.'
    }
  };

  const PROTOCOL_MODES = {
    pqc: {
      target: 'SIDECAR: pq-edge-bridge (MQTT + ROS 2/DDS)',
      meta: 'NIST FIPS 203 / 204',
      state: '0x8f4e21a9b7d03c61e4109a...qrng-merkle',
      proof: 'ML-KEM-768 + ML-DSA-65 + AES-256-GCM',
      latency: '1.84ms (Edge Sidecar)'
    },
    ethereum: {
      target: 'CONTRACT: 0x9f83...c4B2 (Ethereum Mainnet)',
      meta: 'GAS REF: 18.2 GWEI',
      state: '0x3b1c94d07e8ef6e612ea4c94...merkle-32',
      proof: 'Groth16 SNARK + Poseidon Root',
      latency: '4.38ms (WASM Verifier)'
    },
    arbitrum: {
      target: 'CONTRACT: 0x4d12...a9E8 (Arbitrum One L2)',
      meta: 'L2 FEE: 0.02 GWEI',
      state: '0x6a90bc321f7d1904c2883f12...rollup-l2',
      proof: 'Nitro Fraud Proof + Multi-Agent Attestation',
      latency: '0.92ms (Batch Verifier)'
    }
  };

  function initYear() {
    const yearEl = document.getElementById('year');
    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }
  }

  function initMobileMenu() {
    const btn = document.getElementById('mobile-menu-btn');
    const drawer = document.getElementById('mobile-nav-drawer');
    if (!btn || !drawer) return;

    const setDrawerState = (open) => {
      drawer.classList.toggle('hidden', !open);
      btn.setAttribute('aria-expanded', String(open));
      const icon = btn.querySelector('.material-symbols-outlined');
      if (icon) {
        icon.textContent = open ? 'close' : 'menu';
      }
    };

    btn.addEventListener('click', () => {
      const isOpen = btn.getAttribute('aria-expanded') === 'true';
      setDrawerState(!isOpen);
    });

    drawer.querySelectorAll('[data-mobile-nav-link]').forEach((link) => {
      link.addEventListener('click', () => setDrawerState(false));
    });
  }

  function initGapShowcase() {
    const img = document.getElementById('gapbot-showcase-img');
    const statusLabel = document.getElementById('gapbot-status-label');
    const modeBadge = document.getElementById('gapbot-mode-badge');
    const caption = document.getElementById('gapbot-caption');
    const buttons = document.querySelectorAll('[data-gap-mode]');

    if (!img || buttons.length === 0) return;

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.getAttribute('data-gap-mode');
        const view = GAP_VIEWS[mode];
        if (!view) return;

        img.setAttribute('src', view.src);
        img.setAttribute('alt', view.alt);
        if (statusLabel) statusLabel.textContent = view.status;
        if (modeBadge) modeBadge.textContent = view.badge;
        if (caption) caption.textContent = view.caption;

        buttons.forEach((b) => {
          const active = b === btn;
          b.setAttribute('aria-pressed', String(active));
          b.classList.toggle('bg-emerald-500', active);
          b.classList.toggle('text-obsidian', active);
          b.classList.toggle('font-semibold', active);
          b.classList.toggle('text-slate-300', !active);
        });
      });
    });
  }

  function initProtocolSandbox() {
    const targetEl = document.getElementById('proto-target');
    const metaEl = document.getElementById('proto-network-meta');
    const stateEl = document.getElementById('proto-state');
    const proofEl = document.getElementById('proto-proof');
    const latencyEl = document.getElementById('proto-latency');
    const modeButtons = document.querySelectorAll('[data-protocol-mode]');

    modeButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.getAttribute('data-protocol-mode');
        const spec = PROTOCOL_MODES[mode];
        if (!spec) return;

        if (targetEl) targetEl.textContent = spec.target;
        if (metaEl) metaEl.textContent = spec.meta;
        if (stateEl) stateEl.textContent = spec.state;
        if (proofEl) proofEl.textContent = spec.proof;
        if (latencyEl) latencyEl.textContent = spec.latency;

        modeButtons.forEach((b) => {
          const active = b === btn;
          b.setAttribute('aria-pressed', String(active));
          b.classList.toggle('bg-emerald-500', active);
          b.classList.toggle('text-obsidian', active);
          b.classList.toggle('font-semibold', active);
          b.classList.toggle('text-slate-300', !active);
        });
      });
    });

    const connectBtn = document.getElementById('connect-wallet-btn');
    const sessionStatus = document.getElementById('wallet-session-status');
    if (!connectBtn) return;

    const setWalletUI = (connected, label) => {
      connectBtn.setAttribute('aria-pressed', String(connected));
      connectBtn.classList.toggle('bg-emerald-500', !connected);
      connectBtn.classList.toggle('text-obsidian', !connected);
      connectBtn.classList.toggle('hover:bg-emerald-400', !connected);
      connectBtn.classList.toggle('bg-surface-elevated', connected);
      connectBtn.classList.toggle('text-emerald-400', connected);
      connectBtn.classList.toggle('border', connected);
      connectBtn.classList.toggle('border-emerald-500/50', connected);

      const iconEl = connectBtn.querySelector('.material-symbols-outlined');
      const textEl = connectBtn.querySelector('span:last-child');
      if (iconEl) iconEl.textContent = connected ? 'check_circle' : 'account_balance_wallet';
      if (textEl) textEl.textContent = connected ? label : 'Connect Wallet';
      if (sessionStatus) {
        sessionStatus.textContent = connected
          ? 'Session active: read-only proof verification enabled'
          : 'Non-custodial, read-only verification session';
      }
    };

    connectBtn.addEventListener('click', async () => {
      const isConnected = connectBtn.getAttribute('aria-pressed') === 'true';
      if (isConnected) {
        setWalletUI(false, 'Connect Wallet');
        return;
      }

      if (typeof window !== 'undefined' && window.ethereum && typeof window.ethereum.request === 'function') {
        try {
          const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
          if (Array.isArray(accounts) && accounts[0]) {
            const addr = String(accounts[0]);
            const shortAddr = addr.slice(0, 6) + '...' + addr.slice(-4);
            setWalletUI(true, shortAddr + ' (Connected)');
            return;
          }
        } catch (_) {
          // Fall back to read-only demo session when wallet prompt is dismissed or unavailable
        }
      }

      setWalletUI(true, '0x7a2C...5F10 (Demo Session)');
    });
  }

  function initProjectFilters() {
    const filterButtons = document.querySelectorAll('[data-project-filter]');
    const cards = document.querySelectorAll('#projects-grid [data-category]');
    const countEl = document.getElementById('projects-count');
    if (filterButtons.length === 0 || cards.length === 0) return;

    const total = cards.length;

    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const filter = btn.getAttribute('data-project-filter') || 'all';
        let visibleCount = 0;

        cards.forEach((card) => {
          const categories = (card.getAttribute('data-category') || '').split(/\s+/).filter(Boolean);
          const show = filter === 'all' || categories.includes(filter);
          card.classList.toggle('hidden', !show);
          if (show) visibleCount += 1;
        });

        if (countEl) {
          countEl.textContent = `Showing ${visibleCount} of ${total} featured projects`;
        }

        filterButtons.forEach((b) => {
          const active = b === btn;
          b.setAttribute('aria-pressed', String(active));
          b.classList.toggle('bg-emerald-500', active);
          b.classList.toggle('text-obsidian', active);
          b.classList.toggle('font-semibold', active);
          b.classList.toggle('bg-surface', !active);
          b.classList.toggle('border', !active);
          b.classList.toggle('border-border-subtle', !active);
          b.classList.toggle('text-slate-300', !active);
        });
      });
    });
  }

  function initScrollSpy() {
    if (typeof IntersectionObserver === 'undefined') return;

    const navLinks = document.querySelectorAll('[data-nav-link]');
    const sections = ['overview', 'gapbot-3d-container', 'web3-demo', 'projects', 'insights', 'contact-section']
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    if (sections.length === 0 || navLinks.length === 0) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const activeHash = '#' + entry.target.id;
        navLinks.forEach((link) => {
          const isMatch = link.getAttribute('href') === activeHash;
          link.classList.toggle('text-emerald-400', isMatch);
        });
      });
    }, { rootMargin: '-30% 0px -55% 0px' });

    sections.forEach((section) => observer.observe(section));
  }

  function initServiceWorker() {
    if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator && typeof window !== 'undefined' && window.location && window.location.protocol.startsWith('http')) {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    }
  }

  function init() {
    initYear();
    initMobileMenu();
    initGapShowcase();
    initProtocolSandbox();
    initProjectFilters();
    initScrollSpy();
    initServiceWorker();
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', init);
    } else {
      init();
    }
  }
})();
