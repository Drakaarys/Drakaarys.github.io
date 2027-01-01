// Everything you are likely to edit lives here.
// Paste your Google Drive resume link between the quotes and the Resume links appear.
window.RESUME_URL = '';

// The stations, in the order the train meets them. x,y is roughly where each sits on the track.
window.STATIONS = [
  { id: 'shed',        name: 'Engine Shed',    x: 95,   y: 325, side: 'up', kind: 'shed',     tour: "The Engine Shed, where this engine was built: B.Tech CSE at IIITM, class of 2028." },
  { id: 'mercor',      name: 'Mercor',         x: 380,  y: 318, side: 'up', kind: 'desk',     tour: "Mercor. I grade LLM answers against rubrics, and write down why." },
  { id: 'villow',      name: 'villow AI',      x: 680,  y: 292, side: 'up', kind: 'tower',    tour: "villow AI, where I interned from August to December. Redis took task routing from 1.2 s to 350 ms." },
  { id: 'llm4s',       name: 'llm4s Junction', x: 990,  y: 318, side: 'up', kind: 'junction', tour: "llm4s Junction. 86 pull requests merged into an open-source Scala toolkit for agents." },
  { id: 'kubescape',   name: 'Kubescape',      x: 1240, y: 294, side: 'up', kind: 'scanner',  tour: "Kubescape, the Kubernetes security scanner. 26 pull requests merged: secrets masked, CVEs found under any name, RBAC read like Kubernetes reads it, Windows paths that resolve." },
  { id: 'adk',         name: 'Google ADK',     x: 1290, y: 682, side: 'up', kind: 'adk',      tour: "Google ADK. Two fixes landed on main: a file name Windows can't store now gets a clear error, not a crash, a 500 or a silent rename." },
  { id: 'trophy',      name: 'Trophy Halt',    x: 1075, y: 694, side: 'up', kind: 'trophy',   tour: "Trophy Halt: 2nd at VolHack, 4th at AI Builders, 6th at Smart India. LeetCode Knight, Codeforces Specialist." },
  { id: 'intervue',    name: 'InterVue',       x: 860,  y: 684, side: 'up', kind: 'booth',    tour: "InterVue. An AI that interviews you about your own resume. 500+ users so far." },
  { id: 'nova',        name: 'Nova',           x: 650,  y: 698, side: 'up', kind: 'stall',    tour: "Nova. Ask for breakfast for 2 under ₹300 and it fits the cart to your budget." },
  { id: 'paperplanes', name: 'PaperPlanes',    x: 430,  y: 684, side: 'up', kind: 'planes',   tour: "PaperPlanes. A research companion that follows claims across papers." },
  { id: 'terminus',    name: 'Say hi',         x: 160,  y: 696, side: 'up', kind: 'postbox',  tour: "End of the line. sharmanant06@gmail.com" },
];

// Kubescape pull requests merged Dec 16 to 30 2026, grouped by what they fixed.
window.KUBE = [
  { group: 'Secrets stay secret', prs: [
    { n: 6762, line: 'Passwords passed to sshpass ‑p, ldap* ‑w and sqlcmd or bcp ‑P are masked in what the scanner reports' },
    { n: 6765, line: 'Passwords in smbclient ‑U user%pass, net ads join and lftp ‑u user,pass are masked too' },
    { n: 6796, line: 'Env values and secrets of a reported PodTemplate are redacted' } ] },
  { group: 'A CVE is found under any of its names', prs: [
    { n: 6819, line: 'A CVE exception now applies when grype reports the match as a GHSA' },
    { n: 6817, line: 'The MCP server finds workloads by a CVE that grype reports under a GHSA' },
    { n: 6818, line: 'The MCP server finds cve_details by a related CVE, in any letter case' } ] },
  { group: 'Nothing skipped', prs: [
    { n: 6822, line: 'Alibaba ACK and Tencent TKE Kubernetes versions are recognized' },
    { n: 6931, line: 'Image scans now cover the images, pull secrets and platform of a PodTemplate' },
    { n: 7058, line: 'A policy exclusion drops an object only when its scope is proven, so no false passes' } ] },
  { group: 'Windows paths that resolve', prs: [
    { n: 6976, line: 'Scan inputs like \\dir\\app.yaml and D:app.yaml resolve as Windows opens them' },
    { n: 7000, line: 'A rooted ‑‑fleet‑report path resolves from the drive root, not the working directory' },
    { n: 6997, line: 'A ‑‑fleet‑report that differs from a per-context report only in case is rejected' },
    { n: 7086, line: 'The language server publishes diagnostics under the URI the editor opened' },
    { n: 7127, line: 'Every report format writes source paths with forward slashes, on Windows too' } ] },
  { group: 'RBAC read the way Kubernetes reads it', prs: [
    { n: 7150, line: 'The attack-scenario engine matches an empty resourceNames entry as the RBAC authorizer does' },
    { n: 7151, line: 'Blast-radius ranking in what_to_fix_first matches it the same way' },
    { n: 7566, line: 'Aggregated ClusterRoles are checked with the rules they collect' } ] },
  { group: 'Reports you can trust', prs: [
    { n: 7059, line: 'The same scan writes priority vectors in the same order, so reports diff cleanly' },
    { n: 7160, line: 'kubescape fix checks a Helm render against the resource as the scan cleaned it, so values files get written' },
    { n: 7698, line: 'One .nan or .inf in a manifest no longer hides every finding' },
    { n: 7389, line: 'A CVE matched at several locations is one entry in gitlab-sast image reports' },
    { n: 7380, line: 'Each Ingress host is reported once per Service' },
    { n: 7378, line: 'SARIF reports one edit as one fix, not one per changed region' } ] },
  { group: 'kubescape fix edits the right place', prs: [
    { n: 7376, line: 'Fixes apply to label and annotation keys written in brackets' },
    { n: 7377, line: 'It finds where a multiline scalar ends before inserting after it' },
    { n: 7379, line: 'A list manifest with a single item is skipped instead of failing' } ] },
];

