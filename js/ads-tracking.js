// Google Ads conversion events for nycpanachesalon.com
// Needs the Google tag (AW-17560295562) loaded in <head> of every page.
// 1) "Booking click"   - a click on any Vagaro "Book" link
// 2) "Site call click" - a tap/click on the salon number (718) 575-0532
// 3) "Contact form"    - the contact form on /contact/ was sent successfully
// 4) "Website call"    - a real call to the Google forwarding number shown to ad visitors
// Each fires once per page view. No personal data is sent: only the Google conversion label.
(function () {
  var BOOK_LABEL = 'AW-17560295562/-bZTCNaLsLIdEIqxs7VB';
  var CALL_LABEL = 'AW-17560295562/BVt0CI-dqLIdEIqxs7VB';
  // Paste the label of the "Contact form" conversion action here once it exists in Google Ads
  // (format: 'AW-17560295562/xxxxxxxxxxxx'). Until then form sends are not reported.
  var FORM_LABEL = '';
  var sent = {};

  function report(label) {
    if (!label || sent[label] || typeof window.gtag !== 'function') return;
    sent[label] = true;
    try { window.gtag('event', 'conversion', { send_to: label, transport_type: 'beacon' }); } catch (e) {}
  }

  document.addEventListener('click', function (ev) {
    var a = ev.target && ev.target.closest ? ev.target.closest('a[href]') : null;
    if (!a) return;
    var href = a.getAttribute('href') || '';
    if (/^tel:/i.test(href) && (a.hasAttribute('data-ad-call') || /7185750532/.test(href.replace(/\D/g, '')))) report(CALL_LABEL);
    else if (/vagaro\.com\/nycpanache/i.test(href)) report(BOOK_LABEL);
  }, true);


  // 4) "Website call" (added Dec 8 2026) - REAL calls from the site, not just taps.
  //    For a visitor who came from a Google ad, Google hands back a forwarding number. We show it in place of the
  //    office number (page text and tel: links), so Google can count the call and its length. Everyone else keeps
  //    seeing the normal number, and if Google returns nothing the page is left untouched. No personal data is sent.
  (function () {
    var WEBCALL_LABEL = 'AW-17560295562/PFDnCKH0mMgdEIqxs7VB';
    var OWN = '7185750532';      // the 10 digits of the line this page shows
    var SHOWN = '(' + OWN.slice(0, 3) + ') ' + OWN.slice(3, 6) + '-' + OWN.slice(6);
    if (typeof window.gtag !== 'function') return;
    var fwd = null;
    var RE = new RegExp('(\\()?' + OWN.slice(0, 3) + '\\)?[\\s.\\-]?' + OWN.slice(3, 6) + '[\\s.\\-]?' + OWN.slice(6), 'g');
    function fmt(t, paren) {
      return paren ? '(' + t.slice(0, 3) + ') ' + t.slice(3, 6) + '-' + t.slice(6) : t.slice(0, 3) + '-' + t.slice(3, 6) + '-' + t.slice(6);
    }
    function swap() {
      if (!fwd || !document.body) return;
      var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null), n, hits = [];
      while ((n = w.nextNode())) {
        RE.lastIndex = 0;
        if (n.parentNode && !/^(SCRIPT|STYLE|NOSCRIPT)$/.test(n.parentNode.nodeName) && RE.test(n.nodeValue)) hits.push(n);
      }
      hits.forEach(function (t) {
        RE.lastIndex = 0;
        t.nodeValue = t.nodeValue.replace(RE, function (m, p) { return fmt(fwd, !!p); });
      });
      var links = document.querySelectorAll('a[href^="tel:"]');
      for (var i = 0; i < links.length; i++) {
        if ((links[i].getAttribute('href') || '').replace(/\D/g, '').slice(-10) === OWN) {
          links[i].setAttribute('href', 'tel:+1' + fwd);
          links[i].setAttribute('data-ad-call', '1');
        }
      }
    }
    try {
      window.gtag('config', WEBCALL_LABEL, {
        phone_conversion_number: SHOWN,
        phone_conversion_callback: function (formatted, mobile) {
          var d = String(mobile || formatted || '').replace(/\D/g, '').slice(-10);
          if (d.length !== 10 || d === OWN) return;
          fwd = d;
          swap(); setTimeout(swap, 1500); setTimeout(swap, 4000);   // again for parts of the page that render late
        }
      });
    } catch (e) {}
  })();

  // Contact form: the form widget swaps in a "successfully sent" message when a message goes through.
  var box = document.querySelector('[data-contact-form]');
  if (box && 'MutationObserver' in window) {
    var mo = new MutationObserver(function () {
      if (/successfully sent/i.test(box.textContent || '')) { report(FORM_LABEL); mo.disconnect(); }
    });
    mo.observe(box, { childList: true, subtree: true, characterData: true });
  }
})();
