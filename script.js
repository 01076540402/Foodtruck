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

  /* ---------- 자유게시판 (Google Sheets API) ---------- */
  var boardRoot = document.getElementById('board');
  if (boardRoot) {
    var BOARD_API_URL = 'https://script.google.com/macros/s/AKfycbz33bZEPgS0-9xrxDNpqhhkZPD3BYv5YN2ddqgYHVmGN5AfBuqOvcsTgNTBr-sZctOG/exec';
    var BOARD_PAGE_SIZE = 5;
    var BOARD_CATS = ['문의', '후기', '자유'];

    var boardList = document.getElementById('boardList');
    var boardCount = document.getElementById('boardCount');
    var boardPagination = document.getElementById('boardPagination');
    var boardRefresh = document.getElementById('boardRefresh');
    var boardWriteToggle = document.getElementById('boardWriteToggle');
    var boardWritePanel = document.getElementById('boardWritePanel');
    var boardForm = document.getElementById('boardForm');
    var boardFormClose = document.getElementById('boardFormClose');
    var boardCancelBtn = document.getElementById('boardCancelBtn');
    var boardSubmitBtn = document.getElementById('boardSubmitBtn');
    var boardFormFeedback = document.getElementById('boardFormFeedback');
    var boardFilterBtns = Array.prototype.slice.call(boardRoot.querySelectorAll('.board-filter-btn'));

    var boardState = {
      posts: [],
      filter: '전체',
      page: 1,
      loading: true,
      error: '',
      notice: '',
      expanded: {}
    };

    function boardEl(tag, className, text) {
      var node = document.createElement(tag);
      if (className) { node.className = className; }
      if (text != null) { node.textContent = String(text); }
      return node;
    }

    function boardFormatDate(iso) {
      var d = new Date(iso);
      if (isNaN(d.getTime())) { return String(iso || ''); }
      try {
        var parts = new Intl.DateTimeFormat('ko-KR', {
          timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit'
        }).formatToParts(d);
        var map = {};
        parts.forEach(function (p) { map[p.type] = p.value; });
        return map.year + '.' + map.month + '.' + map.day;
      } catch (err) {
        var mm = ('0' + (d.getMonth() + 1)).slice(-2);
        var dd = ('0' + d.getDate()).slice(-2);
        return d.getFullYear() + '.' + mm + '.' + dd;
      }
    }

    function boardScrollToTop() {
      boardRoot.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'start' });
    }

    function boardFilteredPosts() {
      if (boardState.filter === '전체') { return boardState.posts; }
      return boardState.posts.filter(function (p) { return p.category === boardState.filter; });
    }

    function boardPost(payload) {
      return fetch(BOARD_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload),
        redirect: 'follow',
        cache: 'no-store'
      }).then(function (res) {
        if (!res.ok) { throw new Error('서버 응답 오류 (' + res.status + ')'); }
        return res.json();
      });
    }

    function boardFetchJsonp() {
      return new Promise(function (resolve, reject) {
        var cbName = '__ruriBoardCb_' + Date.now() + '_' + Math.floor(Math.random() * 10000);
        var script = document.createElement('script');
        var timer = setTimeout(function () { cleanup(); reject(new Error('timeout')); }, 15000);
        function cleanup() {
          clearTimeout(timer);
          if (script.parentNode) { script.parentNode.removeChild(script); }
          try { delete window[cbName]; } catch (err) { window[cbName] = undefined; }
        }
        window[cbName] = function (data) { cleanup(); resolve(data); };
        script.onerror = function () { cleanup(); reject(new Error('jsonp')); };
        script.src = BOARD_API_URL + '?callback=' + cbName + '&t=' + Date.now();
        document.body.appendChild(script);
      });
    }

    function boardFetchList() {
      return fetch(BOARD_API_URL + '?t=' + Date.now(), { method: 'GET', cache: 'no-store', redirect: 'follow' })
        .then(function (res) {
          if (!res.ok) { throw new Error('HTTP ' + res.status); }
          return res.json();
        })
        .catch(function () { return boardFetchJsonp(); });
    }

    function boardLoad() {
      boardState.loading = true;
      boardState.error = '';
      boardRefresh.disabled = true;
      boardRender();
      boardFetchList()
        .then(function (data) {
          if (!data || !data.ok) { throw new Error((data && data.error) || '목록을 불러오지 못했습니다.'); }
          var posts = Array.isArray(data.posts) ? data.posts : [];
          posts.sort(function (a, b) {
            var ta = String(a.createdAt || ''), tb = String(b.createdAt || '');
            if (ta < tb) { return 1; }
            if (ta > tb) { return -1; }
            return 0;
          });
          boardState.posts = posts;
          boardState.loading = false;
          boardState.error = '';
          boardRefresh.disabled = false;
          boardRender();
        })
        .catch(function (err) {
          boardState.loading = false;
          boardState.error = (err && err.message) || '목록을 불러오지 못했습니다.';
          boardRefresh.disabled = false;
          boardRender();
        });
    }

    function boardGoPage(num) {
      boardState.page = num;
      boardState.notice = '';
      boardRender();
      boardScrollToTop();
    }

    function boardRenderPagination(totalPages) {
      boardPagination.textContent = '';
      if (totalPages <= 1) { return; }

      var prev = boardEl('button', 'board-page-btn', '‹ 이전');
      prev.type = 'button';
      prev.disabled = boardState.page <= 1;
      prev.setAttribute('aria-label', '이전 페이지');
      prev.addEventListener('click', function () { boardGoPage(boardState.page - 1); });
      boardPagination.appendChild(prev);

      for (var i = 1; i <= totalPages; i++) {
        (function (num) {
          var btn = boardEl('button', 'board-page-btn' + (num === boardState.page ? ' is-current' : ''), String(num));
          btn.type = 'button';
          if (num === boardState.page) { btn.setAttribute('aria-current', 'page'); }
          btn.addEventListener('click', function () { boardGoPage(num); });
          boardPagination.appendChild(btn);
        })(i);
      }

      var next = boardEl('button', 'board-page-btn', '다음 ›');
      next.type = 'button';
      next.disabled = boardState.page >= totalPages;
      next.setAttribute('aria-label', '다음 페이지');
      next.addEventListener('click', function () { boardGoPage(boardState.page + 1); });
      boardPagination.appendChild(next);
    }

    function boardBuildPost(post) {
      var article = boardEl('article', 'board-post');
      article.setAttribute('data-id', String(post.id || ''));

      var top = boardEl('div', 'board-post-top');
      var cat = BOARD_CATS.indexOf(post.category) !== -1 ? post.category : '자유';
      var badge = boardEl('span', 'board-badge', cat);
      badge.setAttribute('data-cat', cat);
      var title = boardEl('h3', 'board-post-title', post.title || '(제목 없음)');
      top.appendChild(badge);
      top.appendChild(title);
      article.appendChild(top);

      var meta = boardEl('div', 'board-post-meta');
      meta.appendChild(boardEl('span', 'board-author', post.author || '익명'));
      meta.appendChild(boardEl('span', 'board-dot', '·'));
      meta.appendChild(boardEl('span', 'board-date', boardFormatDate(post.createdAt)));
      article.appendChild(meta);

      var contentText = String(post.content || '');
      var expanded = !!boardState.expanded[post.id];
      var limit = 120;
      var isLong = contentText.length > limit || contentText.split('\n').length > 4;
      var preview = isLong && !expanded
        ? contentText.slice(0, limit).replace(/\s+$/, '') + '…'
        : contentText;
      article.appendChild(boardEl('p', 'board-post-content', preview));

      if (isLong) {
        var toggle = boardEl('button', 'board-post-toggle', expanded ? '접기' : '내용 더 보기');
        toggle.type = 'button';
        toggle.setAttribute('aria-expanded', expanded ? 'true' : 'false');
        toggle.addEventListener('click', function () {
          boardState.expanded[post.id] = !boardState.expanded[post.id];
          boardRender();
        });
        article.appendChild(toggle);
      }

      var foot = boardEl('div', 'board-post-foot');
      var delBtn = boardEl('button', 'board-delete-btn', '삭제');
      delBtn.type = 'button';
      foot.appendChild(delBtn);
      article.appendChild(foot);

      var delForm = boardEl('div', 'board-delete-form');
      delForm.hidden = true;
      var inputId = 'b-del-' + String(post.id || '');
      var delLabel = boardEl('label', '', '삭제용 비밀번호');
      delLabel.setAttribute('for', inputId);
      var delInput = boardEl('input');
      delInput.id = inputId;
      delInput.type = 'password';
      delInput.setAttribute('inputmode', 'numeric');
      delInput.maxLength = 8;
      delInput.autocomplete = 'off';
      delInput.placeholder = '숫자 4~8자리';
      var confirmBtn = boardEl('button', 'board-delete-confirm', '삭제');
      confirmBtn.type = 'button';
      var cancelBtn = boardEl('button', 'board-delete-cancel', '취소');
      cancelBtn.type = 'button';
      var delMsg = boardEl('p', 'board-delete-msg');
      delMsg.setAttribute('role', 'status');
      delMsg.setAttribute('aria-live', 'polite');
      delForm.appendChild(delLabel);
      delForm.appendChild(delInput);
      delForm.appendChild(confirmBtn);
      delForm.appendChild(cancelBtn);
      delForm.appendChild(delMsg);
      article.appendChild(delForm);

      delBtn.addEventListener('click', function () {
        delForm.hidden = false;
        foot.hidden = true;
        delMsg.textContent = '';
        delMsg.classList.remove('is-ok');
        delInput.value = '';
        delInput.focus();
      });
      cancelBtn.addEventListener('click', function () {
        delForm.hidden = true;
        foot.hidden = false;
        delBtn.focus();
      });
      delInput.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') { e.preventDefault(); confirmBtn.click(); }
      });
      confirmBtn.addEventListener('click', function () {
        var pin = (delInput.value || '').trim();
        if (!/^[0-9]{4,8}$/.test(pin)) {
          delMsg.textContent = '비밀번호는 숫자 4~8자리로 입력해 주세요.';
          delMsg.classList.remove('is-ok');
          delInput.focus();
          return;
        }
        confirmBtn.disabled = true;
        cancelBtn.disabled = true;
        delInput.disabled = true;
        delMsg.textContent = '삭제 중…';
        delMsg.classList.remove('is-ok');
        boardPost({ action: 'delete', id: post.id, pin: pin })
          .then(function (data) {
            if (!data || !data.ok) {
              throw new Error((data && data.error) || '글을 삭제하지 못했습니다.');
            }
            boardState.posts = boardState.posts.filter(function (p) { return p.id !== post.id; });
            delete boardState.expanded[post.id];
            boardState.notice = '글이 삭제되었습니다.';
            boardRender();
          })
          .catch(function (err) {
            confirmBtn.disabled = false;
            cancelBtn.disabled = false;
            delInput.disabled = false;
            delMsg.textContent = (err && err.message) || '삭제 중 오류가 발생했습니다.';
          });
      });

      return article;
    }

    function boardRender() {
      var filtered = boardFilteredPosts();
      var totalPages = Math.max(1, Math.ceil(filtered.length / BOARD_PAGE_SIZE));
      if (boardState.page > totalPages) { boardState.page = totalPages; }
      if (boardState.page < 1) { boardState.page = 1; }

      if (boardState.loading && !boardState.posts.length) {
        boardCount.textContent = '불러오는 중…';
      } else {
        var counts = { '문의': 0, '후기': 0, '자유': 0 };
        boardState.posts.forEach(function (p) {
          if (counts[p.category] != null) { counts[p.category]++; }
        });
        boardCount.textContent = '전체 ' + boardState.posts.length + '개 · 문의 ' + counts['문의'] +
          ' · 후기 ' + counts['후기'] + ' · 자유 ' + counts['자유'];
      }

      while (boardList.firstChild) { boardList.removeChild(boardList.firstChild); }

      if (boardState.loading && !boardState.posts.length) {
        boardList.appendChild(boardEl('p', 'board-state', '게시글을 불러오는 중…'));
        boardPagination.textContent = '';
        return;
      }

      if (boardState.error && !boardState.posts.length) {
        var state = boardEl('p', 'board-state');
        state.appendChild(document.createTextNode('게시글을 불러오지 못했습니다. '));
        var retry = boardEl('button', 'board-retry', '다시 불러오기');
        retry.type = 'button';
        retry.addEventListener('click', boardLoad);
        state.appendChild(retry);
        boardList.appendChild(state);
        boardPagination.textContent = '';
        return;
      }

      if (boardState.error) {
        var errBox = boardEl('p', 'board-notice is-error', '목록을 새로 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.');
        boardList.appendChild(errBox);
      }
      if (boardState.notice) {
        boardList.appendChild(boardEl('p', 'board-notice', boardState.notice));
      }

      if (!filtered.length) {
        var emptyText = boardState.filter === '전체'
          ? '아직 등록된 글이 없습니다. 첫 글을 남겨 보세요.'
          : '‘' + boardState.filter + '’ 분류의 글이 아직 없습니다.';
        boardList.appendChild(boardEl('p', 'board-state', emptyText));
        boardPagination.textContent = '';
        return;
      }

      var start = (boardState.page - 1) * BOARD_PAGE_SIZE;
      filtered.slice(start, start + BOARD_PAGE_SIZE).forEach(function (post) {
        boardList.appendChild(boardBuildPost(post));
      });

      boardRenderPagination(totalPages);
    }

    function boardOpenForm(open) {
      boardWritePanel.hidden = !open;
      boardWriteToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open) {
        boardFormFeedback.textContent = '';
        boardFormFeedback.className = 'board-feedback';
        var titleInput = document.getElementById('b-title');
        if (titleInput) { titleInput.focus(); }
        boardWritePanel.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'nearest' });
      }
    }

    boardFilterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        boardState.filter = btn.getAttribute('data-filter') || '전체';
        boardState.page = 1;
        boardState.notice = '';
        boardFilterBtns.forEach(function (b) {
          var active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        boardRender();
      });
    });

    boardWriteToggle.addEventListener('click', function () {
      boardOpenForm(boardWritePanel.hidden);
    });
    boardFormClose.addEventListener('click', function () {
      boardOpenForm(false);
      boardWriteToggle.focus();
    });
    boardCancelBtn.addEventListener('click', function () {
      boardOpenForm(false);
      boardWriteToggle.focus();
    });
    boardRefresh.addEventListener('click', function () {
      boardState.notice = '';
      boardLoad();
    });

    boardForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var cat = document.getElementById('b-category').value;
      var author = (document.getElementById('b-author').value || '').trim();
      var title = (document.getElementById('b-title').value || '').trim();
      var content = (document.getElementById('b-content').value || '').trim();
      var pin = (document.getElementById('b-pin').value || '').trim();

      function fail(msg, fieldId) {
        boardFormFeedback.textContent = msg;
        boardFormFeedback.className = 'board-feedback is-error';
        if (fieldId) { document.getElementById(fieldId).focus(); }
      }

      if (!title) { fail('제목을 입력해 주세요.', 'b-title'); return; }
      if (title.length > 100) { fail('제목은 100자 이내로 입력해 주세요.', 'b-title'); return; }
      if (!content) { fail('내용을 입력해 주세요.', 'b-content'); return; }
      if (content.length > 2000) { fail('내용은 2000자 이내로 입력해 주세요.', 'b-content'); return; }
      if (author.length > 20) { fail('작성자 이름은 20자 이내로 입력해 주세요.', 'b-author'); return; }
      if (!/^[0-9]{4,8}$/.test(pin)) { fail('비밀번호는 숫자 4~8자리로 입력해 주세요.', 'b-pin'); return; }

      boardSubmitBtn.disabled = true;
      boardSubmitBtn.textContent = '등록 중…';
      boardFormFeedback.textContent = '';
      boardFormFeedback.className = 'board-feedback';

      boardPost({ action: 'create', category: cat, author: author, title: title, content: content, pin: pin })
        .then(function (data) {
          if (!data || !data.ok) {
            throw new Error((data && data.error) || '글을 등록하지 못했습니다.');
          }
          boardForm.reset();
          document.getElementById('b-category').value = '자유';
          boardSubmitBtn.disabled = false;
          boardSubmitBtn.textContent = '등록하기';
          boardOpenForm(false);
          boardState.filter = '전체';
          boardState.page = 1;
          boardState.notice = '글이 등록되었습니다.';
          boardFilterBtns.forEach(function (b) {
            var active = b.getAttribute('data-filter') === '전체';
            b.classList.toggle('is-active', active);
            b.setAttribute('aria-pressed', active ? 'true' : 'false');
          });
          var created = data.post || {};
          boardState.posts = [created].concat(boardState.posts.filter(function (p) { return p.id !== created.id; }));
          boardRender();
          boardScrollToTop();
          boardLoad();
        })
        .catch(function (err) {
          boardSubmitBtn.disabled = false;
          boardSubmitBtn.textContent = '등록하기';
          boardFormFeedback.textContent = (err && err.message) || '글을 등록하는 중 오류가 발생했습니다.';
          boardFormFeedback.className = 'board-feedback is-error';
        });
    });

    boardLoad();
  }

  /* ---------- 연도 ---------- */
  var yearEl = document.getElementById('year');
  if (yearEl) { yearEl.textContent = String(new Date().getFullYear()); }
})();
