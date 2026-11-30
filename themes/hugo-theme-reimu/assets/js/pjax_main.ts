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

var getArticleScrollContainer = () => {
  const article = document.querySelector<HTMLElement>(
    "body.mainsection-scroll-page #main > article.article",
  );
  return article && getComputedStyle(article).overflowY === "auto" ? article : null;
};

var scrollIntoViewAndWait = (
  element: HTMLElement,
  scrollContainer?: HTMLElement | null,
) => {
  return new Promise<void>((resolve) => {
    const scrollTarget = scrollContainer || document;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("onscrollend" in scrollTarget)) {
      element.scrollIntoView({ behavior: "instant", block: "start", inline: "nearest" });
      resolve();
      return;
    }

    const finish = () => {
      window.clearTimeout(timeout);
      scrollTarget.removeEventListener("scrollend", finish);
      resolve();
    };
    // A heading already at its destination does not fire scrollend.
    const timeout = window.setTimeout(finish, 1000);
    scrollTarget.addEventListener("scrollend", finish);
    element.scrollIntoView({ behavior: "smooth", block: "start", inline: "nearest" });
  });
};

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
    a.dataset.pswpWidth = element.naturalWidth as any;
    a.dataset.pswpHeight = element.naturalHeight as any;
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

// Mobile nav
var isMobileNavAnim = false;
var closeMobileNav = () => {
  if (!document.body.classList.contains("mobile-nav-on"))
    return false;
  isMobileNavAnim = false;
  document.body.classList.remove("mobile-nav-on");
  _$("#mask").classList.add("hide");
  return true;
};

_$("#main-nav-toggle")
  ?.off("click")
  .on("click", () => {
    if (isMobileNavAnim) return;
    isMobileNavAnim = true;
    document.body.classList.toggle("mobile-nav-on");
    _$("#mask").classList.remove("hide");
    setTimeout(() => {
      isMobileNavAnim = false;
    }, 300);
  });

_$("#mask")
  ?.off("click")
  .on("click", () => {
    closeMobileNav();
  });

_$("#mobile-nav .mobile-nav-close")
  ?.off("click")
  .on("click", () => {
    closeMobileNav();
  });

_$$("#mobile-nav .mobile-toc-back").forEach((element) => {
  element.off("click").on("click", (event) => {
    event.preventDefault();
    closeMobileNav();
  });
});

