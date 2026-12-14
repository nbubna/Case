(() => {
  const links = Array.from(document.querySelectorAll('.toc a[href^="#"]'));
  if (!links.length) return;
  const sections = links
    .map((a) => ({
      id: a.getAttribute("href").slice(1),
      link: a,
      el: document.getElementById(a.getAttribute("href").slice(1)),
    }))
    .filter((s) => s.el);
  if (!sections.length) return;

  const groups = Array.from(document.querySelectorAll(".toc-group"));
  const setGroupOpen = (group, open) => {
    group.classList.toggle("open", open);
    const btn = group.querySelector(".toc-toggle");
    if (btn) btn.setAttribute("aria-expanded", open ? "true" : "false");
  };
  const syncGroupsFor = (id) => {
    const activeSection = sections.find((s) => s.id === id);
    const activeGroup = activeSection ? activeSection.link.closest(".toc-group") : null;
    for (const g of groups) {
      setGroupOpen(g, g === activeGroup);
    }
  };

  for (const g of groups) {
    const btn = g.querySelector(".toc-toggle");
    if (btn) {
      btn.addEventListener("click", () => setGroupOpen(g, !g.classList.contains("open")));
    }
    const parentLink = g.querySelector(".toc-row > a");
    if (parentLink) {
      parentLink.addEventListener("click", () => setGroupOpen(g, true));
    }
  }

  let activeId = "";
  const setActive = (id, updateHash) => {
    if (id === activeId) return;
    activeId = id;
    for (const s of sections) {
      if (s.id === id) {
        s.link.setAttribute("aria-current", "location");
      } else {
        s.link.removeAttribute("aria-current");
      }
    }
    syncGroupsFor(id);
    if (updateHash) {
      const target = id ? "#" + id : location.pathname + location.search;
      if ((id ? "#" + id : "") !== location.hash) {
        history.replaceState(null, "", target);
      }
    }
  };

  const computeActive = () => {
    if (window.scrollY < 40) return "";
    const nearBottom =
      window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
    if (nearBottom) return sections[sections.length - 1].id;
    let current = sections[0].id;
    for (const s of sections) {
      if (s.el.getBoundingClientRect().top <= 110) {
        current = s.id;
      } else {
        break;
      }
    }
    return current;
  };

  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      setActive(computeActive(), true);
    });
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("hashchange", () => {
    const id = location.hash.slice(1);
    if (sections.some((s) => s.id === id)) setActive(id, false);
  });
  for (const s of sections) {
    s.link.addEventListener("click", () => setActive(s.id, false));
  }

  const initial = location.hash.slice(1);
  if (initial && sections.some((s) => s.id === initial)) {
    setActive(initial, false);
  } else {
    setActive(computeActive() || sections[0].id, false);
  }
})();
