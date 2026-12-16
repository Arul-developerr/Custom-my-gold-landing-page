import { createRoot } from "react-dom/client";
import { useState, useEffect, useLayoutEffect, type FormEvent } from "react";
import {
  ArrowUpRight,
  ArrowUp,
  ArrowRight,
  ArrowLeft,
  Pause,
  Play,
  ZoomIn,
  ZoomOut,
  X,
  RotateCcw,
  RotateCw,
} from "lucide-react";
import { gsap } from "gsap";
import { motion, useReducedMotion } from "motion/react";
import BlurText from "./BlurText";
import { go, installSectionNavigation } from "./sections";
import {
  start,
  scrollSteps,
  state as s,
  change,
  names,
  personal,
  heritage,
  category,
  select,
  reset,
  reduced,
} from "./world";
import "@fontsource-variable/cormorant-garamond";
import "@fontsource-variable/cormorant-garamond/wght-italic.css";
import "@fontsource-variable/manrope";
import "./style.css";
import "./closing.css";
const products = [
  [
    "Personalised Gold Coins",
    "Your memories.",
    "Forever in gold.",
    "Turn your favourite portraits, meaningful dates and special moments into personalised gold coins. Each engraving tells a story that belongs to you.",
    "Personalise your coin",
  ],
  [
    "Traditional Gold Coins",
    "Rooted in tradition.",
    "Crafted in gold.",
    "Celebrate timeless traditions with intricately crafted gold coins inspired by faith, heritage and auspicious occasions.",
    "Explore traditional coins",
  ],
  [
    "Gold Bars",
    "Pure form.",
    "Timeless value.",
    "Discover beautifully finished gold bars for meaningful gifts, special occasions and customised business requirements.",
    "Enquire about gold bars",
  ],
];
const cats = [...products.map((p) => p[0]), "Business / Bulk Enquiry"];
function Enquiry({
  business,
  product,
  update,
}: {
  business: boolean;
  product: number;
  update: (n: number) => void;
}) {
  const [status, set] = useState(""),
    [cat, setCat] = useState(business ? 3 : category(product) - 1);
  const [details, setDetails] = useState("");
  const preview = () => {
    s.preview = details.trim();
    gsap.to(s, {
      rx: 0.32,
      ry: Math.PI,
      duration: reduced() ? 0 : 0.72,
      overwrite: "auto",
    });
  };
  useEffect(
    () => () => {
      s.preview = "";
    },
    [],
  );
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const body = new FormData(e.currentTarget);
    body.set("design", names[product]);
    if ((body.get("reference") as File)?.size > 5 * 1024 ** 2)
      return set("Choose an image under 5 MB.");
    set("Sending…");
    try {
      const res = await fetch("/api/enquiry", { method: "POST", body });
      if (res.ok && (await res.json()).sent) set("Enquiry sent.");
      else
        set(
          "Delivery is unavailable. Your details are still here. Please try again later.",
        );
    } catch {
      set("Unable to send. Check your connection and try again.");
    }
  }
  return (
    <div className="contact">
      <form onSubmit={submit}>
        <small>Enquire · {names[product]}</small>
        <h2>
          Let’s create something <em>meaningful.</em>
        </h2>
        <fieldset
          disabled={status === "Sending…" || status === "Enquiry sent."}
        >
          <label>
            Full name
            <input name="name" autoComplete="name" required pattern=".*\S.*" />
          </label>
          <label>
            Phone number
            <input
              name="phone"
              type="tel"
              autoComplete="tel"
              required
              pattern="[0-9+ ]{7,20}"
            />
          </label>
          <label>
            Email address
            <input name="email" type="email" autoComplete="email" required />
          </label>
          <label>
            Product category
            <select
              name="category"
              value={cats[cat]}
              onChange={(e) => {
                const v = e.target.selectedIndex;
                setCat(v);
                s.preview = "";
                if (v < 3) update(s.chosen[v + 1]);
              }}
            >
              {cats.map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </label>
          <label>
            Occasion
            <input name="occasion" />
          </label>
          <label>
            Required quantity
            <input
              type="number"
              name="quantity"
              min="1"
              required
              defaultValue="1"
            />
          </label>
          <label>
            Personalisation details
            <input
              name="details"
              value={details}
              onChange={(e) => {
                setDetails(e.target.value);
                if (s.preview) s.preview = e.target.value.trim();
              }}
              placeholder="Names, dates or motifs"
            />
            {cat === 0 && details.trim() && (
              <button className="preview" type="button" onClick={preview}>
                Preview on reverse <RotateCw />
              </button>
            )}
          </label>
          <label>
            Reference image (optional)
            <input
              type="file"
              name="reference"
              accept="image/jpeg,image/png,image/webp"
            />
          </label>
          <label className="full">
            Additional message
            <textarea name="message" rows={2} />
          </label>
          <button className="cta">
            {status === "Sending…"
              ? status
              : status === "Enquiry sent."
                ? "Sent"
                : status
                  ? "Try again"
                  : "Send enquiry"}{" "}
            <ArrowUpRight />
          </button>
        </fieldset>
        <div role="status">{status}</div>
        {(status.startsWith("Delivery") || status.startsWith("Unable")) && (
          <p> You can also email your details and reference image to{" "}
            <a style={{color:"inherit"}} href="mailto:custommygold@gmail.com?subject=Custom%20My%20Gold%20enquiry">custommygold@gmail.com</a>.
          </p>
        )}
      </form>
    </div>
  );
}
function App() {
  const [[chapter, coin], setPage] = useState([0, 0]),
    [paused, pause] = useState(s.paused),
    [inspect, setInspect] = useState(false),
    [contact, setContact] = useState(false),
    [business, setBusiness] = useState(false),
    [product, setProduct] = useState(0),
    [, refresh] = useState(0);
  const low = useReducedMotion();
  function view(open: boolean) {
    setInspect(open);
    reset();
    gsap.to(s, {
      inspect: +open,
      duration: reduced() ? 0 : 0.5,
      overwrite: "auto",
    });
  }
  function pick(n: number) {
    s.chosen[0] = n;
    setProduct(n);
    reset();
  }
  function route() {
    const open = location.hash === "#enquiry";
    setContact(open);
    view(false);
    gsap.to(s, {
      contact: +open,
      duration: reduced() ? 0 : 0.86,
      ease: "power2.inOut",
      overwrite: "auto",
    });
  }
  function enquire(n: number, bulk = false) {
    setBusiness(bulk);
    pick(n);
    history.pushState({ fromWork: true }, "", "#enquiry");
    route();
  }
  function back() {
    if (history.state?.fromWork) history.back();
    else {
      history.replaceState(null, "", location.pathname);
      route();
    }
  }
  useLayoutEffect(() => {
    start((a, b) => setPage([a, b]));
    installSectionNavigation();
    function followLink(event?: HashChangeEvent) {
      if (event?.oldURL.endsWith("#enquiry")) return;
      if (location.hash === "#partners" || location.hash === "#values") {
        go(location.hash === "#partners" ? 4 : 5, true);
      }
    }
    followLink();
    window.addEventListener("hashchange", followLink);
    route();
    window.addEventListener("popstate", route);
    window.addEventListener("pointermove", (e) => {
      if (e.pointerType === "mouse") {
        s.px = e.clientX / innerWidth - 0.5;
        s.py = e.clientY / innerHeight - 0.5;
      }
    });
  }, []);
  useEffect(() => {
    document.body.classList.toggle("locked", inspect || contact);
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (inspect) view(false);
        else if (contact) back();
      }
      if (contact) return;
      const d = e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0;
      if (d) {
        if (inspect || chapter) s.ry += d * 0.4;
        else change(d);
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [contact, inspect, chapter]);
  useEffect(() => {
    if (low) pause((s.paused = true));
  }, [low]);
  const active =
    chapter >= 4
      ? s.chosen[chapter === 5 ? 2 : 1]
      : chapter
        ? s.chosen[chapter]
        : coin;
  const drag = useState(() => ({
    x: 0,
    y: 0,
    points: new Map<number, number[]>(),
    distance: 0,
  }))[0];
  function zoom(f: number) {
    s.zoom = Math.max(0.65, Math.min(2.6, s.zoom * f));
  }
  function distance() {
    const [a, b] = Array.from(drag.points.values());
    return Math.hypot(a[0] - b[0], a[1] - b[1]);
  }
  return (
    <>
      <div id="track" style={{ height: 100 * (scrollSteps + 1) + "svh" }} />
      <div id="stage">
        <div className="orbit" aria-hidden="true" />
        <canvas aria-hidden="true" />
      </div>
      {!inspect && (
        <header>
          <button
            className="brand"
            onClick={() => {
              if (contact) {
                history.replaceState(null, "", location.pathname);
                route();
              }
              go(0);
            }}
          >
            <span className="brand-mark" aria-hidden="true">
              <img src="/gold-emblem.webp" alt="" />
            </span>
            Custom My Gold
          </button>
          <nav>
            {contact ? (
              <button onClick={back}>
                <ArrowLeft /> Our work
              </button>
            ) : (
              <>
                <button className="work" onClick={() => go(1)}>
                  Our work
                </button>
                <button className="enquire" onClick={() => enquire(active)}>
                  Enquire <ArrowUpRight />
                </button>
              </>
            )}
          </nav>
        </header>
      )}
      <main inert={contact || inspect}>
        <section className="copy hero">
          <div>
            <h1>
              <span>Your story,</span>
              <br />
              <em>engraved in gold.</em>
            </h1>
            <p>We engrave portraits, names and dates on gold coins.</p>
            <button className="cta" onClick={() => enquire(coin)}>
              Enquire <ArrowUpRight />
            </button>
          </div>
          <div className="controls">
            <button aria-label="Previous coin" onClick={() => change(-1)}>
              <ArrowLeft />
            </button>
            <button aria-label="Next coin" onClick={() => change(1)}>
              <ArrowRight />
            </button>
            <button
              aria-label={paused ? "Play" : "Pause"}
              onClick={() => pause((s.paused = !paused))}
            >
              {paused ? <Play /> : <Pause />}
            </button>
            {low ? (
              <span>{names[coin]}</span>
            ) : (
              <BlurText
                key={coin}
                text={names[coin]}
                delay={45}
                trigger="load"
                direction="bottom"
                distance={6}
                stepDuration={0.17}
              />
            )}
          </div>
        </section>
        {products.map(([label, line, italic, desc, cta], i) => (
          <section key={label} className="copy product">
            <small>{label}</small>
            <h2>
              {line}
              <br />
              <em>{italic}</em>
            </h2>
            <p>{desc}</p>
            <div className="options">
              {(i === 0 ? personal : i === 1 ? heritage : []).map((n) => (
                <button
                  key={n}
                  title={names[n]}
                  aria-label={names[n]}
                  aria-pressed={s.chosen[i + 1] === n}
                  onClick={() => {
                    select(i + 1, n);
                    if (!reduced())
                      gsap.fromTo(
                        s,
                        { ry: -1.1 },
                        {
                          ry: 0,
                          duration: 0.62,
                          ease: "power3.out",
                          overwrite: "auto",
                        },
                      );
                    refresh((v) => v + 1);
                  }}
                >
                  <img src={"/" + n + ".webp"} alt="" />
                </button>
              ))}
              <button className="inspect" onClick={() => view(true)}>
                <ZoomIn /> Inspect in 3D
              </button>
            </div>
            <button className="link" onClick={() => enquire(s.chosen[i + 1])}>
              {cta} <ArrowUpRight />
            </button>
          </section>
        ))}
        <section className="copy audiences" aria-label="Who we work with">
          <article>
            <small>For jewellery businesses</small>
            <h2>
              Your gold coin
              <br />
              <em>partner.</em>
            </h2>
            <p>
              Plan a collection for your store. Talk to us about quantities,
              custom engravings and packaging for your brand.
            </p>
            <button className="link" onClick={() => enquire(s.chosen[2], true)}>
              Business enquiry <ArrowUpRight />
            </button>
          </article>
          <article>
            <small>For individuals</small>
            <h2>
              Make it
              <br />
              <em>personal.</em>
            </h2>
            <p>
              Turn a favourite portrait, a name or a special date into a gold
              coin, presented in packaging chosen for the occasion.
            </p>
            <button className="link" onClick={() => enquire(s.chosen[1])}>
              Customise your gold <ArrowUpRight />
            </button>
          </article>
        </section>
        <section className="copy values">
          <small>What we stand for</small>
          <h2>
            Built around
            <br />
            <em>what matters.</em>
          </h2>
          <dl>
            <div>
              <dt>Trust</dt>
              <dd>
                We talk through your design, quantity and timing before work
                begins.
              </dd>
            </div>
            <div>
              <dt>Quality</dt>
              <dd>
                We give every detail attention, from the lettering to the finish
                of the rim.
              </dd>
            </div>
            <div>
              <dt>Luxury</dt>
              <dd>
                We pair the engraving with packaging that makes the first
                glimpse feel special.
              </dd>
            </div>
          </dl>
          <div className="closing">
            <button className="link" onClick={() => enquire(active)}>
              Start an enquiry <ArrowUpRight />
            </button>
            <button onClick={() => go(0)}>
              Back to top <ArrowUp />
            </button>
          </div>
        </section>
      </main>
      <div
        hidden={chapter >= 4 && !contact}
        aria-label={"Rotate " + names[contact ? product : active]}
        className={
          "touch " + (inspect ? "large" : chapter || contact ? "left" : "right")
        }
        onPointerEnter={(e) => {
          if (e.pointerType === "mouse") s.hover = true;
        }}
        onPointerLeave={() => (s.hover = false)}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          s.manual = true;
          drag.points.set(e.pointerId, [e.clientX, e.clientY]);
          drag.x = e.clientX;
          drag.y = e.clientY;
          if (drag.points.size === 2) drag.distance = distance();
        }}
        onPointerMove={(e) => {
          if (!drag.points.has(e.pointerId)) return;
          drag.points.set(e.pointerId, [e.clientX, e.clientY]);
          if (inspect && drag.points.size === 2) {
            const d = distance();
            zoom(d / drag.distance);
            drag.distance = d;
          } else if (chapter || inspect || contact) {
            if (e.pointerType === "touch" && !inspect && !contact) {
              if (Math.abs(e.clientX - drag.x) < Math.abs(e.clientY - drag.y)) return;
            }
            s.ry += (e.clientX - drag.x) * 0.01;
            s.rx += (e.clientY - drag.y) * 0.008;
            drag.x = e.clientX;
            drag.y = e.clientY;
          }
        }}
        onPointerUp={(e) => {
          drag.points.delete(e.pointerId);
          s.manual = !!drag.points.size;
          if (!chapter && !contact && !inspect) {
            const x = e.clientX - drag.x,
              y = e.clientY - drag.y,
              d = Math.abs(x) > Math.abs(y) ? x : e.pointerType === "touch" ? 0 : y;
            if (Math.abs(d) > 25) change(-Math.sign(d));
          }
          if (s.manual) {
            [drag.x, drag.y] = [...drag.points.values()][0];
          }
        }}
        onPointerCancel={() => {
          drag.points.clear();
          s.manual = false;
          drag.x = drag.y = NaN;
        }}
        onWheel={(e) => {
          if (inspect) zoom(Math.exp(-e.deltaY * 0.001));
        }}
      />
      {inspect && (
        <motion.div
          className="tools"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <button
            aria-label="Rotate"
            onClick={() =>
              gsap.to(s, { ry: s.ry + Math.PI, duration: low ? 0 : 0.65 })
            }
          >
            <RotateCw />
          </button>
          <button aria-label="Zoom out" onClick={() => zoom(0.8)}>
            <ZoomOut />
          </button>
          <button aria-label="Zoom in" onClick={() => zoom(1.25)}>
            <ZoomIn />
          </button>
          <button aria-label="Reset" onClick={reset}>
            <RotateCcw />
          </button>
          <button aria-label="Close" onClick={() => view(false)}>
            <X />
          </button>
        </motion.div>
      )}
      {contact && (
        <Enquiry business={business} product={product} update={pick} />
      )}
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);


