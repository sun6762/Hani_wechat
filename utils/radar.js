function toRpx(px) {
  return px / 2;
}

function drawPolygon(ctx, centerX, centerY, radius, sides, color) {
  ctx.beginPath();

  for (let index = 0; index < sides; index += 1) {
    const angle = (-90 + (360 / sides) * index) * (Math.PI / 180);
    const x = centerX + radius * Math.cos(angle);
    const y = centerY + radius * Math.sin(angle);

    if (index === 0) {
      ctx.moveTo(x, y);
    } else {
      ctx.lineTo(x, y);
    }
  }

  ctx.closePath();
  ctx.strokeStyle = color;
  ctx.stroke();
}

function drawRadarChart({ page, canvasId, dimensions }) {
  const query = wx.createSelectorQuery().in(page);

  query
    .select(`#${canvasId}`)
    .fields({ node: true, size: true })
    .exec((res) => {
      const canvasRes = res[0];
      if (!canvasRes || !canvasRes.node) {
        return;
      }

      const { node: canvas, width, height } = canvasRes;
      const ctx = canvas.getContext('2d');
      const systemInfo = wx.getSystemInfoSync();
      const dpr = systemInfo.pixelRatio || 1;
      const safeDimensions = Array.isArray(dimensions) ? dimensions.slice(0, 6) : [];

      if (!width || !height || safeDimensions.length !== 6) {
        return;
      }

      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const centerX = width / 2;
      const centerY = height / 2 + toRpx(12);
      const maxRadius = Math.min(width, height) / 2 - toRpx(48);
      const sides = safeDimensions.length;

      for (let layer = 5; layer >= 1; layer -= 1) {
        ctx.lineWidth = 1;
        drawPolygon(
          ctx,
          centerX,
          centerY,
          (maxRadius / 5) * layer,
          sides,
          layer === 5 ? 'rgba(127, 90, 240, 0.18)' : 'rgba(127, 90, 240, 0.08)'
        );
      }

      dimensions.forEach((dimension, index) => {
        const angle = (-90 + (360 / sides) * index) * (Math.PI / 180);
        const x = centerX + maxRadius * Math.cos(angle);
        const y = centerY + maxRadius * Math.sin(angle);

        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.lineTo(x, y);
        ctx.strokeStyle = 'rgba(127, 90, 240, 0.14)';
        ctx.stroke();

        const labelX = centerX + (maxRadius + toRpx(24)) * Math.cos(angle);
        const labelY = centerY + (maxRadius + toRpx(24)) * Math.sin(angle);

        ctx.fillStyle = '#7b6886';
        ctx.font = `${toRpx(12)}px sans-serif`;
        ctx.textAlign = labelX >= centerX ? 'left' : 'right';
        ctx.textBaseline = 'middle';
        ctx.fillText(dimension.name, labelX, labelY);
      });

      const gradient = ctx.createLinearGradient(0, 0, width, height);
      gradient.addColorStop(0, 'rgba(127, 90, 240, 0.42)');
      gradient.addColorStop(1, 'rgba(255, 159, 110, 0.35)');

      ctx.beginPath();
      safeDimensions.forEach((dimension, index) => {
        const angle = (-90 + (360 / sides) * index) * (Math.PI / 180);
        const value = dimension.currentScore || 0;
        const radius = (maxRadius * value) / 10;
        const x = centerX + radius * Math.cos(angle);
        const y = centerY + radius * Math.sin(angle);

        if (index === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      });
      ctx.closePath();
      ctx.fillStyle = gradient;
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#7f5af0';
      ctx.stroke();

      safeDimensions.forEach((dimension, index) => {
        const angle = (-90 + (360 / sides) * index) * (Math.PI / 180);
        const value = dimension.currentScore || 0;
        const radius = (maxRadius * value) / 10;
        const x = centerX + radius * Math.cos(angle);
        const y = centerY + radius * Math.sin(angle);

        ctx.beginPath();
        ctx.arc(x, y, toRpx(5), 0, 2 * Math.PI);
        ctx.fillStyle = dimension.themeColor;
        ctx.fill();
      });
    });
}

module.exports = {
  drawRadarChart
};
