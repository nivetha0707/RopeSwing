(function (global) {
  'use strict';

  const RS = (global.RS = global.RS || {});

  RS.Levels = {
    definitions: {
      1: {
        id: 1,
        name: 'Canopy Crossing',
        theme: 'canopy',
        timeLimit: null,
        spawn: { x: 88, y: 446 },
        introDesc: 'Attach your rope to overhead anchors and swing across the canyon gaps without any time pressure.',
        objective: 'Swing across the gaps to reach the Goal.',
        tutorials: [
          'Move with A/D (or Arrows) and press W/Up to jump toward the first anchor.',
          'Hold SPACE or Left-Click near a highlighted anchor to attach your rope!',
          'Pump left/right with A/D while swinging, then release SPACE to launch across!',
          'Chain two anchors mid-air across the wide chasm to reach the glowing Goal!'
        ],
        platforms: [
          { x: 28, y: 490, w: 192, h: 230 },
          { x: 390, y: 490, w: 158, h: 230 },
          { x: 745, y: 470, w: 100, h: 250 },
          { x: 1135, y: 445, w: 120, h: 275 }
        ],
        anchors: [
          { id: 'l1_a1', x: 305, y: 265, range: 245, minLen: 80, maxLen: 235 },
          { id: 'l1_a2', x: 645, y: 255, range: 240, minLen: 80, maxLen: 230 },
          { id: 'l1_a3', x: 930, y: 245, range: 240, minLen: 75, maxLen: 230 },
          { id: 'l1_a4', x: 1065, y: 230, range: 235, minLen: 75, maxLen: 225 }
        ],
        gems: [
          { id: 'l1_g1', x: 305, y: 425 },
          { id: 'l1_g2', x: 365, y: 392 },
          { id: 'l1_g3', x: 645, y: 418 },
          { id: 'l1_g4', x: 710, y: 382 },
          { id: 'l1_g5', x: 960, y: 405 },
          { id: 'l1_g6', x: 1095, y: 360 }
        ],
        blockers: [],
        signposts: [
          { x: 215, y: 430, text: 'HOLD SPACE / CLICK TO SWING →' },
          { x: 870, y: 408, text: 'CHAIN ANCHORS MID-AIR!' }
        ],
        portal: { x: 1195, y: 382, r: 34 }
      },

      2: {
        id: 2,
        name: 'Clockwork Gorge',
        theme: 'clockwork',
        timeLimit: 60,
        spawn: { x: 76, y: 461 },
        introDesc: 'Moving blockers guard the gorge! Time your rope swings carefully and reach the high Exit Gate before 60s runs out.',
        objective: 'Dodge moving blockers & beat the 60s clock!',
        tutorials: [
          'Watch each blocker track first, then swing cleanly through open timing windows!'
        ],
        platforms: [
          { x: 24, y: 505, w: 146, h: 215 },
          { x: 395, y: 475, w: 105, h: 245 },
          { x: 835, y: 495, w: 125, h: 225 },
          { x: 1130, y: 370, w: 124, h: 350 }
        ],
        anchors: [
          { id: 'l2_a1', x: 275, y: 255, range: 245, minLen: 75, maxLen: 240 },
          { id: 'l2_a2', x: 590, y: 235, range: 235, minLen: 75, maxLen: 230 },
          { id: 'l2_a3', x: 745, y: 225, range: 235, minLen: 75, maxLen: 230 },
          { id: 'l2_a4', x: 1035, y: 212, range: 255, minLen: 70, maxLen: 250 }
        ],
        gems: [
          { id: 'l2_g1', x: 275, y: 410 },
          { id: 'l2_g2', x: 340, y: 375 },
          { id: 'l2_g3', x: 590, y: 315 },
          { id: 'l2_g4', x: 745, y: 305 },
          { id: 'l2_g5', x: 900, y: 425 },
          { id: 'l2_g6', x: 1075, y: 295 }
        ],
        blockers: [
          {
            id: 'l2_b1',
            type: 'vertical_oscillator',
            x: 348,
            w: 32,
            h: 84,
            minY: 225,
            maxY: 425,
            speed: 1.9,
            phase: 0
          },
          {
            id: 'l2_b2',
            type: 'patrol_circle',
            x1: 575,
            y1: 382,
            x2: 760,
            y2: 382,
            radius: 22,
            speed: 1.75,
            phase: 1.1
          },
          {
            id: 'l2_b3',
            type: 'platform_patrol',
            x1: 852,
            x2: 944,
            y: 478,
            radius: 15,
            speed: 2.15,
            phase: 0.4
          },
          {
            id: 'l2_b4',
            type: 'vertical_oscillator',
            x: 1094,
            w: 28,
            h: 70,
            minY: 180,
            maxY: 330,
            speed: 2.1,
            phase: 1.7
          }
        ],
        signposts: [],
        portal: { x: 1194, y: 306, r: 34 }
      }
    },

    get(levelId) {
      return this.definitions[levelId] || this.definitions[1];
    }
  };
})(window);
