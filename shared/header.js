(function () {
    if (typeof window.crypto !== 'undefined' && !window.crypto.randomUUID) {
        window.crypto.randomUUID = function () {
            const hex = '0123456789abcdef';
            let uuid = '';
            for (let i = 0; i < 36; i++) {
                if (i === 8 || i === 13 || i === 18 || i === 23) {
                    uuid += '-';
                } else if (i === 14) {
                    uuid += '4';
                } else {
                    const r = (Math.random() * 16) | 0;
                    uuid += hex.charAt(i === 19 ? (r & 0x3) | 0x8 : r);
                }
            }
            return uuid;
        };
    }

    // Dynamically compute correct relative path to root regardless of subfolder depth or GitHub Pages
    const pathParts = window.location.pathname.split('/').filter(Boolean);
    if (pathParts.length > 0 && pathParts[pathParts.length - 1].endsWith('.html')) {
        pathParts.pop();
    }
    const isHome = pathParts.length === 0;
    const rootPath = isHome ? './' : '../'.repeat(pathParts.length);

    const style = document.createElement('style');
    style.textContent = `
        html { overflow-y: scroll !important; scrollbar-gutter: stable !important; }
        body { padding-top: 78px !important; margin-top: 0 !important; }
        .otc-site-header {
            border-bottom: 1px solid #1d2940 !important;
            background: #080d1b !important;
            position: fixed !important;
            top: 0 !important;
            left: 0 !important;
            right: 0 !important;
            z-index: 99999 !important;
            width: 100% !important;
            height: 78px !important;
            padding: 0 !important;
            margin: 0 !important;
            display: flex !important;
            align-items: center !important;
            font-family: Arial, Helvetica, sans-serif !important;
        }
        .otc-header-inner {
            max-width: 1240px !important;
            width: 100% !important;
            margin: 0 auto !important;
            padding: 24px 35px !important;
            display: flex !important;
            align-items: center !important;
            justify-content: space-between !important;
            box-sizing: border-box !important;
        }
        .otc-brand {
            display: flex !important;
            align-items: center !important;
            gap: 9px !important;
            white-space: nowrap !important;
            text-decoration: none !important;
            color: #ffffff !important;
            letter-spacing: -0.5px !important;
        }
        .otc-brand .brand-short {
            font-size: clamp(22px, 3vw, 30px) !important;
            font-weight: 900 !important;
            letter-spacing: -1px !important;
            line-height: 1 !important;
            background: none !important;
            -webkit-text-fill-color: initial !important;
        }
        .otc-brand .brand-o { color: #ff8c24 !important; -webkit-text-fill-color: #ff8c24 !important; }
        .otc-brand .brand-t { color: #ffffff !important; -webkit-text-fill-color: #ffffff !important; }
        .otc-brand .brand-c { color: #22c55e !important; -webkit-text-fill-color: #22c55e !important; }
        .otc-brand .brand-name {
            color: #ffffff !important;
            -webkit-text-fill-color: #ffffff !important;
            font-size: clamp(14px, 2vw, 20px) !important;
            font-weight: 700 !important;
            letter-spacing: -0.35px !important;
            line-height: 1 !important;
            display: inline !important;
        }
        .otc-nav-link {
            color: #e6edf7 !important;
            text-decoration: none !important;
            font-weight: 600 !important;
            font-size: 15px !important;
            line-height: 1 !important;
        }
        .otc-nav-link:hover { color: #66a2ff !important; }
        
        /* Expanded selectors to guarantee uniform width and padding across all tool subpages */
        ${!isHome ? `
        main,
        .container,
        .page-wrap,
        .wrapper,
        .content-wrap,
        .main-container,
        .main-content,
        .tool-container,
        .tool-main,
        .app-container,
        .content {
            max-width: 1240px !important;
            width: 100% !important;
            padding-left: 35px !important;
            padding-right: 35px !important;
            margin-left: auto !important;
            margin-right: auto !important;
            box-sizing: border-box !important;
        }
        @media (max-width: 900px) {
            .samples-grid,
            .sample-grid {
                grid-template-columns: 1fr !important;
            }
        }
        ` : ''}
        @media (max-width: 640px) {
            body { padding-top: 62px !important; }
            .otc-site-header { height: 62px !important; }
            .otc-header-inner { padding: 16px 20px !important; }
            ${!isHome ? `
            main,
            .container,
            .page-wrap,
            .wrapper,
            .content-wrap,
            .main-container,
            .main-content,
            .tool-container,
            .tool-main,
            .app-container,
            .content {
                padding-left: 20px !important;
                padding-right: 20px !important;
            }
            ` : ''}
        }
    `;
    (document.body || document.head).appendChild(style);

    const existingHeader = document.querySelector('header, .site-header');
    const navHtml = isHome ? '' : `<a href="${rootPath}index.html#category-boxes-section" class="otc-nav-link">Categories</a>`;
    const headerHtml = `
        <header class="otc-site-header">
            <div class="otc-header-inner">
                <a href="${rootPath}index.html" class="otc-brand">
                    <span class="brand-short"><span class="brand-o">O</span><span class="brand-t">T</span><span class="brand-c">C</span></span>
                    <span class="brand-name">Online Tool Collection</span>
                </a>
                ${navHtml}
            </div>
        </header>
    `;

    if (existingHeader) {
        existingHeader.outerHTML = headerHtml;
    } else {
        document.body.insertAdjacentHTML('afterbegin', headerHtml);
    }

    // Inject global floating Scroll-to-Top button across all pages
    if (!document.getElementById('otc-scroll-top')) {
        const scrollStyle = document.createElement('style');
        scrollStyle.textContent = `
            #otc-scroll-top {
                position: fixed !important;
                bottom: 24px !important;
                right: 24px !important;
                width: 44px !important;
                height: 44px !important;
                border-radius: 50% !important;
                background: #1e293b !important;
                color: #f8fafc !important;
                border: 1px solid #334155 !important;
                box-shadow: 0 4px 12px rgba(0, 0, 0, 0.4) !important;
                display: flex !important;
                align-items: center !important;
                justify-content: center !important;
                cursor: pointer !important;
                z-index: 99998 !important;
                opacity: 0 !important;
                pointer-events: none !important;
                transition: opacity 0.25s ease, transform 0.2s ease, background-color 0.2s ease !important;
            }
            #otc-scroll-top.visible {
                opacity: 1 !important;
                pointer-events: auto !important;
            }
            #otc-scroll-top:hover {
                background: #2563eb !important;
                border-color: #3b82f6 !important;
                transform: translateY(-2px) !important;
            }
        `;
        document.head.appendChild(scrollStyle);

        const scrollBtn = document.createElement('button');
        scrollBtn.id = 'otc-scroll-top';
        scrollBtn.setAttribute('aria-label', 'Scroll to top');
        scrollBtn.title = 'Back to top';
        scrollBtn.innerHTML = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M18 15l-6-6-6 6"/></svg>`;
        document.body.appendChild(scrollBtn);

        window.addEventListener('scroll', () => {
            if (window.scrollY > 300) {
                scrollBtn.classList.add('visible');
            } else {
                scrollBtn.classList.remove('visible');
            }
        }, { passive: true });

        scrollBtn.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }
})();