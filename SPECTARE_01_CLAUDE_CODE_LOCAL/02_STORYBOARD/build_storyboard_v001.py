#!/usr/bin/env python3
"""Build the SPECTARE 01 storyboard (CSV + Markdown) from the shot list below.

Deterministic: same input, same output. VO text follows narration v002.
Durations = VO words at WPM, plus hold time, rounded up to whole seconds.
Usage: python3 build_storyboard_v001.py [--out DIR]
"""
import argparse, csv, math, os

WPM = 130

# (shot_id, section, type, vo, visual, on_screen_text, camera_motion, hold_s)
# type: 2D = animated illustration, SCR = recreated screen (animated UI, not a raw capture),
#       MIX = 2D character/elements over a screen.
SHOTS = [
 ("SH-001","1 Hook","2D","Claude Code can do a lot of work for you,",
  "Dark desk, a single monitor glows on. A blinking cursor in an empty terminal.","—","Slow push-in to the monitor",0.5),
 ("SH-002","1 Hook","2D","from writing scripts to driving Blender.",
  "Quick montage on the monitor: script text types itself; then a low-poly Blender scene assembles.","—","Locked; content animates on screen",0.5),
 ("SH-003","1 Hook","2D","But where it runs decides where your files live and how much setup you need.",
  "Split screen: left a PC with a folder icon, right a cloud with a folder icon. A dotted line between them.","—","Slow pull-back to reveal the split",0.5),
 ("SH-004","1 Hook","MIX","In this video I install Claude Code on a Windows PC, step by step, so it runs on your own machine.",
  "Cloud fades; camera settles on the PC. Episode title card animates in.","RUN CLAUDE CODE ON YOUR OWN PC","Push-in, title card build",1.0),
 ("SH-005","2 What you need","2D","First, the account. Claude Code needs a paid plan: Pro, Max, Team, Enterprise, or a Console account. The free plan does not include it.",
  "Checklist card, item 1 'Account'. Plan names appear as chips; 'Free' chip greys out with a small cross.","CHECKLIST 1/3 · Account","Locked; chips pop in one by one",0.5),
 ("SH-006","2 What you need","2D","Second, the PC. Windows 10 version 1809 or newer, at least four gigabytes of RAM, and an internet connection. You don't need administrator rights.",
  "Checklist item 2 'PC'. Simple PC illustration with three spec tags: Windows 10 1809+, 4 GB RAM, internet. A shield icon with 'Admin' crossed out.","CHECKLIST 2/3 · PC","Slow pan across the spec tags",0.5),
 ("SH-007","2 What you need","2D","Third, and optional: Git for Windows. It gives Claude Code a Bash shell to run commands in. Without it, Claude Code uses PowerShell instead.",
  "Checklist item 3 'Git for Windows (optional)'. Fork in a road: one path labelled Bash, the other PowerShell.","CHECKLIST 3/3 · Git (optional)","Camera follows both paths",0.0),
 ("SH-008","2 What you need","2D","I recommend installing it, because most guides and examples you'll find assume Bash.",
  "The Bash path lights up; small stack of 'guide' pages lands on it.","—","Push-in on Bash path",0.5),
 ("SH-009","3 Install","SCR","Open PowerShell and paste the install command from the official docs.",
  "Recreated Windows desktop. Start menu → PowerShell opens. Command is pasted into the window.","irm https://claude.ai/install.ps1 | iex","Zoom into the terminal",1.0),
 ("SH-010","3 Install","SCR","Don't worry if nothing seems to happen for a while. The installer shows no progress while it downloads.",
  "Terminal sits still. A small clock icon ticks in the corner; a narrator-note bubble: 'This is normal'.","Nothing on screen? That's normal.","Locked",1.0),
 ("SH-011","3 Install","SCR","If you're in the Command Prompt instead of PowerShell, there's a separate command for that.",
  "Second window labelled CMD slides in next to PowerShell, with its own command.","curl -fsSL https://claude.ai/install.cmd -o install.cmd && install.cmd && del install.cmd","Pan right to CMD window",1.0),
 ("SH-012","3 Install","SCR","And if you see an error saying the command isn't recognized, you're most likely in the wrong one of the two.",
  "CMD window shows the error ''irm' is not recognized...'; arrow swaps the two window labels.","Error? Check which window you're in.","Locked; label swap animation",0.5),
 ("SH-013","3 Install","2D","If you prefer a package manager, you can also install it with WinGet. The difference: the regular installer updates itself in the background, WinGet doesn't. You'll have to upgrade it yourself.",
  "Two boxes side by side: 'Installer' with a circular auto-update arrow; 'WinGet' with a manual hand-crank.","winget install Anthropic.ClaudeCode","Locked; arrows animate",0.5),
 ("SH-014","4 Check","SCR","Close the terminal and open a new one. Type claude, dash dash version. If you get a version number back, it's installed.",
  "Terminal closes and reopens. Command typed; a version number prints; green check.","claude --version","Zoom on output line",1.0),
 ("SH-015","4 Check","SCR","If something is off, run claude doctor. It checks the install and your settings without starting a session, and it tells you what's wrong and how to fix it.",
  "Command typed; a short list of check lines prints with ticks and one yellow warning with a suggested fix.","claude doctor","Slow scroll down the output",1.0),
 ("SH-016","5 Sign in","SCR","Now go to the folder you want to work in, and type claude.",
  "File Explorer: a folder 'my-animation' is opened; terminal opens in that folder; 'claude' typed.","cd my-animation · claude","Push from Explorer into terminal",0.5),
 ("SH-017","5 Sign in","MIX","The first time, it opens your browser so you can log in.",
  "A browser window pops up with a generic, unbranded sign-in card (no real account details).","—","Pop-in, then back to terminal",0.5),
 ("SH-018","5 Sign in","2D","Once you're in, Claude Code can read and change the files in that folder. That's why it matters where you start it.",
  "The folder opens like a box; files float up; a dashed boundary marks the folder as Claude's work area. Files outside stay dim.","—","Slow orbit around the folder",0.5),
 ("SH-019","5 Sign in","2D","Make one folder for your animation project, and always start Claude Code there.",
  "One folder gets a label 'PROJECT'; a pin drops on it.","One project = one folder","Push-in on the pin",1.0),
 ("SH-020","6 Local vs cloud","2D","Here's the part people often get wrong. Running Claude Code on your own PC doesn't change how many tokens a request uses.",
  "Back to split screen PC/cloud. Token counter above each side shows the same number.","Same request = same tokens","Locked; counters tick up in sync",0.5),
 ("SH-021","6 Local vs cloud","2D","The model reads and writes the same amount of text, wherever it runs.",
  "Identical text blocks flow into both sides.","—","Locked",0.0),
 ("SH-022","6 Local vs cloud","2D","What changes is where the work happens. In a cloud session, everything runs in a temporary container. Your project is copied in, and anything you don't push to git is gone when the container shuts down.",
  "Cloud side: a box (container) forms; project folder copies in; work happens; box dissolves — unpushed files fade with it, pushed files fly off to a git icon.","Not pushed = gone","Push-in on cloud side",0.5),
 ("SH-023","6 Local vs cloud","2D","Locally, your files stay on your disk, and Claude Code uses the programs you already have installed. Like Blender.",
  "PC side: files settle on a disk icon; app icons line up on the desktop; the Blender-style 3D icon (generic, no logo) lights up.","—","Pan to PC side",0.5),
 ("SH-024","6 Local vs cloud","2D","So the gain isn't fewer tokens. It's no uploading, no waiting for a cloud machine to start, and direct access to your own tools.",
  "Three cards stack up: 'No uploading', 'No waiting', 'Your own tools'.","No uploading · No waiting · Your own tools","Locked; cards build",0.5),
 ("SH-025","6 Local vs cloud","2D","That last part is what we need for the next episode.",
  "'Your own tools' card glows; the 3D icon pulses.","—","Push-in",0.5),
 ("SH-026","7 First test","SCR","Ask Claude Code to list the files in your project and explain what it sees. If it describes your folder correctly, you're set up.",
  "Terminal: user types a plain request; a short answer lists the folder's files; green check.","—","Zoom on answer",1.0),
 ("SH-027","8 Wrap-up","2D","That's the setup. Next time, we connect Claude to Blender through MCP, and build a 3D scene from a prompt.",
  "A cable plugs from the terminal into the 3D app icon; a simple scene begins to assemble.","NEXT: Claude + Blender with MCP","Pull-back",0.5),
 ("SH-028","8 Wrap-up","2D","If the install went wrong for you, tell me in the comments. I'll go through the common problems in a later video.",
  "Comment bubble icon, then end card with subscribe area and next-episode slot.","END CARD","Locked",3.0),
]

