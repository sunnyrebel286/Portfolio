const MOCK_ENDPOINTS = {
  eligibility: {
    method: 'GET',
    path: '/api/v1/rewards/eligibility/{userId}',
    summary: 'Check rolling-window eligibility for a simulated user ID.',
    sampleId: 'user-demo-01',
    hasBody: false,
  },
  claim: {
    method: 'POST',
    path: '/api/v1/rewards/claim',
    summary: 'Attempt to claim a simulated reward using server UTC time.',
    sampleId: 'user-demo-01',
    hasBody: true,
    defaultBody: '{\n  "userId": "user-demo-01",\n  "rewardCode": "DEMO-GIFT-CARD"\n}',
  },
  health: {
    method: 'GET',
    path: '/api/v1/health',
    summary: 'Check simulated API health status.',
    sampleId: '',
    hasBody: false,
  },
};

const evaluateEligibility = (windowDays, requiredActions, events) => {
  const inWindow = events.filter((dayOffset) => dayOffset <= windowDays);
  const count = inWindow.length;
  const eligible = count >= requiredActions;
  const oldestActive = inWindow.length ? Math.max(...inWindow) : windowDays;
  const daysRemaining = eligible ? Math.max(0, windowDays - oldestActive) : 0;
  const expired = eligible && daysRemaining === 0;
  return { count, eligible, daysRemaining, expired };
};

const initEligibilityDemo = () => {
  const windowInput = document.querySelector('#elig-window');
  const reqInput = document.querySelector('#elig-required');
  const windowOut = document.querySelector('#elig-window-val');
  const reqOut = document.querySelector('#elig-required-val');
  const timeline = document.querySelector('#elig-timeline');
  const addBtn = document.querySelector('#elig-add-action');
  const resetBtn = document.querySelector('#elig-reset');
  const resultEl = document.querySelector('#elig-result');
  if (!windowInput || !reqInput || !resultEl || !timeline) return;

  let events = [2, 6, 12];

  const render = () => {
    const windowDays = Number(windowInput.value);
    const required = Number(reqInput.value);
    if (windowOut) windowOut.textContent = `${windowDays} days`;
    if (reqOut) reqOut.textContent = `${required} actions`;

    const state = evaluateEligibility(windowDays, required, events);

    const pills = events.map((day) => {
      const span = document.createElement('span');
      const active = day <= windowDays;
      span.className = active ? 'sim-chip is-active' : 'sim-chip';
      span.textContent = `${day}d ago`;
      return span;
    });
    timeline.replaceChildren(...pills);

    resultEl.replaceChildren();
    const status = document.createElement('strong');
    status.className = state.eligible && !state.expired ? 'demo-ok' : 'demo-warn';
    if (state.expired) {
      status.textContent = 'Expired (unclaimed reward auto-expired)';
    } else if (state.eligible) {
      status.textContent = 'Eligible (local simulation)';
    } else {
      status.textContent = 'Not eligible yet (local simulation)';
    }

    const detail = document.createElement('p');
    detail.textContent = `${state.count} of ${required} engagement actions inside the ${windowDays}-day rolling window. Days remaining before auto-expiry: ${state.daysRemaining}.`;
    resultEl.append(status, detail);
  };

  windowInput.addEventListener('input', render);
  reqInput.addEventListener('input', render);
  addBtn?.addEventListener('click', () => {
    events = [0, ...events.slice(0, 7)];
    render();
  });
  resetBtn?.addEventListener('click', () => {
    events = [2, 6, 12];
    windowInput.value = '14';
    reqInput.value = '3';
    render();
  });

  render();
};

const initTimeTamperDemo = () => {
  const serverEl = document.querySelector('#tamper-server-time');
  const deviceEl = document.querySelector('#tamper-device-time');
  const statusEl = document.querySelector('#tamper-status');
  const backBtn = document.querySelector('#tamper-back');
  const fwdBtn = document.querySelector('#tamper-forward');
  const resetBtn = document.querySelector('#tamper-reset');
  if (!serverEl || !deviceEl || !statusEl) return;

  const baseServerMs = Date.now();
  const unlockAtMs = baseServerMs + 2 * 60 * 60 * 1000;
  let deviceOffsetHours = 0;

  const fmt = (ms) =>
    new Intl.DateTimeFormat('en-IN', {
      timeZone: 'UTC',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      day: '2-digit',
      month: 'short',
      hour12: false,
    }).format(new Date(ms));

  const render = () => {
    const serverNow = baseServerMs + (Date.now() - baseServerMs);
    const deviceNow = serverNow + deviceOffsetHours * 60 * 60 * 1000;
    serverEl.textContent = `${fmt(serverNow)} UTC`;
    deviceEl.textContent = `${fmt(deviceNow)} UTC (${deviceOffsetHours >= 0 ? '+' : ''}${deviceOffsetHours}h)`;

    const unlockedOnServer = serverNow >= unlockAtMs;
    const tampered = deviceOffsetHours !== 0;
    if (tampered) {
      statusEl.textContent = `Device clock shifted ${deviceOffsetHours > 0 ? '+' : ''}${deviceOffsetHours}h. Unlock and expiry still follow server time (${unlockedOnServer ? 'unlocked' : 'locked'}).`;
    } else {
      statusEl.textContent = 'Device and server clocks match. Unlock and expiry are evaluated using dual-server UTC time.';
    }
  };

  backBtn?.addEventListener('click', () => {
    deviceOffsetHours -= 6;
    render();
  });
  fwdBtn?.addEventListener('click', () => {
    deviceOffsetHours += 6;
    render();
  });
  resetBtn?.addEventListener('click', () => {
    deviceOffsetHours = 0;
    render();
  });

  render();
  setInterval(render, 1000);
};

