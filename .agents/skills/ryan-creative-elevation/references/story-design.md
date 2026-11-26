# Mapping a new script onto the Gold Line

Read the transcript once for each act. The acts follow the creator-walkthrough arc almost every video of this kind
has; leave out what the script doesn't say. If it doesn't get a word, it doesn't get drawn.

| Act | Look for the line where he says... | If the script has none |
| --- | --- | --- |
| hook | his name (and a date/time if he gives one) | name only, or skip the name |
| proof | the headline result: a number earned, made, grown | no curve: start on the goal or the method |
| goal | his current tier/level and how far from the next ("$30 away from gold") | skip; the head rests at the top of the curve |
| method | how he does it ("all AI content") and what he doesn't ("no slideshows") | skip `not` or the whole act |
| career | his background with durations ("9 years at...", "3 years in...") | skip; no rewind |
| promise | the agenda ("what I do, what I look for, how") - 2-4 items | skip promise, iceberg, enter and exit; the app never appears |
| iceberg | "it's more than just X or Y... there's a lot more to it" | skip; the exit returns to the promise window |
| enter | the line that sends you into the tool ("first, come over here to this app") | - |
| exit | the line that closes the intro ("I'll run you through my workflow") or the sign-off | the edit ends in the app |

## The grammar (hold it everywhere)

- Left -> right is time: the past (career) is left of Day 1, the result is the curve, the goal is further right.
- Up is growth; below the waterline is the work nobody sees.
- Gold is his growth / the thing that works. Grey/white is the past or what others do. Red only strikes.
- The gold head is always "him, now"; the career dot is "him, then", and turns gold when it reaches the present.
- The only right-to-left move is the rewind into the past, which is why it reads as a rewind.

## Timing

- Camera moves take 0.9-1.7 s (`power2.inOut`), the push into the app 1.5-2.5 s, the drift 3 s (`sine.inOut`).
  Moves must not overlap; the dry run warns. Fast speakers: drop the payoff pull-back or start a move later.
- Plant the goal as soon as it is named, not when it is reached - an empty half-frame for 4 s reads as a mistake.
- Elements enter 0.1-0.35 s before their word; a number counts while he says it, landing on or just after it.
- Let the payoff pull-back hold ~1.5 s before the next move.

## Spotlight

`lit(t, ids)` is called at every narration beat with the ids being talked about; everything else drawn goes to 0.42
(big type to 0.24); a finished prop retires to 0. Calls must be in time order (the builder emits them in act order,
so keep acts and their anchors chronological). One opacity authority per element: entrances animate an inner node,
the spotlight animates the group.

## Layout guards

- Nothing important under the facecam bubble (bottom-right ~320 px) or the caption pill (bottom ~150 px).
- No label within 60 px of the frame edge. The windows are tuned so the default layout passes; check new plans.
- Career: 3-5 segments with real proportions; a short recent segment's label lifts above the row on a leader when it
  would hit its neighbour. Names under ~16 characters.
- Station labels under ~16 characters; 2-4 stations.

## Checks that found real defects while building it

- A shared element id (two groups called the same) made one dim when the other was meant to: ids must be unique.
- A spotlight call emitted out of time order dimmed the active label half a second after it appeared.
- A tight cut on a fast speaker made two camera moves overlap (now a dry-run warning).
- Station 01's white screen out-shone the active element until it was veiled.
