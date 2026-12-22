"use strict";
(() => {
  const $ = (id) => document.getElementById(id);
  const seed = JSON.parse($("board-data").textContent);
  const key = "postmarked-2027:v1:" + seed.edition;
  const fields = ["theme", "date", "title", "place", "note", "step", "alt"];
  const defaults = new Map(seed.cards.map((card) => [card.id, card]));
  const ids = [...defaults.keys()];
  let cards = seed.cards.map((card) => ({ ...card }));
  let selected = seed.selected,
    firstStep = false,
    draft,
    editing,
    imageJob = 0,
    toastTimer;
  let storageStamp, dragged;
  const validPhoto = (value) =>
    typeof value === "string" &&
    value.length <= 280000 &&
    /^data:image\/webp;base64,[A-Za-z0-9+/]+=*$/.test(value);
  function announce(message) {
    $("toast").textContent = message;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      $("toast").textContent = "";
    }, 4600);
  }
  function restore() {
    try {
      storageStamp = localStorage.getItem(key);
      if (!storageStamp) return;
      const saved = JSON.parse(storageStamp);
      if (
        !Array.isArray(saved) ||
        saved.length !== ids.length ||
        new Set(saved.map((c) => c.id)).size !== ids.length
      )
        return;
      const restored = saved.map((entry) => {
        const base = defaults.get(entry.id);
        if (!base) throw Error("Unknown postcard");
        const card = { ...base };
        for (const field of fields) {
          if (
            typeof entry[field] === "string" &&
            entry[field].trim() &&
            entry[field].length <= $("f-" + field).maxLength
          )
            card[field] = entry[field];
        }
        if (
          /^2027-\d\d-\d\d$/.test(entry.date) &&
          Number.isFinite(Date.parse(entry.date))
        )
          card.date = entry.date;
        if (validPhoto(entry.image)) card.image = entry.image;
        return card;
      });
      cards = restored;
    } catch {
      /* An unavailable store or damaged draft leaves the embedded board usable. */
    }
  }
  function saveDraft() {
    const delta = cards.map((c) => {
      const entry = { id: c.id },
        base = defaults.get(c.id);
      for (const field of [...fields, "image"])
        if (c[field] !== base[field]) entry[field] = c[field];
      return entry;
    });
    try {
      const serialized = JSON.stringify(delta);
      localStorage.setItem(key, serialized);
      storageStamp = serialized;
      return true;
    } catch {
      return false;
    }
  }
  const dateLabel = (date) =>
    new Intl.DateTimeFormat("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    }).format(new Date(date + "T12:00:00Z"));
  function showLetter() {
    const i = cards.findIndex((c) => c.id === selected),
      card = cards[i];
    $("hero-img").src = card.image;
    $("hero-img").alt = card.alt;
    $("print-place").textContent = card.place;
    $("card-no").textContent =
      "POSTCARD  " + String(i + 1).padStart(2, "0") + " / 05";
    $("theme").textContent = card.theme;
    $("headline").textContent = card.title;
    $("dateline").textContent = card.place + "  ·  " + dateLabel(card.date);
    $("salute").textContent = firstStep
      ? "My January first step,"
      : "Dear present me,";
    $("note").textContent = firstStep ? card.step : card.note;
    $("flip").textContent = firstStep
      ? "↶  Read postcard"
      : "↷  Read my first step";
    $("flip").setAttribute("aria-pressed", String(firstStep));
    document
      .querySelectorAll(".tile")
      .forEach((tile) =>
        tile.setAttribute("aria-pressed", String(tile.dataset.id === selected)),
      );
  }
  function select(id) {
    selected = id;
    firstStep = false;
    showLetter();
  }
  function draw() {
    const fragment = document.createDocumentFragment();
    cards.forEach((card, index) => {
      const tile = document.createElement("button");
      tile.className = "tile";
      tile.dataset.id = card.id;
      const img = new Image();
      img.src = card.image;
      img.alt = "";
      img.decoding = "async";
      const theme = document.createElement("span");
      theme.textContent =
        String(index + 1).padStart(2, "0") + " / " + card.theme;
      const title = document.createElement("strong");
      title.textContent = card.title;
      tile.append(img, theme, title);
      tile.onclick = () => {
        select(card.id);
        if ($("headline").getBoundingClientRect().top < 0)
          $("headline").focus();
      };
      tile.draggable = true;
      tile.ondragstart = (e) => {
        dragged = card.id;
        e.dataTransfer.effectAllowed = "move";
        e.dataTransfer.setData("text/plain", card.id);
        tile.classList.add("dragging");
      };
      tile.ondragover = (e) => {
        if (dragged && dragged !== card.id) {
          e.preventDefault();
          tile.classList.add("drop-target");
        }
      };
      tile.ondragleave = () => tile.classList.remove("drop-target");
      tile.ondragend = () => {
        dragged = null;
        document
          .querySelectorAll(".tile")
          .forEach((el) => el.classList.remove("dragging", "drop-target"));
      };
      tile.ondrop = (e) => {
        e.preventDefault();
        const from = cards.findIndex((c) => c.id === dragged);
        if (from < 0 || from === index) return;
        if (changedElsewhere()) {
          announce(
            "This board changed in another tab. Reload before reordering.",
          );
          return;
        }
        cards.splice(index, 0, cards.splice(from, 1)[0]);
        dragged = null;
        const persisted = saveDraft();
        draw();
        announce(
          persisted
            ? "Postcard order saved."
            : "Order changed in this tab. Save HTML to keep it.",
        );
      };
      fragment.append(tile);
    });
    $("gallery").replaceChildren(fragment);
    showLetter();
  }
  function advance(n) {
    const i = cards.findIndex((c) => c.id === selected);
    select(cards[(i + n + cards.length) % cards.length].id);
  }
  $("prev").onclick = () => advance(-1);
  $("next").onclick = () => advance(1);
  $("flip").onclick = () => {
    firstStep = !firstStep;
    showLetter();
  };
  function promptText() {
    return (
      "Help me refine one postcard for my personal 2027 vision board. Theme: " +
      $("f-theme").value +
      ". Scene: " +
      $("f-title").value +
      ". My draft: " +
      $("f-note").value +
      "\nAsk one question about a concrete detail I remember from this imagined day. Wait for my answer, then suggest one short first-person note and one achievable January step. Keep my voice. Avoid invented names or identifying details."
    );
  }
  $("copy").onclick = async () => {
    try {
      await navigator.clipboard.writeText($("prompt").value);
      $("feedback").textContent = "Prompt copied.";
    } catch {
      $("prompt").focus();
      $("prompt").select();
      $("feedback").textContent =
        "Prompt selected. Use your device’s copy command.";
    }
  };
  const draftCard = () => draft.find((c) => c.id === editing);
  function renderEditor() {
    const card = draftCard();
    $("choice").replaceChildren(
      ...draft.map((c) => new Option(c.title, c.id, false, c.id === editing)),
    );
    $("position").replaceChildren(
      ...draft.map(
        (_, i) =>
          new Option(String(i + 1), String(i), false, draft[i].id === editing),
      ),
    );
    for (const field of fields) {
      const input = $("f-" + field);
      input.value = card[field];
      input.setCustomValidity("");
    }
    $("photo").value = "";
    $("prompt").value = promptText();
    $("feedback").textContent = "";
  }
  function collect() {
    for (const field of fields) {
      const input = $("f-" + field);
      input.setCustomValidity(input.value.trim() ? "" : "Enter a value.");
      if (!input.reportValidity()) return false;
    }
    for (const field of fields) draftCard()[field] = $("f-" + field).value;
    const from = draft.findIndex((c) => c.id === editing);
    draft.splice(Number($("position").value), 0, draft.splice(from, 1)[0]);
    return true;
  }
  $("edit").onclick = () => {
    editing = selected;
    draft = cards.map((c) => ({ ...c }));
    renderEditor();
    $("editor").showModal();
  };
  $("choice").onchange = () => {
    const next = $("choice").value;
    if (!collect()) {
      $("choice").value = editing;
      return;
    }
    editing = next;
    renderEditor();
  };
  $("form").oninput = (e) => {
    if (fields.some((f) => "f-" + f === e.target.id)) {
      e.target.setCustomValidity("");
      $("prompt").value = promptText();
    }
  };
  function setBusy(busy) {
    $("apply").disabled = busy;
    $("choice").disabled = busy;
  }
  $("editor").addEventListener("close", () => {
    imageJob++;
    draft = null;
    setBusy(false);
    $("photo").value = "";
    $("form").reset();
  });
  $("cancel").onclick = $("discard").onclick = () => $("editor").close();
  $("photo").onchange = async () => {
    const file = $("photo").files[0];
    if (!file) return;
    const token = ++imageJob;
    setBusy(true);
    $("feedback").textContent = "Preparing image…";
    const url = URL.createObjectURL(file);
    try {
      if (
        !["image/png", "image/jpeg", "image/webp"].includes(file.type) ||
        file.size > 4 * 1024 * 1024
      )
        throw Error("Choose a JPG, PNG or WebP under 4 MiB.");
      const img = new Image();
      img.src = url;
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = () => reject(Error("This image could not be opened."));
      });
      if (img.naturalWidth * img.naturalHeight > 20000000)
        throw Error("Choose an image under 20 megapixels.");
      const scale = Math.min(
        1,
        1000 / Math.max(img.naturalWidth, img.naturalHeight),
      );
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#fffdf5";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      let result = canvas.toDataURL("image/webp", 0.77);
      if (!validPhoto(result)) result = canvas.toDataURL("image/webp", 0.5);
      if (!validPhoto(result))
        throw Error("Choose a smaller image or a simpler crop.");
      if (token !== imageJob) return;
      draftCard().image = result;
      $("f-alt").value = "";
      $("feedback").textContent =
        "Image ready. Add an image description before saving.";
    } catch (e) {
      if (token === imageJob) $("feedback").textContent = e.message;
    } finally {
      URL.revokeObjectURL(url);
      if (token === imageJob) setBusy(false);
    }
  };
  function changedElsewhere() {
    try {
      return localStorage.getItem(key) !== storageStamp;
    } catch {
      return false;
    }
  }
  $("form").onsubmit = (e) => {
    e.preventDefault();
    if (!collect() || $("apply").disabled) return;
    if (changedElsewhere()) {
      $("feedback").textContent =
        "The board changed in another tab. Close this editor and reload to use the latest version.";
      return;
    }
    cards = draft;
    selected = editing;
    firstStep = false;
    const persisted = saveDraft();
    draw();
    $("editor").close();
    announce(
      persisted
        ? "Changes saved on this device."
        : "Changes are in this tab. Save HTML to keep them.",
    );
  };
  $("export").onclick = () => {
    // Serialize a clean shell. The snapshot holds only the five current cards.
    const clone = document.documentElement.cloneNode(true);
    const get = (id) => clone.querySelector("#" + id);
    get("gallery").replaceChildren();
    get("hero-img").removeAttribute("src");
    get("editor").removeAttribute("open");
    for (const id of [
      "prompt",
      "choice",
      "position",
      "toast",
      "feedback",
      "headline",
      "dateline",
      "theme",
      "note",
      "print-place",
      "card-no",
    ])
      get(id).replaceChildren();
    const edition = Array.from(
      crypto.getRandomValues(new Uint32Array(4)),
      (n) => n.toString(16),
    ).join("-");
    get("board-data").textContent = JSON.stringify({
      edition,
      selected,
      cards,
    }).replace(/</g, "\\u003c");
    const file = new Blob(["<!doctype html>\n", clone.outerHTML], {
      type: "text/html;charset=utf-8",
    });
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = "Postmarked-2027.html";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    announce("Standalone board exported.");
  };
  restore();
  draw();
})();
