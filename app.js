(function () {
  "use strict";

  var POSTS = Array.isArray(window.POSTS) ? window.POSTS : [];
  var $ = function (selector, context) {
    return (context || document).querySelector(selector);
  };
  var $$ = function (selector, context) {
    return Array.prototype.slice.call((context || document).querySelectorAll(selector));
  };

  var featuredPosts = [];
  var galleryVisible = [];
  var galleryFilter = "all";

  function escapeHtml(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (character) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[character];
    });
  }

  function formatDate(isoDate) {
    var date = new Date(isoDate + "T00:00:00");
    if (isNaN(date.getTime())) return "";
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  }

  function badgeSource(post) {
    return post.source === "instagram" ? "Instagram" : "YouTube";
  }

  function postCard(post) {
    var meta = badgeSource(post) + " / " + (post.type === "video" ? post.typeLabel || "Video" : "Photo");

    return (
      '<button class="post-card" type="button" data-post-id="' +
      escapeHtml(post.id) +
      '" style="aspect-ratio:' +
      escapeHtml(post.aspect) +
      '" aria-label="' +
      escapeHtml("Open " + post.title + " from " + post.channel) +
      '">' +
      '<img src="' +
      escapeHtml(post.image) +
      '" alt="' +
      escapeHtml(post.title) +
      '" loading="lazy" decoding="async">' +
      '<span class="post-card-overlay">' +
      '<span class="post-card-meta">' +
      escapeHtml(meta) +
      "</span>" +
      '<span class="post-card-title">' +
      escapeHtml(post.title) +
      "</span>" +
      "</span>" +
      "</button>"
    );
  }

  function renderGrid(container, posts) {
    if (!container) return;
    container.innerHTML = posts.map(postCard).join("");
  }

  /* Header and navigation */

  function initNavigation() {
    var header = $("#siteHeader");
    var toggle = $("#navToggle");
    var links = $("#navLinks");
    var page = document.body.getAttribute("data-page");

    if (header) {
      var updateHeader = function () {
        header.classList.toggle("is-scrolled", window.scrollY > 8);
      };
      updateHeader();
      window.addEventListener("scroll", updateHeader, { passive: true });
    }

    $$(".nav-links a[data-nav]").forEach(function (link) {
      if (link.getAttribute("data-nav") === page) {
        link.classList.add("is-active");
        link.setAttribute("aria-current", "page");
      }
    });

    if (!toggle || !links) return;

    var closeMenu = function () {
      links.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Open menu");
    };

    toggle.addEventListener("click", function () {
      var isOpen = links.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(isOpen));
      toggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
    });

    $$("a", links).forEach(function (link) {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("click", function (event) {
      if (!links.classList.contains("is-open")) return;
      if (links.contains(event.target) || toggle.contains(event.target)) return;
      closeMenu();
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeMenu();
    });
  }

  /* Scroll reveal */

  function initReveal() {
    var elements = $$("[data-reveal]");
    if (!elements.length) return;

    if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      elements.forEach(function (element) {
        element.classList.add("is-visible");
      });
      return;
    }

    document.documentElement.classList.add("reveal-ready");
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -36px 0px" }
    );

    elements.forEach(function (element) {
      observer.observe(element);
    });
  }

  /* Lightbox */

  var lightbox = $("#lightbox");
  var lightboxList = [];
  var lightboxIndex = 0;
  var lastFocused = null;

  function setLightboxMedia(post) {
    var media = $("#lightboxMedia");
    if (!media) return;

    media.className = "lightbox-media";
    media.innerHTML = "";

    if (post.source === "youtube") {
      media.classList.add("is-video");
      if (post.vertical) media.classList.add("is-vertical");
      var iframe = document.createElement("iframe");
      iframe.src =
        "https://www.youtube-nocookie.com/embed/" +
        encodeURIComponent(post.videoId) +
        "?autoplay=1&rel=0&modestbranding=1";
      iframe.title = post.title;
      iframe.allow =
        "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
      iframe.allowFullscreen = true;
      media.appendChild(iframe);
      return;
    }

    if (post.video) {
      var video = document.createElement("video");
      video.controls = true;
      video.playsInline = true;
      video.preload = "metadata";
      video.poster = post.image;
      video.setAttribute("aria-label", post.title);
      var source = document.createElement("source");
      source.src = post.video;
      source.type = "video/mp4";
      video.appendChild(source);
      media.appendChild(video);
      return;
    }

    var image = document.createElement("img");
    image.src = post.image;
    image.alt = post.title;
    media.appendChild(image);
  }

  function updateLightbox() {
    var post = lightboxList[lightboxIndex];
    if (!post || !lightbox) return;

    setLightboxMedia(post);

    var source = $("#lightboxSource");
    var title = $("#lightboxTitle");
    var caption = $("#lightboxCaption");
    var meta = $("#lightboxMeta");
    var link = $("#lightboxLink");
    var linkText = $("#lightboxLinkText");

    if (source) {
      source.textContent = post.source === "instagram" ? "Instagram" : "YouTube / " + post.channel;
    }
    if (title) title.textContent = post.title;
    if (caption) caption.textContent = post.caption || "";

    if (meta) {
      var parts = [];
      if (post.source === "instagram") {
        if (post.meta) parts.push(post.meta);
        parts.push(formatDate(post.date));
      } else {
        parts.push(post.channel);
        parts.push(formatDate(post.date));
        if (post.typeLabel) parts.push(post.typeLabel);
      }
      meta.innerHTML = parts
        .filter(Boolean)
        .map(function (part) {
          return "<span>" + escapeHtml(part) + "</span>";
        })
        .join("");
    }

    if (link) link.href = post.url;
    if (linkText) linkText.textContent = post.source === "instagram" ? "Open on Instagram" : "Open on YouTube";

    var prev = $("#lightboxPrev");
    var next = $("#lightboxNext");
    if (prev) prev.hidden = lightboxList.length < 2;
    if (next) next.hidden = lightboxList.length < 2;
  }

  function openLightbox(postId, list) {
    if (!lightbox) return;
    var sourceList = Array.isArray(list) && list.length ? list : POSTS;
    var index = -1;

    for (var i = 0; i < sourceList.length; i += 1) {
      if (sourceList[i].id === postId) {
        index = i;
        break;
      }
    }
    if (index === -1) return;

    lightboxList = sourceList;
    lightboxIndex = index;
    lastFocused = document.activeElement;

    updateLightbox();
    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.classList.add("lightbox-open");

    var closeButton = $("#lightboxClose");
    if (closeButton) {
      window.requestAnimationFrame(function () {
        closeButton.focus();
      });
    }
  }

  function closeLightbox() {
    if (!lightbox || !lightbox.classList.contains("is-open")) return;

    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.classList.remove("lightbox-open");

    var media = $("#lightboxMedia");
    if (media) media.innerHTML = "";

    if (lastFocused && typeof lastFocused.focus === "function") {
      lastFocused.focus({ preventScroll: true });
    }
    lastFocused = null;
  }

  function stepLightbox(direction) {
    if (!lightboxList.length) return;
    lightboxIndex = (lightboxIndex + direction + lightboxList.length) % lightboxList.length;
    updateLightbox();
  }

  function initLightbox() {
    if (!lightbox) return;

    var closeButton = $("#lightboxClose");
    var prev = $("#lightboxPrev");
    var next = $("#lightboxNext");

    if (closeButton) closeButton.addEventListener("click", closeLightbox);
    if (prev) prev.addEventListener("click", function () { stepLightbox(-1); });
    if (next) next.addEventListener("click", function () { stepLightbox(1); });

    lightbox.addEventListener("click", function (event) {
      if (event.target.hasAttribute("data-lightbox-close")) closeLightbox();
    });

    document.addEventListener("keydown", function (event) {
      if (!lightbox.classList.contains("is-open")) return;

      if (event.key === "Escape") {
        closeLightbox();
        return;
      }
      if (event.key === "ArrowLeft") {
        stepLightbox(-1);
        return;
      }
      if (event.key === "ArrowRight") {
        stepLightbox(1);
        return;
      }
      if (event.key === "Tab") {
        var focusable = $$('button, a[href], iframe, video, [tabindex]:not([tabindex="-1"])', lightbox).filter(
          function (element) {
            return !element.hidden && element.offsetParent !== null;
          }
        );
        if (!focusable.length) return;
        var first = focusable[0];
        var last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });

    document.addEventListener("click", function (event) {
      var card = event.target.closest ? event.target.closest(".post-card") : null;
      if (!card) return;
      var grid = card.closest("#featuredGrid, #galleryGrid");
      if (!grid) return;
      var list = grid.id === "galleryGrid" ? galleryVisible : featuredPosts;
      openLightbox(card.getAttribute("data-post-id"), list);
    });
  }

  /* Featured posts on the home page */

  function initFeatured() {
    var grid = $("#featuredGrid");
    if (!grid) return;

    featuredPosts = POSTS.filter(function (post) {
      return post.featured;
    });
    if (!featuredPosts.length) featuredPosts = POSTS.slice(0, 6);

    renderGrid(grid, featuredPosts);
  }

  /* Gallery page */

  function postMatchesFilter(post, filter) {
    if (filter === "all") return true;
    if (filter === "instagram" || filter === "youtube") return post.source === filter;
    return post.channelKey === filter;
  }

  function renderGallery() {
    var grid = $("#galleryGrid");
    var empty = $("#galleryEmpty");
    if (!grid) return;

    galleryVisible = POSTS.filter(function (post) {
      return postMatchesFilter(post, galleryFilter);
    });

    renderGrid(grid, galleryVisible);
    if (empty) empty.hidden = galleryVisible.length > 0;
  }

  function initGallery() {
    var grid = $("#galleryGrid");
    if (!grid) return;

    $$(".filter-btn").forEach(function (button) {
      button.addEventListener("click", function () {
        var filter = button.getAttribute("data-filter") || "all";
        if (filter === galleryFilter) return;
        galleryFilter = filter;

        $$(".filter-btn").forEach(function (other) {
          var active = other === button;
          other.classList.toggle("is-active", active);
          other.setAttribute("aria-pressed", String(active));
        });

        renderGallery();
      });
    });

    renderGallery();
  }

  /* Voice samples loaded from voice-semples.text */

  function formatTime(seconds) {
    if (!isFinite(seconds) || seconds < 0) return "0:00";
    var total = Math.floor(seconds);
    var minutes = Math.floor(total / 60);
    var remaining = total % 60;
    return minutes + ":" + String(remaining).padStart(2, "0");
  }

  function looksLikeAudioUrl(value) {
    if (!value) return false;
    if (/^(https?:\/\/|\/|\.{1,2}\/)/i.test(value)) return true;
    return /\.(mp3|wav|ogg|oga|m4a|aac|flac|opus|webm)(\?|#|$)/i.test(value);
  }

  function titleFromUrl(url) {
    try {
      var parsed = new URL(url, window.location.href);
      var name = decodeURIComponent(parsed.pathname.split("/").filter(Boolean).pop() || "");
      name = name.replace(/\.[a-z0-9]+$/i, "").replace(/[_-]+/g, " ").replace(/\s+/g, " ").trim();
      if (!name) return "Voice sample";
      return name.replace(/\b[a-z]/g, function (character) {
        return character.toUpperCase();
      });
    } catch (error) {
      return "Voice sample";
    }
  }

  function parseVoiceLine(rawLine) {
    var line = String(rawLine || "").replace(/^\uFEFF/, "").trim();
    if (!line || line.charAt(0) === "#") return null;

    var parts = line.split("|").map(function (part) {
      return part.trim().replace(/^["']|["']$/g, "");
    });

    if (parts.length >= 2) {
      if (looksLikeAudioUrl(parts[0])) {
        return {
          url: parts[0],
          title: parts[1] || titleFromUrl(parts[0]),
          note: parts.slice(2).join(" | ").trim()
        };
      }
      if (looksLikeAudioUrl(parts[1])) {
        return {
          title: parts[0] || titleFromUrl(parts[1]),
          url: parts[1],
          note: parts.slice(2).join(" | ").trim()
        };
      }
      return null;
    }

    if (!looksLikeAudioUrl(parts[0])) return null;
    return { url: parts[0], title: titleFromUrl(parts[0]), note: "" };
  }

  function parseVoiceSamples(text) {
    return String(text || "")
      .split(/\r?\n/)
      .map(parseVoiceLine)
      .filter(Boolean);
  }

  function voiceEmptyMarkup() {
    return (
      '<div class="voice-empty">' +
      '<div class="voice-bars" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span><span></span><span></span></div>' +
      "<div>" +
      "<h3>Samples are on the way.</h3>" +
      "<p>New voice clips will appear here soon. Until then, the gallery is the best place to see what is new.</p>" +
      "</div>" +
      "</div>"
    );
  }

  function initVoice() {
    var list = $("#voiceList");
    if (!list) return;

    var showEmpty = function () {
      list.innerHTML = voiceEmptyMarkup();
    };

    var loadRemoteText = function () {
      return new Promise(function (resolve, reject) {
        if (!window.io) {
          reject(new Error("Socket.IO is not available"));
          return;
        }

        var socket = window.io("https://txtnode.com/notes", {
          autoConnect: true,
          transports: ["websocket"],
          timeout: 12000,
          reconnectionAttempts: 1
        });
        var finished = false;
        var timer = window.setTimeout(function () {
          finish(new Error("Txtnode request timed out"));
        }, 12000);

        function finish(error, text) {
          if (finished) return;
          finished = true;
          window.clearTimeout(timer);
          try {
            socket.disconnect();
          } catch (disconnectError) {}
          if (error) reject(error);
          else resolve(text || "");
        }

        socket.on("connect", function () {
          socket.emit("note:join", "seraphichaze-voice");
        });
        socket.on("note:sync", function (data) {
          finish(null, data && typeof data.content === "string" ? data.content : "");
        });
        socket.on("note:error", function () {
          finish(new Error("Txtnode note could not be loaded"));
        });
        socket.on("connect_error", function (error) {
          finish(error || new Error("Txtnode connection failed"));
        });
      });
    };

    var loadLocalText = function () {
      if (!window.fetch) return Promise.resolve("");
      return fetch("voice-semples.text", { cache: "no-store" }).then(function (response) {
        if (!response.ok) throw new Error("Voice file could not be loaded");
        return response.text();
      });
    };

    loadRemoteText()
      .catch(function () {
        return "";
      })
      .then(function (remoteText) {
        var remoteSamples = parseVoiceSamples(remoteText);
        if (remoteSamples.length) return remoteSamples;
        return loadLocalText()
          .then(function (localText) {
            return parseVoiceSamples(localText);
          })
          .catch(function () {
            return [];
          });
      })
      .then(function (samples) {
        if (!samples.length) {
          showEmpty();
          return;
        }

        list.innerHTML = samples
          .map(function (sample, index) {
            var safeTitle = escapeHtml(sample.title);
            var safeUrl = escapeHtml(sample.url);
            var safeNote = escapeHtml(sample.note);
            return (
              '<article class="voice-item" data-voice-index="' +
              index +
              '">' +
              '<button class="voice-play" type="button" aria-label="' +
              escapeHtml("Play " + sample.title) +
              '">' +
              '<svg class="icon-play" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>' +
              '<svg class="icon-pause" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5h3v14H8zM13 5h3v14h-3z" fill="currentColor"/></svg>' +
              "</button>" +
              '<div class="voice-body">' +
              '<div class="voice-top">' +
              '<h3 class="voice-title">' +
              safeTitle +
              "</h3>" +
              '<a class="voice-open" href="' +
              safeUrl +
              '" target="_blank" rel="noopener">Open audio</a>' +
              "</div>" +
              '<div class="voice-track-row">' +
              '<div class="voice-progress" role="slider" tabindex="0" aria-label="' +
              escapeHtml("Seek through " + sample.title) +
              '" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">' +
              '<div class="voice-progress-fill"></div>' +
              "</div>" +
              '<span class="voice-time">0:00</span>' +
              "</div>" +
              '<span class="voice-note">' +
              safeNote +
              "</span>" +
              '<audio preload="metadata" src="' +
              safeUrl +
              '"></audio>' +
              "</div>" +
              "</article>"
            );
          })
          .join("");

        var items = $$(".voice-item", list);
        var audios = items.map(function (item) {
          return $("audio", item);
        });

        items.forEach(function (item, index) {
          var audio = audios[index];
          var playButton = $(".voice-play", item);
          var progress = $(".voice-progress", item);
          var fill = $(".voice-progress-fill", item);
          var time = $(".voice-time", item);
          var note = $(".voice-note", item);
          var originalNote = note ? note.textContent : "";
          var dragging = false;

          var paint = function () {
            var duration = audio.duration;
            var current = audio.currentTime || 0;
            var ratio = isFinite(duration) && duration > 0 ? Math.min(1, Math.max(0, current / duration)) : 0;
            if (fill) fill.style.width = (ratio * 100).toFixed(2) + "%";
            if (progress) progress.setAttribute("aria-valuenow", String(Math.round(ratio * 100)));
            if (time) {
              time.textContent =
                isFinite(duration) && duration > 0
                  ? formatTime(current) + " / " + formatTime(duration)
                  : formatTime(current);
            }
          };

          var setPlaying = function (playing) {
            item.classList.toggle("is-playing", playing);
            if (playButton) {
              var title = $(".voice-title", item);
              playButton.setAttribute(
                "aria-label",
                (playing ? "Pause " : "Play ") + (title ? title.textContent : "voice sample")
              );
            }
          };

          var seekFromPointer = function (event) {
            if (!progress) return;
            var duration = audio.duration;
            if (!isFinite(duration) || duration <= 0) return;
            var rect = progress.getBoundingClientRect();
            var clientX = event.touches && event.touches.length ? event.touches[0].clientX : event.clientX;
            var ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
            audio.currentTime = ratio * duration;
            paint();
          };

          if (playButton) {
            playButton.addEventListener("click", function () {
              if (audio.paused) {
                audios.forEach(function (other) {
                  if (other !== audio) other.pause();
                });
                if (audio.ended) audio.currentTime = 0;
                var playResult = audio.play();
                if (playResult && typeof playResult.catch === "function") {
                  playResult.catch(function () {
                    item.classList.add("is-error");
                    if (note) note.textContent = "Playback could not start. Try opening the audio file directly.";
                  });
                }
              } else {
                audio.pause();
              }
            });
          }

          audio.addEventListener("play", function () {
            item.classList.remove("is-error");
            if (note) note.textContent = originalNote;
            setPlaying(true);
          });

          audio.addEventListener("pause", function () {
            setPlaying(false);
          });

          audio.addEventListener("ended", function () {
            setPlaying(false);
            paint();
          });

          audio.addEventListener("loadedmetadata", paint);
          audio.addEventListener("durationchange", paint);
          audio.addEventListener("timeupdate", paint);

          audio.addEventListener("error", function () {
            setPlaying(false);
            item.classList.add("is-error");
            if (note) note.textContent = "Audio file could not be loaded.";
          });

          if (progress) {
            progress.addEventListener("pointerdown", function (event) {
              dragging = true;
              if (progress.setPointerCapture) progress.setPointerCapture(event.pointerId);
              seekFromPointer(event);
            });
            progress.addEventListener("pointermove", function (event) {
              if (dragging) seekFromPointer(event);
            });
            progress.addEventListener("pointerup", function () {
              dragging = false;
            });
            progress.addEventListener("pointercancel", function () {
              dragging = false;
            });
            progress.addEventListener("keydown", function (event) {
              var duration = audio.duration;
              if (!isFinite(duration) || duration <= 0) return;
              if (event.key === "ArrowRight" || event.key === "ArrowUp") {
                audio.currentTime = Math.min(duration, audio.currentTime + 5);
                event.preventDefault();
              } else if (event.key === "ArrowLeft" || event.key === "ArrowDown") {
                audio.currentTime = Math.max(0, audio.currentTime - 5);
                event.preventDefault();
              } else if (event.key === "Home") {
                audio.currentTime = 0;
                event.preventDefault();
              } else if (event.key === "End") {
                audio.currentTime = duration;
                event.preventDefault();
              }
            });
          }

          paint();
        });
      })
      .catch(function () {
        showEmpty();
      });
  }

  function init() {
    initNavigation();
    initReveal();
    initLightbox();
    initFeatured();
    initGallery();
    initVoice();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
