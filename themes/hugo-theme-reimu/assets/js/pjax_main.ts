var getRealPath = (pathname = window.location.pathname, desc = false) => {
  const names = pathname.split("/").filter((name) => {
    name = name.trim();
    return name.length > 0 && name !== "/" && name !== "index.html";
  });
  if (desc) {
    return names[0] || "/";
  } else {
    return names[names.length - 1] || "/";
  }
};

var articleReaderQuery = matchMedia("(min-width: 960px)");
var getArticleScrollContainer = () => articleReaderQuery.matches
  ? document.querySelector<HTMLElement>("body.mainsection-scroll-page #main > article.article")
  : null;
var reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

// anchor
_$$(
  ".article-entry h1>a.header-anchor, .article-entry h2>a.header-anchor, .article-entry h3>a.header-anchor, .article-entry h4>a.header-anchor, .article-entry h5>a.header-anchor, .article-entry h6>a.header-anchor",
).forEach((element) => {
  if (window.siteConfig.icon_font) {
    element.innerHTML = window.siteConfig.anchor_icon
      ? `&#x${window.siteConfig.anchor_icon};`
      : window.siteConfig.anchor_icon === false
        ? ""
        : "&#xe635;";
  } else {
    element.innerHTML = window.siteConfig.anchor_icon
      ? `&#x${window.siteConfig.anchor_icon};`
      : window.siteConfig.anchor_icon === false
        ? ""
        : "&#xf292;";
  }
});

// lightbox
(_$$(".article-entry img") as unknown as HTMLImageElement[]).forEach(
  (element) => {
    if (
      element.parentElement?.classList.contains("friend-icon") ||
      element.parentElement?.tagName === "A" ||
      element.classList.contains("no-lightbox")
    )
      return;
    const a = document.createElement("a");
    a.href ? (a.href = element.src) : a.setAttribute("href", element.src);
    const setDimensions = () => {
      a.dataset.pswpWidth = String(element.naturalWidth);
      a.dataset.pswpHeight = String(element.naturalHeight);
    };
    if (element.naturalWidth) setDimensions();
    else element.addEventListener("load", setDimensions, { once: true });
    a.target = "_blank";
    a.classList.add("article-gallery-item");
    element.parentNode?.insertBefore(a, element);
    element.parentNode?.removeChild(element);
    a.appendChild(element);
  },
);

// table wrap
_$$(".article-entry table").forEach((element) => {
  if (element.closest("div.highlight")) return;
  const wrapper = document.createElement("div");
  wrapper.classList.add("table-wrapper");
  element.parentNode?.insertBefore(wrapper, element);
  element.parentNode?.removeChild(element);
  wrapper.appendChild(element);
});

// Mobile navigation
var mobileMenuToggle = document.querySelector<HTMLButtonElement>("#main-nav-toggle");
var mobileMenu = document.querySelector<HTMLElement>("#mobile-nav");
var mobileMenuClose = document.querySelector<HTMLButtonElement>(".mobile-nav-close");
var pageWrap = document.querySelector<HTMLElement>("#wrap");
var mobileMenuMask = _$("#mask");

var setMobileMenu = (open: boolean, restoreFocus = true) => {
  if (!mobileMenuToggle || !mobileMenu || !pageWrap) return;
  document.body.classList.toggle("mobile-nav-on", open);
  mobileMenuToggle.setAttribute("aria-expanded", String(open));
  mobileMenu.inert = !open;
  pageWrap.inert = open;
  mobileMenuMask?.classList.toggle("hide", !open);
  if (open) {
    mobileMenuClose?.focus();
  } else if (restoreFocus) {
    mobileMenuToggle.focus();
  }
};

mobileMenuToggle?.off("click").on("click", () => setMobileMenu(true));
mobileMenuMask?.off("click").on("click", () => setMobileMenu(false));
mobileMenuClose?.off("click").on("click", () => setMobileMenu(false));
mobileMenu?.off("keydown").on("keydown", (event: KeyboardEvent) => {
  if (event.key === "Escape") {
    event.preventDefault();
    setMobileMenu(false);
  }
});
mobileMenu?.off("click").on("click", (event: MouseEvent) => {
  const link = (event.target as Element).closest("a");
  if (link?.classList.contains("sidebar-menu-link-dummy") || link?.closest(".sidebar-toc-wrapper")) {
    setMobileMenu(false, false);
  }
});

