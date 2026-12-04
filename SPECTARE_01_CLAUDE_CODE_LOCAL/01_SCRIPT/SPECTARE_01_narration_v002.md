# SPECTARE 01: Run Claude Code on your own PC
Narration v002 (English). No video, no visuals yet. Timing estimates at about 130 words per minute.

Changes from v001: install details checked against the official docs (code.claude.com/docs/en/setup, read 2026-12-04). Added account requirement, CMD and WinGet options, system requirements, `claude doctor`.

Working title: "Run Claude Code locally on your PC"
Target length: about 6:30.

---

## 1. Hook (0:00–0:25)

[NARRATOR]
"Claude Code can do a lot of work for you, from writing scripts to driving Blender. But where it runs decides where your files live and how much setup you need. In this video I install Claude Code on a Windows PC, step by step, so it runs on your own machine."

## 2. What you need (0:25–1:20)

[NARRATOR]
"First, the account. Claude Code needs a paid plan: Pro, Max, Team, Enterprise, or a Console account. The free plan does not include it.

Second, the PC. Windows 10 version 1809 or newer, at least four gigabytes of RAM, and an internet connection. You don't need administrator rights.

Third, and optional: Git for Windows. It gives Claude Code a Bash shell to run commands in. Without it, Claude Code uses PowerShell instead. I recommend installing it, because most guides and examples you'll find assume Bash."

## 3. Install (1:20–2:40)

[NARRATOR]
"Open PowerShell and paste the install command from the official docs. Don't worry if nothing seems to happen for a while. The installer shows no progress while it downloads.

If you're in the Command Prompt instead of PowerShell, there's a separate command for that. And if you see an error saying the command isn't recognized, you're most likely in the wrong one of the two.

If you prefer a package manager, you can also install it with WinGet. The difference: the regular installer updates itself in the background, WinGet doesn't. You'll have to upgrade it yourself."

[ON SCREEN]
- PowerShell: `irm https://claude.ai/install.ps1 | iex`
- CMD: `curl -fsSL https://claude.ai/install.cmd -o install.cmd && install.cmd && del install.cmd`
- WinGet: `winget install Anthropic.ClaudeCode`

## 4. Check the install (2:40–3:20)

[NARRATOR]
"Close the terminal and open a new one. Type claude, dash dash version. If you get a version number back, it's installed.

If something is off, run claude doctor. It checks the install and your settings without starting a session, and it tells you what's wrong and how to fix it."

[ON SCREEN]
- `claude --version`
- `claude doctor`

## 5. Sign in and open a project (3:20–4:20)

[NARRATOR]
"Now go to the folder you want to work in, and type claude. The first time, it opens your browser so you can log in. Once you're in, Claude Code can read and change the files in that folder. That's why it matters where you start it. Make one folder for your animation project, and always start Claude Code there."

[ON SCREEN]
- `cd` into the project folder
- `claude`

## 6. What running locally changes (4:20–5:40)

[NARRATOR]
"Here's the part people often get wrong. Running Claude Code on your own PC doesn't change how many tokens a request uses. The model reads and writes the same amount of text, wherever it runs.

What changes is where the work happens. In a cloud session, everything runs in a temporary container. Your project is copied in, and anything you don't push to git is gone when the container shuts down. Locally, your files stay on your disk, and Claude Code uses the programs you already have installed. Like Blender.

So the gain isn't fewer tokens. It's no uploading, no waiting for a cloud machine to start, and direct access to your own tools. That last part is what we need for the next episode."

## 7. First test (5:40–6:05)

[NARRATOR]
"Ask Claude Code to list the files in your project and explain what it sees. If it describes your folder correctly, you're set up."

## 8. Wrap-up (6:05–6:30)

[NARRATOR]
"That's the setup. Next time, we connect Claude to Blender through MCP, and build a 3D scene from a prompt. If the install went wrong for you, tell me in the comments. I'll go through the common problems in a later video."

---

## Notes for production (not spoken)

- Sources: https://code.claude.com/docs/en/setup (read 2026-12-04). Re-check commands and plan list right before recording; they change.
- Plan list from the docs also includes "Ultra". Left out of the narration to keep it short; put the full list in the video description.
- Token claim (section 6): keep the wording. Don't promise token savings in title, thumbnail or description.
- Don't show account details, API keys or email addresses on screen.
- One narrator, English, as in earlier projects.
