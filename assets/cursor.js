// TCA animated cursor: the badge follows the mouse, its chevrons rise on a loop and it turns gold over anything
// clickable. Mouse and trackpad only; touch screens and no-script visitors keep the still badge from the CSS.
(function () {
  if (!window.matchMedia || !matchMedia('(pointer: fine)').matches) return;
  var css = document.createElement('style');
  css.textContent =
    'html.tcacur,html.tcacur *{cursor:none!important}' +
    'html.tcacur input:not([type]),html.tcacur input[type=text],html.tcacur input[type=email],html.tcacur input[type=tel],' +
    'html.tcacur input[type=url],html.tcacur input[type=number],html.tcacur textarea{cursor:text!important}' +
    '#tcacur{position:fixed;left:0;top:0;width:34px;height:34px;margin:-10px 0 0 -17px;pointer-events:none;z-index:2147483647;' +
    'opacity:0;transition:opacity .2s;will-change:transform}' +
    '#tcacur.on{opacity:1}#tcacur.off{opacity:0}' +
    '#tcacur svg{width:100%;height:100%;display:block;overflow:visible;transition:transform .18s ease;filter:drop-shadow(0 2px 4px rgba(0,0,0,.35))}' +
    '#tcacur.hot svg{transform:scale(1.2)}#tcacur.down svg{transform:scale(.85)}' +
    '#tcacur .disc{fill:#12291F;transition:fill .18s}#tcacur.hot .disc{fill:#D4AF5A}' +
    '#tcacur .ring{fill:none;stroke:#D4AF5A;stroke-width:8;stroke-dasharray:300 52;transform-origin:60px 60px;animation:tcacurSpin 3s linear infinite}' +
    '#tcacur polyline{fill:none;stroke:#F4F1E8;stroke-width:10;stroke-linecap:round;stroke-linejoin:round;animation:tcacurRise 1.6s ease-in-out infinite}' +
    '#tcacur polyline.top{stroke:#D4AF5A}#tcacur.hot polyline{stroke:#12291F}' +
    '#tcacur polyline:nth-of-type(4){animation-delay:0s}#tcacur polyline:nth-of-type(3){animation-delay:.12s}' +
    '#tcacur polyline:nth-of-type(2){animation-delay:.24s}#tcacur polyline:nth-of-type(1){animation-delay:.36s}' +
    '@keyframes tcacurSpin{to{transform:rotate(360deg)}}' +
    '@keyframes tcacurRise{0%,50%,100%{transform:translateY(0)}20%{transform:translateY(-7px)}}';
  document.head.appendChild(css);
  var el = document.createElement('div');
  el.id = 'tcacur';
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = '<svg viewBox="0 0 120 120"><circle class="disc" cx="60" cy="60" r="54"/><circle class="ring" cx="60" cy="60" r="54"/>' +
    '<polyline class="top" points="50,40 60,34 70,40"/><polyline points="45,55 60,46 75,55"/>' +
    '<polyline points="40,70 60,58 80,70"/><polyline points="35,85 60,70 85,85"/></svg>';
  var x = -100, y = -100, queued = false;
  var hot = 'a,button,summary,label,select,[role=tab],[role=button],input[type=submit],input[type=checkbox],' +
            'input[type=radio],input[type=file],.usmap path[data-s]';
  var text = 'input:not([type]),input[type=text],input[type=email],input[type=tel],input[type=url],input[type=number],textarea';
  function draw() { queued = false; el.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)'; }
  function start() {
    document.body.appendChild(el);
    document.documentElement.classList.add('tcacur');
    addEventListener('mousemove', function (e) {
      x = e.clientX; y = e.clientY;
      var t = e.target && e.target.closest ? e.target : null;
      el.classList.add('on');
      el.classList.toggle('hot', !!(t && t.closest(hot)));
      el.classList.toggle('off', !!(t && t.closest(text)));
      if (!queued) { queued = true; requestAnimationFrame(draw); }
    }, { passive: true });
    addEventListener('mousedown', function () { el.classList.add('down'); });
    addEventListener('mouseup', function () { el.classList.remove('down'); });
    document.addEventListener('mouseleave', function () { el.classList.remove('on'); });
    addEventListener('blur', function () { el.classList.remove('on'); });
  }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
