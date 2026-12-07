/* ===================================================================
   MHR DECK LAB — learn-ui.js (v8.04) · K1 "Start Here: How to Play Marvel Hero Rush"
   ===================================================================
   Halaman belajar bertahap untuk pemain TCG lain DAN orang yang belum pernah main TCG.
   Tanpa akun: bisa dibaca pengunjung yang belum login. Progres hanya di localStorage
   ('mhr_learn_v1', perangkat ini saja).
   Rute:
     #learn          daftar tahap + progres
     #learn/<slug>   satu pelajaran: tujuan, isi, Key terms, Check yourself (pilihan ganda
                     + penjelasan), Previous/Next, kotak "Try it" ke Learn to Play Battle Sim
   Sumber isi: Comprehensive Rules (nomor pasal sama di CR 1.03 dan CR 1.05 kecuali yang
   ditandai NEW). Ditulis ulang dengan kata-kata sendiri, bukan salinan rulebook. Teks kartu
   contoh diambil LANGSUNG dari cards.js (nm_en / e_en resmi), tidak diterjemahkan sendiri.
   Halaman ini TIDAK menggantikan Site Guide (#panduan, GUIDE), Learn to Play Battle Sim
   (#sim/learn) maupun tab Rules Battle Sim; ia pintu masuk yang menaut ke keduanya.
   Pelajaran 6–7 baru kerangka (soon:true) — diisi di tugas berikutnya.
   Halaman statis learn/<slug>.html (untuk Google & preview link) dibuat oleh
   tools/generate_learn_pages.js dari data LESSONS di berkas ini — WAJIB dijalankan ulang
   setiap isi/judul pelajaran berubah.
   Dipanggil dari setPage('learn') di index.html. Global dari blok inline (DB, artThumb,
   artFile, imgFallback, setPage, state) dicek dengan typeof sebelum dipakai.
   =================================================================== */
