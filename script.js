/* =========================================================
   루리컴퍼니 푸드트럭 — script.js
   ========================================================= */
(function () {
  'use strict';

  var header = document.getElementById('siteHeader');
  var nav = document.getElementById('primaryNav');
  var navToggle = document.getElementById('navToggle');
  var prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 헤더 스크롤 상태 ---------- */
  var lastStuck = null;
  function onScroll() {
    var stuck = window.scrollY > 40;
    if (stuck !== lastStuck) {
      header.classList.toggle('is-stuck', stuck);
      lastStuck = stuck;
    }
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- 모바일 메뉴 ---------- */
  function closeNav() {
    nav.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', '메뉴 열기');
  }
  function openNav() {
    nav.classList.add('is-open');
    navToggle.setAttribute('aria-expanded', 'true');
    navToggle.setAttribute('aria-label', '메뉴 닫기');
  }
  navToggle.addEventListener('click', function () {
    if (nav.classList.contains('is-open')) { closeNav(); } else { openNav(); }
  });
  nav.addEventListener('click', function (e) {
    if (e.target.closest('a')) { closeNav(); }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) {
      closeNav();
      navToggle.focus();
    }
  });
  window.addEventListener('resize', function () {
    if (window.innerWidth > 900) { closeNav(); }
  });

  /* ---------- 스크롤 등장 ---------- */
  var revealItems = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  if (prefersReduced || !('IntersectionObserver' in window)) {
    revealItems.forEach(function (el) { el.classList.add('is-visible'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) { return; }
        var el = entry.target;
        var siblings = el.parentElement ? Array.prototype.slice.call(el.parentElement.children).filter(function (c) {
          return c.classList && c.classList.contains('reveal');
        }) : [el];
        var index = Math.max(0, siblings.indexOf(el));
        el.style.transitionDelay = Math.min(index * 70, 420) + 'ms';
        el.classList.add('is-visible');
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    revealItems.forEach(function (el) { io.observe(el); });
  }

  /* ---------- 갤러리 라이트박스 ---------- */
  var lightbox = document.getElementById('lightbox');
  var lbImage = document.getElementById('lbImage');
  var lbCaption = document.getElementById('lbCaption');
  var lbClose = document.getElementById('lbClose');
  var lastFocused = null;

  function openLightbox(btn) {
    var img = btn.querySelector('img');
    if (!img) { return; }
    lastFocused = btn;
    lbImage.src = img.currentSrc || img.src;
    lbImage.alt = img.alt || '';
    lbCaption.textContent = btn.getAttribute('data-caption') || '';
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    lbClose.focus();
  }
  function closeLightbox() {
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastFocused) { lastFocused.focus(); }
  }
  document.querySelectorAll('#galleryGrid .gal').forEach(function (btn) {
    btn.addEventListener('click', function () { openLightbox(btn); });
  });
  lbClose.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', function (e) {
    if (e.target === lightbox || e.target.tagName === 'FIGURE') { closeLightbox(); }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && lightbox.classList.contains('is-open')) { closeLightbox(); }
  });

  /* ---------- 문의 폼 → 메일 앱 ---------- */
  var form = document.getElementById('inquiryForm');
  var feedback = document.getElementById('formFeedback');
  var MAIL_TO = 'gmlthd0090@naver.com';

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var el = function (key) { return form.elements.namedItem(key); };
      var name = (el('name').value || '').trim();
      var message = (el('message').value || '').trim();

      if (!name) {
        feedback.textContent = '성함 또는 업체명을 입력해 주세요.';
        el('name').focus();
        return;
      }
      if (!message) {
        feedback.textContent = '문의 내용을 적어 주세요.';
        el('message').focus();
        return;
      }

      var lines = [
        '성함/업체명: ' + name,
        '연락처: ' + (el('phone').value.trim() || '-'),
        '행사 날짜: ' + (el('date').value || '-'),
        '예상 인원: ' + (el('people').value.trim() || '-'),
        '행사 장소: ' + (el('place').value.trim() || '-'),
        '',
        '문의 내용',
        message,
        '',
        '— 루리컴퍼니 홈페이지 문의 양식에서 보냄'
      ];
      var subject = '푸드트럭 섭외 문의 - ' + name;
      var href = 'mailto:' + MAIL_TO +
        '?subject=' + encodeURIComponent(subject) +
        '&body=' + encodeURIComponent(lines.join('\n'));

      window.location.href = href;
      feedback.textContent = '메일 앱이 열리지 않으면 ' + MAIL_TO + ' 또는 010-7654-0402로 연락 주세요.';
    });
  }

  /* ---------- 연도 ---------- */
  var yearEl = document.getElementById('year');
  if (yearEl) { yearEl.textContent = String(new Date().getFullYear()); }
})();
