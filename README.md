# Anant Sharma

My portfolio, drawn as a night railway: https://drakaarys.github.io/

Click a station on the map and the train rides there and opens its ticket. Or scroll down to the timetable. Each station has its own link too, like https://drakaarys.github.io/#kubescape.

## Open source

114 pull requests merged so far, and 28 more in review:

- **86 into [llm4s](https://github.com/llm4s/llm4s/pulls?q=is%3Apr+is%3Amerged+author%3ADrakaarys)**, an open-source Scala toolkit for LLM apps and agents
- **26 into [Kubescape](https://github.com/kubescape/kubescape/pulls?q=is%3Apr+is%3Amerged+author%3ADrakaarys)**, a CNCF security scanner for Kubernetes
- **2 into [Google ADK](https://github.com/google/adk-python)**, Google's Agent Development Kit
- **In review:** llm4s, Google ADK, Kubescape, Volcano, Google Cloud Python, Anthropic buffa, NVIDIA NeMo and Vercel AI SDK

## Editing

- `data.js` holds what you're most likely to change:
  - `STATIONS`: the stations and the tour lines
  - `PRS`: the six featured llm4s pull requests
  - `KUBE`: every merged Kubescape pull request, grouped
  - `KUBE_TOP`: the three Kubescape pull requests shown first; the rest sit behind "Show more"
  - `REVIEW`: open pull requests, one wagon each on the siding
  - `RESUME_URL`: paste a resume link to show the Resume buttons
- Merged counts written as text live in `index.html` and in the station signs in `map.js`.
- `map.js` draws the map and the train, `scenes.js` runs the demos inside each ticket, and `tt.js` runs the scrolling timetable.
- After changing a `.js` or `.css` file, change the `?v=` tag on its link in `index.html`, so browsers load the new version instead of a cached one.
- Plain static files, served as-is by GitHub Pages. Hand-drawn lines by [rough.js](https://roughjs.com) (MIT).