(function(){
  const E = s => String(s==null?'':s).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const $q = s => (typeof document !== 'undefined') ? document.querySelector(s) : null;
  const ref = s => `<span class="pd-ref">${s}</span>`;
  const NEWNOTE = 'CR 1.05 is released in China; CR 1.03 is still the reference for Indonesian events.';
  const isNew = (tag, txt) => `<div class="ln-new"><span class="ln-new-tag">${tag}</span><div>${txt}<small>${NEWNOTE}</small></div></div>`;
  const SIM = '#sim/learn';

  /* ---------- kartu contoh: data & gambar dari cards.js (teks resmi Inggris) ---------- */
  function cardBox(no, caption){
    if(typeof DB === 'undefined') return '';
    const c = DB.find(d=>d.no===no); if(!c) return '';
    const r = c.ra[0];
    const img = (typeof artThumb === 'function') ? artThumb(no, r) : '';
    const full = (typeof artFile === 'function') ? artFile(no, r) : img;
    const COLN = {Merah:'Red',Kuning:'Yellow',Biru:'Blue',Hijau:'Green',Orange:'Orange',Purple:'Purple',Ungu:'Purple',Oranye:'Orange'};
    return `<figure class="ln-card">
      <a href="${E(full)}" target="_blank" rel="noopener"><img src="${E(img)}" alt="${E(no+' '+(c.nm_en||c.nm))}" loading="lazy"${typeof imgFallback==='function'?` onerror="imgFallback(this,'${E(no)}')"`:''}></a>
      <figcaption><b>${E(c.nm_en||c.nm)}</b>
        <span>${E(no)} · ${E(COLN[c.c]||c.c)} · Lv${c.l} · R-${c.r} · Attack Power ${c.p}</span>
        <span>Trait: <i>${E(c.f)}</i></span>
        <q>${E(c.e_en||'')}</q>
        ${caption?`<em>${caption}</em>`:''}</figcaption>
    </figure>`;
  }

  /* ---------- papan (diagram HTML) ---------- */
  const slot = (t, cls) => `<span class="ln-sl ${cls||''}">${t}</span>`;
  function boardHTML(){
    const side = (who, flip) => {
      const rows = [ `<div class="ln-row">${slot('BACK')}</div>`, `<div class="ln-row">${slot('WING')}${slot('WING')}</div>`, `<div class="ln-row">${slot('FRONT','fr')}</div>` ];
      const base = `<div class="ln-base"><span>BASE · up to 6 cards</span><div>${'<i></i>'.repeat(6)}</div></div>`;
      /* BASE selalu di belakang BATTLE pemiliknya: lawan di atas, Anda di bawah */
      return `<div class="ln-side ${who}"><b class="ln-who">${who==='op'?'Opponent':'You'}</b>${flip ? base + rows.join('') : rows.slice().reverse().join('') + base}</div>`;
    };
    return `<div class="ln-board" aria-label="Diagram of the playing field">
      ${side('op', true)}
      <div class="ln-mid">⇅ the two FRONTs face each other</div>
      ${side('me', false)}
      <div class="ln-off"><span>Deck</span><span>Rush Point Deck</span><span>Timeline</span><span>RETREAT</span><span>VOID</span><span>HAND</span></div>
    </div>`;
  }
  function distHTML(){
    return `<div class="pd-line ln-dist"><span>Your BACK</span><i>1</i><span>Your WING</span><i>1</i><span>Your FRONT</span><i>1</i>
      <span class="op">Opp. FRONT</span><i>1</i><span class="op">Opp. WING</span><i>1</i><span class="op">Opp. BACK</span></div>`;
  }
  const flow = (arr, on) => `<div class="ln-flow">${arr.map((x,i)=>`<span${on===i?' class="on"':''}><b>${i+1}</b>${x}</span>`).join('')}</div>`;
  const PHASES = ['Start of Turn','Draw Phase','Action Phase','Battle Phase','Counter Phase','End Phase'];
  const tip = (t, h) => `<div class="pd-box ln-tip"><b>${t}</b> ${h}</div>`;
  const oops = h => `<div class="pd-box warn ln-oops"><b>Common mistake:</b> ${h}</div>`;

  /* ======================= PELAJARAN =======================
     slug, n, title, short (meta description), goal, min (menit baca), body(),
     terms [[istilah, arti]], quiz [{q, o:[...], a, why}], sim {k: nomor pelajaran di
     Learn to Play, t: judul}, ref (pasal utama). soon:true = kerangka saja. */
  const LESSONS = [
  {
    slug:'what-is-mhr', n:0, title:'What is Marvel Hero Rush and how do you win?', min:3,
    short:'Marvel Hero Rush in 3 minutes: a 1-on-1 Marvel trading card game. Learn the three ways to win, starting with 9 Rush Points on your Timeline.',
    goal:'Know what you are trying to do in a game of Marvel Hero Rush.',
    ref:'103',
    body:()=>`
      <p><b>Marvel Hero Rush</b> (MHR) is a <b>trading card game</b> (TCG): a game where each player brings their own deck of cards and plays them against one other player. You collect cards, build a deck, and play 1-on-1.</p>
      <p>Every card in your deck is a <b>Character</b>, a Marvel hero or villain. You put Characters onto your side of the table, and they attack your opponent's side.</p>
      <h3>Three ways to win ${ref('103.1')}</h3>
      <div class="pd-box win">
        <b>1. You have 9 Rush Points in your Timeline.</b> ${ref('103.1.a')} This is how most games end.<br><br>
        <b>2. Your opponent's Deck has 0 cards.</b> ${ref('103.1.b')} So drawing too many cards can make you lose.<br><br>
        <b>3. A card effect says you win.</b> ${ref('103.1.c')}
      </div>
      <h3>Where do Rush Points come from?</h3>
      <p>Besides your deck, you bring <b>9 Rush Point cards</b>. They sit face-down in a separate pile. Each time one of your Characters successfully attacks an <b>empty</b> spot on your opponent's battle line, you move the top Rush Point card onto your <b>Timeline</b> ${ref('303.2.a.4.3.3.2.1')}. That empty spot is called a <b>Weakness</b>.</p>
      <p>So the game is a race: score 9 Rush Points before your opponent does, and keep your own battle line full so they can't score.</p>
      ${tip('Already play other card games?','There are no life points and no mana or energy cards. You win by scoring Rush Points. Big Characters are paid for by sending your own cards from the table to the discard pile (Lesson 4).')}
      ${tip('A game is short.','You draw 2 cards every turn and can put up to 3 Characters into play, so things move fast. Most games end with someone reaching 9 Rush Points.')}`,
    terms:[
      ['Trading card game (TCG)','A game where each player brings their own deck of collectible cards.'],
      ['Character','The only type of card in your 50-card Deck: a Marvel hero or villain.'],
      ['Rush Point','A separate card. You need 9 in your Timeline to win.'],
      ['Timeline','The area where your scored Rush Points go.'],
      ['Weakness','An empty spot in your opponent\'s battle line. Hitting it scores a Rush Point.']
    ],
    quiz:[
      {q:'How many Rush Points in your Timeline do you need to win?', o:['6','9','10'], a:1, why:'You win as soon as there are 9 Rush Points in your Timeline (103.1.a).'},
      {q:'Your opponent has 0 cards left in their Deck. What happens?', o:['They shuffle their RETREAT back in','Nothing until their next Draw Phase','You win the game'], a:2, why:'If the opposing player\'s Deck contains 0 cards, you win (103.1.b). In Battle Sim this is checked right away, even in the middle of drawing.'},
      {q:'How do you score a Rush Point?', o:['Defeat any opposing Character','Successfully attack an empty spot (a Weakness) in the opponent\'s battle line','Draw a Rush Point card'], a:1, why:'Only a successful attack on a Weakness moves a Rush Point to your Timeline (303.2.a.4.3.3.2.1). Defeating a Character does not score by itself.'}
    ],
    sim:{k:1, t:'The board and how to win'}
  },
  {
    slug:'deck-and-cards', n:1, title:'Your deck and how to read a card', min:5,
    short:'Marvel Hero Rush deck rules (50 Characters, up to 2 colours, up to 3 per name, 9 Rush Points) and how to read every part of a card.',
    goal:'Know what makes a legal deck and what every number on a card means.',
    ref:'101 · 201 · 202',
    body:()=>`
      <h3>Deck rules ${ref('101')}</h3>
      <div class="ln-rules">
        <div><b>50</b><span>Characters, exactly. No more, no less. ${ref('101.1.b')}</span></div>
        <div><b>2</b><span>colours at most. ${ref('101.1.c')}</span></div>
        <div><b>3</b><span>copies at most of the same Character name. ${ref('101.1.d')}</span></div>
        <div><b>9</b><span>Rush Points in a separate Rush Point Deck. Any Rush Points are fine. ${ref('101.2')}</span></div>
      </div>
      <p>The name means the <b>whole</b> name, including the title in brackets ${ref('201.7.b')}. 「Hero File」Hulk and 「Tough Guardian」Hulk are different names, so you may play 3 of each. The same name printed in another language, with another card number or another rarity, still counts as the same name ${ref('201.7.d–e')}.</p>
      ${tip('Let the site check it.','The <a href="#build">Deck Builder</a> on this site counts cards, colours and names for you and warns you before you share a deck.')}
      <h3>Reading a Character ${ref('201.3')}</h3>
      <div class="ln-cards">${cardBox('SD02-004','A card with an effect: the COUNTER ability (Lesson 5).')}${cardBox('SD01-013','A "Hero File" card has no effect text: perfect for learning.')}</div>
      <ul class="ln-anat">
        <li><b>Colour</b> ${ref('201.5')} — the gem in the top-left corner, also lit up in the strip at the bottom-left. There are 6 colours: red, yellow, blue, green, orange and purple.</li>
        <li><b>Level (Lv)</b> ${ref('201.6')} — Lv1 to Lv6, top-left. It decides what it costs to put the Character into play (Lesson 4).</li>
        <li><b>Name</b> ${ref('201.7')} — in the middle. Used for the 3-copy rule and by card effects.</li>
        <li><b>Season</b> ${ref('201.8')} — "S" and a number, below the name on the left.</li>
        <li><b>Trait</b> ${ref('201.9')} — italic text below the name on the right, for example <i>Human/Avengers</i>. Card effects often look for a trait.</li>
        <li><b>Effects</b> ${ref('201.10')} — below the name. The coloured tag tells you when the effect works (Lesson 6).</li>
        <li><b>Range (R)</b> ${ref('201.11')} — "R-" and a number at the bottom right: how far the Character can attack (Lesson 5).</li>
        <li><b>Attack Power</b> ${ref('201.12')} — the number next to R. In a fight, the higher number wins.</li>
        <li><b>Card number and rarity</b> ${ref('201.13–14')} — top right, for example SD01-013 R. Rarity is about how rare the print is. It never changes how the card plays.</li>
      </ul>
      <p><b>Rush Point cards</b> only have a card number and rarity ${ref('202.4')}. They are not Characters and never go into your 50-card Deck.</p>`,
    terms:[
      ['Deck','Your 50 Characters, kept face-down.'],
      ['Rush Point Deck','Your 9 Rush Points, kept face-down in their own pile.'],
      ['Lv (Level)','1 to 6. Higher Lv Characters are stronger but cost more to play.'],
      ['R (Range)','How far a Character can attack. R0 cannot attack at all.'],
      ['Attack Power','The fighting number. Higher wins.'],
      ['Trait','A group label such as Avengers or Asgard, used by effects.'],
      ['Rarity','How rare the print is (R, SR, SEC…). It does not change the rules.']
    ],
    quiz:[
      {q:'Which deck is legal?', o:['48 Characters in 2 colours','50 Characters in 3 colours','50 Characters in 2 colours, no more than 3 of any name'], a:2, why:'Exactly 50 Characters, at most 2 colours, at most 3 per name (101.1).'},
      {q:'You have 3 「Hero File」Hulk. Can you also add 「Tough Guardian」Hulk?', o:['Yes: the full name with its title is different','No: both are called Hulk'], a:0, why:'The name includes everything printed in it, titles too (201.7.b). Different full name = different card for the 3-copy rule.'},
      {q:'A card has a rare SEC print. What does that change in play?', o:['Nothing: rarity never changes the rules','It gets +1000 Attack Power','It does not count toward the 3-copy limit'], a:0, why:'Rarity is only about the print (201.14). A SEC copy is the same card with the same name.'}
    ],
    sim:{k:1, t:'The board and how to win'}, extra:{href:'#build', t:'Open the Deck Builder'}
  },
  {
    slug:'the-board', n:2, title:'The board: FIELD, BATTLE, BASE and the other areas', min:4,
    short:'The Marvel Hero Rush playing field explained: BATTLE (FRONT, two WINGs, BACK), BASE with 6 slots, and the Deck, Rush Point Deck, Timeline, RETREAT, VOID and HAND.',
    goal:'Know every area of the table and what happens there.',
    ref:'102 · 302',
    body:()=>`
      ${boardHTML()}
      <h3>The FIELD ${ref('102.2')}</h3>
      <p>Your side of the table in play is the <b>FIELD</b>. It has two parts:</p>
      <ul>
        <li><b>BATTLE</b> ${ref('302.2–302.5')} — four spots, each holding <b>1 Character</b>: the <b>FRONT</b>, two <b>WINGs</b> and the <b>BACK</b>. Only Characters in BATTLE can attack ${ref('302.2.b')}.</li>
        <li><b>BASE</b> ${ref('302.6')} — up to <b>6 cards</b> in total: Characters and face-down cards together. Characters in BASE are safe from attacks but cannot attack either.</li>
      </ul>
      <p>An empty spot in BATTLE is a <b>Weakness</b> ${ref('301.20')}. If your opponent can reach it, they can score a Rush Point there.</p>
      <h3>Face-down cards in BASE ${ref('301.21')}</h3>
      <p>Once per turn you may put a card from your HAND <b>face-down</b> into your BASE (Lesson 4). A face-down card has no effects and only you may look at it. Its job is to help pay for big Characters: it counts as <b>Lv1</b> when you send it away to pay a cost ${ref('301.21.g')}.</p>
      <h3>Areas outside the FIELD ${ref('102.4 · 302.7–302.13')}</h3>
      <div class="pd-grid2">
        <div class="pd-term"><span class="k">Deck</span><p>Face-down pile. Nobody may look at it or change its order, but anyone may count it. 0 cards = its owner loses.</p></div>
        <div class="pd-term"><span class="k">Rush Point Deck</span><p>Your 9 Rush Points, face-down.</p></div>
        <div class="pd-term"><span class="k">Timeline</span><p>Where scored Rush Points go. 9 here = you win.</p></div>
        <div class="pd-term"><span class="k">RETREAT</span><p>Face-up pile for Retreated cards (for example, Characters that lost a fight or paid a cost) and discarded cards. Both players may look at it any time. (Other games call this a discard pile or graveyard.)</p></div>
        <div class="pd-term"><span class="k">VOID</span><p>Face-up pile for <b>Pruned</b> cards: cards removed by an effect. Also public.</p></div>
        <div class="pd-term"><span class="k">HAND</span><p>Your cards in hand. Secret, but the number of cards is public. No limit during the turn; at the end of your own turn you discard down to 9.</p></div>
      </div>
      ${oops('thinking BASE is only for face-down cards. Characters can be in BASE too, and face-down cards share the same 6 spots.')}`,
    terms:[
      ['FIELD','BATTLE + BASE: everything you have in play.'],
      ['BATTLE','FRONT, two WINGs and BACK. 1 Character each. Attacks happen here.'],
      ['BASE','Up to 6 cards: Characters and face-down cards.'],
      ['Weakness','An empty BATTLE spot.'],
      ['Face-down card','A card set face-down in BASE. No effects; worth Lv1 when paying a cost.'],
      ['RETREAT','Public pile for defeated and discarded cards.'],
      ['VOID','Public pile for Pruned (removed) cards.'],
      ['Prune','To put a card into the VOID.']
    ],
    quiz:[
      {q:'How many cards can your BASE hold?', o:['4','6, face-down cards included','Unlimited'], a:1, why:'The BASE limit is 6 cards, Characters and face-down cards together (302.6).'},
      {q:'Which of your Characters can attack?', o:['Any Character on the FIELD','Only Characters in BATTLE','Only the FRONT'], a:1, why:'A Character can only attack while it is in BATTLE (302.2.b). FRONT, WINGs and BACK can all attack.'},
      {q:'Your Character loses a fight. Where does it go?', o:['RETREAT','VOID','Back to your HAND'], a:0, why:'The losing Character is Retreated: it goes to its owner\'s RETREAT (303.2.a.4.3.3.1, 301.3.e).'}
    ],
    sim:{k:1, t:'The board and how to win'}
  },
  {
    slug:'starting-the-game', n:3, title:'Starting the game: shuffle, draw 6, mulligan', min:3,
    short:'How a Marvel Hero Rush game starts: shuffle, choose the first player, draw 6, mulligan, and the special rules for the first player\'s first turn.',
    goal:'Set up a game on your own and know the first player\'s limits.',
    ref:'303.1',
    body:()=>`
      <h3>Setup, step by step ${ref('303.1')}</h3>
      <ol class="ln-steps">
        <li>Each player shuffles their 50-card Deck and puts it face-down ${ref('303.1.a')}.</li>
        <li>Each player puts their 9 Rush Points face-down as their Rush Point Deck ${ref('303.1.b')}.</li>
        <li>Decide who goes first with any method both players agree on, such as a coin toss or a dice roll ${ref('303.1.c')}.</li>
        <li>Each player draws <b>6 cards</b> ${ref('303.1.d')}.</li>
        <li><b>Mulligan</b> (redraw), once each, first player decides first ${ref('303.1.e')}: put any number of cards you don't want face-down on the <b>bottom</b> of your Deck, draw the same number from the top, then shuffle your Deck. You may also keep your hand.</li>
        <li>The first player starts their turn ${ref('303.1.f')}.</li>
      </ol>
      <div class="pd-box warn"><b>The first player's first turn is limited:</b>
        <ul>
          <li>They may CALL (play) only <b>1</b> Character in the Action Phase instead of 3 ${ref('303.2.a.3.1.2.3')}.</li>
          <li>They <b>skip the Battle Phase</b>, so nobody attacks on turn 1 ${ref('303.2.a.4.1')}.</li>
          <li>Everything else is normal: they still draw 2 in the Draw Phase and may still do Base Deployment.</li>
        </ul></div>
      ${tip('What makes a good opening hand?','A few Lv1–3 Characters you can play right away. A hand full of Lv5–6 cards is hard to start with, because big Characters need cards on the FIELD to pay for them (Lesson 4).')}
      ${oops('thinking the mulligan is all-or-nothing. You choose which cards go back: 0, some or all 6.')}`,
    terms:[
      ['First player / second player','Who takes the first turn. Decided by a method both agree on.'],
      ['Mulligan','Swapping some cards of your opening hand once, before the game starts.'],
      ['Turn Player','The player whose turn it is.'],
      ['CALL','Putting a Character from your HAND onto your FIELD.']
    ],
    quiz:[
      {q:'Where do the cards you mulligan go?', o:['RETREAT','The bottom of your Deck, then you shuffle','The VOID'], a:1, why:'Put them face-down on the bottom, draw the same number, then shuffle your Deck (303.1.e).'},
      {q:'It is the first player\'s very first turn. What can they do?', o:['CALL up to 3 Characters and attack','CALL 1 Character, and skip the Battle Phase','Nothing except draw'], a:1, why:'On their first turn the first player may CALL only once (303.2.a.3.1.2.3) and skips the Battle Phase (303.2.a.4.1).'},
      {q:'Does the first player draw in their first Draw Phase?', o:['Yes, 2 cards like every turn','No, the first player never draws on turn 1'], a:0, why:'The Draw Phase rule (303.2.a.2.1) has no exception for the first turn: the Turn Player draws 2.'}
    ],
    sim:{k:2, t:'Your first turn: set, CALL, attack'}
  },
  {
    slug:'a-turn', n:4, title:'One turn, phase by phase', min:6,
    short:'The six phases of a Marvel Hero Rush turn: draw 2, Base Deployment, CALL up to 3 Characters, paying for Lv4+ Characters, BATTLE-BASE MOVE, Counter Phase and the 9-card hand limit.',
    goal:'Know what you may do in each phase, and how to pay for big Characters.',
    ref:'303.2',
    body:()=>`
      ${flow(PHASES)}
      <h3>1. Start of Turn ${ref('303.2.a.1')}</h3>
      <p>Effects that say "at the start of the turn" happen now.</p>
      <h3>2. Draw Phase ${ref('303.2.a.2')}</h3>
      <p>You draw <b>2 cards</b>.</p>
      <h3>3. Action Phase ${ref('303.2.a.3')}</h3>
      <p>This is where you build your board. Do any of these, in any order, then say you are done ${ref('303.2.a.3.2')}:</p>
      <div class="ln-acts">
        <div><b>Base Deployment</b> <small>once per turn</small> ${ref('303.2.a.3.1.1')}<p>Put 1 card from your HAND face-down into your BASE, then draw 1 card. It costs nothing and gives you a card back, so it is almost always worth doing.</p></div>
        <div><b>CALL</b> <small>up to 3 times (1 on the first player's first turn)</small> ${ref('303.2.a.3.1.2')}<p>Put a Character from your HAND onto your FIELD: into an empty BATTLE spot or into your BASE.</p></div>
        <div><b>BATTLE-BASE MOVE</b> <small>once per Character per turn</small> ${ref('303.2.a.3.1.3')}<p>Move a Character between BATTLE and BASE. A Character that came onto the FIELD this turn cannot do this yet ${ref('303.2.a.3.1.3.3')}. A face-down card that was flipped face-up is the exception ${ref('301.22.b')}.</p></div>
        <div><b>Activated effects</b> ${ref('303.2.a.3.1.4')}<p>Use an ACTI or COUNTER ACTI effect on one of your cards (Lesson 6).</p></div>
      </div>
      <h3>What does a CALL cost? ${ref('301.19')}</h3>
      <div class="pd-grid2">
        <div class="pd-term"><span class="k">Lv1 – Lv3</span><p>Free. Just put the Character onto your FIELD ${ref('301.19.a')}.</p></div>
        <div class="pd-term"><span class="k">Lv4 – Lv6</span><p>First Retreat cards from <b>your FIELD</b> (BATTLE or BASE) whose Lv adds up to <b>exactly</b> the new Character's Lv. Each face-down card counts as Lv1 ${ref('301.19.b · 301.21.g')}.</p></div>
      </div>
      <div class="pd-box ln-ex"><b>Example:</b> to CALL 「Hero File」Iron Man (Lv6), Retreat 「Hero File」Thor (Lv3) from BATTLE plus 3 face-down cards from BASE: 3 + 1 + 1 + 1 = 6. A Lv4 plus a Lv3 (= 7) would <b>not</b> work: the total must match exactly.</div>
      ${tip('Free spot:','if a card you Retreat as the cost was in BATTLE, its spot is free again, so the new Character may go right there' + ' ' + ref('301.43') + '.')}
      ${oops('trying to pay a cost with cards from your HAND. The cost always comes from your FIELD.')}
      <h3>4. Battle Phase ${ref('303.2.a.4')}</h3>
      <p>Your Characters in BATTLE attack. This has its own lesson: <a href="#learn/battle">Lesson 5</a>.</p>
      <h3>5. Counter Phase ${ref('303.2.a.5')}</h3>
      <p>After the battles, both players get one more chance to act. Your <b>opponent goes first</b>, then you, taking turns. Each time you may ${ref('303.2.a.5.2')}:</p>
      <ul><li><b>COUNTER CALL</b> a Character that has the COUNTER ability (each player at most once in this phase; this is separate from the one COUNTER CALL allowed in the Battle Phase),</li><li>use a <b>COUNTER ACTI</b> effect, or</li><li><b>pass</b>.</li></ul>
      <p>When both players pass one after the other, the phase ends ${ref('303.2.a.5.3')}.</p>
      <h3>6. End Phase ${ref('303.2.a.6')}</h3>
      <p>"At the end of the turn" effects happen, effects that last "this turn" stop, and if the Turn Player has more than 9 cards in HAND they discard down to 9 ${ref('303.2.a.6.1.3')}. Then the other player's turn begins.</p>
      ${tip('Your Action Phase can feel quiet.','Nothing happens until you act and then end it. In Battle Sim, the big button "⚔ Start Battle" ends your Action Phase.')}`,
    terms:[
      ['Phase','One part of a turn. A turn has 6, always in the same order.'],
      ['Base Deployment','Once per turn: set 1 card from HAND face-down in BASE, then draw 1.'],
      ['CALL','Put a Character from HAND onto your FIELD. Up to 3 per turn.'],
      ['Cost (Lv4+)','Retreat cards from your FIELD whose Lv adds up exactly to the new Character\'s Lv.'],
      ['Retreat','Send a card to the RETREAT pile.'],
      ['BATTLE-BASE MOVE','Move a Character between BATTLE and BASE, once per Character per turn.'],
      ['COUNTER CALL','Calling a Character with the COUNTER ability outside your Action Phase.'],
      ['Pass','Choosing to do nothing when it is your chance to act.']
    ],
    quiz:[
      {q:'You want to CALL a Lv5 Character. Which cost works?', o:['A Lv3 Character + 2 face-down cards','A Lv4 + a Lv2 Character','2 cards from your HAND'], a:0, why:'3 + 1 + 1 = 5, exactly the Lv. 4 + 2 = 6 is too much, and the cost must come from your FIELD, not your HAND (301.19.b, 301.21.g).'},
      {q:'How often may you do Base Deployment?', o:['Once per turn, and you draw 1 card after it','Up to 3 times per turn','Only on your first turn'], a:0, why:'Once per turn in the Action Phase; after setting the card you draw 1 (303.2.a.3.1.1).'},
      {q:'You CALL a Character into BASE this turn. Can it move to BATTLE right away?', o:['Yes, with a BATTLE-BASE MOVE','No, not this turn'], a:1, why:'A Character placed onto the FIELD during the current turn cannot do a BATTLE-BASE MOVE (303.2.a.3.1.3.3). CALL it straight into BATTLE if you want it to attack.'}
    ],
    sim:{k:3, t:'Big Characters: CALL with a cost'}, sim2:{k:2, t:'Your first turn: set, CALL, attack'}
  },
  {
    slug:'battle', n:5, title:'Battle: range, attack order, Counter Step and Rush Points', min:7,
    short:'How attacks work in Marvel Hero Rush: rearranging, attack order FRONT to WING to BACK, Range and distance, Weakness, the Counter Step, Attack Power and scoring Rush Points.',
    goal:'Attack in the right order, pick legal targets, and know how a fight is decided.',
    ref:'303.2.a.4',
    body:()=>`
      <p>The Battle Phase is where Rush Points are scored. The first player skips it on their very first turn ${ref('303.2.a.4.1')}.</p>
      <h3>1. Rearrange (optional) ${ref('303.2.a.4.2.1')}</h3>
      <p>Before attacking, you may <b>once</b> rearrange the Characters in your BATTLE (up to all 4). This does not count as moving them.</p>
      <h3>2. Attack in order ${ref('303.2.a.4.2.2')}</h3>
      ${flow(['FRONT','WING (you pick which first)','BACK'])}
      <p>Each Character gets <b>1 attack</b> per turn ${ref('303.2.a.4.4')}. You may skip it, but then it is lost for this turn ${ref('303.2.a.4.7')}. Once you declare an attack, it must go ahead ${ref('303.2.a.4.5')}.</p>
      <h3>3. Range: who can you reach? ${ref('303.2.a.4.3.1.1')}</h3>
      <p>Count the steps from your attacker to the target. Each step is 1. The attacker can choose a target whose distance is <b>equal to or less than its R</b>:</p>
      ${distHTML()}
      <table class="pd-table"><tr><th>Attacker in</th><th>Opp. FRONT</th><th>Opp. WING</th><th>Opp. BACK</th></tr>
        <tr><td>FRONT</td><td>R1</td><td>R2</td><td>R3</td></tr>
        <tr><td>WING</td><td>R2</td><td>R3</td><td>R4</td></tr>
        <tr><td>BACK</td><td>R3</td><td>R4</td><td>R5</td></tr></table>
      <p>The target is either an opposing <b>Character in BATTLE</b> or an empty spot, a <b>Weakness</b>. A Character with R0, or with nothing in range, cannot attack ${ref('303.2.a.4.6')}. Characters in BASE can never be attacked.</p>
      <h3>4. Counter Step: both players may respond ${ref('303.2.a.4.3.2')}</h3>
      <p>After the target is chosen, players take turns, <b>starting with the defending player</b> ${ref('303.2.a.4.3.2.1')}. Each time, a player may:</p>
      <ul><li><b>COUNTER CALL</b> a Character with COUNTER (each player at most once per turn for <b>all</b> attacks in the Battle Phase together, not once per attack; the Counter Phase has its own separate one) ${ref('303.2.a.4.3.2.3.1')},</li><li>use a <b>COUNTER ACTI</b> effect, or</li><li><b>pass</b>.</li></ul>
      <p>When both pass one after the other, the step ends. If the target stops being a legal target (for example, the defender COUNTER CALLs a Character into the empty spot being attacked), the attacker chooses a target again ${ref('303.2.a.4.3.2.2')}.</p>
      <div class="ln-cards">${cardBox('SD02-004','Hold this in your HAND during your opponent\'s turn: COUNTER CALL it into the empty spot they attack.')}</div>
      <h3>5. Who wins? ${ref('303.2.a.4.3.3')}</h3>
      <div class="pd-grid2">
        <div class="pd-term"><span class="k">Character vs Character</span><p>Compare Attack Power. The higher one <b>Wins the Fight</b>; the other is Retreated. <b>Equal = BOTH LOSE</b>: both are Retreated ${ref('303.2.a.4.3.3.1')}. The attacker is not safe just because it attacked.</p></div>
        <div class="pd-term"><span class="k">Character vs Weakness</span><p>The attack succeeds: move the top card of your Rush Point Deck to your Timeline ${ref('303.2.a.4.3.3.2.1')}.</p></div>
      </div>
      <div class="pd-box ln-ex"><b>Example:</b> your 「Hero File」Hulk (FRONT, R1, 4500) attacks their 「Hero File」Falcon in FRONT (3500): Falcon is Retreated. Next your 「Hero File」Thor (WING, R4) can reach any spot: if their WINGs and BACK are empty, Thor attacks one of them and you score a Rush Point.</div>
      ${isNew('NEW in CR 1.05', `If the attacking Character leaves BATTLE at any moment during the Select Target Step or the Counter Step, or stops being a Character (for example it is turned face-down), the battle simply ends ${ref('303.2.a.4.3.1.7–8 · 303.2.a.4.3.2.8–9')}. Under CR 1.03 the battle ended only if the attacker left the FIELD or could no longer attack.`)}
      ${tip('Defending:','your best defence is a full battle line. Every empty BATTLE spot your opponent can reach is a possible Rush Point for them.')}
      ${oops('thinking a tie favours the attacker. Equal Attack Power means BOTH LOSE.')}`,
    terms:[
      ['Rearrange','Once per Battle Phase, swap your BATTLE Characters around. Not a move.'],
      ['Distance','Steps between two spots. Your BACK to the opposing BACK is 5.'],
      ['Attack Target','The Character or Weakness being attacked.'],
      ['Counter Step','The response window inside every attack. Defender acts first.'],
      ['Win the Fight / Lose the Fight','Higher Attack Power wins; the loser is Retreated.'],
      ['BOTH LOSE','Equal Attack Power: both Characters are Retreated.']
    ],
    quiz:[
      {q:'Your Character in FRONT has R1. Which opposing spot can it attack?', o:['Only the opposing FRONT','The FRONT or a WING','Any spot'], a:0, why:'From your FRONT, the opposing FRONT is 1 step away, a WING is 2 and the BACK is 3 (303.2.a.4.3.1.1).'},
      {q:'Your 4000 Attack Power Character attacks a 4000 Attack Power Character. Result?', o:['The attacker wins','Nothing happens','BOTH LOSE: both are Retreated'], a:2, why:'Equal Attack Power means BOTH LOSE and both are Retreated (303.2.a.4.3.3.1.3).'},
      {q:'In the Counter Step, who may act first?', o:['The attacking player','The defending player (the opponent of the Turn Player)','Whoever is faster'], a:1, why:'The opponent chooses first, then the Turn Player, and so on until both pass in a row (303.2.a.4.3.2.1).'}
    ],
    sim:{k:4, t:'Defend with a COUNTER'}, sim2:{k:5, t:'Finish the game'}
  },
  {
    slug:'effects-and-keywords', n:6, title:'Effects and keywords', soon:true,
    short:'Coming soon: TRIG, AUTO and ACTI effects, COUNTER, BLOCK, DOUBLE ATTACK, ASSAULT, AIR STRIKE, UNIQUE, QUICK ATTACK and ONSLAUGHT.',
    goal:'Read any effect on a card and know when it happens.',
    plan:['Effect types: TRIG (red), AUTO (green), ACTI (blue), COUNTER ACTI — 201.10, 304','Resolving effects and their order — 304.1','COUNTER, BLOCK, DOUBLE ATTACK, ASSAULT — 305.1–305.4','AIR STRIKE (AIR-ATTACK in the rulebook), UNIQUE — 305.5–305.6','QUICK ATTACK and ONSLAUGHT (new in CR 1.04) — 305.7–305.8']
  },
  {
    slug:'your-first-deck', n:7, title:'Your first deck and what to do next', soon:true,
    short:'Coming soon: pick a starter deck, build your first 50-card deck, and find a Weekly Rush to play at.',
    goal:'Get a deck in your hands and play your first real games.',
    plan:['Starter decks and what is in them','Building a first deck in the Deck Builder','Practising against the bot in Battle Sim','Finding a Weekly Rush at a local game store']
  }
  ];
  const READY = LESSONS.filter(L=>!L.soon);

  /* ---------------- progres (localStorage, perangkat ini saja) ---------------- */
  const KEY = 'mhr_learn_v1';
  function load(){ try{ const o = JSON.parse(localStorage.getItem(KEY) || '{}'); return { done: o.done || {}, ans: o.ans || {}, last: o.last || '' }; }catch(e){ return { done:{}, ans:{}, last:'' }; } }
  function save(p){ try{ localStorage.setItem(KEY, JSON.stringify(p)); }catch(e){} }
  const progress = () => { const p = load(); return { done: READY.filter(L=>p.done[L.slug]).length, total: READY.length, last: p.last }; };
  const allDone = () => { const p = progress(); return p.total > 0 && p.done >= p.total; };
  /* pelajaran yang disarankan berikutnya: yang pertama belum selesai */
  const nextLesson = () => { const p = load(); return READY.find(L=>!p.done[L.slug]) || null; };

  /* ---------------- meta (judul & deskripsi per halaman) ---------------- */
  let metaOrig = null;
  function setMeta(title, desc){
    document.title = title;
    const md = $q('meta[name="description"]'), og = $q('meta[property="og:description"]'), ot = $q('meta[property="og:title"]');
    if(!metaOrig) metaOrig = { d: md && md.getAttribute('content'), od: og && og.getAttribute('content'), ot: ot && ot.getAttribute('content') };
    if(md) md.setAttribute('content', desc); if(og) og.setAttribute('content', desc); if(ot) ot.setAttribute('content', title);
  }
  function leave(){
    if(!metaOrig) return;
    const md = $q('meta[name="description"]'), og = $q('meta[property="og:description"]'), ot = $q('meta[property="og:title"]');
    if(md && metaOrig.d != null) md.setAttribute('content', metaOrig.d);
    if(og && metaOrig.od != null) og.setAttribute('content', metaOrig.od);
    if(ot && metaOrig.ot != null) ot.setAttribute('content', metaOrig.ot);
    metaOrig = null;
  }
  const pageTitle = L => `${L.n}. ${L.title} — Learn Marvel Hero Rush — MHR Deck Lab`;
  const INDEX_TITLE = 'Start Here: How to Play Marvel Hero Rush — MHR Deck Lab';
  const INDEX_DESC = 'Learn to play the Marvel Hero Rush TCG step by step: short lessons with pictures and quick quizzes, for new players and players coming from other card games. Free, no account needed.';

  /* ---------------- tampilan ---------------- */
  function tryBox(L){
    const one = s => `<li><b>Learn to Play, lesson ${s.k}:</b> ${E(s.t)}</li>`;
    return `<aside class="ln-try"><span class="ln-try-k">🎮 Try it</span>
      <p>Play this on a real board in Battle Sim's <b>Learn to Play</b>, with a coach that tells you what to tap.</p>
      <ul>${one(L.sim)}${L.sim2?one(L.sim2):''}</ul>
      <div class="ln-try-a"><a class="nw-btn ln-main" href="${SIM}">⚔️ Practise it in Battle Sim</a>${L.extra?`<a class="nw-btn" href="${L.extra.href}">${E(L.extra.t)}</a>`:''}</div>
      <small>Battle Sim needs a free MHR Deck Lab account. These lessons don't.</small></aside>`;
  }
  function quizHTML(L, p){
    const ans = p.ans[L.slug] || {};
    return `<section class="ln-quiz" data-lnq="${E(L.slug)}"><h2>✅ Check yourself</h2>
      ${L.quiz.map((q,i)=>{
        const pick = ans[i], ok = pick === q.a;
        return `<div class="ln-q${pick!=null?(ok?' ok':' no'):''}" data-qi="${i}"><p><b>${i+1}.</b> ${E(q.q)}</p>
          <div class="ln-o">${q.o.map((o,j)=>`<button type="button" data-o="${j}" aria-pressed="${pick===j}"${pick===j?` class="${ok?'r':'w'}"`:''}>${E(o)}</button>`).join('')}</div>
          <div class="ln-why" ${pick==null?'hidden':''}>${pick==null?'':(ok?'<b>Right.</b> ':'<b>Not quite — try again.</b> ')+(ok?E(q.why):'')}</div></div>`;
      }).join('')}
      <div class="ln-qs">${p.done[L.slug]?'<span class="ln-ok">✓ Lesson complete</span>':`<button type="button" class="nw-btn" data-lnmark="${E(L.slug)}">Mark as complete</button><small>Answer every question correctly to complete the lesson automatically.</small>`}</div>
    </section>`;
  }
  function lessonHTML(L){
    const p = load();
    const i = LESSONS.indexOf(L), prev = LESSONS[i-1], next = LESSONS[i+1];
    const lastReady = READY[READY.length-1] === L;
    const crumbs = `<nav class="ln-crumb"><a href="#learn">Start Here</a> › Lesson ${L.n} of ${LESSONS.length-1}</nav>`;
    const dots = `<div class="ln-dots">${LESSONS.map(x=>`<a href="#learn/${x.slug}" class="${x===L?'on':''}${p.done[x.slug]?' ok':''}${x.soon?' soon':''}" title="${E(x.n+'. '+x.title)}">${x.n}</a>`).join('')}</div>`;
    const pn = `<nav class="ln-pn">${prev?`<a class="nw-btn" href="#learn/${prev.slug}">← ${prev.n}. ${E(prev.title)}</a>`:'<a class="nw-btn" href="#learn">← All lessons</a>'}${next?`<a class="nw-btn ln-main" href="#learn/${next.slug}" data-lnnext="${E(L.slug)}">${next.n}. ${E(next.title)}${next.soon?' (soon)':''} →</a>`:''}</nav>`;
    if(L.soon) return `${crumbs}${dots}<article class="ln-art"><span class="ln-kick">Lesson ${L.n} · coming soon</span><h1>${E(L.title)}</h1>
      <p class="ln-goal"><b>Goal:</b> ${E(L.goal)}</p><div class="pd-box"><b>This lesson is being written.</b> It will cover:<ul>${L.plan.map(x=>`<li>${E(x)}</li>`).join('')}</ul>
      Until then, the <a href="#panduan">Site Guide</a> and the <a href="#rules">Official Rules</a> cover these topics, and Battle Sim's <a href="#sim/rules">Rules tab</a> explains each keyword with examples.</div></article>${pn}`;
    const buy = (lastReady && window.MHRBuyUS && typeof window.MHRBuyUS.render === 'function') ? window.MHRBuyUS.render('k1-start-here') : '';
    return `${crumbs}${dots}<article class="ln-art">
      <span class="ln-kick">Lesson ${L.n} · about ${L.min} min · rules ${ref(L.ref)}</span>
      <h1>${E(L.title)}</h1>
      <p class="ln-goal"><b>Goal:</b> ${E(L.goal)}</p>
      <div class="ln-body pd-sec">${L.body()}</div>
      <section class="ln-terms"><h2>📖 Key terms</h2><dl>${L.terms.map(([k,v])=>`<div><dt>${E(k)}</dt><dd>${E(v)}</dd></div>`).join('')}</dl></section>
      ${quizHTML(L, p)}
      ${tryBox(L)}
      ${lastReady?`<section class="ln-endbox"><h2>🎉 You know the basics</h2><p>That's a whole turn, start to finish. Next: play a full game against the bot in Battle Sim, or build your first deck. Lessons 6 and 7 (effects, keywords and your first deck) are coming soon.</p>
        <div class="ln-try-a"><a class="nw-btn ln-main" href="${SIM}">⚔️ Practise in Battle Sim</a><a class="nw-btn" href="#build">🛠 Build a deck</a><a class="nw-btn" href="#lgs">📅 Find a Weekly Rush</a></div>${buy?`<div class="st-actions ln-buy">${buy}</div>`:''}</section>`:''}
      <p class="ln-src">Rule numbers refer to the Marvel Hero Rush Comprehensive Rules. They are the same in CR 1.03 and CR 1.05 unless marked NEW. Written in plain words by MHR Deck Lab; if anything here differs from the rulebook or an official ruling, the official text wins. Full text: <a href="#rules">Official Rules 1.03</a>.</p>
    </article>${pn}`;
  }
  function indexHTML(){
    const p = load(), pr = progress(), nx = nextLesson();
    const pct = Math.round(pr.done / (pr.total||1) * 100);
    return `<div class="ln-hero">
      <span class="ln-kick">Start Here · free · no account needed</span>
      <h1>How to Play <em>Marvel Hero Rush</em></h1>
      <p class="lead">Short lessons with pictures and a quick quiz at the end of each. Made for complete beginners and for players coming from other card games. About 30 minutes in total.</p>
      <div class="ln-prog"><div class="ln-bar"><i style="width:${pct}%"></i></div><span>${pr.done} of ${pr.total} lessons complete${pr.done?'':' · progress is saved on this device'}</span></div>
      <div class="ln-try-a">${nx?`<a class="nw-btn ln-main" href="#learn/${nx.slug}">${pr.done?'▶ Continue':'▶ Start learning'}: ${nx.n}. ${E(nx.title)}</a>`:`<a class="nw-btn ln-main" href="${SIM}">⚔️ Practise in Battle Sim</a>`}<a class="nw-btn" href="${SIM}">🎮 Learn to Play in Battle Sim</a></div>
    </div>
    <ol class="ln-list">${LESSONS.map(L=>`<li class="${p.done[L.slug]?'ok':''}${L.soon?' soon':''}"><a href="#learn/${L.slug}">
      <span class="ln-n">${p.done[L.slug]?'✓':L.n}</span>
      <span class="ln-t"><b>${E(L.title)}</b><small>${L.soon?'Coming soon':E(L.goal)+' · '+L.min+' min'}</small></span><span class="ln-go">${L.soon?'Soon':p.done[L.slug]?'Review':'Open'} →</span></a></li>`).join('')}</ol>
    <div class="pd-box ln-also"><b>Other ways to learn on MHR Deck Lab:</b>
      <ul><li><a href="${SIM}">Learn to Play in Battle Sim</a>: 5 interactive lessons on a real board, then practice against a bot (free account).</li>
      <li><a href="#panduan">Site Guide</a>: all the rules on one page, for quick reference.</li>
      <li><a href="#faq">Rules FAQ</a> and <a href="#sim/rules">Battle Sim Rules</a>: answers to common questions.</li></ul></div>`;
  }

  function render(sub){
    const w = $q('#learnWrap'); if(!w) return;
    const L = sub ? LESSONS.find(x=>x.slug === String(sub).toLowerCase()) : null;
    try{
      if(L){
        const p = load(); p.last = L.slug; save(p);
        setMeta(pageTitle(L), L.short);
        w.innerHTML = lessonHTML(L);
      } else {
        setMeta(INDEX_TITLE, INDEX_DESC);
        w.innerHTML = indexHTML();
      }
    }catch(e){
      w.innerHTML = '<div class="pd-box warn"><b>This page could not be shown.</b> Please reload, or read the <a href="#panduan">Site Guide</a> instead.</div>';
      if(window.console) console.error('learn-ui', e);
    }
  }

  /* klik: jawaban kuis, tandai selesai, Next */
  if(typeof document !== 'undefined') document.addEventListener('click', e=>{
    const w = e.target.closest && e.target.closest('#learnWrap'); if(!w) return;
    const ob = e.target.closest('.ln-q [data-o]');
    if(ob){
      const qs = ob.closest('[data-lnq]'), slug = qs.dataset.lnq, L = LESSONS.find(x=>x.slug===slug); if(!L) return;
      const qi = +ob.closest('.ln-q').dataset.qi, j = +ob.dataset.o, q = L.quiz[qi];
      const p = load(); p.ans[slug] = p.ans[slug] || {}; p.ans[slug][qi] = j;
      if(L.quiz.every((qq,i)=>p.ans[slug][i] === qq.a)) p.done[slug] = 1;
      save(p);
      const box = ob.closest('.ln-q'), ok = j === q.a;
      box.className = 'ln-q ' + (ok ? 'ok' : 'no');
      box.querySelectorAll('[data-o]').forEach(b=>{ b.className = +b.dataset.o === j ? (ok?'r':'w') : ''; b.setAttribute('aria-pressed', String(+b.dataset.o === j)); });
      const why = box.querySelector('.ln-why'); why.hidden = false;
      why.innerHTML = ok ? '<b>Right.</b> ' + E(q.why) : '<b>Not quite — try again.</b>';
      if(p.done[slug]){ const st = qs.querySelector('.ln-qs'); if(st) st.innerHTML = '<span class="ln-ok">✓ Lesson complete</span>'; }
      return;
    }
    const mk = e.target.closest('[data-lnmark]');
    if(mk){ const p = load(); p.done[mk.dataset.lnmark] = 1; save(p); const st = mk.closest('.ln-qs'); if(st) st.innerHTML = '<span class="ln-ok">✓ Lesson complete</span>'; }
  });

  const slugFromHash = h => { const m = /^#learn\/([a-z0-9-]+)$/.exec(h||''); return m && LESSONS.some(L=>L.slug===m[1]) ? m[1] : null; };
  const api = { render, leave, progress, allDone, nextLesson, slugFromHash, lessons: LESSONS, NEWNOTE };
  if(typeof window !== 'undefined'){ window.MHRLearn = api; window.renderLearn = render; }
  if(typeof module !== 'undefined' && module.exports) module.exports = api;
})();
