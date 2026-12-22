// Canvas 2D renderer for Sundae Speedway GP

import { GAME_TITLE, CANVAS_WIDTH, CANVAS_HEIGHT, TOTAL_LAPS, ITEM_TYPES } from './config.js';
import { WAYPOINTS, ROAD_WIDTH, TOTAL_TRACK_LENGTH, BOOST_PAD_POSITIONS, DECORATIONS } from './track.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_COUNTDOWN = 'countdown';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resize);
  resize();

  function drawDecorations() {
    DECORATIONS.forEach(dec => {
      if (dec.type === 'lollipop') {
        ctx.strokeStyle = dec.stem;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(dec.x, dec.y + 25);
        ctx.lineTo(dec.x, dec.y);
        ctx.stroke();

        ctx.fillStyle = dec.color;
        ctx.beginPath();
        ctx.arc(dec.x, dec.y - 10, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.stroke();
      } else if (dec.type === 'rock') {
        ctx.fillStyle = dec.color;
        ctx.beginPath();
        ctx.arc(dec.x, dec.y, dec.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.stroke();
      } else if (dec.type === 'sprinkle') {
        ctx.save();
        ctx.translate(dec.x, dec.y);
        ctx.fillStyle = dec.color;
        ctx.fillRect(-dec.w / 2, -dec.h / 2, dec.w, dec.h);
        ctx.restore();
      }
    });
  }

  function drawTrack() {
    // Mint green surroundings over the whole 2000x2000 world
    ctx.fillStyle = '#98fb98';
    ctx.fillRect(0, 0, 2000, 2000);

    drawDecorations();

    // Curbs (Red-White striped on both edges) - drawn first with lineWidth ROAD_WIDTH + 16
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = ROAD_WIDTH + 16;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.setLineDash([20, 20]);
    ctx.beginPath();
    for (let i = 0; i < WAYPOINTS.length; i++) {
      const wp = WAYPOINTS[i];
      if (i === 0) ctx.moveTo(wp.x, wp.y);
      else ctx.lineTo(wp.x, wp.y);
    }
    ctx.closePath();
    ctx.stroke();

    ctx.strokeStyle = '#dc143c';
    ctx.lineWidth = ROAD_WIDTH + 16;
    ctx.setLineDash([20, 20]);
    ctx.lineDashOffset = 20;
    ctx.beginPath();
    for (let i = 0; i < WAYPOINTS.length; i++) {
      const wp = WAYPOINTS[i];
      if (i === 0) ctx.moveTo(wp.x, wp.y);
      else ctx.lineTo(wp.x, wp.y);
    }
    ctx.closePath();
    ctx.stroke();
    ctx.setLineDash([]); // reset
    ctx.lineDashOffset = 0;

    // Road (Dark Asphalt) on top
    ctx.strokeStyle = '#353b48';
    ctx.lineWidth = ROAD_WIDTH;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    ctx.beginPath();
    for (let i = 0; i < WAYPOINTS.length; i++) {
      const wp = WAYPOINTS[i];
      if (i === 0) ctx.moveTo(wp.x, wp.y);
      else ctx.lineTo(wp.x, wp.y);
    }
    ctx.closePath();
    ctx.stroke();

    // Centerline (Dashed yellow)
    ctx.strokeStyle = '#ffd700';
    ctx.lineWidth = 4;
    ctx.setLineDash([15, 15]);
    ctx.beginPath();
    for (let i = 0; i < WAYPOINTS.length; i++) {
      const wp = WAYPOINTS[i];
      if (i === 0) ctx.moveTo(wp.x, wp.y);
      else ctx.lineTo(wp.x, wp.y);
    }
    ctx.closePath();
    ctx.stroke();
    ctx.setLineDash([]);

    // Checkered Start / Finish Line
    const wp0 = WAYPOINTS[0];
    const wp1 = WAYPOINTS[1];
    const angle = Math.atan2(wp1.y - wp0.y, wp1.x - wp0.x);
    const halfWidth = ROAD_WIDTH / 2;
    const cols = 8;
    const sqWidth = ROAD_WIDTH / cols;
    ctx.save();
    ctx.translate(wp0.x, wp0.y);
    ctx.rotate(angle);
    for (let c = 0; c < cols; c++) {
      ctx.fillStyle = (c % 2 === 0) ? '#fff' : '#000';
      ctx.fillRect(-halfWidth + c * sqWidth, -6, sqWidth, 12);
    }
    ctx.restore();

    // Draw Boost Pads
    ctx.fillStyle = '#00ffff';
    BOOST_PAD_POSITIONS.forEach(bp => {
      const targetDist = bp.progress * TOTAL_TRACK_LENGTH;
      let wp = WAYPOINTS[0];
      for (let i = 0; i < WAYPOINTS.length; i++) {
        if (WAYPOINTS[i].accumDist <= targetDist) wp = WAYPOINTS[i];
        else break;
      }
      ctx.save();
      ctx.translate(wp.x, wp.y);
      ctx.fillRect(-20, -10, 40, 20);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 12px sans-serif';
      ctx.fillText('⚡', -6, 4);
      ctx.restore();
    });
  }

  function drawItemBoxes(itemBoxes) {
    itemBoxes.forEach(box => {
      if (!box.active) return;
      ctx.save();
      ctx.translate(box.x, box.y);
      ctx.fillStyle = '#ff69b4';
      ctx.fillRect(-15, -15, 30, 30);
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 3;
      ctx.strokeRect(-15, -15, 30, 30);
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 18px sans-serif';
      ctx.fillText('?', -5, 6);
      ctx.restore();
    });
  }

  function drawPuddles(puddles) {
    puddles.forEach(p => {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.fillStyle = 'rgba(139, 69, 19, 0.75)';
      ctx.beginPath();
      ctx.arc(0, 0, p.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffd700';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    });
  }

  function drawKarts(karts) {
    karts.forEach(kart => {
      ctx.save();
      ctx.translate(kart.x, kart.y);
      ctx.rotate(kart.angle);
      ctx.scale(1.6, 1.6);

      // Kart shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
      ctx.beginPath();
      ctx.ellipse(0, 4, 18, 12, 0, 0, Math.PI * 2);
      ctx.fill();

      // Kart body
      ctx.fillStyle = kart.color;
      ctx.fillRect(-16, -10, 32, 20);

      // Kart cockpit / driver helmet
      ctx.fillStyle = kart.secondary;
      ctx.beginPath();
      ctx.arc(0, 0, 8, 0, Math.PI * 2);
      ctx.fill();

      // Wheels
      ctx.fillStyle = '#222';
      ctx.fillRect(-14, -14, 8, 5);
      ctx.fillRect(6, -14, 8, 5);
      ctx.fillRect(-14, 9, 8, 5);
      ctx.fillRect(6, 9, 8, 5);

      // Bubble Shield effect
      if (kart.shield) {
        ctx.strokeStyle = 'rgba(0, 255, 255, 0.7)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(0, 0, 24, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Drift Sparks
      if (kart.sparksLevel > 0) {
        ctx.fillStyle = kart.sparksLevel === 2 ? '#ff4500' : '#ffd700';
        ctx.beginPath();
        ctx.arc(-18, -12 + Math.random() * 24, kart.sparksLevel === 2 ? 5 : 3, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();

      // Kart Name Tag & Position above kart (smaller font)
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 9px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${kart.position}º ${kart.name}`, kart.x, kart.y - (18 * 1.6));
    });
  }

  function drawHUD(state) {
    const player = state.karts.find(k => k.isPlayer) || state.karts[0];

    // HUD background banner (top-left)
    ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
    ctx.fillRect(20, 20, 260, 110);
    ctx.strokeStyle = '#ff69b4';
    ctx.lineWidth = 3;
    ctx.strokeRect(20, 20, 260, 110);

    ctx.fillStyle = '#fff';
    ctx.font = 'bold 18px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`Position: ${player.position} / ${state.karts.length}`, 35, 50);
    ctx.fillText(`Lap: ${Math.min(player.lap, TOTAL_LAPS)} / ${TOTAL_LAPS}`, 35, 80);
    const mins = Math.floor(state.raceTime / 60);
    const secs = (state.raceTime % 60).toFixed(2);
    ctx.fillText(`Time: ${mins}:${secs < 10 ? '0' : ''}${secs}`, 35, 110);

    // Item box HUD (top-right)
    ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
    ctx.fillRect(CANVAS_WIDTH - 120, 20, 100, 100);
    ctx.strokeStyle = '#ffd700';
    ctx.strokeRect(CANVAS_WIDTH - 120, 20, 100, 100);

    ctx.fillStyle = '#ffd700';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ITEM', CANVAS_WIDTH - 70, 42);

    ctx.fillStyle = '#fff';
    ctx.font = 'bold 22px sans-serif';
    let itemText = '-';
    if (player.item === ITEM_TYPES.BOOST) itemText = '⚡ BOOST';
    else if (player.item === ITEM_TYPES.SYRUP) itemText = '🍯 SYRUP';
    else if (player.item === ITEM_TYPES.SHIELD) itemText = '🛡️ SHIELD';
    ctx.fillText(itemText, CANVAS_WIDTH - 70, 80);

    // Minimap (top-right, below item)
    const mapX = CANVAS_WIDTH - 150;
    const mapY = 140;
    const mapSize = 130;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.fillRect(mapX, mapY, mapSize, mapSize);
    ctx.strokeStyle = '#fff';
    ctx.strokeRect(mapX, mapY, mapSize, mapSize);

    // Draw waypoints on minimap
    ctx.strokeStyle = '#d2691e';
    ctx.lineWidth = 4;
    ctx.beginPath();
    WAYPOINTS.forEach((wp, i) => {
      const mx = mapX + (wp.x / 2000) * mapSize;
      const my = mapY + (wp.y / 2000) * mapSize;
      if (i === 0) ctx.moveTo(mx, my);
      else ctx.lineTo(mx, my);
    });
    ctx.closePath();
    ctx.stroke();

    // Draw karts on minimap
    state.karts.forEach(k => {
      const mx = mapX + (k.x / 2000) * mapSize;
      const my = mapY + (k.y / 2000) * mapSize;
      ctx.fillStyle = k.color;
      ctx.beginPath();
      ctx.arc(mx, my, k.isPlayer ? 5 : 3, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  function drawTitleScreen() {
    const panelWidth = 560;
    const panelHeight = 440;
    const panelX = (CANVAS_WIDTH - panelWidth) / 2;
    const panelY = (CANVAS_HEIGHT - panelHeight) / 2 - 20;

    ctx.fillStyle = 'rgba(26, 0, 51, 0.88)';
    ctx.fillRect(panelX, panelY, panelWidth, panelHeight);
    ctx.strokeStyle = '#ff69b4';
    ctx.lineWidth = 4;
    ctx.strokeRect(panelX, panelY, panelWidth, panelHeight);

    ctx.fillStyle = '#ff69b4';
    ctx.font = 'bold 36px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(GAME_TITLE, CANVAS_WIDTH / 2, panelY + 60);

    ctx.fillStyle = '#ffd700';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText('🧁 Race on the sweetest dessert circuit! 🍩', CANVAS_WIDTH / 2, panelY + 100);

    ctx.fillStyle = '#fff';
    ctx.font = '14px sans-serif';
    ctx.fillText('Controls: Arrow Keys / WASD to Drive | SHIFT to Drift', CANVAS_WIDTH / 2, panelY + 160);
    ctx.fillText('SPACE to Use Item | P to Pause | R to Restart', CANVAS_WIDTH / 2, panelY + 190);
    ctx.fillText('Mouse: Click buttons / Hold to accelerate', CANVAS_WIDTH / 2, panelY + 220);

    const btnW = 200;
    const btnH = 50;
    const btnX = CANVAS_WIDTH / 2 - btnW / 2;
    const btnY = panelY + 280;

    ctx.fillStyle = '#ff1493';
    ctx.fillRect(btnX, btnY, btnW, btnH);
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 3;
    ctx.strokeRect(btnX, btnY, btnW, btnH);

    ctx.fillStyle = '#fff';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('START RACE', CANVAS_WIDTH / 2, btnY + 32);
  }

  function drawCountdown(countdownTimer) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    ctx.fillStyle = '#ffd700';
    ctx.font = 'bold 96px sans-serif';
    ctx.textAlign = 'center';
    const text = countdownTimer > 1 ? Math.ceil(countdownTimer) : 'GO!';
    ctx.fillText(text, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2);
  }

  function drawPauseScreen() {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    ctx.fillStyle = '#fff';
    ctx.font = 'bold 48px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('PAUSED', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 40);

    ctx.font = '20px sans-serif';
    ctx.fillText('Press P or Click to Resume', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 20);
  }

  function drawFinishScreen(state) {
    ctx.fillStyle = 'rgba(20, 0, 40, 0.9)';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    ctx.fillStyle = '#ffd700';
    ctx.font = 'bold 52px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🏁 RACE FINISHED! 🏁', CANVAS_WIDTH / 2, 100);

    const sorted = [...state.karts].sort((a, b) => a.position - b.position);
    
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText('Final Standings', CANVAS_WIDTH / 2, 180);

    sorted.forEach((k, idx) => {
      const y = 230 + idx * 42;
      ctx.fillStyle = k.isPlayer ? '#ff69b4' : 'rgba(255, 255, 255, 0.15)';
      ctx.fillRect(CANVAS_WIDTH / 2 - 250, y - 25, 500, 36);

      ctx.fillStyle = '#fff';
      ctx.font = 'bold 18px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`${k.position}. ${k.name}`, CANVAS_WIDTH / 2 - 230, y);

      ctx.textAlign = 'right';
      const mins = Math.floor(k.finishTime / 60);
      const secs = (k.finishTime % 60).toFixed(2);
      ctx.fillText(`${mins}:${secs < 10 ? '0' : ''}${secs}`, CANVAS_WIDTH / 2 + 230, y);
    });

    ctx.fillStyle = '#ff1493';
    ctx.fillRect(CANVAS_WIDTH / 2 - 120, 610, 240, 50);
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 3;
    ctx.strokeRect(CANVAS_WIDTH / 2 - 120, 610, 240, 50);

    ctx.fillStyle = '#fff';
    ctx.font = 'bold 24px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('PLAY AGAIN (R)', CANVAS_WIDTH / 2, 642);
  }

  return {
    draw(state, screen) {
      ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

      const player = state.karts.find(k => k.isPlayer) || state.karts[0];
      ctx.save();
      const zoom = 0.7;
      ctx.translate(CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2);
      ctx.scale(zoom, zoom);
      ctx.translate(-player.x, -player.y);

      drawTrack();
      drawItemBoxes(state.itemManager.itemBoxes);
      drawPuddles(state.itemManager.puddles);
      drawKarts(state.karts);

      ctx.restore();

      if (screen === SCREEN_TITLE) {
        drawTitleScreen();
      } else if (screen === SCREEN_COUNTDOWN) {
        drawHUD(state);
        drawCountdown(state.countdownTimer);
      } else if (screen === SCREEN_PLAY) {
        drawHUD(state);
      } else if (screen === SCREEN_PAUSED) {
        drawHUD(state);
        drawPauseScreen();
      } else if (screen === SCREEN_OVER) {
        drawFinishScreen(state);
      }
    }
  };
}
