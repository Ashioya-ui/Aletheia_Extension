ALETHEIA | The Cognitive Firewall

Defense Against Information Velocity Overload

"The mind cannot verify truth faster than the speed of thought."

🛡️ The Problem

Social media feeds operate on "Infinite Scroll." They have no friction. This allows information velocity ($J$) to exceed your cognitive capacity ($n$).
When Velocity > Capacity, your brain stops verifying facts and switches to emotional heuristics (Panic, Outrage, Doomscrolling). This is the "Psychosis Phase Transition."

⚔️ The Solution

Aletheia is a browser extension that enforces a Hard Physical Limit on your feed.
It monitors your scroll speed (Screens Per Second). If you scroll faster than you can read, it engages the Faraday Break—a visual dampener that blurs the screen until you slow down.

It does not block content. It enforces pace.

🚀 Installation (Developer Mode)

Download this folder.

Open Chrome/Edge/Brave and go to chrome://extensions.

Toggle Developer Mode (Top Right).

Click Load Unpacked.

Select the Aletheia_Extension folder.

⚙️ Configuration

Click the extension icon to open the HUD:

Velocity (J): Your current information intake speed.

Hysteria (α): The ratio of Flow/Capacity. If this hits 1.2, the system locks.

Capacity Slider: Adjust this based on your reading speed and mental state.

Low (0.5 SPS): Deep Reading / High Stress.

High (3.0 SPS): Skimming / Low Stress.

🔧 Technical Details

Physics Engine: Ported from the LoureiroGate Python library.

Privacy: All processing happens locally in your browser. No data is sent to the cloud.

Efficiency: Uses requestAnimationFrame for 60fps physics without battery drain.

Built by Prometheus Systems.