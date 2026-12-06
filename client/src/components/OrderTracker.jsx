// Progress bar that fills while the order is prepared and delivered (1 real minute = 1 min).
// The start time is fixed once (lazy useState); useEffect starts and clears the interval.
import { useEffect, useState } from "react";

const MS_PER_MINUTE = 60 * 1000;

function phase(percent, type) {
  if (percent < 40) return "👨‍🍳 Preparing your order...";
  if (type === "pickup") return "🥡 Almost ready for pick up...";
  if (percent < 90) return "🛵 Your order is on the way...";
  return "📍 The driver is almost there...";
}

export default function OrderTracker({ minutes, type }) {
  const [start] = useState(() => Date.now());
  const [now, setNow] = useState(start);
  const duration = minutes * MS_PER_MINUTE;
  const percent = Math.min(100, ((now - start) / duration) * 100);
  const done = percent >= 100;

  useEffect(() => {
    if ("Notification" in window && Notification.permission === "default") Notification.requestPermission();
  }, []);

  useEffect(() => {
    if (done) return undefined;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [done]);

  const message = type === "pickup" ? "Your order is ready! You can pick it up at the restaurant." : "Your order has arrived! Enjoy your meal 😋";
  useEffect(() => {
    if (done && "Notification" in window && Notification.permission === "granted") {
      new Notification("GLOBO", { body: message, icon: "/images/image.png" });
    }
  }, [done, message]);

  const left = Math.ceil((duration - (now - start)) / MS_PER_MINUTE);
  return (
    <div className="order-tracker">
      <p className="tracker-status">{done ? "✅ Done!" : phase(percent, type)}</p>
      <div className="tracker-bar" role="progressbar" aria-label="Order progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow={Math.round(percent)}>
        <div className="tracker-fill" style={{ width: `${percent}%` }}></div>
      </div>
      <p className="tracker-time">{done ? "" : `⏱️ About ${left} min left`}</p>
      {done && (
        <p className="tracker-arrived" role="alert">
          🎉 {message}
        </p>
      )}
    </div>
  );
}
