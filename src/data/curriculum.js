export const MODULES = [
  {
    id: 'intro',
    title: 'What Is DJing?',
    icon: '🎧',
    color: '#7c3aed',
    description: 'Understand what a DJ actually does and what gear you need.',
    lessons: [
      {
        id: 'intro-1',
        title: 'What Does a DJ Actually Do?',
        duration: '5 min',
        type: 'reading',
        content: {
          sections: [
            {
              heading: 'The DJ\'s Job',
              body: `A DJ — short for "disc jockey" — selects and plays recorded music for an audience. But modern DJing is much more than pressing play. You are controlling the energy of a room, telling a musical story, and making smooth transitions between tracks so the crowd never loses the vibe.

There are 3 main things every DJ does:
1. **Select tracks** — choosing songs that fit the energy and genre you're going for
2. **Beatmatch** — syncing the tempo of two songs so the transition sounds clean
3. **Mix** — blending the outgoing track with the incoming track using EQ, volume, and effects`,
            },
            {
              heading: 'Types of DJing',
              body: `**Club / Dance DJ** — Plays in nightclubs, focuses on keeping people dancing. Mostly electronic music (house, techno, hip-hop).

**Mobile / Event DJ** — Weddings, parties, corporate events. Plays many genres and reads the room.

**Radio DJ** — Presents music on the radio, often with commentary.

**Scratch / Turntablist** — Focuses on manipulating vinyl for creative sound effects (DMC competitions, hip-hop).

You're starting with the fundamentals that apply to ALL of these.`,
            },
            {
              heading: 'What Your App Can Do',
              body: `Whether you're using **Serato DJ Pro** (laptop) or **djay** (iPhone/iPad/Android), the core controls are the same:

- **Two decks** (Deck A and Deck B) — two separate tracks playing simultaneously
- **A mixer** in the middle — controls volume, EQ, and crossfader
- **Headphones cue** — pre-listen to the next track before the crowd hears it

This app teaches you how to use all of those tools step by step.`,
            },
          ],
          tip: 'Open your DJ app alongside this. As you read each concept, try it live in the software.',
          quiz: {
            question: 'What are the 3 core things every DJ does?',
            options: [
              'Select tracks, beatmatch, and mix',
              'Download music, press play, and add reverb',
              'Scratch records, use effects, and loop',
              'Sync tracks, apply EQ, and use a microphone',
            ],
            correct: 0,
            explanation: 'Every DJ selects tracks, beatmatches them (syncs tempo), and mixes (blends) them together using a mixer.',
          },
        },
      },
      {
        id: 'intro-2',
        title: 'Understanding Your DJ Software Layout',
        duration: '7 min',
        type: 'interactive',
        content: {
          sections: [
            {
              heading: 'The Layout (Serato / djay)',
              body: `Both Serato DJ Pro and djay share the same fundamental layout. Here\'s what you\'re looking at:`,
            },
            {
              heading: 'Deck A & Deck B',
              body: `Think of each deck as a virtual turntable or CD player.

- **Waveform display** — A colorful visual of the song's audio. Peaks = loud parts, flat = quiet.
- **Play/Pause button** — Starts and stops the track
- **Jog wheel / Scratch pad** — A circular pad that mimics a vinyl record. You can use it to adjust timing or scratch.
- **Pitch / Tempo slider** — Adjusts how fast or slow the track plays (±8%, ±16% range)
- **BPM display** — Shows the current beats per minute of the track`,
            },
            {
              heading: 'The Mixer (Middle Section)',
              body: `The mixer sits between the two decks:

- **Channel faders** (vertical sliders) — Control volume of each deck independently
- **Crossfader** (horizontal slider) — Blend between Deck A (left) and Deck B (right)
- **EQ knobs** — Three knobs per channel: **HI** (treble), **MID**, **LOW** (bass)
- **Gain/Trim** — Overall volume of the incoming track
- **Headphone CUE buttons** — Press to pre-listen to that deck in your headphones`,
            },
            {
              heading: 'The Waveforms Explained',
              body: `The waveform colors tell you what's in the track:

- **Red/orange peaks** = Bass frequencies (kick drum, bass line)
- **Green sections** = Mids (snare, vocals)
- **Blue/white** = High frequencies (hi-hats, cymbals)

When two tracks are properly beatmatched, their waveforms will move in sync — the peaks will line up perfectly.`,
            },
          ],
          interactive: {
            type: 'label_quiz',
            label: 'Tap on the correct part of the DJ setup',
            items: [
              { id: 'deck', name: 'Virtual Deck', hint: 'Where the track plays and the jog wheel lives' },
              { id: 'mixer', name: 'Mixer', hint: 'The center section with EQ, faders, and crossfader' },
              { id: 'waveform', name: 'Waveform', hint: 'The visual display of the audio track' },
              { id: 'crossfader', name: 'Crossfader', hint: 'Horizontal slider that blends between two decks' },
            ],
          },
          tip: 'In djay on iPhone: tap the gear icon → enable "Advanced Layout" to see both decks and the full mixer.',
          quiz: {
            question: 'What does the crossfader do?',
            options: [
              'Adjusts the tempo of both decks at once',
              'Blends the volume between Deck A and Deck B',
              'Controls the EQ of the master output',
              'Adds reverb to the current track',
            ],
            correct: 1,
            explanation: 'The crossfader is a horizontal slider. All the way left = only Deck A. All the way right = only Deck B. In the middle = you hear both equally.',
          },
        },
      },
    ],
  },

  {
    id: 'bpm',
    title: 'BPM & Beatmatching',
    icon: '🥁',
    color: '#2563eb',
    description: 'Learn to sync two tracks by tempo so they play in time.',
    lessons: [
      {
        id: 'bpm-1',
        title: 'What Is BPM?',
        duration: '5 min',
        type: 'reading',
        content: {
          sections: [
            {
              heading: 'Beats Per Minute',
              body: `BPM stands for **Beats Per Minute** — it measures how fast or slow a track is. One "beat" is the pulse you tap your foot to when you listen to music.

- **60 BPM** = 1 beat per second (very slow, like a heartbeat at rest)
- **120 BPM** = 2 beats per second (typical house music)
- **140 BPM** = 2.33 beats per second (dubstep, UK garage)
- **160–180 BPM** = fast (drum & bass, hardcore)

Most dance music falls between **120–135 BPM**.`,
            },
            {
              heading: 'Why BPM Matters for Mixing',
              body: `If Track A is playing at 128 BPM and you bring in Track B at 132 BPM, the beats will drift apart and sound like a train wreck. The crowd will hear two mismatched rhythms clashing.

**Beatmatching = making both tracks play at the exact same BPM** so their beats land at the same time.

Your DJ software shows the BPM of each track. Both Serato and djay auto-analyze tracks and display their BPM. This is your starting point.`,
            },
            {
              heading: 'Genre BPM Ranges to Know',
              body: `| Genre | BPM Range |
|-------|-----------|
| Hip-hop | 85–95 |
| Reggaeton | 90–100 |
| R&B | 70–100 |
| Afrobeats | 100–115 |
| House | 120–130 |
| Techno | 130–150 |
| Drum & Bass | 160–180 |

You generally mix within the same genre or within ±5 BPM of your current track. Jumping from 90 BPM to 128 BPM is jarring unless you do a specific technique (like a pause/drop).`,
            },
          ],
          tip: 'In Serato or djay, the BPM is displayed on each deck. Find two tracks that are within 10 BPM of each other to practice.',
          quiz: {
            question: 'A track is at 126 BPM. Which of these is the best BPM range for the NEXT track you mix in?',
            options: [
              '80–90 BPM',
              '120–132 BPM',
              '160–175 BPM',
              '90–105 BPM',
            ],
            correct: 1,
            explanation: 'You want to stay close to 126 BPM. Tracks between 120–132 BPM can be easily matched by adjusting the pitch/tempo slider a small amount.',
          },
        },
      },
      {
        id: 'bpm-2',
        title: 'Using the Tempo Slider to Sync',
        duration: '8 min',
        type: 'interactive',
        content: {
          sections: [
            {
              heading: 'The Tempo Slider',
              body: `Every deck has a **tempo (pitch) slider**. Sliding it up makes the track faster; sliding it down makes it slower.

The slider is usually set to a range of ±8% by default:
- If a track is 128 BPM, ±8% means you can go from ~117.8 to ~138.2 BPM
- That's enough to match most tracks within the same genre

In **Serato**: The tempo slider is on each deck. Right-click to change the range.
In **djay**: Tap the BPM display and drag up/down, or use the pitch slider in the deck view.`,
            },
            {
              heading: 'Step-by-Step: Manual Beatmatching',
              body: `Here's the process every DJ learns before relying on sync buttons:

**1. Load Track A** and let it play through your speakers/headphones.

**2. Load Track B** on the other deck. Set it to CUE (headphones only) — the crowd doesn't hear it yet.

**3. Compare BPMs.** If Track A = 128 and Track B = 130, you need to slow Track B down by about 2 BPM.

**4. Adjust the tempo slider** on Deck B until its BPM matches Track A. Now both read the same BPM.

**5. Listen in headphones.** You'll hear if the beats are in time or still drifting.

**6. Use the jog wheel** to nudge Track B slightly forward (speed up) or backward (slow down) to line up the beats exactly.

**7. When they lock in**, bring Track B into the mix using the crossfader or channel fader.`,
            },
            {
              heading: 'The SYNC Button',
              body: `Both Serato and djay have a **SYNC button** that automatically matches the BPM of one deck to the other. Press SYNC on the deck you're bringing in.

✅ **Use SYNC when:**
- You're starting out and building confidence
- The crowd is vibing and you don't want to risk a trainwreck
- You're mixing pop/top 40 tracks that have been auto-analyzed

⚠️ **Know its limits:**
- SYNC only matches tempo, not the beat grid position (the beats can still be "off" by a half-beat)
- If a track has tempo variations (live recordings, old vinyl rips), SYNC may drift
- Most pro DJs still know how to beatmatch manually — it's a crucial skill

After pressing SYNC, always **listen in your headphones** to confirm the beats are truly aligned before mixing.`,
            },
          ],
          interactive: {
            type: 'bpm_matcher',
            label: 'Practice: Drag the slider to match the target BPM',
          },
          tip: 'Practice beatmatching with two copies of the same track. Load the same song on both decks, offset one slightly, then use the jog wheel to sync them. You\'ll hear it snap into perfect phase.',
          quiz: {
            question: 'Track A is at 124 BPM. Track B shows 128 BPM. Which is the correct move?',
            options: [
              'Slow Track A DOWN to 120 BPM',
              'Speed Track B UP to 132 BPM',
              'Slow Track B DOWN to 124 BPM (or speed A up to 128)',
              'Leave both as-is and just cut quickly',
            ],
            correct: 2,
            explanation: 'You adjust the incoming track (Track B) to match the playing track (Track A). Slow B from 128 down to 124, OR speed A from 124 up to 128. Usually you adjust whichever change is smaller.',
          },
        },
      },
      {
        id: 'bpm-3',
        title: 'Beat Grids & Phrase Matching',
        duration: '6 min',
        type: 'reading',
        content: {
          sections: [
            {
              heading: 'What Is a Beat Grid?',
              body: `A **beat grid** is the software's analysis of exactly where every beat falls in a track. It shows up as evenly-spaced vertical lines over the waveform.

If the beat grid is accurate, the SYNC button works perfectly. If the grid is wrong (common with old tracks or live recordings), SYNC will be slightly off and you'll need to manually fix it.

**How to fix a bad beat grid:**
- In Serato: Right-click the waveform → Edit Beat Grid
- In djay: Tap the beat grid icon → manually tap along to the beat to re-set it`,
            },
            {
              heading: 'Musical Phrases',
              body: `Music is built in **phrases** — groups of beats that form a musical sentence. Most dance music uses phrases of **8 bars** (32 beats), and transitions happen at the END of a phrase.

Here's how music is structured:
- **1 bar** = 4 beats (1, 2, 3, 4)
- **4 bars** = 16 beats (a typical loop)
- **8 bars** = 32 beats (a full phrase)
- **16 bars** = 64 beats (a verse or chorus section)

When you're about to mix in the next track, wait for the **end of an 8-bar phrase** (every 32 beats). This makes your transitions sound natural and musical instead of random.`,
            },
            {
              heading: 'Counting the Beats',
              body: `Listen to any dance track and count out loud: **1, 2, 3, 4 — 2, 2, 3, 4 — 3, 2, 3, 4 — 4, 2, 3, 4**

When you hit "8, 2, 3, 4" — that's the end of a 2-bar phrase. When you hit the next "1" after counting 8 groups of 4, that's the start of a new 8-bar phrase. **That's when you should start your mix.**

In Serato and djay, you'll see colored markers on the waveform. Bright markers usually indicate the start of a new phrase (beat 1 of bar 1).`,
            },
          ],
          tip: 'Stand still and just listen to your favorite dance tracks. Count the beats out loud: 1-2-3-4, 2-2-3-4, 3-2-3-4... Feel where the phrases start and end. This musical awareness is what separates good DJs from great ones.',
          quiz: {
            question: 'How many beats are in one 8-bar phrase?',
            options: ['8 beats', '16 beats', '32 beats', '64 beats'],
            correct: 2,
            explanation: '1 bar = 4 beats. 8 bars × 4 beats = 32 beats. Most transitions in dance music happen every 32 beats — this is the fundamental musical phrase.',
          },
        },
      },
    ],
  },

  {
    id: 'eq',
    title: 'EQ & Mixing',
    icon: '🎛️',
    color: '#059669',
    description: 'Use EQ knobs to blend tracks cleanly without clashing.',
    lessons: [
      {
        id: 'eq-1',
        title: 'EQ Fundamentals',
        duration: '6 min',
        type: 'reading',
        content: {
          sections: [
            {
              heading: 'What Is EQ?',
              body: `EQ stands for **Equalizer**. It lets you boost or cut specific frequency ranges in a track. On a DJ mixer, you typically have 3 EQ knobs per channel:

- **HI (High)** — Controls treble: hi-hats, cymbals, air in the mix. Frequencies roughly 8kHz+
- **MID (Mid)** — Controls midrange: vocals, snare, melodic elements. Roughly 500Hz–8kHz
- **LOW (Low)** — Controls bass: kick drum, sub-bass, bassline. Frequencies below ~250Hz

Each knob goes from **fully cut (no sound)** to **center (no change)** to **fully boosted (+12dB or more)**.`,
            },
            {
              heading: 'The DJ EQ Rule',
              body: `The fundamental rule of DJ EQing is:

**Never have two tracks fighting in the same frequency range at the same time.**

The most important frequency to manage is the **bass (LOW)**. Two bass lines playing simultaneously sounds muddy and boomy.

The classic technique:
- **Track A is playing**: LOW = center, MID = center, HI = center
- **Before bringing in Track B**: Turn Track B's LOW knob fully down (cut the bass completely)
- **Mix Track B in**: Bring up the fader/crossfader while Track B's bass is cut
- **Swap the bass**: Gradually turn Track A's LOW down while turning Track B's LOW up
- **Finish the transition**: Fade out Track A completely`,
            },
            {
              heading: 'Gain Staging',
              body: `**Gain (or Trim)** is the overall input volume of the track — separate from the channel fader.

Set gain so that the track's audio meter hits around **-3 to 0 dB** at its loudest points. Hitting into the red means distortion and clipping. Too low means your mix will be quiet and weak.

In Serato: Gain knob is above the EQ on each channel.
In djay: Trim knob in the mixer view.

**Pro tip:** Set the gain before you even start the mix. Inconsistent gains are one of the most common rookie mistakes — you'll have one track super loud and the next one barely audible.`,
            },
          ],
          tip: 'Try this right now: Play a track, turn the LOW knob all the way down. Notice how all the bass disappears. Now turn it back up slowly. This is exactly what you do during a bass swap.',
          quiz: {
            question: 'You\'re about to mix Track B in while Track A is playing. Both tracks have heavy bass lines. What should you do FIRST?',
            options: [
              'Turn up Track B\'s HI knob to full',
              'Cut Track B\'s LOW (bass) EQ all the way down before mixing it in',
              'Push the crossfader to Track B immediately',
              'Turn the gain up on Track B so it\'s louder than Track A',
            ],
            correct: 1,
            explanation: 'Always cut the bass on the incoming track before you bring it in. Two bass lines playing at once sounds terrible. You\'ll swap the bass after the transition starts.',
          },
        },
      },
      {
        id: 'eq-2',
        title: 'The Bass Swap Technique',
        duration: '8 min',
        type: 'interactive',
        content: {
          sections: [
            {
              heading: 'Step-by-Step Bass Swap',
              body: `This is THE most important mixing technique for electronic music and hip-hop. Master this and you can mix 80% of tracks cleanly.

**Setup before starting:**
- Track A is playing through the speakers
- Track B is loaded on Deck B, beatmatched and sync'd
- Track B's **LOW is cut all the way down**
- Cue Track B in your headphones and confirm it sounds right`,
            },
            {
              heading: 'Executing the Bass Swap',
              body: `**Step 1 — Identify the phrase point**
Wait for Track A to hit the end of an 8-bar phrase (every 32 beats). This is your moment.

**Step 2 — Start Track B**
Hit play on Track B (or it's already playing in cue). Start bringing up Track B's channel fader.

**Step 3 — The swap**
Over the next 8–16 bars, do this simultaneously:
- Turn Track A's LOW knob **down** (remove Track A's bass)
- Turn Track B's LOW knob **up** (add Track B's bass)

Do this SLOWLY — not all at once. The transition should take 4–8 bars.

**Step 4 — Complete the mix**
Once Track B's bass is fully up and Track A's bass is fully down, fade out Track A's channel fader. You're done.`,
            },
            {
              heading: 'What It Sounds Like When It\'s Done Right',
              body: `When a bass swap is done properly:
- The crowd never loses the rhythm — it keeps driving
- There's only ONE bass line at any moment
- The transition feels smooth and energetic
- The energy level either maintains or builds

When it's done wrong:
- Two bass lines clash (muddy, boomy)
- There's a gap of silence where both basses were cut
- The beat stutters or goes out of sync
- The volume drops or spikes suddenly`,
            },
          ],
          interactive: {
            type: 'mixer_sim',
            label: 'Practice the bass swap on the virtual mixer',
          },
          tip: 'Record yourself mixing using the record function in Serato or djay. Listen back critically. If it sounds muddy during the transition, your bass swap was too slow or you left both basses on at the same time.',
          quiz: {
            question: 'During a bass swap, when should you bring Track B\'s bass (LOW) knob up?',
            options: [
              'Before you start Track B playing',
              'After you\'ve already faded out Track A completely',
              'Gradually, at the same time you\'re cutting Track A\'s bass down',
              'Only when both tracks are at equal volume',
            ],
            correct: 2,
            explanation: 'The bass swap is a simultaneous action — as you cut Track A\'s bass down, you bring Track B\'s bass up. This way there\'s always one bass present and the energy never drops.',
          },
        },
      },
      {
        id: 'eq-3',
        title: 'Using MID & HI EQ Creatively',
        duration: '5 min',
        type: 'reading',
        content: {
          sections: [
            {
              heading: 'The MID Frequency',
              body: `The **MID** EQ knob controls vocals, melodies, and snare. Cutting the mids is great for:

- **Filtering tracks together**: If Track A has strong vocals and Track B also has vocals, cut Track A's MID as you bring in Track B to avoid two vocalists clashing
- **Creating a build-up effect**: Slowly cut the mids to create a more hypnotic, bass-forward sound, then slam them back in for impact

Don't boost mids aggressively — it can make the mix sound harsh and honky.`,
            },
            {
              heading: 'The HI Frequency',
              body: `The **HI** EQ knob controls hi-hats, cymbals, and the "air" of the track. Uses:

- **Smooth intro blend**: Bring the incoming track in with the HI cut, then slowly open it up as the transition progresses — this creates a smooth "wipe" effect
- **Build up hi-hats**: Some DJs cut the HI during a breakdown to make the drop feel bigger — when the beat drops, bring the HI back to full for maximum impact
- **Filter sweeps**: Gradually sweep the HI knob from cut to full for a classic "filter opening" effect`,
            },
            {
              heading: 'The 3-EQ Approach',
              body: `Here's a complete EQ strategy for a mix:

**Phase 1 (Track A solo)**:  A: LOW ✓  MID ✓  HI ✓ | B: LOW ✗  MID ✗  HI ✗

**Phase 2 (Intro B)**:       A: LOW ✓  MID ✓  HI ✓ | B: LOW ✗  MID ✗  HI ½

**Phase 3 (Bass swap)**:     A: LOW ✗  MID ✓  HI ✓ | B: LOW ✓  MID ✗  HI ½

**Phase 4 (B takes over)**:  A: LOW ✗  MID ✗  HI ✗ | B: LOW ✓  MID ✓  HI ✓

✓ = full | ✗ = cut | ½ = half`,
            },
          ],
          tip: 'Less is more with EQ. Don\'t spin all the knobs at once. Focus on the LOW first — bass management alone will make your mixes sound 10x cleaner.',
          quiz: {
            question: 'What\'s a good use of the HI (high) EQ knob during a transition?',
            options: [
              'Cut the HI on both tracks at the same time',
              'Bring the incoming track in with HI cut, then gradually open it up',
              'Boost the HI to maximum on the outgoing track',
              'Only use HI EQ when both tracks are at the same BPM',
            ],
            correct: 1,
            explanation: 'Bringing a track in with HI cut (no hi-hats or treble) and gradually opening it creates a smooth, professional-sounding wipe effect. This is a standard club DJ technique.',
          },
        },
      },
    ],
  },

  {
    id: 'transitions',
    title: 'Transitions & Mixing Styles',
    icon: '🔀',
    color: '#d97706',
    description: 'Learn different ways to move from one track to the next.',
    lessons: [
      {
        id: 'trans-1',
        title: 'The 4 Core Transition Types',
        duration: '7 min',
        type: 'reading',
        content: {
          sections: [
            {
              heading: '1. The Long Blend (Club Mix)',
              body: `The most common technique in dance music. You overlap two tracks for 8–32 bars, slowly fading one out while the other takes over. This is what you've been learning with the bass swap technique.

**Best for:** House, techno, disco, afrobeats, dance music with long intros/outros
**Timing:** 8–32 bars (32–128 beats)
**How it sounds:** Smooth, continuous, seamless — the crowd barely notices the track changed`,
            },
            {
              heading: '2. The Cut (Hard Cut)',
              body: `An instant switch from one track to another with no overlap. Deck A stops; Deck B starts — at exactly beat 1 of a new phrase.

**Best for:** Hip-hop, EDM drops, situations where two tracks are in perfect sync
**Timing:** Instantaneous, but MUST happen on a phrase boundary
**How it sounds:** Dramatic, high-energy, a statement move
**Risk:** If the timing is off by even half a beat, it sounds like a mistake

In djay and Serato, you can set a CUE point (hot cue) at beat 1 of a phrase so you can trigger it precisely at the right moment.`,
            },
            {
              heading: '3. The Acappella / Instrumental Swap',
              body: `You isolate either the vocals (acappella) or the beat (instrumental) of a track using EQ:

- Remove ALL bass and treble from outgoing track → only mids left (pseudo-acappella effect)
- Or cut all the mids from a track to strip it to just drums and bass

Then layer that on top of the incoming track for a creative mashup effect.

**Best for:** Hip-hop, pop, R&B — any genre with strong vocals
**Difficulty:** Intermediate`,
            },
            {
              heading: '4. The Filter Sweep',
              body: `Many DJ mixers and apps have a **filter knob** — a single knob that sweeps a high-pass or low-pass filter across the frequency spectrum.

- **High-pass filter**: Cuts bass first, leaving only highs — makes the track sound thin/filtered
- **Low-pass filter**: Cuts highs first, leaving only bass — makes the track sound dark/muffled

**Filter out → Filter in technique:**
1. Apply high-pass filter to Track A (removes bass, track sounds thin)
2. Start Track B in full
3. Release Track A's filter (bring bass back) simultaneously with fading Track A out

This creates an energy-building effect beloved in techno and house.`,
            },
          ],
          tip: 'Master the long blend FIRST. Once you can do 100 clean long blends, the other techniques will come naturally because they\'re all built on the same timing awareness.',
          quiz: {
            question: 'You\'re playing hip-hop and want a dramatic, high-energy switch between two tracks at the drop. Which transition type is best?',
            options: [
              'Long blend — overlap for 32 bars',
              'Filter sweep — slowly filter out Track A',
              'Hard cut — instant switch on the phrase boundary',
              'Acappella swap — strip everything except vocals',
            ],
            correct: 2,
            explanation: 'A hard cut on the phrase boundary is the classic hip-hop DJ technique. It\'s precise, dramatic, and when done perfectly sounds intentional and powerful.',
          },
        },
      },
      {
        id: 'trans-2',
        title: 'Hot Cues & Loop Points',
        duration: '6 min',
        type: 'reading',
        content: {
          sections: [
            {
              heading: 'Hot Cue Points',
              body: `A **hot cue** is a bookmark you set at a specific moment in a track. Press the hot cue button and the track instantly jumps to that position and plays.

**Why they matter:**
- Set a hot cue at **beat 1 of the first chorus** so you can jump straight to the best part
- Set one at **the drop** so you can re-trigger it for maximum impact
- Use for **precise hard cuts** — you can cue up Track B at exactly the right beat, then hit the hot cue button at the perfect moment

**In Serato:** Press the colored pads (1–8) to set and trigger hot cues
**In djay:** Tap "Cue" → colored pads on the deck to set hot cues`,
            },
            {
              heading: 'Loop Points',
              body: `A **loop** plays a section of the track repeatedly. You set a start point, set a length (1 beat, 2 beats, 4 bars, etc.) and the track loops that section forever until you release it.

**Uses in live mixing:**

1. **Buy yourself time**: If you're not ready for the next track, loop the current track's last 8 bars to give yourself more time
2. **Create builds**: Loop a 1-bar percussion loop to build tension before a drop
3. **Extend outros**: A track's outro is only 8 bars? Loop it to 16 bars so you have more time to mix

**In Serato:** Auto-loop button + size selector
**In djay:** Loop in/out buttons, or use the 1/2x and 2x buttons to halve/double loop length`,
            },
            {
              heading: 'The Power Combo: Loop + Hot Cue',
              body: `Here's a pro technique:

1. Track A is in its outro (last 8 bars)
2. Activate a **4-bar loop** on Track A — it will loop those 4 bars indefinitely
3. Get Track B set up, beatmatched, and in your headphones
4. When you're ready, hit Track B's **hot cue at beat 1**
5. Release Track A's loop simultaneously
6. The switch happens seamlessly

This combo eliminates the pressure of timing — the loop buys you unlimited time, and the hot cue makes the entry precise.`,
            },
          ],
          tip: 'Before every gig or practice session, spend 5 minutes setting hot cues on your tracks. Mark: beat 1 of the intro (green), beat 1 of the drop (red), and start of the outro (yellow). These 3 cues alone make mixing much easier.',
          quiz: {
            question: 'You\'re mid-mix and realize Track B isn\'t ready. Track A\'s outro only has 8 bars left. What\'s the best solution?',
            options: [
              'Frantically bring Track B in even though it\'s not ready',
              'Let Track A end and have silence while you set up Track B',
              'Activate a loop on Track A to extend it while you get Track B ready',
              'Restart Track A from the beginning',
            ],
            correct: 2,
            explanation: 'Looping the current track is the DJ\'s "emergency brake." It gives you unlimited time to set up the next track perfectly. A smooth DJ makes loops look intentional.',
          },
        },
      },
    ],
  },

  {
    id: 'effects',
    title: 'Effects & Performance',
    icon: '✨',
    color: '#db2777',
    description: 'Add reverb, echo, filters and more to enhance your mixes.',
    lessons: [
      {
        id: 'fx-1',
        title: 'Essential DJ Effects',
        duration: '6 min',
        type: 'reading',
        content: {
          sections: [
            {
              heading: 'The Effects Rack',
              body: `Both Serato DJ Pro and djay come with a built-in effects (FX) rack. Effects add texture, build tension, and create memorable moments in your set.

**The golden rule of DJ effects: Less is more.** Effects should enhance the music, not hide bad mixing or distract from the tracks.`,
            },
            {
              heading: 'Echo / Delay',
              body: `**Echo** repeats the audio at rhythmic intervals (synced to BPM). Turn the wet/dry knob to add more echo.

**Best uses:**
- Apply to the outgoing track as it fades out — the echo "trails off" instead of stopping abruptly
- Apply briefly to a vocal chop for energy
- "Echo out" a track: turn up echo wet to 100%, then fade the channel fader — you hear the track echoing away

**Serato:** FX unit 1 or 2, select "Echo"
**djay:** Swipe down on the deck → tap FX → Echo/Delay`,
            },
            {
              heading: 'Reverb',
              body: `**Reverb** adds a sense of space — like the track is playing in a room or hall. It makes tracks feel bigger and more atmospheric.

**Best uses:**
- Apply to outro of outgoing track to create a dreamy exit
- Works great on breakdown sections of tracks
- Use on vocals for an ethereal effect

**Warning:** Too much reverb makes the mix muddy and hard to beatmatch. Use sparingly.`,
            },
            {
              heading: 'Flanger / Phaser',
              body: `These effects create a sweeping, whooshing sound by modulating the pitch slightly in a cycle.

**Flanger:** More extreme, jet-plane sound
**Phaser:** Subtler, swirling movement

**Best uses:**
- Create build-up sections — apply phaser and slowly increase depth before a drop
- Add movement to a repetitive loop
- Use very briefly for an accent

Classic DJ move: Apply flanger to the entire mix during the last bar before a drop, then cut the effect as the drop hits for a "wobbly into explosion" effect.`,
            },
            {
              heading: 'Filter (High-Pass / Low-Pass)',
              body: `You already learned this in the EQ section — the filter is so important it deserves its own note.

Most DJ apps have a **dedicated filter knob** (not in the FX rack, but on the mixer channel):
- Turn left → Low-pass filter: removes highs, leaves bass (dark, muffled)
- Turn right → High-pass filter: removes bass, leaves highs (thin, filtered)

**This is the most used effect in DJ mixing.** Almost every professional DJ uses it constantly. Practice applying and releasing it in time with the music.`,
            },
          ],
          tip: 'Learn ONE effect at a time. Spend a whole week just using the echo-out technique on transitions. Once that\'s natural, add the filter sweep. Don\'t try to use all effects at once.',
          quiz: {
            question: 'What is the "echo out" technique?',
            options: [
              'Applying echo to the incoming track as it enters the mix',
              'Using echo on both tracks simultaneously for a full effect',
              'Turning echo to 100% wet on the outgoing track while fading its fader down',
              'Triggering echo on the chorus of a track for emphasis',
            ],
            correct: 2,
            explanation: 'Echo out means you apply heavy echo to the outgoing track and then fade it down — the track "disappears into an echo" rather than cutting off abruptly. It\'s a smooth, professional way to exit a track.',
          },
        },
      },
    ],
  },

  {
    id: 'performance',
    title: 'Playing a Live Set',
    icon: '🎤',
    color: '#7c3aed',
    description: 'Read the crowd, structure your set, and perform confidently.',
    lessons: [
      {
        id: 'perf-1',
        title: 'Reading the Crowd',
        duration: '5 min',
        type: 'reading',
        content: {
          sections: [
            {
              heading: 'The Most Important DJ Skill',
              body: `Technical skills like beatmatching and EQ are learnable by anyone. What separates a great DJ from a good DJ is the ability to **read the crowd** — to understand what the people on the dancefloor need at any given moment.

The crowd tells you everything:
- Are people dancing? Energy is right.
- People walking off the floor? You went too hard, too fast, or too off-genre.
- People singing along? They love this track — maybe extend it or don't mix out so fast.
- Floor is packed but people look bored? You need a peak moment — an anthem or a harder track.`,
            },
            {
              heading: 'Set Structure',
              body: `A DJ set has an arc — like a story. You don't play your biggest track first.

**Typical 2-hour set structure:**

**0:00–20 min (Opening):** Warm up the crowd. Play groovy, mid-energy tracks. Let the vibe build naturally.

**20–60 min (Build):** Gradually increase the energy. Introduce more upfront, higher-BPM tracks.

**60–90 min (Peak):** This is the climax. Your biggest tracks, highest energy, most memorable moments.

**90–120 min (Cool down):** Bring the energy back down. Leave people satisfied, not exhausted.`,
            },
            {
              heading: 'Practical Performance Tips',
              body: `1. **Prepare more tracks than you need** — bring 2x the number you think you'll play. You need options.

2. **Never look panicked** — the crowd mirrors your energy. If you look calm and confident, they feel safe.

3. **Watch the dancefloor, not your screen** — every 30 seconds, look up from your laptop/phone and observe the room.

4. **Plan ahead** — while a track plays, you should be thinking 2 tracks ahead. Don't wait until the outro to pick the next song.

5. **Trust your preparation** — if you've practiced, the technical stuff is autopilot. Focus on the vibe.

6. **Record every practice session** — listen back critically. Your ears hear things in playback that you miss in the moment.`,
            },
          ],
          tip: 'Before practicing, create a "setlist" of 5 tracks you want to mix in order. Practice that specific sequence 10 times until every transition is smooth. Then change the sequence. This builds real mixing fluency.',
          quiz: {
            question: 'You\'re 20 minutes into a set and people are walking off the dancefloor. What\'s the BEST response?',
            options: [
              'Play your biggest track immediately to win them back',
              'Don\'t change anything — keep playing what you had planned',
              'Assess why they\'re leaving (wrong genre? energy too low/high?) and adjust',
              'Turn the volume up to get their attention',
            ],
            correct: 2,
            explanation: 'When people leave the floor, it\'s feedback. Assess the situation: Were you playing the wrong genre for the crowd? Was the energy too low or too aggressive too soon? Then adjust. Blindly playing your biggest track when the floor isn\'t warmed up often makes things worse.',
          },
        },
      },
      {
        id: 'perf-2',
        title: 'Setting Up Your Workflow',
        duration: '6 min',
        type: 'reading',
        content: {
          sections: [
            {
              heading: 'Organizing Your Music',
              body: `Your music library is your most important tool. Disorganized libraries lead to fumbling around during a gig.

**In Serato:**
- Create crates (folders) by genre, energy level, and BPM range
- Example crates: "House 120-125", "Hip-hop Bangers", "Warm Up", "Peak Hour"
- Use the BPM and key columns to sort within crates

**In djay:**
- Access your Apple Music or Spotify library directly (with a subscription)
- Create playlists in Apple Music/Spotify organized by energy level
- djay's AI DJ feature can suggest next tracks — good for learning what works together`,
            },
            {
              heading: 'Key Compatibility (Harmonic Mixing)',
              body: `**Musical key** is which notes a song uses. When two songs are in compatible keys, they sound harmonious together. When they clash, it sounds "off" even if the BPM is perfect.

**The Camelot Wheel** (used in Serato and djay):
- Each key has a number (1-12) and a letter (A = minor, B = major)
- Compatible keys are adjacent numbers: 8A mixes well with 7A, 8A, or 9A
- Same number, different letter (8A and 8B) also works well

Both Serato and djay display the Camelot key on each track. Try to move to adjacent keys in your set for the smoothest-sounding transitions.`,
            },
            {
              heading: 'Practice Schedule',
              body: `Building DJ skills requires consistent, deliberate practice. Here's a weekly plan:

**Day 1–2: Beatmatching fundamentals**
Practice manual beatmatching. Load same track on both decks, offset one, sync manually.

**Day 3: EQ and bass swaps**
Practice 20 transitions in a row, focusing ONLY on clean bass swaps.

**Day 4: Transitions + timing**
Practice identifying phrase boundaries and starting your mix on time.

**Day 5: Effects**
Add one effect to your arsenal. Practice echo-outs until automatic.

**Day 6: Full set**
Mix 6–8 tracks end-to-end without stopping. Record it and listen back.

**Day 7: Ear training**
Listen to DJ mixes from professionals. Identify what transitions they use and when.`,
            },
          ],
          tip: 'Your first 100 hours of practice will feel messy. That\'s normal. Every great DJ has a story about trainwrecks and moments of silence. Push through that phase — on the other side is flow.',
          quiz: {
            question: 'On the Camelot wheel, you\'re playing a track in key 8A. Which key would be MOST harmonically compatible for the next track?',
            options: [
              '1A',
              '12B',
              '7A or 9A',
              '4B',
            ],
            correct: 2,
            explanation: 'On the Camelot wheel, adjacent numbers are harmonically compatible. 8A mixes cleanly with 7A, 8A, 9A, or 8B. Moving to 1A or 4B would be a key clash.',
          },
        },
      },
    ],
  },
]

export const TOTAL_LESSONS = MODULES.reduce((acc, m) => acc + m.lessons.length, 0)

export function getLessonById(lessonId) {
  for (const module of MODULES) {
    const lesson = module.lessons.find(l => l.id === lessonId)
    if (lesson) return { lesson, module }
  }
  return null
}

export function getNextLesson(currentLessonId) {
  const allLessons = MODULES.flatMap(m => m.lessons.map(l => ({ ...l, moduleId: m.id })))
  const idx = allLessons.findIndex(l => l.id === currentLessonId)
  return idx >= 0 && idx < allLessons.length - 1 ? allLessons[idx + 1] : null
}

export function getPrevLesson(currentLessonId) {
  const allLessons = MODULES.flatMap(m => m.lessons.map(l => ({ ...l, moduleId: m.id })))
  const idx = allLessons.findIndex(l => l.id === currentLessonId)
  return idx > 0 ? allLessons[idx - 1] : null
}