var sidebarViewButtons = _$$(".sidebar-btn-wrapper button");
sidebarViewButtons.forEach((button) => {
  button.off("click").on("click", () => {
    if (button.getAttribute("aria-pressed") === "true") return;

    const showContents = button.matches(".sidebar-toc-btn");
    sidebarViewButtons.forEach((viewButton) => {
      const selected = viewButton.matches(".sidebar-toc-btn") === showContents;
      viewButton.classList.toggle("current", selected);
      viewButton.setAttribute("aria-pressed", String(selected));
    });
    _$$(".sidebar-toc-sidebar, .sidebar-common-sidebar").forEach((panel) => {
      const showPanel = panel.matches(".sidebar-toc-sidebar") === showContents;
      panel.classList.toggle("hidden", !showPanel);
    });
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

// lazyload
(_$$(".article-entry img") as unknown as HTMLImageElement[]).forEach(
  (element) => {
    if (element.classList.contains("lazyload")) return;
    element.classList.add("lazyload");
    element.setAttribute("data-src", element.src);
    element.setAttribute("data-sizes", "auto");
    element.removeAttribute("src");
  },
);

// to top
var sidebarTop = _$(".sidebar-top");
if (sidebarTop) {
  sidebarTop.style.transition = "opacity 1s";
  sidebarTop.off("click").on("click", () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  });
  if (document.documentElement.scrollTop < 10) {
    sidebarTop.style.opacity = "0";
  }
}

var __sidebarTopScrollHandler;

if (__sidebarTopScrollHandler) {
  window.off("scroll", __sidebarTopScrollHandler);
}

__sidebarTopScrollHandler = () => {
  const sidebarTop = _$(".sidebar-top")!;
  if (document.documentElement.scrollTop < 10) {
    sidebarTop.style.opacity = "0";
  } else {
    sidebarTop.style.opacity = "1";
  }
};

window.on("scroll", __sidebarTopScrollHandler);

_$$("#mobile-nav .sidebar-menu-link-dummy").forEach((element) => {
  element.off("click").on("click", () => {
    if (isMobileNavAnim || !document.body.classList.contains("mobile-nav-on"))
      return;
    setTimeout(() => {
      document.body.classList.remove("mobile-nav-on");
      _$("#mask").classList.add("hide");
    }, 200);
  });
});

var tocScrollController: AbortController | undefined;
function tocInit() {
  tocScrollController?.abort();
  const linksByHeading = new Map<HTMLElement, HTMLAnchorElement[]>();
  _$$<HTMLAnchorElement>(".sidebar-toc-wrapper li > a").forEach((link) => {
    const heading = document.getElementById(decodeURI(link.hash).slice(1));
    if (!heading) return;
    const links = linksByHeading.get(heading) ?? [];
    links.push(link);
    linksByHeading.set(heading, links);
  });
  const headings = [...linksByHeading.keys()];
  if (!headings.length) return;

  let currentHeading: HTMLElement | undefined;
  let pendingScroll: Promise<void> | null = null;
  const activateHeading = (heading: HTMLElement) => {
    if (currentHeading === heading) return;
    currentHeading = heading;

    _$$(".sidebar-toc-wrapper .current, .sidebar-toc-wrapper .active-parent").forEach((element) => {
      element.classList.remove("current", "active-parent");
      element.querySelector(":scope > a")?.removeAttribute("aria-current");
    });
    headings.forEach((element) => {
      element.classList.remove("active", "active-parent");
    });

    heading.classList.add("active");
    for (const link of linksByHeading.get(heading) ?? []) {
      link.parentElement?.classList.add("current");
      link.setAttribute("aria-current", "location");

      let parent = link.parentElement?.parentElement?.closest("li");
      while (parent) {
        parent.classList.add("active-parent");
        const parentLink = parent.querySelector<HTMLAnchorElement>(":scope > a");
        if (parentLink) {
          const parentHeading = document.getElementById(decodeURI(parentLink.hash).slice(1));
          parentHeading?.classList.add("active-parent");
        }
        parent = parent.parentElement?.closest("li");
      }

      const tocWrapper = link.closest<HTMLElement>(".sidebar-toc-wrapper");
      if (tocWrapper?.clientHeight) {
        const row = link.getBoundingClientRect();
        const viewport = tocWrapper.getBoundingClientRect();
        if (row.top < viewport.top) tocWrapper.scrollBy(0, row.top - viewport.top);
        else if (row.bottom > viewport.bottom) tocWrapper.scrollBy(0, row.bottom - viewport.bottom);
      }
    }
  };

  for (const [heading, links] of linksByHeading) {
    const followLink = (event: MouseEvent) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if ((event.currentTarget as Element).closest("#mobile-nav")) closeMobileNav();
      activateHeading(heading);
      const scroll = scrollIntoViewAndWait(heading, getArticleScrollContainer());
      pendingScroll = scroll;
      scroll.then(() => {
        if (pendingScroll === scroll) pendingScroll = null;
      });
    };
    links.forEach((link) => link.off("click").on("click", followLink));
    heading.querySelector(".header-anchor")?.off("click").on("click", followLink);
  }

  tocScrollController = new AbortController();
  const { signal } = tocScrollController;
  let frame = 0;
  const updateCurrent = () => {
    if (frame || pendingScroll) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      if (signal.aborted || pendingScroll) return;

      const scrollContainer = getArticleScrollContainer();
      const top = scrollContainer?.getBoundingClientRect().top ?? 0;
      const scrollMargin = parseFloat(getComputedStyle(headings[0]).scrollMarginTop);
      const activeLine = top + scrollMargin + 8;
      let heading = headings[0];
      for (const section of headings) {
        if (section.getBoundingClientRect().top > activeLine) break;
        heading = section;
      }
      activateHeading(heading);
    });
  };
  document.addEventListener("scroll", (event) => {
    if (event.target === document || event.target === getArticleScrollContainer()) {
      updateCurrent();
    }
  }, { capture: true, passive: true, signal });
  window.addEventListener("resize", updateCurrent, { passive: true, signal });
  updateCurrent();
}

tocInit();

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
