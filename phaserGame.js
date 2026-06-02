(function () {
  const GAME_WIDTH = 720;
  const GAME_HEIGHT = 560;
  const ASSET_BASE = "assets";
  const FEEDBACK_BASE = `${ASSET_BASE}/ui-feedback`;
  const TRASH_BASE_SIZE = 84;
  const ROUND_DURATION_MS = 45000;
  const INITIAL_SPAWN_DELAY = 0;
  const FINAL_SPAWN_DELAY = 420;
  const INITIAL_ACTIVE_TRASH_LIMIT = 5;
  const FINAL_ACTIVE_TRASH_LIMIT = 12;

  const fallbackController = {
    startRound() {},
    stopRound() {},
    clearRound() {},
    isReady() {
      return false;
    }
  };

  if (!window.Phaser) {
    window.createRioLimpoPhaserGame = function () {
      return fallbackController;
    };
    return;
  }

  const trashConfig = {
    paper: {
      category: "papel",
      sprites: ["papel1", "papel2", "papel3"],
      points: 5,
      weight: 0.95,
      speed: 58,
      scale: 0.51,
      feedback: "score_5",
      label: "Papel"
    },
    plastic: {
      category: "plastico",
      sprites: ["plastico1", "plastico2", "plastico3"],
      points: 8,
      weight: 0.85,
      speed: 54,
      scale: 0.55,
      feedback: "score_8",
      label: "Plastico"
    },
    organic: {
      category: "organico",
      sprites: ["organico1", "organico2", "organico3"],
      points: 10,
      weight: 0.75,
      speed: 50,
      scale: 0.56,
      feedback: "score_10",
      label: "Organico"
    },
    glass: {
      category: "vidro",
      sprites: ["glass", "vidro1", "vidro2", "vidro3"],
      points: 12,
      weight: 0.65,
      speed: 47,
      scale: 0.55,
      feedback: "score_12",
      label: "Vidro"
    },
    metal: {
      category: "metal",
      sprites: ["metal1", "metal2", "metal3"],
      points: 15,
      weight: 0.45,
      speed: 44,
      scale: 0.65,
      feedback: "score_15",
      label: "Metal"
    }
  };

  const trashSpriteScales = {
    papel1: 0.45,
    papel2: 0.60,
    papel3: 0.60,
    plastico1: 0.82,
    plastico2: 0.55,
    plastico3: 0.72,
    organico1: 0.45,
    organico2: 0.45,
    organico3: 0.60,
    glass: 0.45,
    vidro1: 0.45,
    vidro2: 0.72,
    vidro3: 0.60,
    metal1: 0.60,
    metal2: 0.45,
    metal3: 0.45
  };

  const feedbackFiles = {
    score_5: `${FEEDBACK_BASE}/+5.webp`,
    score_8: `${FEEDBACK_BASE}/+8.webp`,
    score_10: `${FEEDBACK_BASE}/+10.webp`,
    score_12: `${FEEDBACK_BASE}/+12.webp`,
    score_15: `${FEEDBACK_BASE}/+15.webp`,
    combo_x2: `${FEEDBACK_BASE}/combo_x2.webp`,
    combo_x3: `${FEEDBACK_BASE}/combo_x3.webp`,
    modo_rio_limpo: `${FEEDBACK_BASE}/modo_rio_limpo.webp`,
    erro_minus5: `${FEEDBACK_BASE}/erro_-5.webp`,
    perdido_minus2: `${FEEDBACK_BASE}/perdido_-2.webp?v=20260601-6`
  };

  const RIVER_TRACK = [
    { t: 0, center: 0.482, halfWidth: 0.128 },
    { t: 0.1, center: 0.474, halfWidth: 0.145 },
    { t: 0.2, center: 0.488, halfWidth: 0.154 },
    { t: 0.3, center: 0.473, halfWidth: 0.142 },
    { t: 0.4, center: 0.496, halfWidth: 0.16 },
    { t: 0.5, center: 0.507, halfWidth: 0.154 },
    { t: 0.6, center: 0.468, halfWidth: 0.16 },
    { t: 0.7, center: 0.46, halfWidth: 0.17 },
    { t: 0.8, center: 0.481, halfWidth: 0.158 },
    { t: 0.9, center: 0.505, halfWidth: 0.17 },
    { t: 1, center: 0.509, halfWidth: 0.132 }
  ];

  class RioLimpoScene extends Phaser.Scene {
    constructor() {
      super("RioLimpoScene");
      this.bridge = null;
      this.running = false;
      this.spawnEvent = null;
      this.trashItems = [];
      this.feedbackSprites = [];
      this.hoveredBin = null;
      this.waterMarks = [];
      this.cleanOverlay = null;
      this.rioLimpoTimer = null;
      this.roundStartedAt = 0;
    }

    preload() {
      this.load.image("river_clean", `${ASSET_BASE}/backgrounds/river-clean.webp`);
      Object.values(trashConfig).forEach((config) => {
        config.sprites.forEach((sprite) => {
          this.load.image(sprite, `${ASSET_BASE}/trash/${sprite}.webp`);
        });
      });
      Object.entries(feedbackFiles).forEach(([key, path]) => {
        this.load.image(key, path);
      });
    }

    create() {
      this.bridge = window.rioLimpoPhaserBridge || {};
      this.bridge.scene = this;
      this.createBackground();
      this.createWaterMarks();
      this.createCleanOverlay();
      this.registerInputHandlers();

      if (this.bridge.controller && this.bridge.controller.pendingRound) {
        this.startRound();
      }
    }

    createBackground() {
      const background = this.add.image(GAME_WIDTH / 2, GAME_HEIGHT / 2, "river_clean");
      const source = this.textures.get("river_clean").getSourceImage();
      const scale = Math.max(GAME_WIDTH / source.width, GAME_HEIGHT / source.height);

      background.setScale(scale);
      background.setDepth(0);
    }

    createWaterMarks() {
      for (let index = 0; index < 16; index += 1) {
        const mark = this.add.ellipse(
          Phaser.Math.Between(210, 510),
          Phaser.Math.Between(0, GAME_HEIGHT),
          Phaser.Math.Between(4, 9),
          Phaser.Math.Between(18, 52),
          0xcff8f0,
          0.12
        );

        mark.setDepth(2);
        mark.setAngle(Phaser.Math.Between(-6, 6));
        mark.setData("speed", Phaser.Math.FloatBetween(18, 34));
        mark.setData("phase", Phaser.Math.FloatBetween(0, Math.PI * 2));
        this.waterMarks.push(mark);
      }
    }

    createCleanOverlay() {
      this.cleanOverlay = this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x90ffe4, 0);
      this.cleanOverlay.setOrigin(0);
      this.cleanOverlay.setDepth(4);
      this.cleanOverlay.setBlendMode(Phaser.BlendModes.SCREEN);
    }

    registerInputHandlers() {
      this.input.on("dragstart", (pointer, trash) => {
        if (!this.running || !trash.getData("isTrash")) {
          return;
        }

        trash.setData("dragging", true);
        trash.setData("targetX", trash.x);
        trash.setData("targetY", trash.y);
        trash.setDepth(50);
        trash.setTint(0xffffff);
      });

      this.input.on("drag", (pointer, trash) => {
        if (!this.running || !trash.getData("dragging")) {
          return;
        }

        const halfWidth = trash.displayWidth / 2;
        const halfHeight = trash.displayHeight / 2;

        trash.setData("targetX", clamp(pointer.x, halfWidth, GAME_WIDTH - halfWidth));
        trash.setData("targetY", clamp(pointer.y, halfHeight, GAME_HEIGHT - halfHeight));
        this.updateHoveredBin(pointer);
      });

      this.input.on("dragend", (pointer, trash) => {
        if (!trash.getData("isTrash")) {
          return;
        }

        trash.setData("dragging", false);
        this.clearBinHover();

        if (!this.running || trash.getData("resolved")) {
          return;
        }

        const bin = this.getBinAtPointer(pointer);

        if (bin) {
          this.resolveDrop(trash, bin.dataset.category || bin.dataset.type || "");
          return;
        }

        trash.setDepth(10);
      });
    }

    startRound() {
      this.stopRound();
      this.running = true;
      this.roundStartedAt = this.time.now;
      this.spawnTrash();
      this.scheduleNextSpawn();
    }

    stopRound() {
      this.running = false;

      if (this.spawnEvent) {
        this.spawnEvent.remove(false);
        this.spawnEvent = null;
      }

      this.clearTrash();
      this.clearFeedbacks();
      this.clearBinHover();
      this.stopRioLimpoMode();
      this.roundStartedAt = 0;
    }

    scheduleNextSpawn() {
      if (!this.running) {
        return;
      }

      this.spawnEvent = this.time.delayedCall(this.getSpawnDelay(), this.runSpawnCycle, [], this);
    }

    runSpawnCycle() {
      this.spawnEvent = null;

      if (!this.running) {
        return;
      }

      if (this.getActiveTrashCount() < this.getActiveTrashLimit()) {
        this.spawnTrash();
      }

      this.scheduleNextSpawn();
    }

    spawnTrash() {
      if (!this.running) {
        return;
      }

      const type = Phaser.Utils.Array.GetRandom(Object.keys(trashConfig));
      const config = trashConfig[type];
      const sprite = Phaser.Utils.Array.GetRandom(config.sprites);
      const speedBonus = this.getSpeedBonus();
      const wobbleOffset = Phaser.Math.FloatBetween(0, Math.PI * 2);
      const riverLane = Phaser.Math.FloatBetween(-0.88, 0.88);
      const y = Phaser.Math.Between(-118, -54);
      const x = this.getRiverFloatX(y, config, riverLane, sprite);
      const trash = this.add.image(x, y, sprite);
      const shadow = this.add.ellipse(x, y + 24, 58, 14, 0x1f1107, 0.28);

      this.fitTrashSprite(trash, config, sprite);

      shadow.setDepth(9);
      trash.setDepth(10);
      trash.setInteractive({ useHandCursor: true });
      this.input.setDraggable(trash);
      trash.setData({
        isTrash: true,
        type,
        sprite,
        category: config.category,
        points: config.points,
        weight: config.weight,
        speed: config.speed + Phaser.Math.FloatBetween(0, 10) + speedBonus,
        feedback: config.feedback,
        label: config.label,
        riverLane,
        wobbleOffset,
        wobbleAmplitude: Phaser.Math.FloatBetween(4, 11),
        rotationSpeed: Phaser.Math.FloatBetween(-0.0007, 0.0007),
        targetX: x,
        targetY: y,
        dragging: false,
        resolved: false,
        shadow
      });

      this.trashItems.push(trash);
    }

    getRoundProgress() {
      if (!this.roundStartedAt) {
        return 0;
      }

      return clamp((this.time.now - this.roundStartedAt) / ROUND_DURATION_MS, 0, 1);
    }

    getSpawnDelay() {
      return Phaser.Math.Linear(INITIAL_SPAWN_DELAY, FINAL_SPAWN_DELAY, this.getRoundProgress());
    }

    getActiveTrashLimit() {
      return Math.round(Phaser.Math.Linear(
        INITIAL_ACTIVE_TRASH_LIMIT,
        FINAL_ACTIVE_TRASH_LIMIT,
        this.getRoundProgress()
      ));
    }

    getActiveTrashCount() {
      return this.trashItems.filter((trash) => trash.active && !trash.getData("resolved")).length;
    }

    fitTrashSprite(trash, config, sprite) {
      const source = this.textures.get(sprite).getSourceImage();
      const targetSize = TRASH_BASE_SIZE * this.getTrashScale(config, sprite);
      const scale = Math.min(targetSize / source.width, targetSize / source.height);

      trash.setScale(scale);
    }

    getTrashScale(config, sprite) {
      return trashSpriteScales[sprite] || config.scale;
    }

    update(time, delta) {
      this.updateWaterMarks(time, delta);

      if (!this.running) {
        return;
      }

      this.trashItems.slice().forEach((trash) => {
        if (trash.getData("resolved")) {
          return;
        }

        if (trash.getData("dragging")) {
          this.moveDraggedTrash(trash);
          return;
        }

        this.floatTrash(trash, time, delta);

        if (trash.y > GAME_HEIGHT + 70) {
          this.resolveLostTrash(trash);
        }
      });
    }

    updateWaterMarks(time, delta) {
      const seconds = delta / 1000;

      this.waterMarks.forEach((mark) => {
        const speed = mark.getData("speed");
        const phase = mark.getData("phase");
        const nextY = mark.y + speed * seconds;

        mark.y = nextY > GAME_HEIGHT + 20 ? -20 : nextY;
        mark.x += Math.sin(time * 0.0016 + phase) * 0.16;
      });
    }

    floatTrash(trash, time, delta) {
      const seconds = delta / 1000;
      const config = trashConfig[trash.getData("type")];
      const nextY = trash.y + trash.getData("speed") * seconds;
      const riverX = this.getRiverFloatX(nextY, config, trash.getData("riverLane"), trash.getData("sprite"));
      const wobble = Math.sin(time * 0.003 + trash.getData("wobbleOffset")) * trash.getData("wobbleAmplitude");

      trash.y = nextY;
      trash.x = riverX + wobble;
      trash.rotation += trash.getData("rotationSpeed") * delta;
      this.updateShadow(trash);
    }

    moveDraggedTrash(trash) {
      const weight = trash.getData("weight");
      const targetX = trash.getData("targetX");
      const targetY = trash.getData("targetY");

      trash.x += (targetX - trash.x) * weight;
      trash.y += (targetY - trash.y) * weight;
      trash.rotation *= 0.92;
      this.updateShadow(trash);
    }

    updateShadow(trash) {
      const shadow = trash.getData("shadow");

      if (!shadow || !shadow.active) {
        return;
      }

      shadow.x = trash.x;
      shadow.y = trash.y + trash.displayHeight * 0.32;
      shadow.setDisplaySize(trash.displayWidth * 0.72, Math.max(trash.displayHeight * 0.14, 10));
    }

    resolveDrop(trash, binCategory) {
      const point = this.getTrashFeedbackPoint(trash);
      const category = trash.getData("category");
      const payload = this.getTrashPayload(trash);

      if (category === binCategory) {
        this.resolveCorrectTrash(trash, point, payload);
        return;
      }

      this.resolveWrongTrash(trash, point, payload);
    }

    resolveCorrectTrash(trash, point, payload) {
      const response = this.callBridge("onCorrect", payload) || {};

      this.showFeedback(trash.getData("feedback"), point.x, point.y, "score");

      if (response.comboFeedback) {
        this.showFeedback(response.comboFeedback, GAME_WIDTH / 2, GAME_HEIGHT * 0.42, "combo");
      }

      if (response.comboFeedback === "modo_rio_limpo") {
        this.activateRioLimpoMode();
      }

      this.collectTrash(trash, true);
    }

    resolveWrongTrash(trash, point, payload) {
      this.callBridge("onWrong", payload);
      this.showFeedback("erro_minus5", point.x, point.y, "banner");
      this.collectTrash(trash, false);
    }

    resolveLostTrash(trash) {
      const payload = this.getTrashPayload(trash);
      const x = clamp(trash.x, 180, GAME_WIDTH - 180);
      const y = GAME_HEIGHT * 0.72;

      this.callBridge("onLost", payload);
      this.showFeedback("perdido_minus2", x, y, "banner");
      this.destroyTrash(trash);
    }

    collectTrash(trash, correct) {
      const shadow = trash.getData("shadow");

      trash.setData("resolved", true);
      this.removeTrashFromList(trash);
      this.clearBinHover();

      if (shadow && shadow.active) {
        this.tweens.add({
          targets: shadow,
          alpha: 0,
          duration: 180,
          onComplete: () => shadow.destroy()
        });
      }

      if (correct) {
        this.tweens.add({
          targets: trash,
          scaleX: trash.scaleX * 0.42,
          scaleY: trash.scaleY * 0.42,
          alpha: 0,
          duration: 220,
          ease: "Back.In",
          onComplete: () => trash.destroy()
        });
        return;
      }

      this.tweens.add({
        targets: trash,
        x: trash.x + 8,
        angle: trash.angle + 10,
        alpha: 0,
        duration: 240,
        ease: "Sine.InOut",
        onComplete: () => trash.destroy()
      });
    }

    destroyTrash(trash) {
      const shadow = trash.getData("shadow");

      this.removeTrashFromList(trash);

      if (shadow && shadow.active) {
        shadow.destroy();
      }

      if (trash.active) {
        trash.destroy();
      }
    }

    clearTrash() {
      this.trashItems.slice().forEach((trash) => this.destroyTrash(trash));
      this.trashItems = [];
    }

    removeTrashFromList(trash) {
      this.trashItems = this.trashItems.filter((item) => item !== trash);
    }

    showFeedback(textureKey, x, y, variant) {
      const scaleTarget = this.getFeedbackScale(textureKey, variant);
      const position = this.getSafeFeedbackPosition(textureKey, x, y, scaleTarget);
      const feedback = this.add.image(position.x, position.y, textureKey);

      feedback.setDepth(100);
      feedback.setScale(scaleTarget * 0.84);
      feedback.setAlpha(0);
      this.feedbackSprites.push(feedback);

      this.tweens.add({
        targets: feedback,
        y: position.y - 40,
        alpha: 1,
        scale: scaleTarget,
        duration: 180,
        ease: "Back.Out",
        onComplete: () => {
          this.tweens.add({
            targets: feedback,
            y: position.y - 84,
            alpha: 0,
            duration: variant === "combo" ? 820 : 650,
            ease: "Sine.Out",
            onComplete: () => {
              this.feedbackSprites = this.feedbackSprites.filter((sprite) => sprite !== feedback);
              feedback.destroy();
            }
          });
        }
      });
    }

    getFeedbackScale(textureKey, variant) {
      const source = this.textures.get(textureKey).getSourceImage();
      const desiredScale = variant === "score" ? 0.22 : variant === "combo" ? 0.24 : 0.23;
      const maxScale = Math.min((GAME_WIDTH - 42) / source.width, (GAME_HEIGHT - 58) / source.height);

      return Math.min(desiredScale, maxScale);
    }

    getSafeFeedbackPosition(textureKey, x, y, scale) {
      const source = this.textures.get(textureKey).getSourceImage();
      const halfWidth = source.width * scale * 0.5;
      const halfHeight = source.height * scale * 0.5;
      const minX = halfWidth + 18;
      const maxX = GAME_WIDTH - halfWidth - 18;
      const minY = halfHeight + 92;
      const maxY = GAME_HEIGHT - halfHeight - 32;

      return {
        x: clamp(x, minX, Math.max(minX, maxX)),
        y: clamp(y, minY, Math.max(minY, maxY))
      };
    }

    clearFeedbacks() {
      this.feedbackSprites.forEach((feedback) => {
        if (feedback.active) {
          feedback.destroy();
        }
      });
      this.feedbackSprites = [];
    }

    activateRioLimpoMode() {
      this.stopRioLimpoMode();

      if (!this.cleanOverlay) {
        return;
      }

      this.rioLimpoTimer = this.time.delayedCall(5200, () => this.stopRioLimpoMode());
      this.tweens.add({
        targets: this.cleanOverlay,
        alpha: 0.28,
        duration: 320,
        yoyo: true,
        repeat: 7,
        ease: "Sine.InOut"
      });
    }

    stopRioLimpoMode() {
      if (this.rioLimpoTimer) {
        this.rioLimpoTimer.remove(false);
        this.rioLimpoTimer = null;
      }

      if (this.cleanOverlay) {
        this.tweens.killTweensOf(this.cleanOverlay);
        this.cleanOverlay.setAlpha(0);
      }
    }

    getTrashFeedbackPoint(trash) {
      return {
        x: clamp(trash.x, 76, GAME_WIDTH - 76),
        y: clamp(trash.y - trash.displayHeight * 0.18, 80, GAME_HEIGHT - 86)
      };
    }

    getTrashPayload(trash) {
      return {
        type: trash.getData("type"),
        category: trash.getData("category"),
        points: trash.getData("points"),
        label: trash.getData("label")
      };
    }

    getRiverFloatX(y, config, lane, sprite) {
      const sample = this.getRiverSample(y);
      const centerX = sample.center * GAME_WIDTH;
      const padding = 22;
      const itemWidth = TRASH_BASE_SIZE * this.getTrashScale(config, sprite);
      const halfWidth = Math.max(sample.halfWidth * GAME_WIDTH, itemWidth / 2 + padding + 2);
      const minX = centerX - halfWidth + itemWidth / 2 + padding;
      const maxX = centerX + halfWidth - itemWidth / 2 - padding;

      return Phaser.Math.Linear(minX, maxX, (lane + 1) / 2);
    }

    getRiverSample(y) {
      const normalizedY = clamp(y / GAME_HEIGHT, 0, 1);
      let previousPoint = RIVER_TRACK[0];

      for (let index = 1; index < RIVER_TRACK.length; index += 1) {
        const nextPoint = RIVER_TRACK[index];

        if (normalizedY <= nextPoint.t) {
          const localT = (normalizedY - previousPoint.t) / (nextPoint.t - previousPoint.t || 1);

          return {
            center: Phaser.Math.Linear(previousPoint.center, nextPoint.center, localT),
            halfWidth: Phaser.Math.Linear(previousPoint.halfWidth, nextPoint.halfWidth, localT)
          };
        }

        previousPoint = nextPoint;
      }

      return RIVER_TRACK[RIVER_TRACK.length - 1];
    }

    getSpeedBonus() {
      const callbacks = this.bridge.callbacks || {};

      return typeof callbacks.getSpeedBonus === "function" ? callbacks.getSpeedBonus() : 0;
    }

    callBridge(name, payload) {
      const callbacks = this.bridge.callbacks || {};

      return typeof callbacks[name] === "function" ? callbacks[name](payload) : undefined;
    }

    updateHoveredBin(pointer) {
      const bin = this.getBinAtPointer(pointer);

      if (bin === this.hoveredBin) {
        return;
      }

      this.clearBinHover();

      if (bin) {
        bin.classList.add("hovered");
        this.hoveredBin = bin;
      }
    }

    getBinAtPointer(pointer) {
      const point = this.getClientPoint(pointer);

      if (!point) {
        return null;
      }

      return Array.from(document.querySelectorAll(".bin")).find((bin) => {
        const rect = bin.getBoundingClientRect();

        return point.clientX >= rect.left &&
          point.clientX <= rect.right &&
          point.clientY >= rect.top &&
          point.clientY <= rect.bottom;
      }) || null;
    }

    getClientPoint(pointer) {
      const sourceEvent = pointer.event;

      if (sourceEvent && Number.isFinite(sourceEvent.clientX) && Number.isFinite(sourceEvent.clientY)) {
        return {
          clientX: sourceEvent.clientX,
          clientY: sourceEvent.clientY
        };
      }

      if (sourceEvent && sourceEvent.changedTouches && sourceEvent.changedTouches.length > 0) {
        return {
          clientX: sourceEvent.changedTouches[0].clientX,
          clientY: sourceEvent.changedTouches[0].clientY
        };
      }

      const rect = this.game.canvas.getBoundingClientRect();

      return {
        clientX: rect.left + (pointer.x / GAME_WIDTH) * rect.width,
        clientY: rect.top + (pointer.y / GAME_HEIGHT) * rect.height
      };
    }

    clearBinHover() {
      document.querySelectorAll(".bin.hovered").forEach((bin) => bin.classList.remove("hovered"));
      this.hoveredBin = null;
    }
  }

  function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
  }

  window.createRioLimpoPhaserGame = function createRioLimpoPhaserGame(callbacks) {
    const bridge = {
      callbacks,
      scene: null,
      controller: null
    };

    const controller = {
      pendingRound: false,
      game: null,
      startRound() {
        this.pendingRound = true;

        if (bridge.scene) {
          bridge.scene.startRound();
        }
      },
      stopRound() {
        this.pendingRound = false;

        if (bridge.scene) {
          bridge.scene.stopRound();
        }
      },
      clearRound() {
        if (bridge.scene) {
          bridge.scene.stopRound();
        }
      },
      isReady() {
        return Boolean(bridge.scene);
      }
    };

    bridge.controller = controller;
    window.rioLimpoPhaserBridge = bridge;

    controller.game = new Phaser.Game({
      type: Phaser.AUTO,
      parent: "game-container",
      width: GAME_WIDTH,
      height: GAME_HEIGHT,
      backgroundColor: "#000000",
      scene: [RioLimpoScene],
      input: {
        activePointers: 2,
        windowEvents: true
      },
      scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH
      }
    });

    return controller;
  };

  window.RioLimpoScene = RioLimpoScene;
  window.rioLimpoTrashConfig = trashConfig;
})();
