/* =========================================================
   "Ask Nowshad's AI" — chat assistant for the website

   TWO MODES
   1. Offline (default, free): answers common questions from the
      knowledge base below. Works on GitHub Pages with no setup.
   2. Real AI (Claude): set CHATBOT_API_URL to your Cloudflare
      Worker URL (see chatbot-worker/README). If the AI is ever
      unreachable, the bot falls back to offline answers.

   To install on a page, add before </body>:
     <script src="chatbot.js"></script>          (home page)
     <script src="../chatbot.js"></script>       (blog pages)
   ========================================================= */
(function () {
  var CHATBOT_API_URL = '';   // e.g. 'https://nowshad-chat.YOURNAME.workers.dev'
  var EMAIL = 'pdnowshadahamed@gmail.com';
  var ROOT = /\/blog\//.test(location.pathname) ? '../' : '';

  /* ---------------- Offline knowledge base ----------------
     Each entry: keywords (lower-case) → answer (HTML allowed).
     Edit or add entries freely. */
  var KB = [
    { k: ['hi', 'hello', 'hey', 'salam', 'assalamu', 'hola', 'good morning', 'good evening'],
      a: 'Hello! 👋 I\'m Nowshad\'s AI assistant. Ask me about his research, publications, education, experience or how to contact him.' },
    { k: ['who', 'about', 'introduce', 'yourself', 'summary', 'overview', 'tell me about'],
      a: 'Nowshad Ahamed is an aspiring PhD researcher in <b>trustworthy and explainable AI</b>, with a focus on well-calibrated vision-language models and medical imaging. He has a peer-reviewed paper at IDAA 2025 (Springer Nature), a machine-learning master\'s thesis from Jahangirnagar University, and does research at ELITE Research Lab LLC. He also has 7+ years of industry experience in data analytics and IT systems.' },
    { k: ['research', 'interest', 'focus', 'area', 'topic', 'work on', 'working on'],
      a: 'His research interests: <b>Trustworthy &amp; Explainable AI</b>, <b>vision-language &amp; multimodal models</b>, <b>confidence calibration</b>, computer vision &amp; medical imaging, NLP/LLMs &amp; AI agents, and AI safety. His central question is how to make models that know when they might be wrong and can explain why. <a href="' + ROOT + '#research">Read the research statement →</a>' },
    { k: ['publication', 'paper', 'publish', 'journal', 'conference', 'idaa', 'springer', 'helmet', 'doi', 'citation', 'bibtex'],
      a: 'Publications:<br>1. <b>Real-Time Motorbike Helmet Detection System Using a Hybrid Deep Learning Model</b>, IDAA 2025, Atlantis Press (Springer Nature), pp. 581–592. <a href="https://doi.org/10.2991/978-94-6239-664-7_40" target="_blank" rel="noopener">DOI</a><br>2. <b>Skill-Conf: Operation-Level Self-Awareness and Confidence Calibration in Vision-Language Models</b>, manuscript in preparation (2026).' },
    { k: ['skill-conf', 'skillconf', 'calibration', 'vlm', 'vision-language', 'confidence', 'elite', 'current research', 'ongoing'],
      a: 'At <b>ELITE Research Lab LLC</b> (New York, remote; since Sep 2026) Nowshad co-authors <b>Skill-Conf</b>, a study of whether vision-language models can judge their own competence for each kind of operation, and how to calibrate their confidence per skill. The manuscript is in preparation.' },
    { k: ['education', 'degree', 'master', 'bachelor', 'bsc', 'b.sc', 'university', 'gpa', 'cgpa', 'jahangirnagar', 'ustc', 'study', 'studied'],
      a: '🎓 <b>Master\'s in Information Technology</b>, IIT, Jahangirnagar University (2026), CGPA 3.35/4.00. Thesis: License Plate Detection and Recognition Using Machine Learning Models.<br>🎓 <b>B.Sc. in Computer Science &amp; Engineering</b>, University of Science and Technology Chittagong (2019), CGPA 2.74/4.00.' },
    { k: ['thesis', 'license plate', 'licence plate', 'anpr', 'ocr'],
      a: 'His master\'s thesis is <b>License Plate Detection and Recognition Using Machine Learning Models</b> (Jahangirnagar University, 2026), supervised by Prof. K M Akkas Ali.' },
    { k: ['experience', 'job', 'work', 'career', 'employ', 'company', 'position', 'role', 'staff america', 'data analyst', 'industry'],
      a: '💼 <b>Country Director – IT Systems &amp; Data Specialist</b>, Staff America (Asia office of Rahma Home Care Agency, Texas), Oct 2026 – present<br>💼 <b>Data Analyst</b>, BMS Rope Company Ltd, Jun 2022 – Sep 2026<br>💼 <b>IT Support Engineer</b>, BKY Jute Mills Ltd, Nov 2019 – May 2022<br>That adds up to 7+ years in data and IT, including healthcare data operations and HIPAA compliance.' },
    { k: ['skill', 'python', 'pytorch', 'tensorflow', 'tool', 'language', 'programming', 'tech stack', 'opencv', 'sql'],
      a: 'Technical skills: <b>Python</b>, C, Java (basic) · <b>PyTorch</b>, TensorFlow, scikit-learn, OpenCV · Pandas, NumPy, Matplotlib, Power BI, Tableau · MySQL, SQL Server, PostgreSQL · Git, Jupyter, LaTeX · Linux and networking (CCNA, RHCE training).' },
    { k: ['project', 'built', 'build', 'portfolio', 'github'],
      a: 'Main projects: Skill-Conf (VLM calibration research), real-time helmet detection (published), license plate detection &amp; recognition (thesis), a web-based Home Care Management System (healthcare IT), and a Digital Library Management System (B.Sc.). <a href="' + ROOT + '#projects">See projects →</a>' },
    { k: ['phd', 'supervisor', 'professor', 'position', 'opportunit', 'admission', 'collaborat', 'hire', 'available', 'open to', 'ra ', 'research assistant'],
      a: 'Yes, Nowshad is <b>actively seeking a PhD position</b> in trustworthy AI, multimodal learning and medical imaging. He is also open to research collaborations and remote research-assistant roles. He can share his CV, a research proposal and writing samples. 📧 <a href="mailto:' + EMAIL + '?subject=PhD%20%2F%20Research%20Opportunity">' + EMAIL + '</a>' },
    { k: ['cv', 'resume', 'résumé', 'download'],
      a: 'You can download his CV here: <a href="' + ROOT + 'CV_Nowshad_Ahamed.pdf" download>CV_Nowshad_Ahamed.pdf</a>' },
    { k: ['contact', 'email', 'mail', 'phone', 'whatsapp', 'reach', 'number', 'call', 'linkedin', 'connect'],
      a: '📧 <a href="mailto:' + EMAIL + '">' + EMAIL + '</a><br>📱 +88 01833-421250 (<a href="https://wa.me/8801833421250" target="_blank" rel="noopener">WhatsApp</a>)<br>🔗 <a href="https://www.linkedin.com/in/nowshad-ahamed/" target="_blank" rel="noopener">LinkedIn</a> · <a href="https://scholar.google.com/citations?user=TbCUtlQAAAAJ&hl=en" target="_blank" rel="noopener">Google Scholar</a> · <a href="https://orcid.org/0009-0006-2851-7396" target="_blank" rel="noopener">ORCID</a>' },
    { k: ['where', 'location', 'live', 'based', 'country', 'bangladesh', 'sylhet', 'chattogram'],
      a: 'Nowshad is based in <b>Bangladesh</b> and is open to relocating for a PhD.' },
    { k: ['certif', 'ccna', 'rhce', 'course', 'training'],
      a: 'Training &amp; certifications (2021): Cisco Certified Network Associate (CCNA), Red Hat Certified Engineer (RHCE), and Introduction to Java and OOP (University of Pennsylvania, Coursera).' },
    { k: ['social', 'volunteer', 'community', 'icsc', 'ambassador', 'leadership', 'club'],
      a: 'Community work: <b>Ambassador</b> of the International Computer Science Competition (ICSC, since Jul 2026); Convener of the FSET Cultural &amp; Sports Club at USTC (2017–2019); organizer of an inter-faculty sports tournament and the annual study tour. <a href="' + ROOT + '#social-work">More →</a>' },
    { k: ['blog', 'article', 'post', 'writing', 'notes'],
      a: 'He writes short research notes on calibration, explainable AI and his path into research. <a href="' + ROOT + 'blog/">Read the blog →</a>' },
    { k: ['reference', 'referee', 'recommend'],
      a: 'References: Prof. K M Akkas Ali (Jahangirnagar University, thesis supervisor), Prof. Dr. Kazy Noor-E-Alam Siddiquee (MIST, B.Sc. project supervisor) and Md. Kishor Morol (CEO, ELITE Research Lab LLC, research mentor). Contact details are in the <a href="' + ROOT + '#references">References</a> section.' },
    { k: ['thank', 'thanks', 'bye', 'great', 'ok', 'okay', 'cool'],
      a: 'You\'re welcome! 😊 If you\'d like to talk to Nowshad directly, email <a href="mailto:' + EMAIL + '">' + EMAIL + '</a>.' }
  ];
  var FALLBACK = 'I\'m not sure about that one. For anything I can\'t answer, please email Nowshad directly at <a href="mailto:' + EMAIL + '">' + EMAIL + '</a>. You can also ask me about his research, publications, education, experience, skills or PhD plans.';
  var SUGGESTIONS = ['Research interests', 'Publications', 'Is he looking for a PhD?', 'Education', 'How to contact him?'];

  function localAnswer(q) {
    var t = q.toLowerCase();
    var best = null, bestScore = 0;
    KB.forEach(function (e) {
      var s = 0;
      e.k.forEach(function (w) {
        // match at the start of a word ("publication" also matches "publications")
        // short words ("hi", "cv", "ok") must match as a whole word
        var esc = w.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        var re = new RegExp('(^|[^a-z])' + esc + (w.trim().length <= 4 ? '($|[^a-z])' : ''));
        if (re.test(t)) s += w.length > 4 ? 2 : 1;
      });
      if (s > bestScore) { bestScore = s; best = e; }
    });
    return best ? best.a : FALLBACK;
  }

  /* ---------------- Styles ---------------- */
  var css = document.createElement('style');
  css.textContent = [
    '.nc-fab{position:fixed;right:18px;bottom:70px;z-index:150;display:flex;align-items:center;gap:8px;padding:12px 16px;border-radius:28px;border:1px solid #C7A45C;background:#12161C;color:#EDEAE1;font:500 14px "IBM Plex Sans",system-ui,sans-serif;cursor:pointer;box-shadow:0 8px 24px rgba(0,0,0,.25);transition:transform .15s ease;}',
    '.nc-fab:hover{transform:translateY(-2px);}',
    '.nc-fab .nc-dot{width:8px;height:8px;border-radius:50%;background:#3E9B5B;}',
    '.nc-panel{position:fixed;right:18px;bottom:70px;z-index:160;width:min(380px,calc(100vw - 24px));height:min(560px,calc(100vh - 100px));display:none;flex-direction:column;background:var(--paper-2,#F6F4EE);color:var(--ink,#1E242C);border:1px solid #C7A45C;box-shadow:0 18px 48px rgba(0,0,0,.3);font:14px/1.55 "IBM Plex Sans",system-ui,sans-serif;}',
    '.nc-panel.open{display:flex;}',
    '.nc-head{display:flex;align-items:center;gap:10px;padding:12px 14px;background:#12161C;color:#EDEAE1;border-bottom:1px solid rgba(199,164,92,.35);}',
    '.nc-head .nc-av{width:32px;height:32px;border-radius:50%;border:1px solid #C7A45C;color:#C7A45C;display:flex;align-items:center;justify-content:center;font:13px "Newsreader",Georgia,serif;flex:none;}',
    '.nc-head b{display:block;font-weight:500;font-size:14px;}',
    '.nc-head small{color:#9CA6AE;font-size:11.5px;}',
    '.nc-head button{margin-left:auto;background:none;border:none;color:#9CA6AE;font-size:22px;cursor:pointer;line-height:1;padding:2px 6px;}',
    '.nc-head button:hover{color:#EDEAE1;}',
    '.nc-body{flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:10px;}',
    '.nc-msg{max-width:88%;padding:9px 12px;border-radius:12px;word-wrap:break-word;}',
    '.nc-msg a{color:var(--accent,#2D5D8B);}',
    '.nc-bot{align-self:flex-start;background:var(--paper,#EDEAE1);border:1px solid var(--rule,#C9C1AE);border-bottom-left-radius:3px;}',
    '.nc-user{align-self:flex-end;background:#2D5D8B;color:#fff;border-bottom-right-radius:3px;}',
    '.nc-typing{align-self:flex-start;color:var(--ink-soft,#565F6B);font-style:italic;font-size:13px;}',
    '.nc-sugg{display:flex;flex-wrap:wrap;gap:6px;padding:0 14px 10px;}',
    '.nc-sugg button{font:12.5px "IBM Plex Sans",system-ui,sans-serif;padding:5px 10px;border-radius:14px;border:1px solid var(--rule,#C9C1AE);background:transparent;color:var(--ink,#1E242C);cursor:pointer;}',
    '.nc-sugg button:hover{border-color:#2D5D8B;color:#2D5D8B;}',
    '.nc-form{display:flex;gap:8px;padding:10px;border-top:1px solid var(--rule,#C9C1AE);}',
    '.nc-form input{flex:1;min-width:0;padding:10px 12px;border:1px solid var(--rule,#C9C1AE);background:var(--paper,#EDEAE1);color:var(--ink,#1E242C);font:14px "IBM Plex Sans",system-ui,sans-serif;border-radius:2px;}',
    '.nc-form input:focus{outline:2px solid #C7A45C;outline-offset:0;}',
    '.nc-form button{padding:0 14px;border:none;background:#12161C;color:#C7A45C;font:500 14px "IBM Plex Sans",system-ui,sans-serif;cursor:pointer;border-radius:2px;}',
    '.nc-note{font-size:11px;color:var(--ink-soft,#565F6B);text-align:center;padding:0 10px 8px;}',
    '@media (max-width:480px){.nc-fab .nc-label{display:none;}.nc-fab{padding:13px;}.nc-panel{right:12px;bottom:12px;height:calc(100vh - 90px);}}',
    '@media print{.nc-fab,.nc-panel{display:none!important;}}'
  ].join('');
  document.head.appendChild(css);

  /* ---------------- UI ---------------- */
  var fab = document.createElement('button');
  fab.type = 'button';
  fab.className = 'nc-fab';
  fab.setAttribute('aria-label', 'Open chat assistant');
  fab.innerHTML = '<span aria-hidden="true">💬</span><span class="nc-label">Ask me anything</span><span class="nc-dot" aria-hidden="true"></span>';

  var panel = document.createElement('div');
  panel.className = 'nc-panel';
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', 'Chat with Nowshad\'s AI assistant');
  panel.innerHTML =
    '<div class="nc-head"><span class="nc-av" aria-hidden="true">NA</span><div><b>Nowshad\'s AI Assistant</b><small>Usually answers instantly</small></div><button type="button" aria-label="Close chat">&times;</button></div>' +
    '<div class="nc-body" aria-live="polite"></div>' +
    '<div class="nc-sugg"></div>' +
    '<form class="nc-form"><input type="text" maxlength="500" placeholder="Ask about research, PhD plans, CV…" aria-label="Your message"><button type="submit">Send</button></form>' +
    '<div class="nc-note">AI assistant: answers may be imperfect. For anything important, email Nowshad.</div>';

  var body = panel.querySelector('.nc-body');
  var input = panel.querySelector('input');
  var sugg = panel.querySelector('.nc-sugg');
  var history = [];   // [{role, content}] sent to the AI
  var busy = false;

  function add(html, who) {
    var d = document.createElement('div');
    d.className = 'nc-msg ' + (who === 'user' ? 'nc-user' : 'nc-bot');
    if (who === 'user') d.textContent = html; else d.innerHTML = html;
    body.appendChild(d);
    body.scrollTop = body.scrollHeight;
    return d;
  }
  // Escape AI text, then turn URLs/emails and **bold** into safe markup
  function formatAI(t) {
    var s = t.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; });
    s = s.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
    s = s.replace(/(https?:\/\/[^\s<)]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>');
    s = s.replace(/([\w.+-]+@[\w-]+\.[\w.]+)/g, '<a href="mailto:$1">$1</a>');
    return s.replace(/\n/g, '<br>');
  }

  function ask(q) {
    q = (q || '').trim();
    if (!q || busy) return;
    add(q, 'user');
    sugg.style.display = 'none';
    input.value = '';
    if (!CHATBOT_API_URL) { setTimeout(function () { add(localAnswer(q), 'bot'); }, 250); return; }

    busy = true;
    var typing = document.createElement('div');
    typing.className = 'nc-typing';
    typing.textContent = 'Typing…';
    body.appendChild(typing);
    body.scrollTop = body.scrollHeight;
    history.push({ role: 'user', content: q });

    fetch(CHATBOT_API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: history.slice(-10) })
    })
      .then(function (r) { return r.ok ? r.json() : Promise.reject(r.status); })
      .then(function (d) {
        if (!d.reply) throw new Error('empty');
        history.push({ role: 'assistant', content: d.reply });
        typing.remove();
        add(formatAI(d.reply), 'bot');
      })
      .catch(function () {
        history.pop();   // keep history consistent
        typing.remove();
        add(localAnswer(q), 'bot');
      })
      .then(function () { busy = false; });
  }

  SUGGESTIONS.forEach(function (s) {
    var b = document.createElement('button');
    b.type = 'button'; b.textContent = s;
    b.onclick = function () { ask(s); };
    sugg.appendChild(b);
  });
  panel.querySelector('form').addEventListener('submit', function (e) { e.preventDefault(); ask(input.value); });
  function open() {
    panel.classList.add('open'); fab.style.display = 'none';
    if (!body.children.length) add('Hi! 👋 I\'m Nowshad\'s AI assistant. Ask me about his research, publications, education, experience, or PhD plans.', 'bot');
    setTimeout(function () { input.focus(); }, 50);
  }
  function close() { panel.classList.remove('open'); fab.style.display = ''; }
  fab.addEventListener('click', open);
  panel.querySelector('.nc-head button').addEventListener('click', close);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && panel.classList.contains('open')) close(); });

  function mount() { document.body.appendChild(fab); document.body.appendChild(panel); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
