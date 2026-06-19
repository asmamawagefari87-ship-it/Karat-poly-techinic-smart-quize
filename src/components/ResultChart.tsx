import { useEffect, useRef } from "react";

interface ResultChartProps {
  scorePercentage: number;
  correctCount: number;
  totalCount: number;
  isLightMode: boolean;
  categoryAnalysis: { [category: string]: { total: number; correct: number } };
  difficultyAnalysis: { [diff: string]: { total: number; correct: number } };
}

export default function ResultChart({
  scorePercentage,
  correctCount,
  totalCount,
  isLightMode,
  categoryAnalysis,
  difficultyAnalysis,
}: ResultChartProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Handle high density displays (retina support)
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * 2;
    canvas.height = rect.height * 2;
    ctx.scale(2, 2);

    const width = rect.width;
    const height = rect.height;

    // Colors
    const primaryColor = scorePercentage >= 70 ? "#10b981" : "#ef4444"; // emerald vs red
    const trackColor = isLightMode ? "rgba(15, 23, 42, 0.08)" : "rgba(255, 255, 255, 0.08)";
    const textColor = isLightMode ? "#0f172a" : "#f8fafc";
    const subtextColor = isLightMode ? "#475569" : "#94a3b8";

    // Setup animation loop for the dial
    let currentPercent = 0;
    const targetPercent = scorePercentage;
    let animationId: number;

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      // 1. Draw Centered Gauge Dial
      const centerX = width / 2;
      const centerY = 110;
      const radius = 75;

      // Draw background track
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
      ctx.strokeStyle = trackColor;
      ctx.lineWidth = 14;
      ctx.lineCap = "round";
      ctx.stroke();

      // Draw active performance arc
      const startAngle = -0.5 * Math.PI; // Top center
      const endAngle = startAngle + (currentPercent / 100) * 2 * Math.PI;

      const gradient = ctx.createLinearGradient(centerX - radius, centerY - radius, centerX + radius, centerY + radius);
      if (scorePercentage >= 70) {
        gradient.addColorStop(0, "#34d399"); // emerald teal light
        gradient.addColorStop(1, "#059669"); // emerald dark
      } else {
        gradient.addColorStop(0, "#f87171"); // red light
        gradient.addColorStop(1, "#dc2626"); // red dark
      }

      ctx.beginPath();
      ctx.arc(centerX, centerY, radius, startAngle, endAngle);
      ctx.strokeStyle = gradient;
      ctx.lineWidth = 14;
      ctx.lineCap = "round";
      ctx.stroke();

      // Add a subtle inner shadow ring
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius - 10, 0, 2 * Math.PI);
      ctx.strokeStyle = isLightMode ? "rgba(0,0,0,0.02)" : "rgba(255,255,255,0.02)";
      ctx.lineWidth = 1;
      ctx.stroke();

      // Text inside the gauge
      ctx.font = "bold 32px 'Space Grotesk', sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = textColor;
      ctx.fillText(`${Math.round(currentPercent)}%`, centerX, centerY - 5);

      ctx.font = "500 12px 'Inter', sans-serif";
      ctx.fillStyle = subtextColor;
      ctx.fillText(`${correctCount}/${totalCount} Correct`, centerX, centerY + 22);

      // 2. Draw Subheading text summary
      ctx.font = "bold 14px 'Space Grotesk', sans-serif";
      ctx.fillStyle = textColor;
      ctx.fillText("Performance Insights", centerX, 220);

      // 3. Draw mini bar diagrams for Categories
      const categories = Object.keys(categoryAnalysis);
      const barStartY = 240;
      const barHeight = 8;
      const barWidth = 140;

      categories.forEach((cat, idx) => {
        const stats = categoryAnalysis[cat];
        const accuracy = stats.total > 0 ? (stats.correct / stats.total) * 100 : 0;
        const xOffset = idx % 2 === 0 ? 20 : width / 2 + 10;
        const yOffset = barStartY + Math.floor(idx / 2) * 55;

        // Label
        ctx.font = "500 11px 'Inter', sans-serif";
        ctx.fillStyle = subtextColor;
        ctx.textAlign = "left";
        const catLabel = cat.charAt(0).toUpperCase() + cat.slice(1);
        ctx.fillText(catLabel, xOffset, yOffset);

        // Value text
        ctx.textAlign = "right";
        ctx.fillStyle = textColor;
        ctx.fillText(`${stats.correct}/${stats.total}`, xOffset + barWidth, yOffset);

        // Bar background
        ctx.beginPath();
        ctx.roundRect(xOffset, yOffset + 8, barWidth, barHeight, 4);
        ctx.fillStyle = trackColor;
        ctx.fill();

        // Bar fill (Emerald or Blue depending on accuracy)
        const accuracyFill = ctx.createLinearGradient(xOffset, 0, xOffset + barWidth, 0);
        if (accuracy >= 70) {
          accuracyFill.addColorStop(0, "#60a5fa");
          accuracyFill.addColorStop(1, "#3b82f6");
        } else {
          accuracyFill.addColorStop(0, "#f87171");
          accuracyFill.addColorStop(1, "#ef4444");
        }

        ctx.beginPath();
        const fillW = Math.max((accuracy / 100) * barWidth, 4);
        ctx.roundRect(xOffset, yOffset + 8, Math.min(fillW, barWidth), barHeight, 4);
        ctx.fillStyle = accuracyFill;
        ctx.fill();
      });

      // Advance animation frame
      if (currentPercent < targetPercent) {
        currentPercent += Math.min(1.5, targetPercent - currentPercent);
        animationId = requestAnimationFrame(draw);
      }
    };

    draw();

    return () => {
      cancelAnimationFrame(animationId);
    };
  }, [scorePercentage, correctCount, totalCount, isLightMode, categoryAnalysis]);

  return (
    <div className="flex flex-col items-center">
      <canvas
        ref={canvasRef}
        id="score-analytics-canvas"
        className="w-full max-w-sm h-[380px] bg-transparent mx-auto touch-none"
        style={{ width: "380px", height: "380px" }}
      />
    </div>
  );
}
