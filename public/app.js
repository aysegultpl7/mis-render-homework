const state = {
  cv: null,
  previousInteractionId: null,
  isStreaming: false,
};

const els = {
  availabilityText: document.getElementById('availability-text'),
  avatarInitials: document.getElementById('avatar-initials'),
  profileName: document.getElementById('profile-name'),
  profileTitle: document.getElementById('profile-title'),
  profileTagline: document.getElementById('profile-tagline'),
  contactRow: document.getElementById('contact-row'),
  summarySection: document.getElementById('section-summary'),
  summaryText: document.getElementById('summary-text'),
  projectsSection: document.getElementById('section-projects'),
  projectsList: document.getElementById('projects-list'),
  educationSection: document.getElementById('section-education'),
  educationList: document.getElementById('education-list'),
  skillsSection: document.getElementById('section-skills'),
  skillsGrid: document.getElementById('skills-grid'),
  certificationsSection: document.getElementById('section-certifications'),
  certificationsList: document.getElementById('certifications-list'),
  assistantName: document.getElementById('assistant-name'),
  chatMessages: document.getElementById('chat-messages'),
  suggestedQuestions: document.getElementById('suggested-questions'),
  chatForm: document.getElementById('chat-form'),
  chatInput: document.getElementById('chat-input'),
  chatSendBtn: document.getElementById('chat-send-btn'),
  chatPanel: document.getElementById('chat-panel'),
  resetChatBtn: document.getElementById('reset-chat-btn'),
  closeChatBtn: document.getElementById('close-chat-btn'),
  mobileChatFab: document.getElementById('mobile-chat-fab'),
  focusChatBtn: document.getElementById('focus-chat-btn'),
  printBtn: document.getElementById('print-btn'),
  themeToggle: document.getElementById('theme-toggle'),
};

function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

/**
 * Safe markdown-lite formatter for assistant replies:
 * supports bold, inline code, bullet lists, and paragraphs without raw HTML injection.
 */
