(() => {
  'use strict';
  const c = window.DreamRepairSite, {project, ui} = c;
  const header = document.querySelector('#site-header');
  const main = document.querySelector('#site-main');
  const footer = document.querySelector('#site-footer');
  const viewer = document.querySelector('#viewer');
  const preference = 'drs_project_website_language_v1';
  const current = new URL(location.href);
  const published = new URL(project.home);
  const isPublished = current.origin === published.origin && current.pathname.startsWith(published.pathname);
  const playUrl = isPublished ? 'play.html' : project.play;
  const preview = current.searchParams.get('preview') === '1';
  let language = 0;
  try { language = localStorage.getItem(preference) === 'zh' ? 1 : 0; } catch {}
  let lastMediaButton, revision = 0;
  const readManifest = isPublished
    ? fetch('website/asset-index.json').then(r => {
        if (!r.ok) throw new Error('asset index unavailable');
        return r.json();
      }).then(list => new Set(list)).catch(() => new Set())
    : Promise.resolve(null);

  function tr(pair) {
    return (Array.isArray(pair) ? pair[language] : pair).replaceAll('{version}', project.version);
  }
  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }
  function append(parent, ...nodes) { parent.append(...nodes); return parent; }
  function link(text, href, className = '') {
    const node = el('a', className, text);
    node.href = href;
    return node;
  }
  function press(text, className, handler) {
    const node = el('button', className, text);
    node.type = 'button';
    node.addEventListener('click', handler);
    return node;
  }
  function paragraphs(parent, copy) {
    for (const line of copy) parent.append(el('p', '', tr(line)));
    return parent;
  }
  function getAsset(id) {
    const [file, ratio, caption, alt, chinese, english] = c.assets[id];
    return {path: (language ? chinese : english) || file, ratio, caption: tr(caption), alt: tr(alt)};
  }
  function figure(id, {thumbnail = false} = {}) {
    const {path, ratio, caption, alt} = getAsset(id);
    const frame = el('figure', 'media media-' + ratio + (thumbnail ? ' media-avatar' : ''));
    frame.dataset.asset = id;
    frame.hidden = true;
    const token = revision;
    void readManifest.then(list => {
      if (token !== revision || !path) return;
      const placeholder = () => {
        if (!preview || token !== revision) return;
        frame.hidden = false;
        const place = el('div', 'placeholder');
        place.append(el('strong', '', caption || alt), el('code', '', 'website/assets/' + path));
        frame.replaceChildren(place);
      };
      if (list && !list.has(path)) { placeholder(); return; }
      const img = el('img');
      img.alt = alt;
      img.decoding = 'async';
      img.addEventListener('load', () => {
        if (token !== revision) return;
        const open = press('', 'media-button', () => enlarge(img.currentSrc, alt, caption, open));
        open.setAttribute('aria-label', tr(ui.zoom) + ' · ' + alt);
        open.append(img, el('span', 'zoom-mark', '+'));
        frame.replaceChildren(open);
        if (caption && !thumbnail) frame.append(el('figcaption', '', caption));
        frame.hidden = false;
      }, {once: true});
      img.addEventListener('error', placeholder, {once: true});
      img.src = 'website/assets/' + path;
    });
    return frame;
  }
  function enlarge(src, alt, caption, opener) {
    lastMediaButton = opener;
    const close = press(tr(ui.close), 'button viewer-close', () => viewer.close());
    const image = el('img');
    image.src = src;
    image.alt = alt;
    viewer.replaceChildren(append(el('div', 'viewer-inner'), close, image, el('p', '', caption)));
    viewer.setAttribute('aria-label', caption || alt);
    viewer.showModal();
    document.documentElement.classList.add('viewer-open');
    close.focus();
  }
  viewer.addEventListener('click', (event) => { if (event.target === viewer) viewer.close(); });
  viewer.addEventListener('close', () => {
    document.documentElement.classList.remove('viewer-open');
    lastMediaButton?.focus({preventScroll: true});
  });

  function renderNav(languageFocus) {
    const brand = link(tr(ui.name), '#home', 'brand');
    const skip = link(tr(ui.skip), '#site-main', 'skip-link');
    const nav = el('nav', 'nav-links');
    nav.setAttribute('aria-label', tr(ui.navigation));
    const sections = ['home', 'game', 'mindfulness', 'development', 'research', 'team'];
    ui.nav.forEach((label, i) => nav.append(link(tr(label), '#' + sections[i])));
    const languages = el('div', 'languages');
    languages.setAttribute('role', 'group');
    languages.setAttribute('aria-label', tr(ui.language));
    ['EN', '中文'].forEach((label, i) => {
      const button = press(label, 'language-button', () => {
        if (i === language) return;
        const anchor = [...main.children].reverse().find(node => node.id && node.getBoundingClientRect().top <= 135);
        const offset = anchor?.getBoundingClientRect().top;
        language = i;
        try { localStorage.setItem(preference, i ? 'zh' : 'en'); } catch {}
        render(true);
        if (anchor) {
          const updated = document.getElementById(anchor.id);
          window.scrollBy({top: updated.getBoundingClientRect().top - offset, behavior: 'instant'});
        }
      });
      button.lang = i ? 'zh-Hans' : 'en';
      button.setAttribute('aria-pressed', String(i === language));
      languages.append(button);
    });
    const actions = append(el('div', 'nav-actions'), languages, link(tr(ui.play), playUrl, 'button nav-play'));
    header.replaceChildren(skip, append(el('div', 'nav-inner wrap'), brand, nav, actions));
    if (languageFocus) languages.children[language].focus({preventScroll: true});
  }

  function photoBackground(section) {
    const path = getAsset('background').path;
    const token = revision;
    if (!path) return;
    void readManifest.then(list => {
      if (token !== revision || (list && !list.has(path))) return;
      const image = new Image();
      image.onload = () => {
        if (token === revision) section.style.setProperty('--hero-image', `url("${image.src}")`);
      };
      image.src = 'website/assets/' + path;
    });
  }
  function section(id, title = ui.sections[id], className = '') {
    const outer = el('section', 'section ' + className);
    outer.id = id;
    const inner = el('div', 'wrap');
    const heading = el('h2', 'section-label', tr(title));
    heading.id = id + '-heading';
    outer.setAttribute('aria-labelledby', heading.id);
    inner.append(heading);
    outer.append(inner);
    main.append(outer);
    return inner;
  }
  function groups(records, className, renderItem) {
    const grid = el('div', className);
    for (const item of records) grid.append(renderItem(item));
    return grid;
  }
  function renderHero() {
    const hero = el('section', 'hero');
    hero.id = 'home';
    photoBackground(hero);
    const title = el('h1', '', tr(ui.name));
    const logo = getAsset('logo');
    if (logo.path) {
      const token = revision;
      void readManifest.then(list => {
        if (token !== revision || (list && !list.has(logo.path))) return;
        const img = new Image();
        img.alt = logo.alt;
        img.onload = () => {
          if (token === revision) {
            title.classList.add('has-logo');
            title.replaceChildren(img);
          }
        };
        img.src = 'website/assets/' + logo.path;
      });
    }
    const text = append(el('div', 'hero-text'),
      el('p', 'hero-kicker', tr(c.hero.kicker)), title, el('p', 'chapter', tr(ui.chapter)),
      el('p', 'hero-line', tr(c.hero.line)), el('p', 'hero-blurb', tr(c.hero.intro)),
      append(el('div', 'button-row'), link(tr(ui.play), playUrl, 'button primary'),
        link(tr(ui.explore), '#game', 'button outlined')),
      el('p', 'hero-meta', tr(c.hero.details)));
    hero.append(append(el('div', 'wrap hero-inner'), text));
    main.append(hero);
  }
  function renderAbout() {
    const inner = section('game');
    const copy = paragraphs(append(el('div', 'copy'), el('h3', 'display', tr(c.about.title))), c.about.copy);
    inner.append(append(el('div', 'split about-split'), copy,
      append(el('div', 'asset-column'), figure('story'), figure('characters'))));
  }
  function renderMindfulness() {
    const inner = section('mindfulness', ui.sections.mindfulness, 'sage');
    inner.append(el('h3', 'display', tr(c.mindfulness.title)));
    inner.append(groups(c.mindfulness.items, 'strategies', item => {
      const article = append(el('article', 'strategy'),
        el('h4', 'strategy-name', tr(item.name)), el('p', 'strategy-term', tr(item.term)));
      return append(paragraphs(article, item.copy), figure(item.media));
    }));
    inner.append(el('p', 'reading-note', tr(c.mindfulness.note)));
  }
  function renderGameplay() {
    const inner = section('gameplay');
    inner.append(groups(c.gameplay, 'gameplay-list', item => append(el('article', 'gameplay-item'),
      figure(item.media), el('h3', '', tr(item.title)), el('p', '', tr(item.copy)))));
  }
  function renderDevelopment() {
    const inner = section('development', ui.sections.development, 'sage');
    const timeline = el('ol', 'timeline');
    for (const [title, copy] of c.development.stages) {
      timeline.append(append(el('li'), el('h3', '', tr(title)), el('p', '', tr(copy))));
    }
    const panel = append(el('div', 'development-layout'), el('p', 'lead development-lead', tr(c.development.summary)), timeline);
    inner.append(panel, append(el('div', 'asset-pair'), figure('early'), figure('final')));
  }
  function renderTechnical() {
    const inner = section('technical');
    const stack = el('ul', 'tech-list');
    for (const item of c.technical.stack) stack.append(el('li', '', item));
    const copy = paragraphs(append(el('div', 'copy'), el('h3', 'display', tr(c.technical.title))), c.technical.copy);
    copy.append(stack);
    inner.append(append(el('div', 'split tech-split'), copy, figure('architecture')),
      append(el('aside', 'thin-note'), el('h4', '', tr(c.technical.aiTitle)), el('p', '', tr(c.technical.ai))));
  }
  function renderResearch() {
    const inner = section('research', ui.sections.research, 'research');
    const research = c.research;
    inner.append(el('h3', 'display', tr(research.title)), el('p', 'lead', tr(research.intro)));
    const flow = el('ol', 'research-flow');
    for (const step of research.steps) flow.append(el('li', '', tr(step)));
    inner.append(append(el('div', 'research-method'), el('h4', '', tr(research.method)),
      el('p', '', tr(research.platform)), flow));
    let findings = 0;
    const questions = groups(research.questions, 'research-questions', item => {
      const article = append(el('article', 'research-question'), el('p', 'rq-code', item.id), el('h4', '', tr(item.topic)));
      if (tr(item.finding).trim()) {
        findings++;
        if (tr(item.resultTitle)) article.append(el('h5', '', tr(item.resultTitle)));
        article.append(el('p', '', tr(item.finding)));
        if (Number.isInteger(item.sample) && item.sample > 0) {
          article.append(el('p', 'sample', tr(research.sampleLabel) + ' · n = ' + item.sample));
        }
        for (const note of [item.statistics, item.interpretation]) {
          if (tr(note)) article.append(el('p', '', tr(note)));
        }
        article.append(figure(item.media));
      } else if (preview) article.append(figure(item.media));
      return article;
    });
    inner.append(questions);
    if (findings < research.questions.length) inner.append(el('p', 'reading-note', tr(findings ? research.limited : research.pending)));
    inner.append(append(el('aside', 'thin-note'), el('h4', '', tr(research.limitTitle)), el('p', '', tr(research.limits))));
  }
  function renderTeam() {
    const inner = section('team');
    const copy = append(el('div', 'copy'), el('h3', 'display', tr(c.team.title)), el('p', '', tr(c.team.intro)),
      el('p', 'team-course', tr(project.course)), el('p', 'institution', tr(project.institution)));
    const members = groups(c.team.members, 'members', member => {
      const panel = el('article', 'member');
      const avatar = append(el('div', 'member-avatar'), el('span', 'initials', member.initials), figure(member.media, {thumbnail: true}));
      avatar.querySelector('.initials').setAttribute('aria-hidden', 'true');
      panel.append(avatar, el('h4', '', tr(member.name)));
      if (tr(member.contribution)) panel.append(el('p', '', tr(member.contribution)));
      return panel;
    });
    inner.append(append(el('div', 'team-layout'), copy, members));
  }
  function renderClosing() {
    const inner = section('play', ui.sections.play, 'closing');
    inner.append(el('p', 'hero-kicker', tr(c.closing.line)), el('h3', 'display', tr(c.closing.title)),
      el('p', 'closing-chapter', tr(ui.chapter)), el('p', 'hero-meta', tr(c.closing.details)),
      link(tr(ui.play), playUrl, 'button primary'), el('p', 'closing-note', tr(c.closing.note)));
    const video = c.video;
    if (video.url.trim()) {
      let url;
      try { url = new URL(video.url); } catch { return; }
      if (!['https:', 'http:'].includes(url.protocol)) return;
      const title = tr(video.title), description = tr(video.description);
      const box = append(el('aside', 'video-block'), figure(video.media));
      if (title) box.append(el('h4', '', title));
      if (description) box.append(el('p', '', description));
      const watch = link(tr(ui.watch), url.href, 'button outlined');
      watch.target = '_blank';
      watch.rel = 'noopener noreferrer';
      inner.append(append(box, watch));
    } else if (preview) inner.append(figure(video.media));
  }
  function renderFooter() {
    const info = append(el('div'),
      el('p', 'footer-brand', tr(ui.name) + ' — ' + project.team),
      el('p', '', tr(c.footer.course)), el('p', '', tr(c.footer.version)));
    const actions = append(el('div', 'footer-links'), link(tr(ui.top), '#home'), link(tr(ui.play), playUrl));
    footer.replaceChildren(append(el('div', 'wrap footer-inner'), info, actions, el('p', 'footer-note', tr(c.footer.note))));
  }

  function render(languageFocus = false) {
    revision++;
    document.documentElement.lang = language ? 'zh-Hans' : 'en';
    document.title = tr(ui.name) + ' | ' + project.team;
    if (viewer.open) viewer.close();
    renderNav(languageFocus);
    main.replaceChildren();
    if (preview) main.append(append(el('section', 'preview-banner'),
      append(el('div', 'wrap'), el('strong', '', tr(ui.preview)), figure('background'), figure('logo'))));
    renderHero();
    renderAbout();
    renderMindfulness();
    renderGameplay();
    renderDevelopment();
    renderTechnical();
    renderResearch();
    renderTeam();
    renderClosing();
    renderFooter();
  }
  render();
  if (location.hash) {
    const target = document.getElementById(location.hash.slice(1));
    if (target) requestAnimationFrame(() => target.scrollIntoView());
  }
})();
