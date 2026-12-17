/* Mascotas (héroe, ruleta, reto y avisos): Lora (Español), Ranita (Naturales) y Oso (Sociales). SVG propio, mismo lienzo (120×130) que la mascota anterior. */
(function(){
var MOOD = 'happy';
var OJOS = function(x1, x2, y, r){ return [x1, x2].map(function(x){
  var o = '<circle class="ojo ln2" cx="' + x + '" cy="' + y + '" r="' + r + '"/>';
  if (MOOD === 'cheer') return o + '<path class="ln2 sin" d="M' + (x - r * .5) + ' ' + (y + 2) + 'Q' + x + ' ' + (y - r * .6) + ' ' + (x + r * .5) + ' ' + (y + 2) + '"/>';
  if (MOOD === 'oops') return o + '<path class="ln2 sin" d="M' + (x - 3.5) + ' ' + (y - 3.5) + 'l7 7M' + (x + 3.5) + ' ' + (y - 3.5) + 'l-7 7"/>';
  var pr = MOOD === 'wow' ? r * .68 : r * .5, dx = MOOD === 'think' ? 2.5 : 1.5, dy = MOOD === 'think' ? -2 : 1;
  return o + '<circle class="pup" cx="' + (x + dx) + '" cy="' + (y + dy) + '" r="' + pr.toFixed(1) + '"/><circle class="brillo" cx="' + (x + dx + 1.8) + '" cy="' + (y + dy - 2) + '" r="' + (r * .2).toFixed(1) + '"/>'; }).join(''); };
var SF = {
espanol: function(){ return ['Lora, la mascota de Español',
  '<path class="lo-a ln" d="M44 100L36 124L52 116ZM76 100L84 124L68 116Z"/>'
  + '<ellipse class="lo-c ln" cx="60" cy="80" rx="34" ry="38"/><ellipse class="lo-m ln2" cx="60" cy="90" rx="20" ry="24"/>'
  + '<path class="lo-a ln" d="M46 18L50 6L58 16L62 2L68 16L76 8L74 22Z"/>'
  + '<circle class="lo-c ln" cx="60" cy="44" r="28"/>' + OJOS(49, 71, 40, 10)
  + '<path class="lo-p ln" d="M53 48Q60 44 67 48Q68 61 60 64Q52 61 53 48Z"/><path class="ln2 sin" d="M56 54Q60 57 64 54"/>'
  + '<circle class="mej" cx="40" cy="54" r="4.5"/><circle class="mej" cx="80" cy="54" r="4.5"/>'
  + '<path class="lo-m ln2" d="M30 94L58 90V114L30 112Z"/><path class="lo-m ln2" d="M90 94L62 90V114L90 112Z"/><path class="ln2 sin" d="M60 90V114M36 99l16-2M36 105l16-2M84 99l-16-2M84 105l-16-2"/>'
  + '<ellipse class="lo-a ln" cx="28" cy="96" rx="9" ry="13" transform="rotate(14 28 96)"/><ellipse class="lo-a ln" cx="92" cy="96" rx="9" ry="13" transform="rotate(-14 92 96)"/>'
  + '<path class="ln sin" style="stroke:var(--lora-pico)" d="M48 114l-3 9M72 114l3 9"/>']; },
naturales: function(){ return ['Ranita, la mascota de Naturales',
  '<ellipse class="ra-c ln" cx="60" cy="82" rx="36" ry="36"/><ellipse class="ra-p ln2" cx="60" cy="92" rx="23" ry="24"/>'
  + '<circle class="ra-c ln" cx="42" cy="38" r="15"/><circle class="ra-c ln" cx="78" cy="38" r="15"/><ellipse class="ra-c ln" cx="60" cy="54" rx="32" ry="22"/>'
  + OJOS(42, 78, 38, 11)
  + '<path class="ln sin" d="M40 56Q60 76 80 56"/><circle class="mej" cx="34" cy="60" r="5"/><circle class="mej" cx="86" cy="60" r="5"/>'
  + '<path class="ra-c ln" d="M26 84Q18 80 22 70"/><circle class="ra-c ln2" cx="22" cy="69" r="6"/>'
  + '<path class="ln sin" d="M21 64L16 54"/><circle class="ra-l ln" cx="14" cy="45" r="10"/><path class="ln2 sin" d="M9 43Q10 39 15 39"/>'
  + '<path class="ra-c ln" d="M94 84Q102 80 98 70"/><path class="ra-p ln" d="M96 70C96 54 108 48 118 50C118 64 108 74 96 70Z"/><path class="ln2 sin" d="M98 69L112 54"/><circle class="ra-c ln2" cx="98" cy="70" r="6"/>'
  + '<ellipse class="ra-y ln" cx="40" cy="117" rx="13" ry="6"/><ellipse class="ra-y ln" cx="80" cy="117" rx="13" ry="6"/>']; },
sociales: function(){ return ['Oso, la mascota de Sociales',
  '<ellipse class="os-p ln" cx="60" cy="96" rx="32" ry="28"/><ellipse class="os-c ln2" cx="60" cy="100" rx="18" ry="19"/>'
  + '<ellipse class="os-o ln" cx="45" cy="120" rx="11" ry="6"/><ellipse class="os-o ln" cx="75" cy="120" rx="11" ry="6"/>'
  + '<circle class="os-p ln" cx="34" cy="34" r="11"/><circle class="os-c ln2" cx="34" cy="34" r="5"/><circle class="os-p ln" cx="86" cy="34" r="11"/><circle class="os-c ln2" cx="86" cy="34" r="5"/>'
  + '<circle class="os-p ln" cx="60" cy="48" r="30"/><ellipse class="os-c ln2" cx="60" cy="60" rx="15" ry="11"/><ellipse class="pup" cx="60" cy="55" rx="5" ry="3.5"/><path class="ln2 sin" d="M54 64Q60 69 66 64"/>'
  + '' + OJOS(47, 73, 44, 10) + '<path class="ln2 sin" d="M57 44H63M37 42L31 40M83 42L89 40"/>'
  + '<circle class="mej" cx="36" cy="58" r="4"/><circle class="mej" cx="84" cy="58" r="4"/>'
  + '<path class="os-s ln" d="M38 24Q60 -2 82 24Z"/><ellipse class="os-s ln" cx="60" cy="24" rx="34" ry="6"/><path class="ln2 sin" d="M44 17Q60 8 76 17"/>'
  + '<path class="ln2 sin" d="M46 78Q60 92 74 78"/><circle class="os-b ln" cx="60" cy="98" r="10"/><path class="ln2 sin" d="M60 91V105M53 98H67"/><path d="M60 92L62 98L60 104L58 98Z" fill="var(--mascota-linea)"/>'
  + '<path class="os-p ln" d="M30 92Q24 106 34 112"/><rect class="os-c ln" x="86" y="84" width="14" height="32" rx="7" transform="rotate(18 93 100)"/><path class="ln2 sin" d="M88 94h10M88 104h10" transform="rotate(18 93 100)"/><circle class="os-p ln2" cx="88" cy="104" r="6.5"/>']; }
};
window.mascotaHero = function(area, size, mood){
  if (!SF[area]) return ''; MOOD = mood || 'cheer'; var m = SF[area]();
  return '<svg viewBox="0 0 120 130" width="' + size + '" height="' + (size * 130 / 120).toFixed(0) + '" role="img" aria-label="' + m[0] + '" class="mascot mm mm-' + area + '"><title>' + m[0] + '</title><ellipse class="sh" cx="60" cy="123" rx="34" ry="5"/>' + m[1] + '</svg>';
};
})();
