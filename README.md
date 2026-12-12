# Party Blitz 22

| Task | How |
|---|---|
| Run locally | `python3 -m http.server 8000`, open http://localhost:8000 |
| Deploy | Push to GitHub, then Settings → Pages → Deploy from a branch → `main` / root |
| Edit words | `data/words.csv` (`word,meaning`, one per line, lowercase) |
| Add a game | New file in `js/games/`, add its `<script>` tag in `index.html` before `engine.js` |

| Path | Content |
|---|---|
| `css/` | Styles |
| `js/core/` | Helpers, word bank, engine |
| `js/games/` | One game per file |
| `js/ui/` | Category filter, word loading |
