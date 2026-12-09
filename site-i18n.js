/* site-i18n.js — Arabic/English + dark/light, remembered per visitor.
   Loaded after main.js so the page's own DOM is already built. */
(function () {
  var DATA = {"ar": {"Construction-materials marketplace: product categories, search, location-based availability, cart and quote requests.": "\u0645\u0627\u0631\u0643\u062a \u0628\u0644\u064a\u0633 \u0644\u0645\u0648\u0627\u062f \u0627\u0644\u0628\u0646\u0627\u0621: \u062a\u0635\u0646\u064a\u0641\u0627\u062a \u0645\u0646\u062a\u062c\u0627\u062a\u060c \u0628\u062d\u062b\u060c \u062a\u0648\u0641\u0651\u0631 \u062d\u0633\u0628 \u0627\u0644\u0645\u0648\u0642\u0639\u060c \u0633\u0644\u0629\u060c \u0648\u0637\u0644\u0628\u0627\u062a \u0639\u0631\u0648\u0636 \u0623\u0633\u0639\u0627\u0631.","Sign-in protected admin dashboard: auth flow, tables, forms and data views.": "\u062f\u0627\u0634\u0628\u0648\u0631\u062f \u0625\u062f\u0627\u0631\u0629 \u0645\u062d\u0645\u064a \u0628\u062a\u0633\u062c\u064a\u0644 \u0627\u0644\u062f\u062e\u0648\u0644: \u062a\u0633\u062c\u064a\u0644 \u0627\u0644\u062f\u062e\u0648\u0644\u060c \u062c\u062f\u0627\u0648\u0644\u060c \u0646\u0645\u0627\u0630\u062c\u060c \u0648\u0639\u0631\u0636 \u0644\u0644\u0628\u064a\u0627\u0646\u0627\u062a.","Medical practice site: doctor profile, clinical services, articles and patient FAQs.": "\u0645\u0648\u0642\u0639 \u0639\u064a\u0627\u062f\u0629 \u0637\u0628\u064a\u0629: \u0646\u0628\u0630\u0629 \u0639\u0646 \u0627\u0644\u0637\u0628\u064a\u0628\u060c \u062e\u062f\u0645\u0627\u062a \u0627\u0644\u0639\u064a\u0627\u062f\u0629\u060c \u0645\u0642\u0627\u0644\u0627\u062a\u060c \u0648\u0623\u0633\u0626\u0644\u0629 \u0627\u0644\u0645\u0631\u0636\u0649 \u0627\u0644\u0634\u0627\u0626\u0639\u0629.","Next.js storefront with a Redux cart, quantity and price logic, and multilingual support through next-intl.": "\u0645\u062a\u062c\u0631 \u0628\u0640 Next.js \u0641\u064a\u0647 \u0633\u0644\u0629 \u0628\u0640 Redux\u060c \u0648\u0645\u0646\u0637\u0642 \u0644\u0644\u0643\u0645\u064a\u0627\u062a \u0648\u0627\u0644\u0623\u0633\u0639\u0627\u0631\u060c \u0648\u062f\u0639\u0645 \u0644\u0623\u0643\u062a\u0631 \u0645\u0646 \u0644\u063a\u0629 \u0639\u0646 \u0637\u0631\u064a\u0642 next-intl.","Analytics-style admin dashboard: charts, tables and filterable data.": "\u062f\u0627\u0634\u0628\u0648\u0631\u062f \u0625\u062f\u0627\u0631\u0629 \u0628\u0634\u0643\u0644 \u062a\u062d\u0644\u064a\u0644\u064a: \u0631\u0633\u0648\u0645 \u0628\u064a\u0627\u0646\u064a\u0629\u060c \u062c\u062f\u0627\u0648\u0644\u060c \u0648\u0628\u064a\u0627\u0646\u0627\u062a \u0642\u0627\u0628\u0644\u0629 \u0644\u0644\u0641\u0644\u062a\u0631\u0629.","Typed storefront build: product grid, cart state and checkout flow.": "\u0645\u062a\u062c\u0631 \u0645\u0643\u062a\u0648\u0628 \u0628\u0640 TypeScript: \u0634\u0628\u0643\u0629 \u0645\u0646\u062a\u062c\u0627\u062a\u060c \u062d\u0627\u0644\u0629 \u0627\u0644\u0633\u0644\u0629\u060c \u0648\u062e\u0637\u0648\u0627\u062a \u0627\u0644\u062f\u0641\u0639.","Home": "الرئيسية", "About": "عني", "Projects": "المشاريع", "Experience": "الخبرة", "Contact": "تواصل", "Let's talk": "خلينا نتكلم", "Available for work": "متاح للعمل", "Mansoura, Egypt": "المنصورة، مصر", "Open to work": "متاح للعمل", "I build responsive interfaces that hold up in the real world: dashboards, storefronts and landing pages, wired to real APIs and tuned until they feel quick.": "ببني واجهات متجاوبة بتصمد في الشغل الحقيقي: داشبوردات، متاجر، وصفحات هبوط، مربوطة بـ APIs حقيقية ومظبوطة لحد ما تحس إنها سريعة.", "See my work": "شوف شغلي", "Download CV": "نزّل السيرة", "client projects": "مشروع لعميل", "year experience": "سنة خبرة", "B.Sc.": "بكالوريوس", "AI, 2025": "ذكاء اصطناعي، 2025", "me, in cartoon": "أنا، كرتون", "grab me": "امسكني", "spin me": "لفّني", "1+ year": "سنة+", "building front-ends": "ببني واجهات", "Front-end developer": "مطور واجهات أمامية", "what he builds with": "بيشتغل بإيه", "drag / flip": "اسحب / اقلب", "01 — About": "01 — عني", "Detail-obsessed, ship-first.": "مهووس بالتفاصيل، وبسلّم بسرعة.", "I'm Tarek, a front-end developer from Mansoura. I turn designs into responsive, accessible interfaces and wire them to real APIs, mostly with React, Next.js, TypeScript and Tailwind.": "أنا طارق، مطور واجهات أمامية من المنصورة. بحوّل التصاميم لواجهات متجاوبة وسهلة الاستخدام، وبربطها بـ APIs حقيقية، أغلب الوقت بـ React و Next.js و TypeScript و Tailwind.", "Over the last year I've shipped client websites, a construction-materials marketplace, a medical practice site, admin dashboards and e-commerce storefronts, freelance and through internships at Zikola and Codveda.": "خلال السنة اللي فاتت سلّمت مواقع لعملاء، وماركت بليس لمواد البناء، وموقع عيادة، وداشبوردات إدارة، ومتاجر إلكترونية، بين الشغل الحر والتدريب في Zikola و Codveda.", "What I care about: layout that holds at every width, state that behaves under real clicks, pages that load fast on a phone, and code the next developer can read. I'm currently going deeper on JavaScript internals and how things break in production.": "اللي يهمني: تخطيط يصمد على أي عرض شاشة، وحالة (state) بتتصرف صح تحت الكليك الحقيقي، وصفحات بتفتح بسرعة على الموبايل، وكود يقدر المطور اللي بعدي يقراه. حاليًا بغوص أعمق في تفاصيل JavaScript وإزاي الحاجات بتتكسر في البرودكشن.", "Read the full story": "اقرأ الحكاية كاملة", "client projects delivered": "مشروع لعميل اتسلّم", "year of experience": "سنة خبرة", "B.Sc. Artificial Intelligence": "بكالوريوس ذكاء اصطناعي", "02 — Skills": "02 — المهارات", "Skills.": "المهارات.", "I": "1", "II": "2", "III": "3", "The foundation": "الأساس", "The layer every interface sits on.": "الطبقة اللي كل واجهة بتقف عليها.", "Semantic structure that still makes sense to a screen reader.": "بنية دلالية سليمة، قارئ الشاشة يفهمها.", "Grid, flex and custom properties, laid out for real viewports.": "Grid و Flex و custom properties ، متظبطة لعروض شاشات حقيقية.", "Async patterns, the DOM, the event loop.": "الأنماط اللا متزامنة، والـ DOM ، والـ event loop.", "Typed props, generics where they pay off, safer refactors.": "props بأنواع، و generics لما تستاهل، وإعادة هيكلة أأمن.", "The frame": "الهيكل", "Where most of the building happens.": "هنا بيحصل معظم البناء.", "Hooks, component architecture, reusable UI.": "Hooks ، وهندسة كومبوننتس، وواجهات قابلة لإعادة الاستخدام.", "App Router, server components, routing and SEO.": "App Router ، و server components ، و routing و SEO.", "Design systems that stay consistent at scale.": "أنظمة تصميم تفضل متسقة مهما كبر المشروع.", "Predictable state for carts, filters and dashboards.": "state متوقعة للسلات والفلاتر والداشبوردات.", "The finish": "التشطيب", "What makes it hold up once it ships.": "اللي بيخليه يصمد بعد ما ينزل.", "Fetching, caching, error states, loading states.": "جلب البيانات، والكاش، وحالات الخطأ، وحالات التحميل.", "Responsive UI": "واجهات متجاوبة", "Mobile-first layouts and cross-browser fixes.": "تخطيطات mobile-first وإصلاحات بين المتصفحات.", "Git & GitHub": "Git و GitHub", "Branching, reviews, clean history, Pages deploys.": "برانشات، ومراجعات، وتاريخ نظيف، ونشر على Pages.", "spin it / throw it": "لفّها / ارميها", "03 — Selected work": "03 — مختارات", "Things I've shipped.": "حاجات سلّمتها.", "Live sites, not mockups. Pick a monument and the project opens right here.": "مواقع شغالة، مش موك أب. اختار هرم والمشروع يفتح هنا.", "Selected work": "مختارات من شغلي", "Benaa": "بناء", "Construction-materials marketplace: product categories, search, location-based availability, cart and quote requests.": "ماركت بليس لمواد البناء: أقسام منتجات، وبحث، وتوفر حسب الموقع، وسلة، وطلبات عروض سعر.", "Visit site": "زور الموقع", "Dr Wael Mansour": "د. وائل منصور", "E-Commerce Store": "متجر إلكتروني", "Dashboard": "داشبورد", "E-Commerce TS": "متجر بـ TS", "Open live site": "افتح الموقع", "drag the card again to turn it back": "اسحب الكارت تاني ترجعه", "Sign-in protected admin dashboard: auth flow, tables, forms and data views.": "داشبورد إدارة محمي بتسجيل دخول: auth ، وجداول، وفورمات، وعروض بيانات.", "Auth": "مصادقة", "Medical practice site: doctor profile, clinical services, articles and patient FAQs.": "موقع عيادة: بروفايل الدكتور، والخدمات، ومقالات، وأسئلة المرضى.", "Content": "محتوى", "Arabic": "عربي", "Next.js storefront with a Redux cart, quantity and price logic, and multilingual support through next-intl.": "متجر Next.js بسلة Redux ، ومنطق كمية وسعر، ودعم لغات عبر next-intl.", "Analytics-style admin dashboard: charts, tables and filterable data.": "داشبورد إدارة بستايل التحليلات: تشارتس، وجداول، وبيانات قابلة للفلترة.", "Charts": "رسوم بيانية", "Typed storefront build: product grid, cart state and checkout flow.": "متجر مكتوب بأنواع: شبكة منتجات، وحالة سلة، ومسار دفع.", "04 — Experience": "04 — الخبرة", "Where I've worked.": "فين اشتغلت.", "2026 — now": "2026 — الآن", "Building front-end interfaces with React, Next.js and TypeScript as part of the Geexar team.": "ببني واجهات أمامية بـ React و Next.js و TypeScript ضمن فريق Geexar.", "Freelance": "شغل حر", "2024 — now": "2024 — الآن", "Delivered 8+ landing pages and small web apps for clients. Turned requirements into responsive interfaces and fixed cross-browser issues until they behaved everywhere.": "سلّمت أكتر من 8 صفحات هبوط وتطبيقات ويب صغيرة للعملاء. حوّلت المتطلبات لواجهات متجاوبة وصلّحت مشاكل المتصفحات لحد ما ظبطت في كل مكان.", "Front-end internship": "تدريب واجهات أمامية", "Frontend Developer Intern": "متدرب مطور واجهات", "· Zikola, Mansoura": "· Zikola ، المنصورة", "Built interactive UI components with React and TypeScript and managed application state with Redux Toolkit. Worked with the team on usability and front-end improvements.": "بنيت كومبوننتس تفاعلية بـ React و TypeScript وديرت حالة التطبيق بـ Redux Toolkit. واشتغلت مع الفريق على تحسين الاستخدام والواجهة.", "Jun — Aug 2024": "يونيو — أغسطس 2024", "Front-End Intern": "متدرب واجهات", "· Codveda": "· Codveda", "Developed React and JavaScript UI components and worked with the team on responsive layouts.": "طوّرت كومبوننتس React و JavaScript واشتغلت مع الفريق على تخطيطات متجاوبة.", "Delta University": "جامعة الدلتا", "· Delta University for Science and Technology": "· جامعة الدلتا للعلوم والتكنولوجيا", "Graduated 2025. Front-End Certificate, SEF Academy (2025); Front-End Development Internship, Codveda.": "تخرجت 2025. شهادة Front-End من SEF Academy (2025)، وتدريب Front-End Development في Codveda.", "05 — Contact": "05 — تواصل", "I'm open to front-end roles and freelance work. Send a message and I'll reply with a straight answer about fit, timing and scope.": "متاح لفرص واجهات أمامية وللشغل الحر. ابعت رسالة وهرد بإجابة صريحة عن التوافق والتوقيت وحجم الشغل.", "Copy email": "انسخ الإيميل", "CV (PDF)": "السيرة (PDF)", "Front-end developer based in Mansoura, Egypt.": "مطور واجهات أمامية من المنصورة، مصر.", "Back to top ↑": "لأعلى ↑", "Email copied": "الإيميل اتنسخ", "Got a build": "عندك مشروع", "that needs a front end?": "محتاج واجهة أمامية؟"}, "attr": {"aria-label=Tarek Eltohamy — home": "aria-label=طارق التهامي — الرئيسية", "aria-label=Sections": "aria-label=أقسام الموقع", "aria-label=Menu": "aria-label=القائمة", "alt=Cartoon portrait of Tarek Eltohamy": "alt=صورة كرتونية لطارق التهامي", "aria-label=A small spacecraft. Drag it to spin it.": "aria-label=مركبة صغيرة. اسحبها تلف.", "aria-label=A small ringed planet. Grab it to spin it, or flip it to read about him.": "aria-label=كوكب صغير بحلقة. امسكه تلفه، أو اقلبه تقرا عنه.", "aria-label=Tarek's card. Drag it, or click it to flip and read his skills.": "aria-label=كارت طارق. اسحبه أو دوس عليه يتقلب وتقرا مهاراته.", "aria-label=Ball of Tarek's skills: React, Next.js, TypeScript, JavaScript, Tailwind, Redux, REST APIs, Git": "aria-label=كرة مهارات طارق: React ، Next.js ، TypeScript ، JavaScript ، Tailwind ، Redux ، REST APIs ، Git", "aria-label=Previous projects": "aria-label=المشاريع السابقة", "aria-label=Projects, each shown as a planet": "aria-label=المشاريع، كل واحد ظاهر ككوكب", "alt=Benaa marketplace homepage": "alt=الصفحة الرئيسية لماركت بليس بناء", "aria-label=Open Benaa live site in a new tab": "aria-label=افتح موقع بناء في تاب جديد", "aria-label=More projects": "aria-label=مشاريع أكتر", "alt=Panda admin dashboard sign-in screen": "alt=شاشة تسجيل الدخول لداشبورد Panda", "alt=Dr Wael Mansour medical practice website": "alt=موقع عيادة د. وائل منصور", "alt=E-commerce storefront homepage": "alt=الصفحة الرئيسية لمتجر إلكتروني", "alt=Admin dashboard project": "alt=مشروع داشبورد إدارة", "alt=TypeScript e-commerce project": "alt=مشروع متجر مكتوب بـ TypeScript"}};
    /* a page can add its own strings: window.AR_EXTRA = {ar:{...}, attr:{...}} */
  if (window.AR_EXTRA) {
    Object.assign(DATA.ar, window.AR_EXTRA.ar || {});
    Object.assign(DATA.attr, window.AR_EXTRA.attr || {});
  }
var LK = 'tarek-lang', TK = 'tarek-theme';
  var html = document.documentElement;
  var norm = function (s) { return (s || '').replace(/\s+/g, ' ').trim(); };
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };

  /* the site splits some headlines into word spans; keep the original sentence */
  function snapshotSplits() {
    document.querySelectorAll('[data-split], [data-split-lines]').forEach(function (el) {
      if (el.__en != null) return;
      var words = el.querySelectorAll('.word');
      el.__en = words.length ? Array.prototype.map.call(words, function (w) { return w.textContent; }).join(' ') : norm(el.textContent);
    });
  }
  function resplit(el, text) {
    var words = text.split(/\s+/);
    el.textContent = '';
    words.forEach(function (w, i) {
      var wrap = document.createElement('span');
      wrap.className = 'word';
      var inner = document.createElement('i');
      inner.textContent = w;
      wrap.appendChild(inner);
      wrap.style.setProperty('--d', (i * 70) + 'ms');
      el.appendChild(wrap);
      if (i < words.length - 1) el.appendChild(document.createTextNode(' '));
    });
    requestAnimationFrame(function () {
      el.querySelectorAll('.word').forEach(function (w) { w.classList.add('is-in'); });
    });
  }

  function eachTextNode(fn) {
    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
    var nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(fn);
  }

  function setLang(lang) {
    lang = lang === 'ar' ? 'ar' : 'en';
    html.lang = lang;
    html.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.body.classList.toggle('is-ar', lang === 'ar');

    document.querySelectorAll('[data-split], [data-split-lines]').forEach(function (el) {
      if (!el.__en) return;
      var ar = DATA.ar[norm(el.__en)];
      resplit(el, lang === 'ar' && ar ? ar : el.__en);
    });

    eachTextNode(function (n) {
      var pe = n.parentElement;
      if (pe && /^(SCRIPT|STYLE|NOSCRIPT)$/.test(pe.tagName)) return;
      if (pe && pe.closest('[data-split], [data-split-lines]')) return;
      if (n.__en == null) n.__en = n.nodeValue;
      var key = norm(n.__en);
      var ar = DATA.ar[key];
      var m = /^(\s*)([\s\S]*?)(\s*)$/.exec(n.__en) || [n.__en, '', n.__en, ''];
      n.nodeValue = lang === 'ar' && ar ? m[1] + ar + m[3] : n.__en;
    });

    document.querySelectorAll('[aria-label], [placeholder], [title], [alt]').forEach(function (el) {
      ['aria-label', 'placeholder', 'title', 'alt'].forEach(function (a) {
        if (!el.hasAttribute(a)) return;
        el.__a = el.__a || {};
        if (el.__a[a] == null) el.__a[a] = el.getAttribute(a);
        var en = el.__a[a];
        var ar = DATA.attr[a + '=' + en];
        el.setAttribute(a, lang === 'ar' && ar ? ar.slice(a.length + 1) : en);
      });
    });

    store.set(LK, lang);
    syncButtons();
  }

  function setTheme(theme) {
    theme = theme === 'light' ? 'light' : 'dark';
    html.setAttribute('data-theme', theme);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'light' ? '#f7f0e4' : '#0a0806');
    store.set(TK, theme);
    syncButtons();
  }

  /* ---- the two controls, injected into the bar so the markup stays as it is ---- */
  var langBtn, themeBtn;
  function buildControls() {
    var nav = document.getElementById('nav');
    if (!nav || document.getElementById('langBtn')) return;
    var wrap = document.createElement('div');
    wrap.className = 'nav__tools';
    langBtn = document.createElement('button');
    langBtn.id = 'langBtn';
    langBtn.type = 'button';
    langBtn.className = 'nav__tool nav__tool--lang';
    langBtn.addEventListener('click', function () {
      setLang(html.lang === 'ar' ? 'en' : 'ar');
    });
    themeBtn = document.createElement('button');
    themeBtn.id = 'themeBtn';
    themeBtn.type = 'button';
    themeBtn.className = 'nav__tool nav__tool--theme';
    themeBtn.addEventListener('click', function () {
      setTheme(html.getAttribute('data-theme') === 'light' ? 'dark' : 'light');
    });
    wrap.appendChild(langBtn);
    wrap.appendChild(themeBtn);
    var burger = document.getElementById('navBurger');
    if (burger && burger.parentNode) burger.parentNode.insertBefore(wrap, burger);
    else nav.appendChild(wrap);
  }

  function syncButtons() {
    if (langBtn) {
      var ar = html.lang === 'ar';
      langBtn.innerHTML = '<span class="nav__tool-glyph">' + (ar ? 'EN' : 'ع') + '</span>';
      langBtn.setAttribute('aria-label', ar ? 'Switch to English' : 'التبديل إلى العربية');
      langBtn.setAttribute('title', ar ? 'English' : 'العربية');
    }
    if (themeBtn) {
      var light = html.getAttribute('data-theme') === 'light';
      themeBtn.innerHTML = '<span class="nav__tool-glyph">' + (light ? '\u263E' : '\u2600') + '</span>';
      themeBtn.setAttribute('aria-label', light ? 'Switch to dark mode' : 'Switch to light mode');
      themeBtn.setAttribute('title', light ? 'Dark' : 'Light');
    }
  }

  snapshotSplits();
  buildControls();
  setLang(store.get(LK) || 'en');
  setTheme(store.get(TK) || 'dark');
  window.__setLang = setLang;
  window.__setTheme = setTheme;
})();
