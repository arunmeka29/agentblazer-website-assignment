/* script.js — unified JS for interactivity (nav, gallery, events, forms, charts) */
(() => {
  'use strict';

  // Simple DOM helpers
  const $ = s => document.querySelector(s);
  const $$ = s => Array.from(document.querySelectorAll(s));

  // NAV toggle (works across pages)
  function initNav() {
    const toggles = $$('.nav-toggle');
    toggles.forEach(btn => {
      const id = btn.getAttribute('aria-controls');
      const nav = document.getElementById(id);
      btn.addEventListener('click', () => {
        const expanded = btn.getAttribute('aria-expanded') === 'true';
        btn.setAttribute('aria-expanded', String(!expanded));
        if (nav) nav.style.display = expanded ? '' : 'block';
      });
    });
    // close menus on wide screens
    window.addEventListener('resize', () => {
      if (window.innerWidth > 720) {
        $$('.nav').forEach(n => n.style.display = '');
      }
    });
  }

  // LIGHTBOX GALLERY
  function initGallery() {
    const gallery = $('#homeGallery');
    const lightbox = $('#lightbox');
    const lbImg = $('#lightboxImg');
    const lbCaption = $('#lightboxCaption');
    const lbClose = $('#lightboxClose');

    if (!gallery) return;
    gallery.addEventListener('click', (e) => {
      const img = e.target.closest('img');
      if (!img) return;
      lbImg.src = img.src;
      lbImg.alt = img.alt || 'Gallery image';
      lbCaption.textContent = img.alt || '';
      lightbox.style.display = 'flex';
      lightbox.setAttribute('aria-hidden', 'false');
    });
    lbClose.addEventListener('click', () => {
      lightbox.style.display = 'none';
      lightbox.setAttribute('aria-hidden', 'true');
      lbImg.src = '';
    });
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) {
        lbClose.click();
      }
    });
  }

  // DYNAMIC DATA: speakers + events + timeline (keeps HTML tidy)
  const DATA = {
    speakers: [
      {name: 'Dr. S. Reddy', title: 'Director - OIA', bio: 'Mentor & industry liaison', img:'assets/speaker-1.jpg', linkedin:'#'},
      {name: 'Vikas Bandaru', title: 'Technical Manager, OIA', bio:'Salesforce technical lead', img:'assets/speaker-2.jpg', linkedin:'#'},
      {name: 'Prof. A. Rao', title: 'Dean, Engineering', bio:'Academic advisor', img:'assets/speaker-3.jpg', linkedin:'#'}
    ],
    events: [
      {id:1,title:'Inauguration Ceremony', date:'2025-08-05', time:'09:15 AM', desc:'Official launch — speeches, awards & expo.', location:'Main Auditorium'},
      {id:2,title:'Agentforce Workshop', date:'2025-08-12', time:'10:00 AM', desc:'Hands-on lab: build your first agent.', location:'Lab 4'},
      {id:3,title:'Responsible AI Seminar', date:'2025-08-19', time:'11:00 AM', desc:'Ethics & safety in AI systems.', location:'Room 102'}
    ],
    timeline: [
      {time:'09:15 AM', title:'Welcome', note:'Reception & registration'},
      {time:'09:30 AM', title:'Networking', note:'Coffee & meet the team'},
      {time:'10:00 AM', title:'Welcome Speech', note:'Dean, School of Engineering'},
      {time:'10:20 AM', title:'Training Overview', note:'Vikas Bandaru — OIA'},
      {time:'11:00 AM', title:'Awards & Expo', note:'Project presentations & prizes'}
    ]
  };

  function renderSpeakers() {
    const grid = $('#speakersGrid') || $('#leadsList');
    if (!grid) return;
    grid.innerHTML = '';
    DATA.speakers.forEach(s => {
      const el = document.createElement('article');
      el.className = 'card speaker';
      el.innerHTML = `
        <img src="${s.img}" alt="${s.name}" style="width:100%;height:180px;object-fit:cover;border-radius:8px 8px 0 0">
        <div style="padding:12px">
          <h3 style="margin:.25rem 0">${s.name}</h3>
          <div style="color:${'#3357FF'};font-weight:700;margin-bottom:.25rem">${s.title}</div>
          <p style="color:#6b7280;margin:0">${s.bio}</p>
          <p style="margin-top:.5rem"><a href="${s.linkedin}" rel="noopener">LinkedIn</a></p>
        </div>`;
      grid.appendChild(el);
    });
  }

  function renderEvents(filter = '') {
    const container = $('#eventsList');
    if (!container) return;
    const q = filter.trim().toLowerCase();
    const list = DATA.events.filter(ev => !q || (ev.title + ev.desc + ev.location).toLowerCase().includes(q));
    if (list.length === 0) {
      container.innerHTML = `<div class="card"><p>No events found.</p></div>`;
      return;
    }
    container.innerHTML = '';
    list.forEach(ev => {
      const el = document.createElement('article');
      el.className = 'card event';
      el.innerHTML = `
        <h3>${ev.title}</h3>
        <p class="muted">${ev.date} • ${ev.time} • ${ev.location}</p>
        <p>${ev.desc}</p>
        <p><a href="events.html#${ev.id}" aria-label="More about ${ev.title}">Learn more</a></p>
      `;
      container.appendChild(el);
    });
  }

  function renderTimeline() {
    const root = document.querySelector('.timeline');
    if (!root) return;
    root.innerHTML = '';
    DATA.timeline.forEach(item => {
      const node = document.createElement('div');
      node.className = 'entry';
      node.innerHTML = `<div class="time">${item.time}</div><div class="desc"><strong>${item.title}</strong><p class="muted">${item.note}</p></div>`;
      root.appendChild(node);
    });
  }

  // CONTACT FORM validation (client-side only)
  function initForm() {
    const form = $('#contactForm');
    if (!form) return;
    const feedback = $('#formFeedback');
    const resetBtn = $('#resetBtn');
    form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const name = form.querySelector('#name').value.trim();
      const email = form.querySelector('#email').value.trim();
      const message = form.querySelector('#message').value.trim();
      if (!name || !email || !message) {
        feedback.textContent = 'Please fill in all required fields.';
        feedback.style.color = '#b91c1c';
        return;
      }
      // basic email pattern
      if (!/^\S+@\S+\.\S+$/.test(email)) {
        feedback.textContent = 'Please enter a valid email address.';
        feedback.style.color = '#b91c1c';
        return;
      }

      // Simulate success (you can hook to a backend or email service)
      feedback.textContent = 'Thanks — your message has been recorded. We will contact you shortly.';
      feedback.style.color = '#065f46';
      form.reset();
    });

    resetBtn.addEventListener('click', () => {
      form.reset();
      feedback.textContent = '';
    });
  }

  // SEARCH events
  function initSearchEvents() {
    const search = $('#searchEvents');
    if (!search) return;
    search.addEventListener('input', (e) => {
      renderEvents(e.target.value);
    });
  }

  // CHARTS: membership growth (optional; Chart.js should be available)
  function initCharts() {
    if (typeof Chart === 'undefined') return;
    const ctx = document.getElementById('growthChart');
    if (!ctx) return;
    new Chart(ctx.getContext('2d'), {
      type: 'line',
      data: {
        labels: ['Aug 2025','Oct 2025','Jan 2026','Apr 2026','Aug 2026'],
        datasets: [{
          label: 'Projected Members',
          data: [150, 280, 420, 600, 900],
          tension: 0.35,
          borderColor: '#3357FF',
          backgroundColor: 'rgba(51,87,255,0.08)',
          pointRadius: 4,
          fill: true
        }]
      },
      options: {
        responsive:true,
        plugins:{legend:{display:false}},
        scales:{
          y:{beginAtZero:true}
        }
      }
    });
  }

  // small helpers: set copyright year
  function setYear() {
    const year = new Date().getFullYear();
    $('#year')?.textContent && ($('#year').textContent = year);
    $('#yearAbout')?.textContent && ($('#yearAbout').textContent = year);
    $('#yearEvents')?.textContent && ($('#yearEvents').textContent = year);
    $('#yearContact')?.textContent && ($('#yearContact').textContent = year);
  }

  // init everything
  function init() {
    initNav();
    initGallery();
    renderSpeakers();
    renderEvents();
    renderTimeline();
    initForm();
    initSearchEvents();
    initCharts();
    setYear();
  }

  // DOMContentLoaded safety
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
