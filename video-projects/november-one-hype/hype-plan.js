window.HYPE_PLAN = {
  "fps": 24,
  "duration": 90,
  "audio": "assets/audio/hype-master.wav",
  "hits": "assets/hits.json",
  "minStateFrames": 2,
  "states": [
    {
      "id": "story",
      "at": 0,
      "on": "free",
      "shot": "base-story",
      "move": "natural opening"
    },
    {
      "id": "caller-punch",
      "at": 7.541666666666667,
      "on": "tick",
      "shot": "base-story",
      "move": "caller-punch"
    },
    {
      "id": "caller-lift",
      "at": 16.416666666666668,
      "on": "hit",
      "shot": "base-story",
      "move": "caller-lift"
    },
    {
      "id": "laugh-focus",
      "at": 18,
      "on": "hit",
      "shot": "base-story",
      "move": "laugh-focus"
    },
    {
      "id": "laugh-slash",
      "at": 20.791666666666668,
      "on": "hit",
      "shot": "base-story",
      "move": "laugh-slash"
    },
    {
      "id": "banter-close",
      "at": 26.041666666666668,
      "on": "tick",
      "shot": "base-story",
      "move": "banter-close"
    },
    {
      "id": "family-slats",
      "at": 31.458333333333332,
      "on": "hit",
      "shot": "base-story",
      "move": "family-slats"
    },
    {
      "id": "family-reaction",
      "at": 34.75,
      "on": "hit",
      "shot": "base-story",
      "move": "family-reaction"
    },
    {
      "id": "bingo-detail",
      "at": 37.041666666666664,
      "on": "tick",
      "shot": "base-story",
      "move": "bingo-detail"
    },
    {
      "id": "officer-arrival",
      "at": 40.25,
      "on": "free",
      "shot": "base-story",
      "move": "officer-arrival"
    },
    {
      "id": "officer-triptych",
      "at": 43,
      "on": "free",
      "shot": "base-story",
      "move": "officer-triptych"
    },
    {
      "id": "officer-left",
      "at": 43.333333333333336,
      "on": "free",
      "shot": "officer",
      "move": "clone pop"
    },
    {
      "id": "officer-right",
      "at": 43.666666666666664,
      "on": "free",
      "shot": "officer",
      "move": "clone pop"
    },
    {
      "id": "officer-return",
      "at": 45.333333333333336,
      "on": "free",
      "shot": "base-story",
      "move": "officer-return"
    },
    {
      "id": "officer-response",
      "at": 49.291666666666664,
      "on": "free",
      "shot": "base-story",
      "move": "officer-response"
    },
    {
      "id": "officer-callback",
      "at": 53.041666666666664,
      "on": "free",
      "shot": "base-story",
      "move": "officer-callback"
    },
    {
      "id": "callback-left",
      "at": 53.291666666666664,
      "on": "free",
      "shot": "officer",
      "move": "clone callback"
    },
    {
      "id": "callback-right",
      "at": 53.541666666666664,
      "on": "free",
      "shot": "officer",
      "move": "clone callback"
    },
    {
      "id": "chorus-popout",
      "at": 54.291666666666664,
      "on": "hit",
      "shot": "base-story",
      "move": "chorus-popout"
    },
    {
      "id": "laugh-hit",
      "at": 56.375,
      "on": "hit",
      "shot": "base-story",
      "move": "laugh-hit"
    },
    {
      "id": "laugh-triptych",
      "at": 58.125,
      "on": "hit",
      "shot": "base-story",
      "move": "laugh-triptych"
    },
    {
      "id": "happy-punch",
      "at": 61.25,
      "on": "hit",
      "shot": "base-story",
      "move": "happy-punch"
    },
    {
      "id": "cards-tear",
      "at": 65.45833333333333,
      "on": "hit",
      "shot": "base-story",
      "move": "cards-tear"
    },
    {
      "id": "girl-reaction",
      "at": 67.54166666666667,
      "on": "hit",
      "shot": "base-story",
      "move": "girl-reaction"
    },
    {
      "id": "family-cross",
      "at": 69.29166666666667,
      "on": "hit",
      "shot": "base-story",
      "move": "family-cross"
    },
    {
      "id": "caller-callback",
      "at": 71.04166666666667,
      "on": "hit",
      "shot": "base-story",
      "move": "caller-callback"
    },
    {
      "id": "cheer-punch",
      "at": 74.16666666666667,
      "on": "hit",
      "shot": "base-story",
      "move": "cheer-punch"
    },
    {
      "id": "family-strips",
      "at": 76.625,
      "on": "hit",
      "shot": "base-story",
      "move": "family-strips"
    },
    {
      "id": "last-laugh",
      "at": 79.41666666666667,
      "on": "hit",
      "shot": "base-story",
      "move": "last-laugh"
    },
    {
      "id": "selfie-keepsake",
      "at": 82.25,
      "on": "free",
      "shot": "base-story",
      "move": "selfie-keepsake"
    }
  ],
  "events": [
    {
      "id": "caller-lift",
      "type": "caller",
      "at": 16.416666666666668,
      "duration": 1.5,
      "kind": "hit",
      "asset": "caller",
      "plate": 16.5
    },
    {
      "id": "caller-punch",
      "type": "punch",
      "at": 7.541666666666667,
      "duration": 0.5,
      "amount": 1.09,
      "origin": "850px 420px"
    },
    {
      "id": "laugh-focus",
      "type": "punch",
      "at": 18,
      "duration": 0.4583333333333333,
      "kind": "hit",
      "amount": 1.12,
      "origin": "1050px 500px"
    },
    {
      "id": "laugh-slash",
      "type": "window",
      "at": 20.791666666666668,
      "duration": 0.6666666666666666,
      "kind": "hit",
      "shape": "slashes",
      "plate": 18.5,
      "look": "sepia(.2) saturate(1.3)"
    },
    {
      "id": "banter-close",
      "type": "punch",
      "at": 26.041666666666668,
      "duration": 0.5416666666666666,
      "amount": 1.1,
      "origin": "880px 550px"
    },
    {
      "id": "family-slats",
      "type": "window",
      "at": 31.458333333333332,
      "duration": 0.9583333333333334,
      "kind": "hit",
      "shape": "slats",
      "plate": 32
    },
    {
      "id": "family-reaction",
      "type": "punch",
      "at": 34.75,
      "duration": 0.4166666666666667,
      "kind": "hit",
      "amount": 1.1,
      "origin": "1250px 610px"
    },
    {
      "id": "bingo-detail",
      "type": "window",
      "at": 37.041666666666664,
      "duration": 0.75,
      "shape": "iris",
      "plate": 37
    },
    {
      "id": "officer-arrival",
      "type": "punch",
      "at": 40.25,
      "duration": 0.6666666666666666,
      "free": true,
      "amount": 1.08,
      "origin": "670px 400px"
    },
    {
      "id": "officer-triptych",
      "type": "officer",
      "at": 43,
      "duration": 2.3333333333333335,
      "free": true,
      "plate": 43
    },
    {
      "id": "officer-return",
      "type": "punch",
      "at": 45.333333333333336,
      "duration": 0.4166666666666667,
      "free": true,
      "amount": 1.08,
      "origin": "850px 450px"
    },
    {
      "id": "officer-response",
      "type": "punch",
      "at": 49.291666666666664,
      "duration": 0.4166666666666667,
      "free": true,
      "amount": 1.07,
      "origin": "710px 500px"
    },
    {
      "id": "officer-callback",
      "type": "callback",
      "at": 53.041666666666664,
      "duration": 1.25,
      "free": true
    },
    {
      "id": "chorus-popout",
      "type": "chorus",
      "at": 54.291666666666664,
      "duration": 1.4166666666666667,
      "kind": "hit",
      "plate": 55.5,
      "asset": "caller"
    },
    {
      "id": "laugh-hit",
      "type": "punch",
      "at": 56.375,
      "duration": 0.375,
      "kind": "hit",
      "amount": 1.09,
      "origin": "980px 650px"
    },
    {
      "id": "laugh-triptych",
      "type": "reaction",
      "at": 58.125,
      "duration": 1.4166666666666667,
      "kind": "hit",
      "plate": 58
    },
    {
      "id": "happy-punch",
      "type": "punch",
      "at": 61.25,
      "duration": 0.4166666666666667,
      "kind": "hit",
      "amount": 1.09,
      "origin": "970px 670px"
    },
    {
      "id": "cards-tear",
      "type": "window",
      "at": 65.45833333333333,
      "duration": 0.7083333333333334,
      "kind": "hit",
      "shape": "torn",
      "plate": 68
    },
    {
      "id": "girl-reaction",
      "type": "punch",
      "at": 67.54166666666667,
      "duration": 0.4166666666666667,
      "kind": "hit",
      "amount": 1.08,
      "origin": "1400px 610px"
    },
    {
      "id": "family-cross",
      "type": "window",
      "at": 69.29166666666667,
      "duration": 0.75,
      "kind": "hit",
      "shape": "cross",
      "plate": 70
    },
    {
      "id": "caller-callback",
      "type": "small-caller",
      "at": 71.04166666666667,
      "duration": 0.8333333333333334,
      "kind": "hit",
      "asset": "caller"
    },
    {
      "id": "cheer-punch",
      "type": "punch",
      "at": 74.16666666666667,
      "duration": 0.4166666666666667,
      "kind": "hit",
      "amount": 1.1,
      "origin": "900px 650px"
    },
    {
      "id": "family-strips",
      "type": "window",
      "at": 76.625,
      "duration": 0.7083333333333334,
      "kind": "hit",
      "shape": "strips",
      "plate": 75
    },
    {
      "id": "last-laugh",
      "type": "punch",
      "at": 79.41666666666667,
      "duration": 0.4166666666666667,
      "kind": "hit",
      "amount": 1.08,
      "origin": "1000px 550px"
    },
    {
      "id": "selfie-keepsake",
      "type": "photo",
      "at": 82.25,
      "duration": 2.7916666666666665,
      "free": true,
      "plate": 83
    }
  ],
  "deliberateHolds": [
    {
      "at": 16.289,
      "reason": "Keep live dialogue, reactions and the final portrait readable between mask bursts."
    },
    {
      "at": 16.813,
      "reason": "Keep live dialogue, reactions and the final portrait readable between mask bursts."
    },
    {
      "at": 19.105,
      "reason": "Keep live dialogue, reactions and the final portrait readable between mask bursts."
    },
    {
      "at": 19.278,
      "reason": "Keep live dialogue, reactions and the final portrait readable between mask bursts."
    },
    {
      "at": 19.629,
      "reason": "Keep live dialogue, reactions and the final portrait readable between mask bursts."
    },
    {
      "at": 19.801,
      "reason": "Keep live dialogue, reactions and the final portrait readable between mask bursts."
    },
    {
      "at": 20.325,
      "reason": "Keep live dialogue, reactions and the final portrait readable between mask bursts."
    },
    {
      "at": 30.79,
      "reason": "Keep live dialogue, reactions and the final portrait readable between mask bursts."
    },
    {
      "at": 30.963,
      "reason": "Keep live dialogue, reactions and the final portrait readable between mask bursts."
    },
    {
      "at": 33.035,
      "reason": "Keep live dialogue, reactions and the final portrait readable between mask bursts."
    },
    {
      "at": 33.58,
      "reason": "Keep live dialogue, reactions and the final portrait readable between mask bursts."
    },
    {
      "at": 55.382,
      "reason": "Keep live dialogue, reactions and the final portrait readable between mask bursts."
    },
    {
      "at": 55.73,
      "reason": "Keep live dialogue, reactions and the final portrait readable between mask bursts."
    },
    {
      "at": 56.08,
      "reason": "Keep live dialogue, reactions and the final portrait readable between mask bursts."
    },
    {
      "at": 59.917,
      "reason": "Keep live dialogue, reactions and the final portrait readable between mask bursts."
    },
    {
      "at": 60.963,
      "reason": "Keep live dialogue, reactions and the final portrait readable between mask bursts."
    },
    {
      "at": 61.66,
      "reason": "Keep live dialogue, reactions and the final portrait readable between mask bursts."
    },
    {
      "at": 62.008,
      "reason": "Keep live dialogue, reactions and the final portrait readable between mask bursts."
    },
    {
      "at": 63.054,
      "reason": "Keep live dialogue, reactions and the final portrait readable between mask bursts."
    },
    {
      "at": 66.545,
      "reason": "Keep live dialogue, reactions and the final portrait readable between mask bursts."
    },
    {
      "at": 66.893,
      "reason": "Keep live dialogue, reactions and the final portrait readable between mask bursts."
    },
    {
      "at": 67.241,
      "reason": "Keep live dialogue, reactions and the final portrait readable between mask bursts."
    },
    {
      "at": 68.296,
      "reason": "Keep live dialogue, reactions and the final portrait readable between mask bursts."
    },
    {
      "at": 72.125,
      "reason": "Keep live dialogue, reactions and the final portrait readable between mask bursts."
    },
    {
      "at": 72.474,
      "reason": "Keep live dialogue, reactions and the final portrait readable between mask bursts."
    },
    {
      "at": 72.823,
      "reason": "Keep live dialogue, reactions and the final portrait readable between mask bursts."
    },
    {
      "at": 73.17,
      "reason": "Keep live dialogue, reactions and the final portrait readable between mask bursts."
    },
    {
      "at": 78.227,
      "reason": "Keep live dialogue, reactions and the final portrait readable between mask bursts."
    },
    {
      "at": 80.494,
      "reason": "Keep live dialogue, reactions and the final portrait readable between mask bursts."
    },
    {
      "at": 80.67,
      "reason": "Keep live dialogue, reactions and the final portrait readable between mask bursts."
    },
    {
      "at": 81.192,
      "reason": "Keep live dialogue, reactions and the final portrait readable between mask bursts."
    },
    {
      "at": 81.716,
      "reason": "Keep live dialogue, reactions and the final portrait readable between mask bursts."
    },
    {
      "at": 83.285,
      "reason": "Keep live dialogue, reactions and the final portrait readable between mask bursts."
    },
    {
      "at": 83.46,
      "reason": "Keep live dialogue, reactions and the final portrait readable between mask bursts."
    },
    {
      "at": 85.031,
      "reason": "Keep live dialogue, reactions and the final portrait readable between mask bursts."
    },
    {
      "at": 85.372,
      "reason": "Keep live dialogue, reactions and the final portrait readable between mask bursts."
    },
    {
      "at": 86.25,
      "reason": "Keep live dialogue, reactions and the final portrait readable between mask bursts."
    },
    {
      "at": 87.298,
      "reason": "Keep live dialogue, reactions and the final portrait readable between mask bursts."
    }
  ],
  "formatOverride": "Established 1920x1080 family story; no vertical loop.",
  "sounds": [
    {
      "id": "caller-lift-0",
      "name": "pop",
      "at": 16.416666666666668,
      "gain": 0.05,
      "rate": 1,
      "pan": 0,
      "purpose": "caller-lift"
    },
    {
      "id": "laugh-slash-1",
      "name": "whoosh-short",
      "at": 20.791666666666668,
      "gain": 0.055,
      "rate": 1,
      "pan": 0,
      "purpose": "laugh-slash"
    },
    {
      "id": "family-slats-2",
      "name": "click-soft",
      "at": 31.458333333333332,
      "gain": 0.04,
      "rate": 1,
      "pan": 0,
      "purpose": "family-slats"
    },
    {
      "id": "family-slats-3",
      "name": "click-soft",
      "at": 31.625,
      "gain": 0.04,
      "rate": 1.2,
      "pan": 0.2,
      "purpose": "family-slats"
    },
    {
      "id": "bingo-detail-4",
      "name": "pop",
      "at": 37.041666666666664,
      "gain": 0.04,
      "rate": 1,
      "pan": 0,
      "purpose": "bingo-detail"
    },
    {
      "id": "officer-triptych-5",
      "name": "pop",
      "at": 43,
      "gain": 0.055,
      "rate": 1,
      "pan": 0,
      "purpose": "officer-triptych"
    },
    {
      "id": "officer-triptych-6",
      "name": "pop",
      "at": 43.333333333333336,
      "gain": 0.05,
      "rate": 1.15,
      "pan": -0.4,
      "purpose": "officer-triptych"
    },
    {
      "id": "officer-triptych-7",
      "name": "pop",
      "at": 43.666666666666664,
      "gain": 0.05,
      "rate": 1.3,
      "pan": 0.4,
      "purpose": "officer-triptych"
    },
    {
      "id": "officer-callback-8",
      "name": "pop",
      "at": 53.041666666666664,
      "gain": 0.035,
      "rate": 1,
      "pan": 0,
      "purpose": "officer-callback"
    },
    {
      "id": "officer-callback-9",
      "name": "pop",
      "at": 53.291666666666664,
      "gain": 0.035,
      "rate": 1.15,
      "pan": -0.3,
      "purpose": "officer-callback"
    },
    {
      "id": "officer-callback-10",
      "name": "pop",
      "at": 53.541666666666664,
      "gain": 0.035,
      "rate": 1.3,
      "pan": 0.3,
      "purpose": "officer-callback"
    },
    {
      "id": "chorus-popout-11",
      "name": "impact-bass-1",
      "at": 54.291666666666664,
      "gain": 0.075,
      "rate": 1,
      "pan": 0,
      "purpose": "chorus-popout"
    },
    {
      "id": "chorus-popout-12",
      "name": "whoosh-short",
      "at": 54.125,
      "gain": 0.055,
      "rate": 1,
      "pan": 0,
      "purpose": "chorus-popout"
    },
    {
      "id": "laugh-triptych-13",
      "name": "click-soft",
      "at": 58.125,
      "gain": 0.05,
      "rate": 1,
      "pan": 0,
      "purpose": "laugh-triptych"
    },
    {
      "id": "laugh-triptych-14",
      "name": "click-soft",
      "at": 58.458333333333336,
      "gain": 0.045,
      "rate": 1.15,
      "pan": 0,
      "purpose": "laugh-triptych"
    },
    {
      "id": "laugh-triptych-15",
      "name": "pop",
      "at": 58.791666666666664,
      "gain": 0.045,
      "rate": 1,
      "pan": 0,
      "purpose": "laugh-triptych"
    },
    {
      "id": "cards-tear-16",
      "name": "whoosh-short",
      "at": 65.45833333333333,
      "gain": 0.055,
      "rate": 1,
      "pan": 0,
      "purpose": "cards-tear"
    },
    {
      "id": "family-cross-17",
      "name": "pop",
      "at": 69.29166666666667,
      "gain": 0.05,
      "rate": 1,
      "pan": 0,
      "purpose": "family-cross"
    },
    {
      "id": "caller-callback-18",
      "name": "pop",
      "at": 71.04166666666667,
      "gain": 0.04,
      "rate": 1,
      "pan": 0,
      "purpose": "caller-callback"
    },
    {
      "id": "family-strips-19",
      "name": "whoosh-short",
      "at": 76.625,
      "gain": 0.045,
      "rate": 1,
      "pan": 0,
      "purpose": "family-strips"
    },
    {
      "id": "selfie-keepsake-20",
      "name": "click-soft",
      "at": 82.25,
      "gain": 0.04,
      "rate": 1,
      "pan": 0,
      "purpose": "selfie-keepsake"
    }
  ]
};
