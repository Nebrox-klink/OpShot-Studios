# SPECTARE 01: Run Claude Code on your own PC
Narration v001 (English). No video, no visuals yet. Timing estimates at about 130 words per minute.

Working title: "Run Claude Code locally on your PC"
Target length: about 6 minutes.

---

## 1. Hook (0:00–0:25)

[NARRATOR]
"Claude Code can do a lot of work for you, from writing scripts to driving Blender. But where it runs matters for how your files are handled, how much setup you need, and what you get charged for. In this video I set up Claude Code on a Windows PC, step by step, so you can run it on your own machine."

## 2. What you need (0:25–1:10)

[NARRATOR]
"You need a Claude account, a PC, and a terminal. On Windows, the installer runs in PowerShell or the Command Prompt, and you do not need administrator rights. Git for Windows is optional, but I recommend it, because it lets Claude Code use the Bash shell for its commands. If you skip it, Claude Code uses PowerShell instead."

## 3. Install (1:10–2:20)

[NARRATOR]
"Open PowerShell and run the install command from the official docs. It downloads Claude Code and puts it on your path. When it finishes, close the window, open a new one, and check that it works by typing the version command. If you see a version number, the install worked."

[ON SCREEN: install command, version check. Text only, no commands on screen yet.]

## 4. Sign in and open a project (2:20–3:20)

[NARRATOR]
"Go to a project folder and start Claude Code there. It will ask you to sign in. Once you are in, Claude Code can read and change the files in that folder, which is why starting it in the right place matters. Pick a folder for your animation project, and keep it there."

## 5. What running locally changes (3:20–4:45)

[NARRATOR]
"Here is the part people often get wrong. Running Claude Code on your own PC does not change how many tokens a request uses. The model reads and writes the same amount of text wherever it runs.

What it does change is where your files live and what runs them. When you use a cloud session, the work runs in a remote container. The repository is cloned there, and anything not pushed to git is lost when the container is reclaimed. Locally, your files stay on your disk, and the tools you install are the ones you already have.

So the saving is not in the tokens themselves. It is in the setup you avoid, the files you do not have to upload, and the cloud environment you do not have to pay for or wait for."

## 6. First check (4:45–5:30)

[NARRATOR]
"Ask Claude Code to list the files in your project and explain what it sees. If it reads your folder correctly, you are set up. If not, check that you started it in the right directory, and that you are signed in."

## 7. Wrap-up (5:30–6:00)

[NARRATOR]
"That is the setup. Next episode, we connect Claude to Blender through MCP, so you can build a scene from a prompt. Subscribe, and tell me in the comments if the install went wrong for you. I will check the common problems in the next video."

---

## Notes for production (not spoken)

- Facts to verify before recording: the exact install command for Windows, and the version command. Source: the official Claude Code docs (code.claude.com/docs/en/getting-started/installation). A search summary found the PowerShell command `irm https://claude.ai/install.ps1 | iex`, but it has not been checked against the official page yet.
- Token claim: section 5 states that local vs. cloud does not change token use. Keep this wording unless a source says otherwise. Do not promise savings in the title or description.
- Do not show account details, API keys or email addresses on screen.
- The narrator is a single voice, English, matching THE_GLASS and DB_COOPER.
