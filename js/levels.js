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
      }
    },
    get(levelId) {
      return this.definitions[levelId] || this.definitions[1];
    }
  };
})(window);