const runMockRequest = (key, userId, rawBody) => {
  const headers = {
    'content-type': 'application/json',
    'x-simulation': 'local-mock-not-production',
  };

  if (key === 'health') {
    return {
      request: 'GET /api/v1/health',
      status: 200,
      headers,
      body: { status: 'healthy', mode: 'local-simulation' },
    };
  }

  if (key === 'eligibility') {
    const id = (userId || '').trim();
    if (!id) {
      return {
        request: 'GET /api/v1/rewards/eligibility/',
        status: 400,
        headers,
        body: { error: 'userId is required', status: 400 },
      };
    }
    if (id === 'missing' || id === '404') {
      return {
        request: `GET /api/v1/rewards/eligibility/${id}`,
        status: 404,
        headers,
        body: { error: `No simulated user found for ${id}`, status: 404 },
      };
    }
    return {
      request: `GET /api/v1/rewards/eligibility/${id}`,
      status: 200,
      headers,
      body: {
        userId: id,
        isEligible: true,
        source: 'local-simulation',
      },
    };
  }

  try {
    const parsed = JSON.parse(rawBody || '{}');
    if (!parsed.userId || !parsed.rewardCode) {
      return {
        request: 'POST /api/v1/rewards/claim',
        status: 400,
        headers,
        body: { error: 'userId and rewardCode are required fields', status: 400 },
      };
    }
    if (parsed.userId === 'missing' || parsed.rewardCode === 'UNKNOWN') {
      return {
        request: 'POST /api/v1/rewards/claim',
        status: 404,
        headers,
        body: { error: 'Simulated reward or user not found', status: 404 },
      };
    }
    return {
      request: 'POST /api/v1/rewards/claim',
      status: 200,
      headers,
      body: {
        claimed: true,
        rewardCode: parsed.rewardCode,
        serverTimeUtc: new Date().toISOString(),
        source: 'local-simulation',
      },
    };
  } catch {
    return {
      request: 'POST /api/v1/rewards/claim',
      status: 400,
      headers,
      body: { error: 'Invalid JSON request body', status: 400 },
    };
  }
};

const initApiPlayground = () => {
  const select = document.querySelector('#api-endpoint');
  const userIdWrap = document.querySelector('#api-userid-wrap');
  const userIdInput = document.querySelector('#api-userid');
  const bodyWrap = document.querySelector('#api-body-wrap');
  const bodyInput = document.querySelector('#api-body');
  const summaryEl = document.querySelector('#api-summary');
  const sendBtn = document.querySelector('#api-send-btn');
  const statusBtn400 = document.querySelector('#api-preset-400');
  const statusBtn404 = document.querySelector('#api-preset-404');
  const outputEl = document.querySelector('#api-response-out');
  const statusEl = document.querySelector('#api-response-status');
  if (!select || !sendBtn || !outputEl || !statusEl) return;

  const syncForm = () => {
    const cfg = MOCK_ENDPOINTS[select.value];
    if (!cfg) return;
    if (summaryEl) summaryEl.textContent = `${cfg.method} ${cfg.path} — ${cfg.summary}`;
    if (userIdWrap) {
      if (select.value === 'eligibility') userIdWrap.removeAttribute('hidden');
      else userIdWrap.setAttribute('hidden', '');
    }
    if (bodyWrap) {
      if (cfg.hasBody) {
        bodyWrap.removeAttribute('hidden');
        if (bodyInput && !bodyInput.value) bodyInput.value = cfg.defaultBody;
      } else {
        bodyWrap.setAttribute('hidden', '');
      }
    }
  };

  const execute = (overrideId, overrideBody) => {
    const res = runMockRequest(
      select.value,
      overrideId !== undefined ? overrideId : userIdInput?.value,
      overrideBody !== undefined ? overrideBody : bodyInput?.value,
    );
    statusEl.textContent = `${res.request} → HTTP ${res.status}`;
    statusEl.className = res.status >= 400 ? 'demo-warn' : 'demo-ok';
    outputEl.textContent = JSON.stringify({ headers: res.headers, body: res.body }, null, 2);
  };

  select.addEventListener('change', syncForm);
  sendBtn.addEventListener('click', () => execute());
  statusBtn400?.addEventListener('click', () => {
    if (select.value === 'eligibility') {
      if (userIdInput) userIdInput.value = '';
      execute('');
    } else if (select.value === 'claim') {
      if (bodyInput) bodyInput.value = '{}';
      execute(undefined, '{}');
    } else {
      select.value = 'eligibility';
      syncForm();
      if (userIdInput) userIdInput.value = '';
      execute('');
    }
  });
  statusBtn404?.addEventListener('click', () => {
    select.value = 'eligibility';
    syncForm();
    if (userIdInput) userIdInput.value = 'missing';
    execute('missing');
  });

  syncForm();
  execute();
};

export const initRewardsLab = () => {
  initEligibilityDemo();
  initTimeTamperDemo();
  initApiPlayground();
};
