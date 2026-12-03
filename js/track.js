/**
 * Site-wide GA4 engagement tracking (SprintCo).
 * Sends: whatsapp_click, call_click, email_click, checklist_download, cta_click.
 * Lead form events (generate_lead, newsletter_signup) are sent from lead-forms.js
 * and design-questionaire-form-submit.js; calculator_use from the calculator page.
 */
(function () {
    'use strict';

    function send(name, params) {
        if (typeof window.gtag !== 'function') return;
        try { window.gtag('event', name, params || {}); } catch (ignore) {}
    }

    // Where on the page the click happened: floating button, header/menu, footer, a form block or the page body.
    function placement(el) {
        if (el.closest('.whatsapp-float')) return 'floating_button';
        if (el.closest('footer')) return 'footer';
        if (el.closest('#main-navigations, .website-menu, header')) return 'menu';
        var section = el.closest('section[id], div[id]');
        return section ? 'section:' + section.id : 'body';
    }

    function text(el) {
        return (el.textContent || el.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim().slice(0, 80);
    }

    document.addEventListener('click', function (e) {
        var target = e.target;
        if (!target || !target.closest) return;

        var link = target.closest('a[href]');
        if (link) {
            var href = link.getAttribute('href') || '';
            var params = { link_url: href, link_text: text(link), placement: placement(link) };
            if (/wa\.me|whatsapp\.com|api\.whatsapp/i.test(href)) return send('whatsapp_click', params);
            if (/^tel:/i.test(href)) return send('call_click', params);
            if (/^mailto:/i.test(href)) return send('email_click', params);
        }

        var cta = target.closest('.bv2-inline-cta a, .calc-cta, .svc-callout-btn');
        if (cta) {
            var box = cta.closest('[data-cta]');
            send('cta_click', { cta_type: box ? box.getAttribute('data-cta') : (cta.className || 'cta'), link_url: cta.getAttribute('href') || '', link_text: text(cta) });
        }

        var button = target.closest('button');
        if (button && /print-checklist|window\.print/.test(button.getAttribute('onclick') || '')) {
            var list = document.querySelector('.bv2-checklist');
            send('checklist_download', {
                checklist: list && list.id ? list.id : 'checklist',
                method: 'print_or_pdf'
            });
        }
    }, true);
})();
