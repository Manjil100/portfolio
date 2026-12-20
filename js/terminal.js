/* terminal.js: a small fake shell for the portfolio.
 * Commands are plain functions in COMMANDS; content comes from data.js. */
(function () {
  'use strict';

  const D = window.PORTFOLIO;
  const $ = (s, el = document) => el.querySelector(s);
  const out = $('#output');
  const screen = $('#screen');
  const input = $('#cmd');
  const form = $('#prompt-form');
  const desk = $('#desk');
  const plain = $('#plain');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;

  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const sleep = (ms) => new Promise((r) => setTimeout(r, reduced ? 0 : ms));
  const short = (url) => url.replace(/^https?:\/\//, '').replace(/\/$/, '');

  /* ---------- storage (can be unavailable in private modes) ---------- */
  const store = {
    get(k) {
      try { return localStorage.getItem(k); } catch { return null; }
    },
    set(k, v) {
      try { localStorage.setItem(k, v); } catch { /* ignore */ }
    },
  };

  /* ---------- output helpers ---------- */
  function add(html, cls = 'ln') {
    const el = document.createElement('div');
    el.className = cls;
    el.innerHTML = html;
    out.appendChild(el);
    return el;
  }
  const scrollDown = () => (screen.scrollTop = screen.scrollHeight);
  const ext = (url, label, cls = '') => `<a href="${esc(url)}" target="_blank" rel="noopener" class="${cls}">${esc(label)}</a>`;
  const run = (cmd, label = cmd) => `<button type="button" class="cmd-link" data-run="${esc(cmd)}">${esc(label)}</button>`;
  const promptHtml = `<span class="p-user">${D.handle}</span><span class="p-at">@</span><span class="p-host">${D.host}</span><span class="p-path">:~</span><span class="p-dollar">$</span>`;

  /* ---------- themes ---------- */
  const THEMES = ['night', 'amber', 'paper'];
  function applyTheme(name) {
    document.body.classList.remove(...THEMES.map((t) => `theme-${t}`));
    document.body.classList.add(`theme-${name}`);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = getComputedStyle(document.body).getPropertyValue('--desk').trim() || '#0b0f14';
    store.set('theme', name);
  }
  const savedTheme = store.get('theme');
  if (THEMES.includes(savedTheme)) applyTheme(savedTheme);

  /* ---------- the neofetch banner ---------- */
  const LOGO = [
    '███╗   ███╗██╗  ██╗',
    '████╗ ████║██║ ██╔╝',
    '██╔████╔██║█████╔╝ ',
    '██║╚██╔╝██║██╔═██╗ ',
    '██║ ╚═╝ ██║██║  ██╗',
    '╚═╝     ╚═╝╚═╝  ╚═╝',
  ].join('\n');

  function neofetch() {
    const info = [
      ['Name', esc(D.name)],
      ['Role', esc(D.role)],
      ['Location', esc(D.location)],
      ['Study', 'B. Applied IT @ Toi Ohomai, 2027'],
      ['Work', 'Tech repair @ Techlord, since 2023'],
      ['Status', '<span class="green">● Open to junior roles</span>'],
      ['Stack', 'React · Supabase · Python · Go'],
      ['Projects', `${D.projects.length} on GitHub · ${run('projects', 'see them')}`],
    ];
    const swatches = ['--red', '--amber', '--green', '--cyan', '--blue', '--violet', '--text', '--dim']
      .map((v) => `<i style="background:var(${v})"></i>`)
      .join('');
    add(
      `<div class="fetch">
        <pre aria-hidden="true">${LOGO}</pre>
        <div class="info">
          <span class="who">${D.handle}@${D.host}</span>
          <span class="rule">${'─'.repeat(15)}</span>
          ${info.map(([k, v]) => `<span class="fk">${k}</span><span class="fv">${v}</span>`).join('')}
          <span class="swatches" aria-hidden="true">${swatches}</span>
        </div>
      </div>`,
      'block'
    );
  }

  /* ---------- live GitHub data ----------
   * Read straight from the public GitHub REST API in the visitor's browser.
   * Unauthenticated calls are limited to 60 an hour per visitor, so answers
   * are cached for 10 minutes and a rate-limit reply is handled gracefully. */
  const GH_API = 'https://api.github.com';
  const GH_TTL = 10 * 60 * 1000;
  const ghCache = {};
  const session = {
    get(k) {
      try { return JSON.parse(sessionStorage.getItem(k)); } catch { return null; }
    },
    set(k, v) {
      try { sessionStorage.setItem(k, JSON.stringify(v)); } catch { /* ignore */ }
    },
  };

  async function gh(path) {
    const key = `gh:${path}`;
    const hit = ghCache[key] || session.get(key);
    if (hit && Date.now() - hit.t < GH_TTL) return hit.data;
    const res = await fetch(GH_API + path, { headers: { Accept: 'application/vnd.github+json' } });
    if (res.status === 403 || res.status === 429) {
      const err = new Error('rate limited');
      err.rateLimited = true;
      err.reset = Number(res.headers.get('x-ratelimit-reset')) * 1000 || 0;
      throw err;
    }
    if (!res.ok) throw new Error(`GitHub answered ${res.status}`);
    const data = await res.json();
    const entry = { t: Date.now(), data };
    ghCache[key] = entry;
    session.set(key, entry);
    return data;
  }

  const rtf = new Intl.RelativeTimeFormat('en-NZ', { numeric: 'auto' });
  function ago(iso) {
    const secs = (new Date(iso).getTime() - Date.now()) / 1000;
    const units = [['year', 31536000], ['month', 2592000], ['week', 604800], ['day', 86400], ['hour', 3600], ['minute', 60]];
    for (const [unit, size] of units) if (Math.abs(secs) >= size) return rtf.format(Math.round(secs / size), unit);
    return 'just now';
  }

  /** Public repos, most recently pushed first, without forks or the profile README repo. */
  async function recentRepos() {
    const repos = await gh(`/users/${D.githubUser}/repos?sort=pushed&per_page=20&type=owner`);
    return repos.filter((r) => !r.fork && r.name.toLowerCase() !== D.githubUser.toLowerCase());
  }

  /** A spinner line that removes itself when the work is done. */
  function spinner(label) {
    const el = add(`<span class="spin">⠋</span> ${label}`, 'ln dim');
    const frames = '⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏';
    let i = 0;
    const id = reduced ? null : setInterval(() => (el.firstChild.textContent = frames[(i = (i + 1) % frames.length)]), 80);
    scrollDown();
    return () => {
      clearInterval(id);
      el.remove();
    };
  }

  function ghError(err) {
    if (err.rateLimited) {
      const when = err.reset ? ` Try again ${ago(new Date(err.reset).toISOString())}.` : '';
      add(`<span class="amber">GitHub's free API limit is used up for now.</span>${when} Meanwhile: ${ext(D.github, short(D.github))}`, 'ln');
    } else {
      add(`<span class="red">Couldn't reach GitHub</span> <span class="dim">(${esc(err.message)})</span>. You can still visit ${ext(D.github, short(D.github))}`, 'ln');
    }
  }

  async function githubCommand(args) {
    if (/^(--)?open$/i.test((args || '').trim())) {
      const win = window.open(D.github, '_blank', 'noopener');
      add(win === null ? `Here you go: ${ext(D.github, short(D.github))}` : `Opening ${ext(D.github, short(D.github))} …`, 'ln');
      return;
    }
    const stop = spinner(`Fetching live data from github.com/${D.githubUser} …`);
    try {
      const [user, repos] = await Promise.all([gh(`/users/${D.githubUser}`), recentRepos()]);
      stop();
      add(`<span class="h">GitHub</span> <span class="dim">· live from api.github.com</span>`, 'ln');
      add(
        `<div class="rows">
          <span class="k">profile</span><span>${ext(user.html_url, short(user.html_url))}</span>
          <span class="k">public repos</span><span>${user.public_repos}</span>
          <span class="k">followers</span><span>${user.followers}</span>
          <span class="k">joined</span><span>${new Date(user.created_at).getFullYear()}</span>
        </div>`,
        'block'
      );
      add('<span class="h">Recently pushed</span>', 'ln');
      const list = repos
        .slice(0, 6)
        .map(
          (r) => `<div class="proj">
            <div class="proj-head">
              ${ext(r.html_url, r.name, 'repo-link')}
              ${r.language ? `<span class="violet">${esc(r.language)}</span>` : ''}
              ${r.stargazers_count ? `<span class="amber">★ ${r.stargazers_count}</span>` : ''}
              <span class="dim">· pushed ${ago(r.pushed_at)}</span>
            </div>
            ${r.description ? `<div class="dim">${esc(r.description)}</div>` : ''}
          </div>`
        )
        .join('');
      add(list, 'block');
      add(`<span class="dim">Next:</span> ${run('git log')} <span class="dim">for the latest commits ·</span> ${run('github open', 'open profile')}`, 'ln');
    } catch (err) {
      stop();
      ghError(err);
    }
  }

  async function gitLog() {
    const stop = spinner('Reading recent commits from GitHub …');
    try {
      const repos = (await recentRepos()).slice(0, 4);
      const lists = await Promise.all(
        repos.map((r) =>
          gh(`/repos/${D.githubUser}/${r.name}/commits?per_page=5`)
            .then((cs) =>
              cs.map((c) => ({
                repo: r.name,
                sha: c.sha.slice(0, 7),
                url: c.html_url,
                msg: c.commit.message.split('\n')[0],
                date: c.commit.author.date,
              }))
            )
            .catch(() => [])
        )
      );
      const commits = lists.flat().sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 10);
      stop();
      if (!commits.length) {
        add(`No public commits found. ${ext(D.github, short(D.github))}`, 'ln');
        return;
      }
      add(`<span class="h">git log</span> <span class="dim">· latest public commits, live from GitHub</span>`, 'ln');
      add(
        commits
          .map(
            (c) =>
              `<div class="commit"><a class="sha" href="${esc(c.url)}" target="_blank" rel="noopener">${c.sha}</a> <span class="cyan">(${esc(c.repo)})</span> ${esc(c.msg)} <span class="dim">· ${ago(c.date)}</span></div>`
          )
          .join(''),
        'block'
      );
    } catch (err) {
      stop();
      ghError(err);
    }
  }

  /* ---------- commands ---------- */
  function findProject(q) {
    const s = (q || '').trim().toLowerCase();
    if (!s) return null;
    return (
      D.projects.find((p) => p.id === s || p.name.toLowerCase() === s) ||
      D.projects.find((p) => p.id.startsWith(s) || p.name.toLowerCase().startsWith(s))
    );
  }

  const COMMANDS = {
    help: {
      desc: 'List the commands',
      fn() {
        const main = ['about', 'projects', 'project', 'github', 'git', 'skills', 'experience', 'education', 'contact', 'theme', 'clear', 'plain'];
        add('<span class="h">Commands</span>', 'ln');
        add(
          `<div class="rows">${main
            .map((c) => {
              const cmd = c === 'project' ? 'project subnetscope' : c === 'git' ? 'git log' : c;
              const label = c === 'git' ? 'git log' : c;
              return `<span class="k">${run(cmd, label)}</span><span>${COMMANDS[c].desc}</span>`;
            })
            .join('')}</div>`,
          'block'
        );
        add(
          `<span class="dim">Also try:</span> ${['neofetch', 'ls', 'whoami', 'history', 'date', 'git status', 'sudo hire manjil']
            .map((c) => run(c))
            .join('<span class="dim"> · </span>')}`,
          'ln'
        );
        add('<span class="dim">Tab completes a command. ↑ and ↓ scroll through what you typed.</span>', 'ln');
      },
    },

    about: {
      desc: 'Who I am',
      fn() {
        add('<span class="h">About</span>', 'ln');
        D.about.forEach((p) => add(esc(p), 'para'));
        add(`<span class="green">●</span> ${esc(D.status)}`, 'ln');
        add(`<span class="dim">Next:</span> ${run('projects')} <span class="dim">·</span> ${run('contact')}`, 'ln');
      },
    },

    projects: {
      desc: 'Things I have built',
      fn() {
        add(`<span class="h">Projects</span> <span class="dim">· ${D.projects.length} · tap a name for details</span>`, 'ln');
        const html = D.projects
          .map((p, i) => {
            const links = [p.live ? ext(p.live, 'live ↗', 'live') : '', ext(p.code, 'code ↗')].filter(Boolean).join('');
            return `<div class="proj">
              <div class="proj-head">
                <span class="proj-num">${String(i + 1).padStart(2, '0')}</span>
                ${run(`project ${p.id}`, p.name)}
                <span class="links">${links}</span>
              </div>
              <div class="dim">${esc(p.blurb)}</div>
            </div>`;
          })
          .join('');
        add(html, 'block');
      },
    },

    project: {
      desc: 'Details on one project, e.g. project tactile',
      fn(args) {
        const p = findProject(args);
        if (!args) {
          add(`Usage: project &lt;name&gt;, e.g. ${run('project tactile')}`, 'ln');
          return;
        }
        if (!p) {
          add(`<span class="red">No project called "${esc(args)}".</span> Try one of: ${D.projects.map((x) => run(`project ${x.id}`, x.id)).join(', ')}`, 'ln');
          return;
        }
        add(`<span class="h">${esc(p.name)}</span> <span class="dim">· ${esc(p.blurb)}</span>`, 'ln');
        add(esc(p.detail), 'para');
        add(`<span class="tags">${p.tags.map((t) => `#${esc(t.replace(/\s+/g, '-').toLowerCase())}`).join(' ')}</span>`, 'ln');
        const rows = [];
        if (p.live) rows.push(`<span class="k">live</span><span>${ext(p.live, short(p.live))}</span>`);
        rows.push(`<span class="k">code</span><span>${ext(p.code, short(p.code))}</span>`);
        add(`<div class="rows">${rows.join('')}</div>`, 'block');
        const i = D.projects.indexOf(p);
        const next = D.projects[(i + 1) % D.projects.length];
        add(`<span class="dim">Next:</span> ${run(`project ${next.id}`, next.name)} <span class="dim">·</span> ${run('projects', 'all projects')}`, 'ln');
      },
    },

    open: {
      desc: 'Open a project in a new tab, e.g. open subnetscope',
      hidden: true,
      fn(args) {
        const p = findProject(args);
        if (!p) {
          add(`Usage: open &lt;project&gt;, e.g. ${run('open subnetscope')}`, 'ln');
          return;
        }
        const url = p.live || p.code;
        const win = window.open(url, '_blank', 'noopener');
        add(win === null ? `Pop-up blocked. Here's the link: ${ext(url, short(url))}` : `Opening ${ext(url, short(url))} …`, 'ln');
      },
    },

    skills: {
      desc: 'What I work with',
      fn() {
        add('<span class="h">Skills</span>', 'ln');
        add(
          `<div class="rows">${D.skills
            .map(([k, items]) => `<span class="k">${esc(k)}</span><span>${items.map(esc).join('<span class="dim"> · </span>')}</span>`)
            .join('')}</div>`,
          'block'
        );
      },
    },

    experience: {
      desc: 'Where I work',
      fn() {
        add('<span class="h">Experience</span>', 'ln');
        D.experience.forEach(entry);
      },
    },

    education: {
      desc: 'What I study',
      fn() {
        add('<span class="h">Education</span>', 'ln');
        D.education.forEach(entry);
      },
    },

    contact: {
      desc: 'How to reach me',
      fn() {
        add('<span class="h">Contact</span>', 'ln');
        add(
          `<div class="rows">
            <span class="k">email</span><span><a href="mailto:${D.email}">${D.email}</a></span>
            <span class="k">github</span><span>${ext(D.github, short(D.github))}</span>
            <span class="k">based</span><span>${esc(D.location)}</span>
          </div>`,
          'block'
        );
        add(`<span class="green">●</span> ${esc(D.status)}`, 'ln');
      },
    },

    theme: {
      desc: 'Switch colours: night, amber, paper',
      fn(args) {
        const current = THEMES.find((t) => document.body.classList.contains(`theme-${t}`)) || 'night';
        let next = (args || '').trim().toLowerCase();
        if (next && !THEMES.includes(next)) {
          add(`<span class="red">Unknown theme "${esc(next)}".</span> Pick one: ${THEMES.map((t) => run(`theme ${t}`, t)).join(', ')}`, 'ln');
          return;
        }
        if (!next) next = THEMES[(THEMES.indexOf(current) + 1) % THEMES.length];
        applyTheme(next);
        add(`Theme set to <span class="green">${next}</span>. ${run('theme', 'Next theme')}`, 'ln');
      },
    },

    clear: {
      desc: 'Clear the screen',
      fn() {
        out.innerHTML = '';
      },
    },

    plain: {
      desc: 'Switch to a normal, non-terminal page',
      fn() {
        showPlain();
      },
    },

    neofetch: { hidden: true, fn: neofetch },

    ls: {
      hidden: true,
      fn() {
        const files = ['about.txt', 'projects/', 'skills.txt', 'experience.txt', 'education.txt', 'contact.txt'];
        add(files.map((f) => run(`cat ${f}`, f)).join('   '), 'ln');
      },
    },

    cat: {
      hidden: true,
      fn(args) {
        const name = (args || '').trim().replace(/\.txt$|\/$/g, '');
        if (['about', 'projects', 'skills', 'experience', 'education', 'contact'].includes(name)) COMMANDS[name].fn();
        else add(`cat: ${esc(args || '')}: No such file. Try ${run('ls')}.`, 'ln');
      },
    },

    cd: {
      hidden: true,
      fn(args) {
        if ((args || '').replace(/\/$/, '') === 'projects') COMMANDS.projects.fn();
        else add("You're already home. ~ is the only directory here.", 'ln');
      },
    },

    pwd: { hidden: true, fn: () => add(`/home/${D.handle}`, 'ln') },

    whoami: { hidden: true, fn: () => COMMANDS.about.fn() },

    history: {
      hidden: true,
      fn() {
        if (!hist.length) return add('<span class="dim">Nothing yet.</span>', 'ln');
        add(hist.map((h, i) => `<span class="dim">${String(i + 1).padStart(3)}</span>  ${esc(h)}`).join('\n'), 'ln');
      },
    },

    date: {
      hidden: true,
      fn() {
        const t = new Date().toLocaleString('en-NZ', { timeZone: 'Pacific/Auckland', dateStyle: 'full', timeStyle: 'short' });
        add(`${t} <span class="dim">(Tauranga time)</span>`, 'ln');
      },
    },

    echo: { hidden: true, fn: (args) => add(esc(args || ''), 'ln') },

    github: {
      desc: 'My latest repos, live from GitHub',
      fn: githubCommand,
    },

    commits: { hidden: true, fn: () => gitLog() },
    activity: { hidden: true, fn: () => gitLog() },

    git: {
      desc: 'Latest commits, live from GitHub',
      async fn(args) {
        const sub = (args || '').trim().toLowerCase();
        if (sub === 'log' || sub.startsWith('log ')) return gitLog();
        if (sub === 'status') return add('On branch main\nYour branch is up to date with \'origin/main\'.\n\nnothing to commit, working tree clean', 'ln');
        add(`Try ${run('git log')} to see my latest commits.`, 'ln');
      },
    },

    email: {
      hidden: true,
      fn() {
        add(`Write to me at <a href="mailto:${D.email}">${D.email}</a>`, 'ln');
      },
    },

    cv: {
      hidden: true,
      fn() {
        add(`I'll send my CV on request: <a href="mailto:${D.email}?subject=CV%20request">${D.email}</a>`, 'ln');
      },
    },

    sudo: {
      hidden: true,
      async fn(args) {
        if (/^hire(\s+manjil)?\s*$/i.test(args || '')) {
          add('[sudo] password for recruiter: ********', 'ln dim');
          await sleep(500);
          add('<span class="green">✓ Access granted.</span> Great choice.', 'ln');
          COMMANDS.contact.fn();
        } else {
          add(`recruiter is not in the sudoers file. This incident will be reported. <span class="dim">(Psst: try ${run('sudo hire manjil')})</span>`, 'ln');
        }
      },
    },

    rm: { hidden: true, fn: () => add('rm: permission denied. Nice try.', 'ln red') },

    exit: { hidden: true, fn: () => showPlain() },
  };

  // Friendly aliases.
  const ALIASES = { '?': 'help', man: 'help', work: 'experience', jobs: 'experience', study: 'education', school: 'education', resume: 'cv', mail: 'email', banner: 'neofetch', gui: 'plain', gh: 'github', hi: 'hello', hey: 'hello', kia: 'hello' };
  COMMANDS.hello = { hidden: true, fn: () => add(`Kia ora! Type ${run('help')} to get started.`, 'ln') };

  function entry(e) {
    add(
      `<div class="entry">
        <div><span class="b">${esc(e.title)}</span></div>
        <div class="dim">${esc(e.org)}${e.when ? ` · ${esc(e.when)}` : ''}</div>
        ${e.points.length ? `<ul class="list">${e.points.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>` : ''}
      </div>`,
      'block'
    );
  }

  /* ---------- running a command ---------- */
  const hist = [];
  let histPos = 0;
  let busy = false;

  function levenshtein(a, b) {
    const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
    for (let j = 1; j <= b.length; j++) dp[0][j] = j;
    for (let i = 1; i <= a.length; i++)
      for (let j = 1; j <= b.length; j++)
        dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return dp[a.length][b.length];
  }

  async function execute(raw) {
    const text = raw.trim();
    add(`${promptHtml} <span class="cmd-text">${esc(text)}</span>`, 'ln echo');
    if (!text) return scrollDown();
    if (hist[hist.length - 1] !== text) hist.push(text);
    histPos = hist.length;

    const [first, ...rest] = text.split(/\s+/);
    let name = first.toLowerCase();
    name = ALIASES[name] || name;
    const args = rest.join(' ');
    const cmd = COMMANDS[name];

    if (cmd) {
      busy = true;
      try {
        await cmd.fn(args);
      } finally {
        busy = false;
      }
    } else {
      const guess = Object.keys(COMMANDS)
        .map((c) => [c, levenshtein(name, c)])
        .sort((a, b) => a[1] - b[1])[0];
      const hint = guess && guess[1] <= 2 ? ` Did you mean ${run(guess[0])}?` : '';
      add(`<span class="red">command not found:</span> ${esc(first)}.${hint} Type ${run('help')} to see what I can do.`, 'ln');
    }
    scrollDown();
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (busy || input.readOnly) return;
    const v = input.value;
    input.value = '';
    execute(v);
  });

  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowUp') {
      if (!hist.length) return;
      e.preventDefault();
      histPos = Math.max(0, histPos - 1);
      input.value = hist[histPos];
      requestAnimationFrame(() => input.setSelectionRange(input.value.length, input.value.length));
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      histPos = Math.min(hist.length, histPos + 1);
      input.value = hist[histPos] || '';
    } else if (e.key === 'Tab') {
      e.preventDefault();
      complete();
    } else if (e.key === 'l' && e.ctrlKey) {
      e.preventDefault();
      out.innerHTML = '';
    }
  });

  /** Tab completion: commands first, then project names after project/open. */
  function complete() {
    const v = input.value;
    const m = v.match(/^(\s*)(project|open)\s+(\S*)$/i);
    let pool, prefix, partial;
    if (m) {
      pool = D.projects.map((p) => p.id);
      prefix = `${m[1]}${m[2]} `;
      partial = m[3].toLowerCase();
    } else if (!/\s/.test(v.trim())) {
      pool = Object.keys(COMMANDS).filter((c) => !COMMANDS[c].hidden || c.startsWith(v.trim()));
      prefix = '';
      partial = v.trim().toLowerCase();
    } else return;
    const hits = pool.filter((c) => c.startsWith(partial));
    if (hits.length === 1) input.value = `${prefix}${hits[0]} `;
    else if (hits.length > 1) {
      add(`${promptHtml} <span class="cmd-text">${esc(v)}</span>`, 'ln echo');
      add(hits.join('   '), 'ln dim');
      scrollDown();
    }
  }

  // Clickable commands: the chips under the terminal and links inside the output.
  document.addEventListener('click', (e) => {
    const chip = e.target.closest('[data-cmd], [data-run]');
    if (!chip || busy) return;
    const text = chip.dataset.cmd || chip.dataset.run;
    if (chip.dataset.cmd && document.activeElement === input && !finePointer) input.blur(); // don't pop the phone keyboard
    execute(text);
  });

  // Clicking empty terminal space focuses the prompt, like a real terminal.
  screen.addEventListener('click', (e) => {
    if (e.target.closest('a, button')) return;
    if (window.getSelection && String(window.getSelection())) return;
    input.focus({ preventScroll: true });
    scrollDown();
  });

  /* ---------- plain view ---------- */
  let plainBuilt = false;
  function buildPlain() {
    const projectCards = D.projects
      .map(
        (p) => `<article class="card">
          <h3>${esc(p.name)}</h3>
          <p>${esc(p.blurb)}</p>
          <span class="tagline">${p.tags.map(esc).join(' · ')}</span>
          <span class="links">${p.live ? `<a class="live" href="${p.live}" target="_blank" rel="noopener">Live ↗</a>` : ''}<a href="${p.code}" target="_blank" rel="noopener">Code ↗</a></span>
        </article>`
      )
      .join('');
    const timeline = (items) =>
      items
        .map(
          (e) => `<div class="item">
            <h3>${esc(e.title)}</h3>
            <div class="meta">${esc(e.org)}${e.when ? ` · ${esc(e.when)}` : ''}</div>
            ${e.points.length ? `<ul>${e.points.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
          </div>`
        )
        .join('');

    plain.innerHTML = `
      <div class="plain-top">
        <span class="mono">~/${D.handle}</span>
        <button type="button" class="btn" id="to-term">› Terminal view</button>
      </div>
      <header>
        <h1 tabindex="-1">${esc(D.name)}</h1>
        <p class="role">${esc(D.role)} · ${esc(D.location)}</p>
        <span class="badge">${esc(D.status)}</span>
        <div class="actions">
          <a class="btn primary" href="mailto:${D.email}">Email me</a>
          <a class="btn" href="${D.github}" target="_blank" rel="noopener">GitHub</a>
        </div>
      </header>
      <section><h2>About</h2>${D.about.map((p) => `<p>${esc(p)}</p>`).join('')}</section>
      <section><h2>Projects</h2><div class="cards">${projectCards}</div></section>
      <section id="gh-section"><h2>Latest on GitHub</h2><div class="gh-live" id="gh-live"><p class="muted-line">Loading from GitHub…</p></div></section>
      <section><h2>Experience</h2><div class="timeline">${timeline(D.experience)}</div></section>
      <section><h2>Education</h2><div class="timeline">${timeline(D.education)}</div></section>
      <section><h2>Skills</h2><div class="skillgrid">${D.skills
        .map(([k, items]) => `<div><h3>${esc(k)}</h3><p>${items.map(esc).join(' · ')}</p></div>`)
        .join('')}</div></section>
      <footer>Built by ${esc(D.name)} with plain HTML, CSS and JavaScript. <a href="${D.github}/portfolio" target="_blank" rel="noopener">Source on GitHub</a>.</footer>
    `;
    $('#to-term', plain).addEventListener('click', showTerminal);
    plainBuilt = true;
    loadPlainGithub();
  }

  async function loadPlainGithub() {
    const box = $('#gh-live', plain);
    try {
      const repos = (await recentRepos()).slice(0, 4);
      box.innerHTML = `<ul class="gh-list">${repos
        .map(
          (r) => `<li>
            <a href="${esc(r.html_url)}" target="_blank" rel="noopener">${esc(r.name)}</a>
            ${r.language ? `<span class="lang">${esc(r.language)}</span>` : ''}
            <span class="when">pushed ${ago(r.pushed_at)}</span>
            ${r.description ? `<p>${esc(r.description)}</p>` : ''}
          </li>`
        )
        .join('')}</ul>
        <p class="muted-line">Pulled live from the GitHub API. <a href="${D.github}" target="_blank" rel="noopener">See everything on GitHub ↗</a></p>`;
    } catch {
      $('#gh-section', plain).remove(); // no live data, so no empty section
    }
  }

  function showPlain() {
    if (!plainBuilt) buildPlain();
    desk.hidden = true;
    plain.hidden = false;
    history.replaceState(null, '', '#plain');
    window.scrollTo(0, 0);
    $('h1', plain).focus({ preventScroll: true });
  }

  function showTerminal() {
    plain.hidden = true;
    desk.hidden = false;
    history.replaceState(null, '', location.pathname + location.search);
    if (!booted) boot();
    else if (finePointer) input.focus({ preventScroll: true });
    scrollDown();
  }

  $('#to-plain').addEventListener('click', showPlain);
  $('#skip-plain').addEventListener('click', (e) => {
    e.preventDefault();
    showPlain();
  });

  /* ---------- boot ---------- */
  let booted = false;

  async function typeInto(text) {
    input.value = '';
    for (const ch of text) {
      input.value += ch;
      await sleep(55);
    }
    await sleep(160);
    input.value = '';
  }

  async function boot() {
    booted = true;
    input.readOnly = true;
    const lines = [
      'Booting portfolio.sh …',
      `Loading ${D.projects.length} projects … <span class="green">done</span>`,
      `Mounting /home/${D.handle} … <span class="green">done</span>`,
    ];
    for (const l of lines) {
      add(l, 'ln dim');
      await sleep(150);
    }
    await sleep(120);
    await typeInto('neofetch');
    add(`${promptHtml} <span class="cmd-text">neofetch</span>`, 'ln echo');
    neofetch();
    add(
      `Type ${run('help')} to see what I can do, or tap a command below. Prefer a normal page? ${run('plain', 'Switch to plain view')}.`,
      'ln'
    );
    input.readOnly = false;
    if (finePointer) input.focus({ preventScroll: true });
    scrollDown();
  }

  if (location.hash === '#plain' || new URLSearchParams(location.search).get('view') === 'plain') showPlain();
  else boot();
})();
