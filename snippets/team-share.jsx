export const TeamShare = (props) => {
  const agents = [
    ["", props.all],
    ["amp-code", "Amp Code"],
    ["antigravity-cli", "Antigravity CLI"],
    ["claude-code", "Claude Code"],
    ["codex", "Codex"],
    ["cursor", "Cursor"],
    ["deepseek-harness", "DeepSeek Harness"],
    ["devin-cli", "Devin CLI"],
    ["factory-droid", "Factory Droid"],
    ["gemini-cli", "Gemini CLI"],
    ["github-copilot-cli", "GitHub Copilot CLI"],
    ["grok-build", "Grok Build"],
    ["hermes-agent", "Hermes Agent"],
    ["kimi-code", "Kimi Code"],
    ["mistral-vibe", "Mistral Vibe"],
    ["oh-my-pi", "Oh My Pi"],
    ["openclaw", "OpenClaw"],
    ["opencode", "OpenCode"],
    ["pi", "Pi"],
    ["qwen-code", "Qwen Code"],
    ["vscode", "VS Code"],
  ];
  const [agent, setAgent] = useState(agents[0]);
  const [notice, setNotice] = useState("");
  const docs = "https://ccsafetynet.com/docs" + (props.lang === "en" ? "" : "/" + props.lang);
  const guide = docs + "/installation" + (agent[0] ? "/" + agent[0] : "");
  const message = [
    props.intro,
    props.install + " · " + agent[1] + "\n" + guide + "?via=team",
    props.verify + "\n" + docs + "/quickstart#verify-agent",
    props.team + "\n" + docs + "/guides/team-setup",
  ].join("\n\n");

  function copy() {
    if (!navigator.clipboard) return setNotice(props.denied);
    navigator.clipboard.writeText(message).then(
      () => {
        setNotice(props.copied);
        navigator.sendBeacon("/go/activity?event=team-copy&from=docs&lang=" + props.lang);
      },
      () => setNotice(props.denied),
    );
  }

  return (
    <div className="cc-team-share">
      <div className="cc-team-actions">
        <label>
          {props.agent}
          <select
            value={agent[0]}
            onChange={(event) => {
              setAgent(agents[event.target.selectedIndex]);
              setNotice("");
            }}
          >
            {agents.map(([slug, name]) => <option key={slug} value={slug}>{name}</option>)}
          </select>
        </label>
        <button type="button" onClick={copy}>{props.copy}</button>
      </div>
      <output>{notice}</output>
      <details open={notice === props.denied}>
        <summary>{props.preview}</summary>
        <span className="cc-team-message">{message}</span>
      </details>
    </div>
  );
};
