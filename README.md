# Manjil Khatiwada — portfolio

My personal site, built as a terminal you can actually type into. Recruiters who'd rather not type can tap the command buttons or switch to a normal page with one click.

**Live:** [manjilkhatiwada.vercel.app](https://manjilkhatiwada.vercel.app) · plain view: [manjilkhatiwada.vercel.app/#plain](https://manjilkhatiwada.vercel.app/#plain)

![Terminal view](docs/terminal.jpg)

## Try these

| Command | What it shows |
|---|---|
| `help` | Every command |
| `about` | Who I am |
| `projects` | Everything I've built, with live and code links |
| `project tactile` | Details on one project |
| `github` | My profile and most recently pushed repos, **live from the GitHub API** |
| `git log` | My latest commits across recent repos, **live** |
| `skills`, `experience`, `education`, `contact` | The rest of the CV |
| `theme` | Cycles the colours: night, amber and paper (light) |
| `plain` | Switches to a regular page |

There are a few hidden ones too (`ls`, `cat`, `history`, `date`, and one for recruiters: `sudo hire manjil`).

## Features

- **Tab completion** for commands and project names, **↑ / ↓ history**, and `Ctrl+L` to clear
- **"Did you mean…?"** suggestions for typos, using Levenshtein distance
- **Tap-friendly:** command buttons under the terminal, and every name in the output is clickable, so it works on a phone without the keyboard
- **Plain view** at [`/#plain`](https://manjilkhatiwada.vercel.app/#plain) for anyone who just wants a normal page, plus screen-reader users and search engines
- **Live GitHub data:** `github` and `git log` call the GitHub REST API from the browser, so the portfolio never goes out of date. Responses are cached for 10 minutes to stay inside GitHub's 60-requests-an-hour limit, and running out of requests gets a friendly message instead of an error. The plain view shows the same live "Latest on GitHub" list.
- Three colour themes, remembered between visits
- Respects Reduce Motion

![Plain view](docs/plain.jpg)

## How it's built

Plain HTML, CSS and JavaScript, with no framework and no build step.

```
index.html        page shell and the terminal window
css/style.css     themes (CSS custom properties), terminal and plain-view layout
js/data.js        all the content: about, projects, skills, experience
js/terminal.js    the shell: command table, parsing, history, tab completion, GitHub API calls, both views
```

The content lives in `data.js` and nowhere else, so the terminal and the plain view can never disagree. Adding a project is one new object in that file.

## Run locally

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

## Contact

khatiwadamanjil51@gmail.com · [github.com/Manjil100](https://github.com/Manjil100)
