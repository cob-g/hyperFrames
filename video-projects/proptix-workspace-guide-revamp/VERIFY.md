# 30-second sample review
The delivery file is renders/proptix-workspace-guide-30s.mp4. ffprobe reported exactly 900 H.264 frames at 1920 × 1080 and 30 fps. The 48 kHz stereo AAC stream also runs 30.000 seconds.

Studio displayed the cover and a 30-second timeline before the first render. The final encoded picture was reviewed at 18 positions spanning the cover, dissolves, named controls, four topic cards and Flip90. The selected Start Here control, captions and dial are inside the frame. The final spoken word ends at 29.68 s. FFmpeg blackdetect reported no black frames lasting 0.03 s or longer. The review sheet is work/review/final-frames.jpg.

The exported audio measured −16.0 LUFS integrated and −4.4 dB true peak. A sample-aligned comparison of the decoded export with the prepared mix produced 0.99984 normalized correlation. Verification used signal analysis and the existing word alignment. An audible playback review was unavailable.

Workspace preflight passed. HyperFrames lint reported zero errors and three caption-track density advisories. The timeline uses inline GSAP cues matched to the aligned transcript.

## Updated workspace revision
Reviewed renders/proptix-workspace-guide-30s-v2.mp4 with the user-supplied Hub screenshot, revised cover and regenerated Flip90 image. The final contact sheet is work/review/v2-frames.jpg. The 3D panel moves continuously from 2.67 to 4.62 seconds with a fixed perspective. Measured its bounds every frame through the move and inspected the encoded frames for the entry, settled navigation highlights and Flip90 photograph. The rightmost edge stays within 1863 px of the 1920 px canvas. The standalone cover is cover/workspace-guide-v2.png.

The final export has 900 frames, 1920 × 1080 at 30 fps, 30.000-second audio and video streams, −16.0 LUFS integrated and −4.4 dB true peak. Normalized audio waveform correlation with the approved sample mix was 0.99984. Black-frame detection reported no intervals. Preflight passed and lint reported three caption-density advisories with zero errors.

## Light thumbnail revision
Rendered renders/proptix-workspace-guide-30s-light.mp4 and exported cover/workspace-guide-light.png. Reviewed the opening frame and five positions through the light-to-navy fade in work/review/light-transition.jpg. The logo and headers use dark blue on the opening frame. The original camera keyframes carry the workspace through the fade. The export contains 900 frames at 1920 × 1080 over 30.000 seconds. Audio packet hashes match v2 exactly. Preflight passed. Lint reported zero errors and three existing caption density advisories.