function formatAssistantMarkdown(rawText) {
  const escaped = escapeHtml(rawText);
  const inlineFormatted = escaped
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/`([^`]+)`/g, '<code>$1</code>');

  const lines = inlineFormatted.split(/\r?\n/);
  const htmlParts = [];
  let inList = false;

  for (const line of lines) {
    const bulletMatch = line.match(/^\s*[-*•]\s+(.+)$/);
    if (bulletMatch) {
      if (!inList) {
        htmlParts.push('<ul>');
        inList = true;
      }
      htmlParts.push(`<li>${bulletMatch[1]}</li>`);
    } else {
      if (inList) {
        htmlParts.push('</ul>');
        inList = false;
      }
      if (line.trim()) {
        htmlParts.push(`<p>${line}</p>`);
      }
    }
  }

  if (inList) {
    htmlParts.push('</ul>');
  }

  return htmlParts.join('') || '<p></p>';
}

function toggleSection(sectionEl, hasItems) {
  if (sectionEl) {
    sectionEl.hidden = !hasItems;
  }
}

function renderCv(cv) {
  document.title = `${cv.profile.name} — Interactive CV & AI Assistant`;
  els.availabilityText.textContent = cv.profile.availability || cv.profile.location;
  els.avatarInitials.textContent = cv.profile.initials || cv.profile.name.slice(0, 2).toUpperCase();
  els.profileName.textContent = cv.profile.name;
  els.profileTitle.textContent = cv.profile.title;
  els.profileTagline.textContent = cv.profile.tagline || '';

  const contactItems = [];
  if (cv.profile.location) {
    contactItems.push(`<span class="contact-item">&#128205; ${escapeHtml(cv.profile.location)}</span>`);
  }
  if (cv.profile.email) {
    contactItems.push(
      `<a class="contact-item" href="mailto:${escapeHtml(cv.profile.email)}">&#9993; ${escapeHtml(cv.profile.email)}</a>`
    );
  }
  if (cv.profile.phone) {
    contactItems.push(`<span class="contact-item">&#9742; ${escapeHtml(cv.profile.phone)}</span>`);
  }
  for (const link of cv.profile.links || []) {
    contactItems.push(
      `<a class="contact-item" href="${escapeHtml(link.url)}" target="_blank" rel="noopener noreferrer">&#8599; ${escapeHtml(link.label)}</a>`
    );
  }
  els.contactRow.innerHTML = contactItems.join('');

  toggleSection(els.summarySection, Boolean(cv.summary?.trim()));
  els.summaryText.textContent = cv.summary || '';

  const projects = cv.projects || [];
  toggleSection(els.projectsSection, projects.length > 0);
  els.projectsList.innerHTML = projects
    .map(
      (proj) => `
      <div class="project-card">
        <div class="project-top">
          <h3 class="project-name">${escapeHtml(proj.name)}</h3>
          <span class="entry-period">${escapeHtml(proj.period || '')}</span>
        </div>
        <p class="project-desc">${escapeHtml(proj.description)}</p>
        ${proj.outcome ? `<p class="project-outcome">${escapeHtml(proj.outcome)}</p>` : ''}
        <div class="tag-row">
          ${(proj.tech || []).map((t) => `<span class="tag">${escapeHtml(t)}</span>`).join('')}
        </div>
      </div>`
    )
    .join('');

  const education = cv.education || [];
  toggleSection(els.educationSection, education.length > 0);
  els.educationList.innerHTML = education
    .map(
      (edu) => `
      <div class="entry-card">
        <div class="entry-header">
          <h3 class="entry-title">${escapeHtml(edu.degree)}</h3>
          <span class="entry-period">${escapeHtml(edu.period)}</span>
        </div>
        <p class="entry-subtitle">${escapeHtml(edu.institution)}${edu.location ? ` · ${escapeHtml(edu.location)}` : ''}${edu.gpa ? ` · GPA: ${escapeHtml(edu.gpa)}` : ''}</p>
        ${
          edu.coursework?.length
            ? `<div class="coursework-tags">${edu.coursework
                .map((course) => `<span class="skill-pill">${escapeHtml(course)}</span>`)
                .join('')}</div>`
            : ''
        }
      </div>`
    )
    .join('');

  const skills = cv.skills || [];
  toggleSection(els.skillsSection, skills.length > 0);
  els.skillsGrid.innerHTML = skills
    .map(
      (group) => `
      <div class="skill-group">
        <h3 class="skill-group-title">${escapeHtml(group.category)}</h3>
        <div class="skill-pills">
          ${(group.items || []).map((skill) => `<span class="skill-pill">${escapeHtml(skill)}</span>`).join('')}
        </div>
      </div>`
    )
    .join('');

  const certifications = cv.certifications || [];
  toggleSection(els.certificationsSection, certifications.length > 0);
  els.certificationsList.innerHTML = certifications
    .map(
      (cert) => `
      <li class="cert-item">
        <div>
          <strong>${escapeHtml(cert.name)}</strong>
          <span class="cert-issuer"> · ${escapeHtml(cert.issuer)}</span>
        </div>
        <span class="entry-period">${escapeHtml(cert.year)}</span>
      </li>`
    )
    .join('');

  els.assistantName.textContent = cv.chatbot?.assistantName || 'CV Assistant';
  renderSuggestedQuestions(cv.chatbot?.suggestedQuestions || []);
  resetConversation();
}

function renderSuggestedQuestions(questions) {
  els.suggestedQuestions.innerHTML = questions
    .map(
      (q) =>
        `<button class="chip-btn" type="button" data-question="${escapeHtml(q)}">${escapeHtml(q)}</button>`
    )
    .join('');

  els.suggestedQuestions.querySelectorAll('.chip-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (state.isStreaming) return;
      const question = btn.getAttribute('data-question');
      if (question) {
        sendMessage(question);
      }
    });
  });
}

function appendMessage(role, contentHtml, isError = false) {
  const div = document.createElement('div');
  div.className = `message message-${role}${isError ? ' message-error' : ''}`;
  div.innerHTML = contentHtml;
  els.chatMessages.appendChild(div);
  els.chatMessages.scrollTop = els.chatMessages.scrollHeight;
  return div;
}

function resetConversation() {
  state.previousInteractionId = null;
  els.chatMessages.innerHTML = '';
  const welcome =
    state.cv?.chatbot?.welcomeMessage ||
    "Hi! Ask me anything about this candidate's resume, skills, or projects.";
  appendMessage('assistant', formatAssistantMarkdown(welcome));
}

function setStreamingState(streaming) {
  state.isStreaming = streaming;
  els.chatSendBtn.disabled = streaming;
  els.chatInput.disabled = streaming;
  if (!streaming) {
    els.chatInput.focus();
  }
}

