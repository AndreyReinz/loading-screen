(function () {
  var config = window.AW_CONFIG || {};
  var state = {
    filesTotal: 0,
    filesNeeded: 0,
    simulatedProgress: 0,
    currentSlide: 0,
    statusIndex: 0,
    tipIndex: 0,
    hasRealProgress: false
  };

  var backgroundSlides = document.getElementById("backgroundSlides");
  var petalField = document.getElementById("petalField");
  var tipText = document.getElementById("tipText");
  var tipNumber = document.getElementById("tipNumber");
  var footerStatus = document.getElementById("footerStatus");
  var progressValue = document.getElementById("progressValue");
  var progressFill = document.getElementById("progressFill");
  var fileStatus = document.getElementById("fileStatus");
  var fileCounter = document.getElementById("fileCounter");
  var serverName = document.getElementById("serverName");
  var mapName = document.getElementById("mapName");
  var gameMode = document.getElementById("gameMode");

  function addClass(element, className) {
    if (!element) {
      return;
    }

    if (element.classList) {
      element.classList.add(className);
      return;
    }

    if ((" " + element.className + " ").indexOf(" " + className + " ") === -1) {
      element.className += " " + className;
    }
  }

  function removeClass(element, className) {
    if (!element) {
      return;
    }

    if (element.classList) {
      element.classList.remove(className);
      return;
    }

    element.className = (" " + element.className + " ").replace(" " + className + " ", " ");
  }

  function padNumber(value) {
    return value < 10 ? "0" + value : String(value);
  }

  function resolveAssetPath(path) {
    var link = document.createElement("a");
    link.href = path;
    return link.href;
  }

  function createSlides() {
    var backgrounds = config.backgrounds || [];

    if (!backgroundSlides || !backgrounds.length) {
      return;
    }

    for (var i = 0; i < backgrounds.length; i += 1) {
      var slide = document.createElement("div");
      slide.className = i === 0 ? "slide is-active" : "slide";
      slide.style.backgroundImage = "url('" + resolveAssetPath(backgrounds[i]) + "')";
      backgroundSlides.appendChild(slide);
    }
  }

  function cycleSlides() {
    var slides = document.querySelectorAll(".slide");

    if (slides.length < 2) {
      return;
    }

    removeClass(slides[state.currentSlide], "is-active");
    state.currentSlide = (state.currentSlide + 1) % slides.length;
    addClass(slides[state.currentSlide], "is-active");
  }

  function createPetals() {
    if (!petalField) {
      return;
    }

    for (var i = 0; i < 34; i += 1) {
      var petal = document.createElement("span");
      var size = 8 + Math.round(Math.random() * 12);
      var duration = 9 + Math.random() * 9;
      var delay = Math.random() * -18;

      petal.className = "petal";
      petal.style.left = Math.round(Math.random() * 100) + "vw";
      petal.style.width = size + "px";
      petal.style.height = Math.round(size * 0.72) + "px";
      petal.style.animationDuration = duration + "s";
      petal.style.animationDelay = delay + "s";
      petal.style.opacity = 0.35 + Math.random() * 0.45;
      petalField.appendChild(petal);
    }
  }

  function swapText(element, value) {
    addClass(element, "is-changing");

    window.setTimeout(function () {
      element.textContent = value;
      removeClass(element, "is-changing");
    }, 210);
  }

  function clampProgress(value) {
    return Math.max(0, Math.min(100, Math.round(value)));
  }

  function renderProgress(value) {
    var progress = clampProgress(value);
    progressFill.style.width = progress + "%";
    progressValue.textContent = progress + "%";
  }

  function renderFileCounter() {
    var loaded = Math.max(0, state.filesTotal - state.filesNeeded);
    fileCounter.textContent = loaded + " / " + state.filesTotal;
  }

  function updateProgressFromFiles() {
    if (!state.filesTotal) {
      return;
    }

    renderProgress(((state.filesTotal - state.filesNeeded) / state.filesTotal) * 100);
    renderFileCounter();
  }

  function setStatus(message) {
    if (!message) {
      return;
    }

    swapText(footerStatus, message);
  }

  function rotateTip() {
    var tips = config.tips || [];

    if (!tips.length) {
      return;
    }

    state.tipIndex = (state.tipIndex + 1) % tips.length;
    swapText(tipText, tips[state.tipIndex]);
    tipNumber.textContent = padNumber(state.tipIndex + 1);
  }

  function startFallbackMotion() {
    window.setInterval(cycleSlides, 6200);
    window.setInterval(rotateTip, 7000);

    window.setInterval(function () {
      var statuses = config.fallbackStatuses || [];

      if (state.hasRealProgress || !statuses.length) {
        return;
      }

      state.statusIndex = (state.statusIndex + 1) % statuses.length;
      setStatus(statuses[state.statusIndex]);
    }, 3200);

    window.setInterval(function () {
      if (state.hasRealProgress) {
        return;
      }

      state.simulatedProgress = Math.min(96, state.simulatedProgress + Math.random() * 4.4);
      renderProgress(state.simulatedProgress);
    }, 880);

  }

  window.GameDetails = function gameDetails(name, serverUrl, map, maxPlayers, steamId, mode) {
    if (name) {
      serverName.textContent = name;
    }

    mapName.textContent = map || "gm_animeworld";

    if (mode) {
      gameMode.textContent = mode;
    }

  };

  window.SetStatusChanged = function setStatusChanged(status) {
    state.hasRealProgress = true;
    setStatus(status);
  };

  window.SetFilesTotal = function setFilesTotal(total) {
    state.hasRealProgress = true;
    state.filesTotal = Number(total) || 0;
    state.filesNeeded = state.filesTotal;
    renderFileCounter();
    updateProgressFromFiles();
  };

  window.SetFilesNeeded = function setFilesNeeded(needed) {
    state.hasRealProgress = true;
    state.filesNeeded = Number(needed) || 0;
    updateProgressFromFiles();
  };

  window.DownloadingFile = function downloadingFile(fileName) {
    state.hasRealProgress = true;
    fileStatus.textContent = fileName || "Загрузка файла";
  };

  createSlides();
  createPetals();
  startFallbackMotion();
  renderProgress(0);
  renderFileCounter();

})();