// The three Kubescape pull requests shown first. The rest sit behind "Show more".
window.KUBE_TOP = [6796, 7150, 6819];

// Open pull requests, one wagon each on the siding.
window.REVIEW = [
  { repo: 'llm4s/llm4s', short: 'llm4s', n: 6, what: 'Scala toolkit for LLM apps and agents' },
  { repo: 'kubescape/kubescape', short: 'kubescape', n: 5, what: 'Kubernetes security scanner' },
  { repo: 'google/adk-python', short: 'adk', n: 6, what: "Google's Agent Development Kit" },
  { repo: 'volcano-sh/volcano', short: 'volcano', n: 3, what: 'batch scheduling on Kubernetes' },
  { repo: 'googleapis/google-cloud-python', short: 'gcloud-py', n: 3, what: "Google Cloud's Python client libraries" },
  { repo: 'anthropics/buffa', short: 'buffa', n: 2, what: "Anthropic's Rust Protocol Buffers library" },
  { repo: 'NVIDIA-NeMo/Speech', short: 'nemo', n: 2, what: "NVIDIA NeMo's speech AI toolkit" },
  { repo: 'vercel/ai', short: 'vercel-ai', n: 1, what: 'TypeScript toolkit for AI apps' },
];

// The six featured llm4s pull requests (all merged, Dec 2026).
window.PRS = [
  { n: 4022, issue: 4021, short: 'Deadlines that never overflow',
    line: '"No timeout" really waits, instead of ending at once',
    story: [
      'In Scala, the longest <code>FiniteDuration</code> is how a caller says "no timeout". Add it to <code>System.nanoTime</code> and the 64-bit number wraps around to a negative one.',
      'So the run queue and the SQLite busy retry compared <code>now &lt; deadline</code>, saw false, and stopped waiting at once. Two HTTP clients threw instead.',
      'I added one small <code>Deadlines</code> helper that caps a timeout at 36,500 days and compares nanoTime deadlines by subtraction, and moved every one of those sites onto it. Each new test fails on main.'
    ] },
  { n: 4026, issue: 4025, short: 'Time limits on docker CLI commands',
    line: 'A hung Docker daemon can no longer stop the JVM from exiting',
    story: [
      'The containerised workspace ran the <code>docker</code> CLI and waited for it with no time limit. If the Docker daemon hung, <code>stopContainer()</code>, <code>close()</code> and the shutdown hook waited forever, and so did the JVM\'s exit.',
      'Now every command except <code>docker run</code>, which may need to pull an image first, gets one minute. Past that the process is killed and the caller gets a <code>Failure(TimeoutException)</code>, which every caller already handled.'
    ] },
  { n: 3953, issue: 3948, short: 'Redact AWS and Azure key names',
    line: 'Cloud keys are masked in logs, like the token beside them',
    story: [
      'llm4s masks credentials in logs by their names. It masked a <code>Token</code>, but knew no cloud vendor\'s key names, so an AWS <code>SecretAccessKey</code> or an Azure <code>Ocp-Apim-Subscription-Key</code> was logged in full.',
      'I added the vendor suffixes. A bare <code>key</code> suffix stays out, so <code>idempotency_key</code> and <code>cache_key</code> stay readable, and <code>AccessKeyId</code> ends in id, so the identifier stays visible too.'
    ] },
  { n: 3957, issue: 3955, short: 'Fence documents in the reranker\'s prompt',
    line: 'A retrieved document can no longer give the scorer orders',
    story: [
      '<code>LLMReranker</code> pastes each retrieved document into its scoring prompt as raw text under a <code>Document N:</code> line. So a document could tell the scorer what to do, or forge another document\'s number.',
      'I fenced each document in a <code>&lt;document&gt;</code> block, kept the number outside the fence, and added a rule to the system prompt, the default or your own, saying the blocks are data.'
    ] },
  { n: 3912, issue: 3909, short: 'Cut prompt text on a code-point boundary',
    line: 'Cutting text never splits an emoji in half',
    story: [
      'The knowledge-graph tools shortened long text with a plain <code>take(n)</code>. Strings on the JVM, like in JavaScript, are UTF-16, and an emoji is two units. Cut between them and the model receives a broken half-character.',
      'All three places now share one <code>TextCut.prefix</code>, which steps back one unit rather than split a pair. The "N more chars" note now counts what was really cut. Try it on the right: this page runs on UTF-16 too.'
    ] },
  { n: 3867, issue: 3657, short: 'Offline cats-effect and Pekko samples',
    line: 'Two streaming samples you can run with no API key',
    story: [
      'The streaming samples for the cats-effect and Pekko bridges loaded the default provider, so you couldn\'t run either one without an API key.',
      'I added offline versions that stream a turn from llm4s-testkit\'s <code>ScriptedLLMClient</code>, printing each piece as it arrives and then the answer, with a spec for each. I also caught that a callback test passed with zero pieces, and made it check for at least one.'
    ] },
];