var onMobileMenuResize: (() => void) | undefined;
if (onMobileMenuResize) window.removeEventListener("resize", onMobileMenuResize);
onMobileMenuResize = () => {
  if (articleReaderQuery.matches && document.body.classList.contains("mobile-nav-on")) {
    setMobileMenu(false, false);
    document.querySelector<HTMLElement>("#main")?.focus({ preventScroll: true });
  }
};
window.addEventListener("resize", onMobileMenuResize);

_$$(".sidebar-btn-wrapper button").forEach((button) => {
  button.off("click").on("click", () => {
    const showToc = button.classList.contains("sidebar-toc-btn");
    _$$(".sidebar-toc-btn, .sidebar-common-btn").forEach((element) => {
      const current = element.classList.contains("sidebar-toc-btn") === showToc;
      element.classList.toggle("current", current);
      element.setAttribute("aria-pressed", String(current));
    });
    _$$(".sidebar-toc-sidebar").forEach((element) => element.classList.toggle("hidden", !showToc));
    _$$(".sidebar-common-sidebar").forEach((element) => element.classList.toggle("hidden", showToc));
  });
});

(() => {
  const rootRealPath = getRealPath(window.location.pathname);
  _$$(".sidebar-menu-link-wrap").forEach((link) => {
    let linkPath = link.querySelector("a")?.getAttribute("href");
    if (linkPath && getRealPath(linkPath) === rootRealPath) {
      link.classList.add("link-active");
    }
  });
})();

// Back to top uses the same scroll container as the reader.
var updateBackToTop: (() => void) | undefined;
if (updateBackToTop) {
  window.removeEventListener("scroll", updateBackToTop, true);
  window.removeEventListener("resize", updateBackToTop);
}
var sidebarTop = document.querySelector<HTMLButtonElement>(".sidebar-top");
if (sidebarTop) {
  updateBackToTop = () => {
    sidebarTop.hidden = (getArticleScrollContainer() || document.documentElement).scrollTop < 160;
  };
  window.addEventListener("scroll", updateBackToTop, { capture: true, passive: true });
  window.addEventListener("resize", updateBackToTop);
  updateBackToTop();
  sidebarTop.off("click").on("click", () => {
    const behavior = reducedMotion.matches ? "instant" : "smooth";
    (getArticleScrollContainer() || window).scrollTo({ top: 0, behavior });
    const title = document.querySelector<HTMLElement>("#main h1") || document.querySelector<HTMLElement>("#main");
    if (title) title.tabIndex = -1;
    title?.focus({ preventScroll: true });
  });
}

// Native links handle fragments, history, and deep links. Scroll events only
// update the active section in the two copies of the table of contents.
var stopTrackingHeadings: (() => void) | undefined;
stopTrackingHeadings?.();
(() => {
  const tocLinks = Array.from(document.querySelectorAll<HTMLAnchorElement>(".sidebar-toc-wrapper a[href^='#']"));
  const sections = new Map<HTMLElement, HTMLAnchorElement[]>();
  for (const link of tocLinks) {
    const section = document.getElementById(decodeURIComponent(link.hash.slice(1)));
    if (!section) continue;
    const links = sections.get(section) || [];
    links.push(link);
    sections.set(section, links);
  }
  if (!sections.size) return;

  let active: HTMLElement | undefined;
  let frame = 0;
  const update = () => {
    frame = 0;
    const offset = (getArticleScrollContainer()?.getBoundingClientRect().top
      ?? _$("#header-nav")?.getBoundingClientRect().bottom ?? 0) + 24;
    let current = sections.keys().next().value;
    for (const heading of sections.keys()) {
      if (heading.getBoundingClientRect().top > offset) break;
      current = heading;
    }
    if (current === active) return;

    for (const link of sections.get(active) || []) {
      link.removeAttribute("aria-current");
      link.closest("li")?.classList.remove("current");
    }
    for (const link of sections.get(current) || []) {
      link.setAttribute("aria-current", "location");
      link.closest("li")?.classList.add("current");
    }
    active = current;
  };
  const scheduleUpdate = () => {
    if (!frame) frame = requestAnimationFrame(update);
  };
  window.addEventListener("scroll", scheduleUpdate, { capture: true, passive: true });
  window.addEventListener("resize", scheduleUpdate);
  window.addEventListener("load", scheduleUpdate, { once: true });
  stopTrackingHeadings = () => {
    cancelAnimationFrame(frame);
    window.removeEventListener("scroll", scheduleUpdate, true);
    window.removeEventListener("resize", scheduleUpdate);
    window.removeEventListener("load", scheduleUpdate);
  };
  update();
})();