def secs(w, hold):
    return max(2, math.ceil(w / WPM * 60 + hold))

def tc(s):
    return f"{s//60:02d}:{s%60:02d}"

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", default=os.path.dirname(os.path.abspath(__file__)))
    a = ap.parse_args()
    rows, t = [], 0
    for sid, sec, typ, vo, vis, ost, cam, hold in SHOTS:
        w = len(vo.split()); d = secs(w, hold)
        rows.append(dict(shot_id=sid, section=sec, start=tc(t), end=tc(t+d), duration_s=d, type=typ,
                         vo_exact=vo, vo_words=w, visual=vis, on_screen_text=ost, camera=cam,
                         production_status="STORYBOARD v001"))
        t += d
    with open(os.path.join(a.out, "SPECTARE_01_shotlist_v001.csv"), "w", newline="") as f:
        wr = csv.DictWriter(f, fieldnames=list(rows[0])); wr.writeheader(); wr.writerows(rows)
    with open(os.path.join(a.out, "SPECTARE_01_storyboard_v001.md"), "w") as f:
        f.write("# SPECTARE 01: storyboard v001\n\n")
        f.write(f"Generated by `build_storyboard_v001.py` from narration v002. {len(rows)} shots, total {tc(t)} at {WPM} wpm.\n\n")
        f.write("Types: **2D** animated illustration · **SCR** recreated screen (animated UI, not a raw screen capture) · **MIX** both.\n\n")
        cur = None
        for r in rows:
            if r["section"] != cur:
                cur = r["section"]; f.write(f"\n## {cur}\n\n")
            f.write(f"### {r['shot_id']} · {r['start']}–{r['end']} ({r['duration_s']} s) · {r['type']}\n")
            f.write(f"- **VO:** \"{r['vo_exact']}\"\n- **Visual:** {r['visual']}\n")
            f.write(f"- **On screen:** {r['on_screen_text']}\n- **Camera:** {r['camera']}\n\n")
    print(f"{len(rows)} shots, total {tc(t)}")

if __name__ == "__main__":
    main()
