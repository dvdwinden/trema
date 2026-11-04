/**
 * Main JS file for Trema Ghost Theme
 */

(function () {
    'use strict';

    // Mobile menu toggle functionality
    function initMobileMenu() {
        const menuToggle = document.querySelector('.menu-toggle');
        const menu = document.querySelector('.gh-head-menu');
        
        if (menuToggle && menu) {
            menuToggle.addEventListener('click', function() {
                const isOpen = menu.classList.toggle('is-open');
                menuToggle.classList.toggle('is-open');
                document.body.classList.toggle('menu-open', isOpen);
                
                // Change button text based on menu state
                if (isOpen) {
                    menuToggle.textContent = menuToggle.dataset.closeText;
                    menuToggle.setAttribute('aria-label', 'Close Menu');
                } else {
                    menuToggle.textContent = menuToggle.dataset.menuText;
                    menuToggle.setAttribute('aria-label', 'Toggle Menu');
                }
            });
        }
    }

    // Smooth scrolling for anchor links
    function initSmoothScrolling() {
        const links = document.querySelectorAll('a[href^="#"]');
        
        links.forEach(link => {
            link.addEventListener('click', function(e) {
                const href = this.getAttribute('href');
                
                if (href === '#') {
                    e.preventDefault();
                    return;
                }
                
                const target = document.querySelector(href);
                
                if (target) {
                    e.preventDefault();
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            });
        });
    }

    // Table of Contents generator
    function initTableOfContents() {
        const content = document.querySelector('.gh-content');
        const headings = content ? content.querySelectorAll('h1, h2, h3, h4, h5, h6') : [];
        
        if (headings.length < 3) return; // Only show ToC if there are 3+ headings
        
        const toc = document.createElement('div');
        toc.className = 'table-of-contents';
        toc.innerHTML = '<h4>Table of Contents</h4><ul></ul>';
        
        const tocList = toc.querySelector('ul');
        
        headings.forEach((heading, index) => {
            // Add ID to heading if it doesn't have one
            if (!heading.id) {
                heading.id = 'heading-' + index;
            }
            
            const li = document.createElement('li');
            li.className = 'toc-' + heading.tagName.toLowerCase();
            
            const link = document.createElement('a');
            link.href = '#' + heading.id;
            link.textContent = heading.textContent;
            
            li.appendChild(link);
            tocList.appendChild(li);
        });
        
        // Add CSS for ToC
        const style = document.createElement('style');
        style.textContent = `
            .table-of-contents {
                background: var(--color-surface);
                border: 1px solid var(--color-surface-border);
                border-radius: 5px;
                padding: 20px;
                margin: 30px 0;
            }
            .table-of-contents h4 {
                margin-top: 0;
                margin-bottom: 15px;
                font-size: 1.6rem;
            }
            .table-of-contents ul {
                list-style: none;
                padding: 0;
                margin: 0;
            }
            .table-of-contents li {
                margin: 8px 0;
            }
            .table-of-contents a {
                color: var(--color-text);
                text-decoration: none;
                border-bottom: 1px solid transparent;
            }
            .table-of-contents a:hover {
                color: var(--color-primary);
                border-bottom-color: var(--color-primary);
            }
            .toc-h2 { padding-left: 15px; }
            .toc-h3 { padding-left: 30px; }
            .toc-h4 { padding-left: 45px; }
            .toc-h5 { padding-left: 60px; }
            .toc-h6 { padding-left: 75px; }
        `;
        document.head.appendChild(style);
        
        // Insert ToC after first paragraph or heading
        const firstParagraph = content.querySelector('p');
        if (firstParagraph) {
            firstParagraph.parentNode.insertBefore(toc, firstParagraph.nextSibling);
        }
    }

    // Image lazy loading and lightbox
    function initImageEnhancements() {
        const images = document.querySelectorAll('.gh-content img');
        
        images.forEach(img => {
            // Add loading="lazy" for modern browsers
            img.setAttribute('loading', 'lazy');
            
            // Wrap images in figure if not already wrapped
            if (img.parentNode.tagName !== 'FIGURE') {
                const figure = document.createElement('figure');
                img.parentNode.insertBefore(figure, img);
                figure.appendChild(img);
                
                // Add caption if alt text exists, but exclude author images
                if (img.alt && !img.classList.contains('author-image')) {
                    const caption = document.createElement('figcaption');
                    caption.textContent = img.alt;
                    figure.appendChild(caption);
                }
            }
        });
    }

    // Prevent portal and special links from getting current styling
    function initExternalLinkFix() {
        const fixLinks = () => {
            const navLinks = document.querySelectorAll('.nav a');
            const footerLinks = document.querySelectorAll('.site-footer-nav a');
            const allNavLinks = [...navLinks, ...footerLinks];
            
            allNavLinks.forEach(link => {
                const href = link.getAttribute('href');
                
                // Remove current styling from Ghost portal links and external links
                const isPortalLink = href && href.includes('#/portal');
                const isExternalLink = href && href.includes('://') && !href.includes(window.location.hostname);
                
                if (isPortalLink || isExternalLink) {
                    const parent = link.parentElement;
                    parent.classList.remove('nav-current');
                    
                    // Prevent it from being re-added
                    const observer = new MutationObserver((mutations) => {
                        mutations.forEach((mutation) => {
                            if (mutation.type === 'attributes' && 
                                mutation.attributeName === 'class' &&
                                parent.classList.contains('nav-current')) {
                                parent.classList.remove('nav-current');
                            }
                        });
                    });
                    
                    observer.observe(parent, { attributes: true });
                }
            });
        };
        
        // Run immediately
        fixLinks();
        
        // Also run after a short delay to catch any post-load changes
        setTimeout(fixLinks, 500);
    }

    // Subscribe form messages are kept out of the page source so search engines
    // can't pull them into a result snippet. Fill them in on submit instead.
    function initSubscribeMessages() {
        const forms = document.querySelectorAll('form[data-members-form] [data-message]');

        forms.forEach(message => {
            const form = message.closest('form');

            form.addEventListener('submit', function() {
                message.textContent = message.dataset.message;
            });
        });
    }

    // Bookmark cards that link to another Trema post keep whatever Ghost saved when the card
    // was made: an opaque share image and the site icon of that day. Show the linked post's
    // transparent cover in its homepage card colours instead, and the current site icon.
    function initInternalBookmarks() {
        const siteHost = location.hostname.replace(/^www\./, '');
        const siteIcon = document.querySelector('link[rel="icon"], link[rel="shortcut icon"]');

        document.querySelectorAll('.kg-bookmark-card').forEach(function(card) {
            const link = card.querySelector('a.kg-bookmark-container');
            const thumb = card.querySelector('.kg-bookmark-thumbnail img');
            if (!link || link.hostname.replace(/^www\./, '') !== siteHost) {
                return;
            }

            const icon = card.querySelector('.kg-bookmark-icon');
            if (icon && siteIcon) {
                icon.src = siteIcon.href;
            }

            if (!thumb) {
                return;
            }
            // Hides the share image until the cover is in (see screen.css)
            card.classList.add('kg-bookmark-book');

            fetch(link.href)
                .then(function(response) {
                    if (!response.ok) {
                        throw new Error(response.status);
                    }
                    return response.text();
                })
                .then(function(html) {
                    const page = new DOMParser().parseFromString(html, 'text/html');
                    const cover = page.querySelector('.article-image img');
                    if (!cover) {
                        throw new Error('No cover');
                    }
                    const tags = page.body.classList;
                    card.classList.add(tags.contains('tag-fiction') ? 'kg-bookmark-fiction' : 'kg-bookmark-nonfiction');
                    card.classList.toggle('is-slim', tags.contains('tag-hash-slim') || tags.contains('tag-hash-thin'));
                    card.classList.toggle('is-thick', tags.contains('tag-hash-thick'));
                    thumb.sizes = '120px';
                    thumb.srcset = cover.getAttribute('srcset') || '';
                    thumb.src = cover.getAttribute('src');
                    card.classList.add('is-loaded');
                })
                .catch(function() {
                    // Fall back to Ghost's own card
                    card.classList.remove('kg-bookmark-book');
                });
        });
    }

    // Initialize all functionality when DOM is ready
    // When a cover's image finishes decoding, scrolls into view or ends its hover lift,
    // Safari redraws only the image's own rectangle and leaves stale patches of shadow. Changing
    // the filter by an invisible amount for two frames makes it redraw the whole shadow.
    function initCoverRepaint() {
        const covers = document.querySelectorAll(
            '.post-image-card .post-image img, .tag-post-image img, .author-post-image img, .article-image img, .read-more-item-link img, .kg-bookmark-book .kg-bookmark-thumbnail img'
        );

        const repaint = function(img) {
            img.classList.add('is-repainting');
            requestAnimationFrame(function() {
                requestAnimationFrame(function() {
                    img.classList.remove('is-repainting');
                });
            });
        };

        const repaintWhenDecoded = function(img) {
            const decoded = img.decode ? img.decode().catch(function() {}) : Promise.resolve();
            decoded.then(function() {
                repaint(img);
            });
        };

        // Safari also draws a stale shadow when a cover scrolls into view
        const observer = 'IntersectionObserver' in window
            ? new IntersectionObserver(function(entries) {
                entries.forEach(function(entry) {
                    if (entry.isIntersecting) {
                        repaint(entry.target);
                    }
                });
            })
            : null;

        covers.forEach(function(img) {
            if (observer) {
                observer.observe(img);
            }
            // Also fires again when the browser swaps in a larger srcset candidate
            img.addEventListener('load', function() {
                repaintWhenDecoded(img);
            });
            img.addEventListener('transitionend', function(event) {
                if (event.propertyName === 'top') {
                    repaint(img);
                }
            });
            if (img.complete) {
                repaintWhenDecoded(img);
            }
        });

        // Web fonts and late images shift the layout, which moves covers after they were drawn
        const repaintAll = function() {
            covers.forEach(repaint);
        };
        if (document.fonts && document.fonts.ready) {
            document.fonts.ready.then(repaintAll);
        }
        window.addEventListener('load', repaintAll);
        window.addEventListener('resize', repaintAll);
    }

    // Hide the tag separators that would start a line once the list wraps
    function initTagLines() {
        const lists = document.querySelectorAll('.article-tags');
        if (!lists.length) return;

        function mark() {
            lists.forEach(function (list) {
                let lineTop = null;
                list.querySelectorAll('.tag-item').forEach(function (item) {
                    const top = item.offsetTop;
                    item.classList.toggle('is-line-start', lineTop === null || top > lineTop + 1);
                    if (lineTop === null || top > lineTop + 1) lineTop = top;
                });
            });
        }

        mark();
        if (document.fonts && document.fonts.ready) {
            document.fonts.ready.then(mark);
        }
        window.addEventListener('resize', mark);
    }

    function init() {
        initMobileMenu();
        initSmoothScrolling();
        initExternalLinkFix();
        initSubscribeMessages();
        initInternalBookmarks();
        initCoverRepaint();
        initTagLines();
        
        // Only run these on article pages, but not on authors page
        if (document.querySelector('.gh-content') && !document.querySelector('.authors-list')) {
            initTableOfContents();
            initImageEnhancements();
        }
    }

    // Wait for DOM to be ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();
