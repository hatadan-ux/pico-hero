// Real-time WebGL Green-Screen Chroma-Key Video Overlay for Stage 4 Saitama "Serious Punch"
// Works with full GPU Chroma-Keying on BOTH https:// (GitHub Pages) AND local file://!
window.SaitamaVideo = (function () {
  const VIDEO_SRC = 'assets/saitama_serious_punch.mp4';
  const LOCAL_B64_SCRIPT = 'js/saitama_video_b64.js';
  const W = 1280;
  const H = 720;

  let video = null;
  let glCanvas = null;
  let gl = null;
  let program = null;
  let texture = null;
  let chromaBlocked = false;
  let playing = false;
  let loadFailed = false;
  let localBlobReady = false;
  let loadingLocalB64 = false;

  const VERT_SRC = `
    attribute vec2 a_pos;
    attribute vec2 a_uv;
    varying vec2 v_uv;
    void main() {
      v_uv = a_uv;
      gl_Position = vec4(a_pos, 0.0, 1.0);
    }
  `;

  // Tuned GPU Chroma-Key + Green-Spill Suppression Fragment Shader (Premultiplied Alpha)
  // Cleanly removes #00FF00 / #14B22A green-screen while protecting Saitama's yellow suit & white cape!
  const FRAG_SRC = `
    precision mediump float;
    uniform sampler2D u_tex;
    varying vec2 v_uv;

    void main() {
      vec4 c = texture2D(u_tex, v_uv);
      float r = c.r;
      float g = c.g;
      float b = c.b;

      // Green dominance over red and blue
      float maxRB = max(r, b);
      float greenExcess = g - maxRB;

      // Protect yellow jumpsuit & golden fire (high R & G, low B, where R is close to or above G)
      float isYellow = smoothstep(0.08, 0.20, r - b) * (1.0 - smoothstep(0.03, 0.16, g - r));
      float keySignal = greenExcess * (1.0 - isYellow * 0.90);

      // Smooth alpha ramp tuned for crisp green removal around smoke, speedlines & cape
      float alpha = 1.0 - smoothstep(0.055, 0.185, keySignal);

      // Aggressive green spill suppression on semi-transparent edges so zero green fringe remains
      float spill = clamp((g - maxRB) * 1.35, 0.0, 1.0) * (1.0 - isYellow);
      g = mix(g, min(g, maxRB * 1.01 + 0.01), spill * 0.92);

      // Premultiplied alpha output for universal crisp WebGL -> 2D Canvas compositing
      gl_FragColor = vec4(r * alpha, g * alpha, b * alpha, alpha);
    }
  `;

  function initWebGL() {
    if (gl || chromaBlocked) return;
    try {
      glCanvas = document.createElement('canvas');
      glCanvas.width = W;
      glCanvas.height = H;
      gl = glCanvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false });
      if (!gl) { chromaBlocked = true; return; }

      const compile = (type, src) => {
        const s = gl.createShader(type);
        gl.shaderSource(s, src);
        gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
          throw new Error(gl.getShaderInfoLog(s));
        }
        return s;
      };

      const vs = compile(gl.VERTEX_SHADER, VERT_SRC);
      const fs = compile(gl.FRAGMENT_SHADER, FRAG_SRC);
      program = gl.createProgram();
      gl.attachShader(program, vs);
      gl.attachShader(program, fs);
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        throw new Error(gl.getProgramInfoLog(program));
      }
      gl.useProgram(program);

      const verts = new Float32Array([
        -1, -1,  0, 1,
         1, -1,  1, 1,
        -1,  1,  0, 0,
         1,  1,  1, 0
      ]);
      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, verts, gl.STATIC_DRAW);

      const posLoc = gl.getAttribLocation(program, 'a_pos');
      gl.enableVertexAttribArray(posLoc);
      gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 16, 0);

      const uvLoc = gl.getAttribLocation(program, 'a_uv');
      gl.enableVertexAttribArray(uvLoc);
      gl.vertexAttribPointer(uvLoc, 2, gl.FLOAT, false, 16, 8);

      texture = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.viewport(0, 0, W, H);
    } catch (err) {
      chromaBlocked = true;
      gl = null;
    }
  }

  function b64ToBlobUrl(b64) {
    const bin = atob(b64);
    const len = bin.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) bytes[i] = bin.charCodeAt(i);
    const blob = new Blob([bytes], { type: 'video/mp4' });
    return URL.createObjectURL(blob);
  }

  function loadLocalUntaintedBlob(v) {
    if (localBlobReady || loadingLocalB64) return;
    loadingLocalB64 = true;
    const script = document.createElement('script');
    script.src = LOCAL_B64_SCRIPT;
    script.onload = () => {
      if (window.SAITAMA_VIDEO_B64) {
        try {
          const blobUrl = b64ToBlobUrl(window.SAITAMA_VIDEO_B64);
          // Free the giant base64 string from memory right after creating Blob!
          window.SAITAMA_VIDEO_B64 = null;
          localBlobReady = true;
          chromaBlocked = false;
          v.src = blobUrl;
          v.load();
        } catch (e) {
          v.src = VIDEO_SRC;
          v.load();
        }
      } else {
        v.src = VIDEO_SRC;
        v.load();
      }
    };
    script.onerror = () => {
      v.src = VIDEO_SRC;
      v.load();
    };
    document.head.appendChild(script);
  }

  function ensureVideo() {
    if (video) return video;
    video = document.createElement('video');
    video.preload = 'auto';
    video.playsInline = true;
    video.setAttribute('playsinline', '');
    video.setAttribute('webkit-playsinline', '');
    video.addEventListener('error', () => { loadFailed = true; });
    video.addEventListener('ended', () => {
      playing = false;
      if (window.AudioEngine && window.AudioEngine.duckBGM) {
        window.AudioEngine.duckBGM(false);
      }
    });

    if (location.protocol === 'file:') {
      // On local file://, load untainted same-origin Blob so WebGL Chroma-Key works without SecurityError!
      loadLocalUntaintedBlob(video);
    } else {
      video.crossOrigin = 'anonymous';
      video.src = VIDEO_SRC;
      video.load();
    }
    return video;
  }

  function preload() {
    ensureVideo();
    initWebGL();
  }

  function start() {
    const v = ensureVideo();
    initWebGL();
    playing = true;

    if (window.AudioEngine && window.AudioEngine.duckBGM) {
      window.AudioEngine.duckBGM(true);
    }

    try {
      v.currentTime = 0;
      v.playbackRate = 1.0;
      v.muted = !!(window.AudioEngine && window.AudioEngine.isMuted && window.AudioEngine.isMuted());
      const p = v.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {
          v.muted = true;
          v.play().catch(() => {});
        });
      }
    } catch (e) {}
  }

  function stop() {
    playing = false;
    if (video) {
      try {
        video.pause();
        video.currentTime = 0;
      } catch (e) {}
    }
    if (window.AudioEngine && window.AudioEngine.duckBGM) {
      window.AudioEngine.duckBGM(false);
    }
  }

  function getCurrentTime() {
    if (!video || loadFailed) return -1;
    return video.currentTime || 0;
  }

  function isEnded() {
    if (!video || loadFailed) return false;
    return !!video.ended;
  }

  function isReady() {
    return !!(video && !loadFailed && video.readyState >= 2);
  }

  // Draws current video frame onto main 2D game canvas with GPU WebGL Green-Screen Chroma-Key!
  function draw(ctx, targetW, targetH) {
    if (!video || loadFailed || video.readyState < 2) return false;

    if (!chromaBlocked && gl) {
      try {
        gl.useProgram(program);
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, video);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        ctx.drawImage(glCanvas, 0, 0, targetW, targetH);
        return true;
      } catch (secErr) {
        chromaBlocked = true;
      }
    }

    // Emergency fallback if WebGL is unavailable
    ctx.drawImage(video, 0, 0, targetW, targetH);
    return true;
  }

  return {
    preload,
    start,
    stop,
    draw,
    getCurrentTime,
    isEnded,
    isReady
  };
})();
