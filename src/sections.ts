import { gsap } from "gsap";
import { reduced, scrollSteps, state } from "./world";

const stepSize = () => (document.documentElement.scrollHeight - innerHeight) / scrollSteps;
const section = () => Math.round(scrollY / stepSize());
let travel: gsap.core.Tween | undefined;
let target = 0;
const locked = () => document.body.classList.contains("locked") || state.contact > 0 || state.inspect > 0;

export function go(index: number, instant = false) {
  target = gsap.utils.clamp(0, scrollSteps, index);
  travel?.kill();
  travel = undefined;
  const position = { value: scrollY / stepSize() };
  const distance = Math.abs(target - position.value);
  if (instant || reduced() || distance < .001) {
    scrollTo(0, target * stepSize());
    return;
  }
  travel = gsap.to(position, {
    value: target,
    duration: 1.18 + .19 * Math.max(0, distance - 1),
    ease: "sine.inOut",
    onUpdate: () => scrollTo(0, position.value * stepSize()),
    onComplete: () => { travel = undefined; },
  });
}

export function installSectionNavigation() {
  // A trackpad continues to emit smaller wheel events after fingers lift.
  let lastWheel = -Infinity, delta = 0, consumed = false;
  window.addEventListener("wheel", e => {
    if (locked() || e.ctrlKey || !e.deltaY || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    e.preventDefault();
    const now = performance.now();
    if (now - lastWheel > 160) {
      consumed = false;
      delta = 0;
    }
    lastWheel = now;
    if (travel || consumed) { consumed = true; return; }
    delta += e.deltaY * (e.deltaMode ? 40 : 1);
    if (Math.abs(delta) < 6) return;
    consumed = true;
    go(section() + Math.sign(delta));
  }, { passive: false });

  let touch: Touch | undefined;
  window.addEventListener("touchstart", e => {
    touch = !locked() && !travel && e.touches.length === 1 ? e.touches[0] : undefined;
  }, { passive: true });
  window.addEventListener("touchmove", e => {
    if (locked() || e.touches.length !== 1 || visualViewport?.scale !== 1) {
      touch = undefined;
      return;
    }
    if (e.cancelable) e.preventDefault();
    if (!touch || travel) return;
    const dy = touch.clientY - e.touches[0].clientY;
    if (Math.abs(dy) < 32 || Math.abs(dy) <= Math.abs(touch.clientX - e.touches[0].clientX)) return;
    touch = undefined;
    go(section() + Math.sign(dy));
  }, { passive: false });

  window.addEventListener("keydown", e => {
    if (locked() || e.metaKey || e.altKey || e.ctrlKey || e.defaultPrevented) return;
    if (e.key === " " && e.target instanceof HTMLButtonElement) return;
    const directions: Record<string, number> = {
      PageDown: 1, PageUp: -1, ArrowDown: 1, ArrowUp: -1, " ": e.shiftKey ? -1 : 1,
      Home: -scrollSteps, End: scrollSteps,
    };
    if (!(e.key in directions)) return;
    e.preventDefault();
    if (!travel && !e.repeat) go(section() + directions[e.key]);
  });
  let previous = section();
  window.addEventListener("scroll", () => { previous = section(); }, {passive:true});
  window.addEventListener("resize", () => {
    if (!travel && !locked()) go(previous, true);
  });
}
