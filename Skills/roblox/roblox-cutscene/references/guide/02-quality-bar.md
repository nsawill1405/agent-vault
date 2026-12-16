## The quality bar (what "anime level" means here)

- **A story, not a montage.** Someone changes: arrogant -> humbled, beaten -> victorious. Write
  the value change first; the camera then carries it (low on whoever has power, high on whoever
  is losing, the reversal as one crane move).
- **Film grammar holds the action together**: one side of the 180 line, cut mid-motion, 30-degree
  rule, readable mediums for exchanges, ECUs for decisions, wides for geography and aftermath.
  `references/shot-grammar.md` has sizes with Roblox FOVs and stud distances.
- **Cuts carry the eye; characters never teleport.** At every cut the subject opens where the
  viewer's eye already is (collocation), then the camera glides to its framing; big angle changes
  hide inside a matched whip pan. The review note for the failure: "it just cuts between camera
  angles... it looks like characters teleport". Measured with `cut_audit.lua`: aim for a non-whip
  mean jump under 0.05 screen widths. `references/shot-grammar.md` section 10 has the research.
- **Anime impact is timing and compositing, not smooth motion**: holds then bursts, hit-stop,
  impact frames, speed lines, flashes, grade shifts. Ration them to the hits that matter
  (three or four per minute), or nothing hits.
- **Hits need connective tissue.** A chain that cuts from one KO straight to the next reads as
  jumpy. Put a short beat between them (`sc.gap(at, dur)` opens the time, then author into it),
  and vary the kind: the next fighter's wind-up, a turn carried by the camera, the environment
  reacting, a look between partners, the occasional body on the floor. The same beat after every
  hit is its own monotony (five follow-through body shots in a row were rejected).
- **Faces carry the beats.** Every character gets 4-5 drawn expressions (1024 px; 512 read
  soft); the swap at the power-up is the reversal made visible.
- **Pace is contrast.** Fast blocks (0.25-0.7 s cuts: arrival, assault, KO chain) against held
  beats (a face before the storm, 2 s of slow motion, a 2-3 s physics collapse, the aftermath).
  A run of evenly paced 1-2 s shots reads as slow, however much happens in it. But every story beat
  must be readable: about 1.5-3 s each (a first cut ran 12 shots in 9 s: "Everything is too quick
  and its not obvious what is going on"; the approved one ran 28 s). Slow BEATS never mean slow
  MOTION: moves stay 0.08-0.22 s with anticipation, throws and travelling moves 0.2-0.35 s, walks
  8 studs/s, and the extra time goes into holds ("movements all look really floaty and slow").
- **An action reads on the FACE.** A consume / absorb / cast beat gets a drawn face per stage (a
  fire-eating beat: wide fanged inhale, puffed cheeks, eyes shut on the swallow, the grin only
  after), the effect visibly travels INTO the receiving body part, the eyes and mouth stay uncovered
  (measured), and attached effects sit outside the caster's limbs. Effects that only fade "just
  look like hes smiling and the flammes are dissapearing".
- **Moves are choreography, not poses.** Each signature move gets a staged idea (a storm of
  stretched fists, a blade caught in two fingers, clones erased by one swipe), and anything that
  extends a body starts exactly where the real limb ends.
- **Hits land physically.** A slam gets four impact flips, a crater and a dust cloud; a body into
  a wall or car makes contact ON its surface, the thing breaks with real physics (fracture,
  physics_prop), and the body RAGDOLLS from the contact: it never stays upright where its last
  key left it. Every strike is MEASURED to touch its target on the impact frame (limb tip to target
  surface), and the strike's key ARRIVES on that frame. When the body must stay in a shot, author
  the tumble (bounces, roll, skid) instead: a ragdoll that leaves frame is worse than none.
- **Powers have a signature, never a pop.** A teleport opens a sparkle (`sc.flare`, screen-sized,
  preloaded) a beat before the body, and leaves a smaller one where it left.
- **Every move sounds like itself.** 40-60 sound roles a minute; a signature sound per move;
  generic hits rotate variants with pitch jitter. Repetition is the first thing heard.
