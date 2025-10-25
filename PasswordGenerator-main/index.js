const genBtn = document.getElementById('gen')
const pw1 = document.getElementById('pw1')
const pw2 = document.getElementById('pw2')

const UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const LOWER = 'abcdefghijklmnopqrstuvwxyz';
const DIGITS = '0123456789';
const SYMBOLS = `~\`!@#$%^&*()_-+=[]{}|;:'",.<>?/`;
const POOL = UPPER + LOWER + DIGITS + SYMBOLS;

const DEFAULT_LEN = 16;

/* secureIndex(max)
WHY: DO NOT use Math.random() for passwords. it isn't cryptographically secure.
Use crypto.getRandomValues and rejection sampling to avoid modulo bias. */
function secureIndex(max) {
    const buf = new Uint32Array(1);
    
    // Largest multiple of 'max' less than 2^32 to keep distribution even
    const limit = Math.floor(0x100000000 / max) * max;
    
    let r;
    do {
        crypto.getRandomValues(buf);
        r = buf[0]; //cryptographically secure RNG)
    } while (r >= limit);
    return r % max;
}

/* generatePassword(len, pool)
WHY: Loops 'len' times and pulls unbiased indexes from the pool. */ 
function generatePassword(len = DEFAULT_LEN, pool = POOL) {
    let out = '';
    for (let i = 0; i < len; i++) {
        out += pool[secureIndex(pool.length)];
    }
    return out;
}

/* render()
    WHY: update the <output> elements. Using both textContent and value helps accessibility since <output> supports .value in some UAs. */
    function render () {
        const a = generatePassword();
        const b = generatePassword();
        pw1.textContent = pw1.value = a;
        pw2.textContent = pw2.value = b;
    }
    
/* copyFrom(el)
    WHY: Nice UX; clicking a chip copies it. Falls back to selection if the Clipboard API isn't availible. */
    async function copyFrom(el) {
        const text = el.textContent;
        try {
            await navigator.clipboard.writeText(text);
            const old = el.textContent;
            el.textContent = 'Copied';
            setTimeout(() => (el.textContent = old), 900);
        } catch {
        // Fallback: select for manual copy
        const range = document.createRange();
        range.selectNodeContents(el);
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
        }
    }
    
    /* EVENTS */
    
    genBtn.addEventListener('click', render);
    
    // Make chips clickable & keyboard-accesible 
    [pw1, pw2].forEach(el => {
        el.addEventListener('click', () => copyFrom(el));
        el.addEventListener('keydown', e => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                copyFrom(el);
            }
        });
    });
    
    render();

/* MATRIX RAIN */
(function(){
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) return;

  const canvas = document.getElementById('matrix-rain');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  function resize(){
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    columns = Math.floor(canvas.width / fontSize);
    drops = new Array(columns).fill(1);
  }

  const glyphs = 'アカサタナハマヤラワ0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ$+-*/=%"\'#&_(),.;:<>^|{}[]';
  const chars = glyphs.split('');
  let fontSize = 16;             // you can nudge this
  let columns = 0;
  let drops = [];
  resize();
  window.addEventListener('resize', resize);

  function draw(){
    // Fade the canvas slightly to create the trailing effect
    ctx.fillStyle = 'rgba(10, 15, 10, 0.08)'; // ties to --bg-1
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#39ff14';   // neon
    ctx.font = `${fontSize}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;

    for (let i = 0; i < drops.length; i++){
      const text = chars[Math.floor(Math.random() * chars.length)];
      const x = i * fontSize;
      const y = drops[i] * fontSize;

      ctx.fillText(text, x, y);

      // reset to top randomly after it crosses bottom
      if (y > canvas.height && Math.random() > 0.975) drops[i] = 0;
      drops[i]++;
    }
    requestAnimationFrame(draw);
  }

  // Put canvas behind everything
  Object.assign(canvas.style, {
    position: 'fixed', inset: '0', zIndex: '-1', background: 'transparent'
  });

  draw();
})();