_$(".sponsor-button")
  ?.off("click")
  .on("click", () => {
    _$(".sponsor-button")?.classList.toggle("active");
    _$(".sponsor-tip")?.classList.toggle("active");
    _$(".sponsor-qr")?.classList.toggle("active");
  });

var shareWeixinHandler: (e: any) => void;
if (shareWeixinHandler) {
  document.off("click", shareWeixinHandler);
}
shareWeixinHandler = (e) => {
  if (e.target.closest(".share-icon.icon-weixin")) return;
  const sw = _$("#share-weixin") as HTMLElement | null;
  if (sw && sw.classList.contains("active")) {
    sw.classList.remove("active");
    sw.addEventListener(
      "transitionend",
      function handler() {
        sw.style.display = "none";
        sw.removeEventListener("transitionend", handler);
      },
      { once: true },
    );
  }
};
document.on("click", shareWeixinHandler);

_$(".share-icon.icon-weixin")
  ?.off("click")
  .on("click", function (e) {
    const iconPosition = this.getBoundingClientRect();
    const shareWeixin = this.querySelector("#share-weixin");

    if (iconPosition.x - 148 < 0) {
      shareWeixin.style.left = `-${iconPosition.x - 10}px`;
    } else if (iconPosition.x + 172 > window.innerWidth) {
      shareWeixin.style.left = `-${310 - window.innerWidth + iconPosition.x}px`;
    } else {
      shareWeixin.style.left = "-138px";
    }
    if (e.target === this) {
      const el = shareWeixin as HTMLElement;
      if (!el) return;
      if (!el.classList.contains("active")) {
        el.style.display = "block";
        requestAnimationFrame(() => {
          el.classList.add("active");
        });
      } else {
        el.classList.remove("active");
        const onEnd = (ev: TransitionEvent) => {
          if (ev.propertyName === "opacity") {
            el.style.display = "none";
            el.removeEventListener("transitionend", onEnd as any);
          }
        };
        el.addEventListener("transitionend", onEnd as any);
      }
    }
    // if contains img return
    if (_$(".share-weixin-canvas").children.length) {
      return;
    }
    const { cover, description, title, author } = window.REIMU_POST;
    (_$("#share-weixin-banner") as HTMLImageElement).src = cover;
    _$("#share-weixin-title").innerText = title;
    _$("#share-weixin-desc").innerText = description.replace(/\s/g, " ");
    _$("#share-weixin-author").innerText = "By: " + author;
    QRCode.toDataURL(window.REIMU_POST.url, function (error, dataUrl) {
      if (error) {
        console.error(error);
        return;
      }
      (_$("#share-weixin-qr") as HTMLImageElement).src = dataUrl;
      snapdom
        .toPng(_$(".share-weixin-dom"))
        .then((img) => {
          _$(".share-weixin-canvas").appendChild(img);
        })
        .catch(() => {
          // we assume that the error is caused by the browser's security policy
          // so we will remove the banner and try again
          _$("#share-weixin-banner").remove();
          snapdom
            .toPng(_$(".share-weixin-dom"))
            .then((img) => {
              _$(".share-weixin-canvas").appendChild(img);
            })
            .catch(() => {
              console.error("Failed to generate weixin share image.");
            });
        });
    });
  });

const imgElement = _$("#header > img") as HTMLImageElement | null;
if (imgElement && (imgElement.src || imgElement.style.background)) {
  window.bannerElement = imgElement;
} else {
  window.bannerElement = (_$("#header > picture img") as HTMLImageElement | null) || undefined;
}

window.generateSchemeHandler?.();
