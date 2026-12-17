# Adaptive AI Tutor update

The approved 66.967-second film is preserved in the sibling `edusphere-cinematic-reveal` project. This edition adds a 20.900-second passage at 27.090 seconds, following teacher control and preceding the student journey. Final frame-rounded duration: 87.867 seconds.

## Sources
User-provided EduSphere AI Keynote: https://claude.ai/artifact/DStDzWBoeksq2eq7FWtq6r
Retrieved 2026-09-18. Source archive: `assets/tutor/source-keynote.html`.

Slide 12 supplies the avatar portrait, Pythagorean Theorem conversation, real-time voice, interruptible interaction, English/Filipino/Taglish, lesson-aware tutoring, adaptive hints/explanations, and teacher materials as learning context. Slide 10 also depicts the tutor alongside the teacher workspace and explicitly names teacher-approved source context. No deck metrics, business performance figures, roadmap features, or investment claims were added.

The source is the user's presentation, not proof of a deployed production implementation. The new scene is labeled “Illustrative conversation.” It does not claim to be a live screen recording. The English exchange translates/condenses the supplied hypotenuse example. The source contains a still avatar photograph, not a lip-synced video; this edition animates framing, an audio-driven speaking indicator, dialogue entrances, and the corresponding triangle explanation. No fabricated lip-sync is represented.

## Added narration and exchange
- af_bella narrator: Meet the Adaptive AI Tutor.
- am_adam student: What is the hypotenuse?
- af_bella tutor: The longest side, opposite the right angle. Let's try it together.
- af_bella narrator: Natural voice conversation. Adaptive hints and explanations, grounded in the teacher's materials.
- af_bella narrator: In English, Filipino, or Taglish.

Existing Kokoro environment reused. Original narration samples retained exactly, with only the insertion and subsequent timestamp shift. Native model timing drives all captions and dialogue entrances. Original score regenerated to cover the expanded film and remain ducked beneath every voice.

## Rebuild
Run the existing source generator `node scripts/build-film.cjs`, then `node scripts/build-plan.cjs`. The voice insertion script `scripts/add-tutor.py` reads frozen approved phrase/transcript files and the original sibling narration. `scripts/extend-composition.py` documents the one-time source migration and is not an idempotent rebuild step.