async function sendMessage(text) {
  const trimmed = text.trim();
  if (!trimmed || state.isStreaming) return;

  appendMessage('user', `<p>${escapeHtml(trimmed)}</p>`);
  els.chatInput.value = '';
  autoResizeTextarea();
  setStreamingState(true);

  const assistantBubble = appendMessage(
    'assistant',
    '<div class="typing-dots" aria-label="Thinking"><span></span><span></span><span></span></div>'
  );

  let accumulated = '';

  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: trimmed,
        previousInteractionId: state.previousInteractionId,
        stream: true,
      }),
    });

    const contentType = response.headers.get('content-type') || '';

    if (!response.ok) {
      const errData = contentType.includes('application/json') ? await response.json() : {};
      throw new Error(errData.error || 'Could not reach the AI assistant.');
    }

    if (!response.body || !contentType.includes('text/event-stream')) {
      const data = await response.json();
      if (data.interactionId) {
        state.previousInteractionId = data.interactionId;
      }
      assistantBubble.innerHTML = formatAssistantMarkdown(data.reply || 'No response received.');
      return;
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const rawEvents = buffer.split('\n\n');
      buffer = rawEvents.pop() || '';

      for (const rawEvent of rawEvents) {
        let eventName = 'message';
        const dataLines = [];

        for (const line of rawEvent.split('\n')) {
          if (line.startsWith('event:')) {
            eventName = line.slice(6).trim();
          } else if (line.startsWith('data:')) {
            dataLines.push(line.slice(5).trim());
          }
        }

        if (!dataLines.length) continue;

        let payload;
        try {
          payload = JSON.parse(dataLines.join('\n'));
        } catch {
          continue;
        }

        if (eventName === 'meta' && payload.interactionId) {
          state.previousInteractionId = payload.interactionId;
        } else if (eventName === 'delta' && payload.text) {
          accumulated += payload.text;
          assistantBubble.innerHTML = formatAssistantMarkdown(accumulated);
          els.chatMessages.scrollTop = els.chatMessages.scrollHeight;
        } else if (eventName === 'done' && payload.interactionId) {
          state.previousInteractionId = payload.interactionId;
        } else if (eventName === 'error') {
          throw new Error(payload.error || 'Streaming response interrupted.');
        }
      }
    }

    if (!accumulated) {
      assistantBubble.innerHTML = formatAssistantMarkdown(
        'I did not generate a reply for that prompt. Please try rephrasing your question.'
      );
    }
  } catch (error) {
    assistantBubble.classList.add('message-error');
    assistantBubble.innerHTML = `<p>${escapeHtml(error.message || 'Something went wrong. Please try again.')}</p>`;
  } finally {
    setStreamingState(false);
    els.chatMessages.scrollTop = els.chatMessages.scrollHeight;
  }
}

function autoResizeTextarea() {
  els.chatInput.style.height = 'auto';
  els.chatInput.style.height = `${Math.min(els.chatInput.scrollHeight, 110)}px`;
}

function initTheme() {
  const saved = localStorage.getItem('cv-theme');
  const preferred =
    saved || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  applyTheme(preferred);
}

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('cv-theme', theme);
  const isDark = theme === 'dark';
  els.themeToggle.querySelector('.theme-icon').innerHTML = isDark ? '&#9728;' : '&#9790;';
  els.themeToggle.querySelector('.btn-label').textContent = isDark ? 'Light' : 'Dark';
}

function openChatPanel() {
  els.chatPanel.classList.add('is-open');
  els.chatInput.focus();
}

function closeChatPanel() {
  els.chatPanel.classList.remove('is-open');
}

// Event listeners
els.chatForm.addEventListener('submit', (e) => {
  e.preventDefault();
  sendMessage(els.chatInput.value);
});

els.chatInput.addEventListener('input', autoResizeTextarea);

els.chatInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    sendMessage(els.chatInput.value);
  }
});

els.resetChatBtn.addEventListener('click', () => {
  if (!state.isStreaming) {
    resetConversation();
  }
});

els.mobileChatFab.addEventListener('click', openChatPanel);
els.closeChatBtn.addEventListener('click', closeChatPanel);
els.focusChatBtn.addEventListener('click', () => {
  openChatPanel();
  els.chatPanel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
});

els.printBtn.addEventListener('click', () => window.print());

els.themeToggle.addEventListener('click', () => {
  const current = document.documentElement.getAttribute('data-theme') || 'light';
  applyTheme(current === 'dark' ? 'light' : 'dark');
});

// Bootstrap
async function init() {
  initTheme();
  try {
    const res = await fetch('/api/cv');
    if (!res.ok) throw new Error('Failed to load CV data.');
    state.cv = await res.json();
    renderCv(state.cv);
  } catch (err) {
    els.profileName.textContent = 'Could not load CV';
    els.summaryText.textContent = err.message;
  }
}

init();
