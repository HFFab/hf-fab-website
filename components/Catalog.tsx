import materials from "../content/materials.json";
import services from "../content/services.json";
export type Grade = (typeof materials)[number];
type Process = (typeof services)[number];
function Photo({
  item,
  feature = false,
}: {
  item: Process;
  feature?: boolean;
}) {
  if (!item.src) return null;
  return (
    <div
      className={
        "cap-photo cap-photo-" +
        (feature ? "feature" : "tile") +
        (item.id === "inspection" ? " keyence-photo" : "")
      }
    >
      <img
        src={item.src}
        width={800}
        height={600}
        loading={feature ? "eager" : "lazy"}
        alt={item.alt}
        referrerPolicy="no-referrer"
      />
      <span className="cap-photo-flag">{item.kind}</span>
    </div>
  );
}
export function Cards({ all = false }) {
  return (
    <>
      {services.slice(0, all ? services.length : 4).map((c, i) => (
        <a key={c.slug} className="process-card" href={"/" + c.slug + "/"}>
          <span className="num">
            0{i + 1} / SERVICE 0{i + 1}
          </span>
          <Photo item={c} />
          <h3>{c.name}</h3>
          <p>{c.short}</p>
          <span className="card-action">
            Explore capability <span>↗</span>
          </span>
        </a>
      ))}
    </>
  );
}
export function Service({ item: c }: { item: Process }) {
  return (
    <section className="section">
      <div className="wrap content-layout">
        <aside className="sidebar">
          <a href="/capabilities/" className="caption">
            ALL PROCESSES
          </a>
          {services.map((s, i) => (
            <a
              key={s.slug}
              className={"side-option " + (s === c ? "active" : "")}
              href={"/" + s.slug + "/"}
            >
              {s.name}
              <span>0{i + 1}</span>
            </a>
          ))}
        </aside>
        <div className="detail-panel">
          <div className="detail-feature cap-photo-feature-head">
            <div className="intro">
              <span className="eyebrow inverse">{c.tag}</span>
              <h1>{c.name}</h1>
              <p>{c.lead}</p>
              <button className="btn btn-red detail-quote" data-quote="">
                Get an Instant Quote ↗
              </button>
            </div>
            <Photo item={c} feature />
          </div>
          <div className="cap-photo-note">
            {c.machine}{" "}
            {c.id === "inspection" && (
              <a href={c.source}>View equipment on KEYENCE ↗</a>
            )}
          </div>
          <div className="detail-grid">
            <div className="cap-detail-overview">
              <h2>Process overview</h2>
              <p>{c.copy}</p>
              <div className="spec-chips">
                {c.chips.map((t) => (
                  <span key={t}>{t}</span>
                ))}
              </div>
            </div>
            {[c.examples, c.needed].map((list, i) => (
              <div key={i}>
                <h2>{i ? "Useful quote inputs" : "Typical work"}</h2>
                <ul className="inline-list">
                  {list.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          {c.id === "welding" && (
            <div className="fixture-copy">
              <h2>Modular fixturing</h2>
              <p>
                Locating holes and adjustable clamps help position weldments for
                repeat setups. We review fit and distortion against the drawing.
              </p>
            </div>
          )}
          {c.id === "waterjet" && (
            <p>
              For aluminum or stainless steel waterjet cutting, compare{" "}
              <a href="/materials/6061/">6061 aluminum</a> and{" "}
              <a href="/materials/304/">304 stainless steel</a> or specify your
              grade.
            </p>
          )}
          <div className="technical-note">
            <strong>Manufacturing review</strong> {c.note}
          </div>
          <div className="cap-detail-actions">
            <a className="btn btn-red" href="/contact/">
              Discuss your project →
            </a>
            <a className="btn btn-outline" href="/materials/">
              Compare materials
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
function Stock({ grade, large = false }: { grade: Grade; large?: boolean }) {
  return (
    <span
      className={"mat-stock-stack " + grade.visual + (large ? " large" : "")}
    >
      <span className="mat-stock-layer l1" />
      <span className="mat-stock-layer l2" />
      <span className="mat-stock-layer l3" />
      <span className="mat-stock-sheen" />
    </span>
  );
}
export function Units() {
  return (
    <div className="mat-unit-control">
      <span>Display units</span>
      {["in", "mm"].map((u) => (
        <button
          key={u}
          className={u === "in" ? "unit-active" : ""}
          data-units={u}
          aria-pressed={u === "in"}
        >
          {u.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
export function Catalog({ tabs = false }) {
  if (tabs)
    return (
      <>
        {["All", ...new Set(materials.map((m) => m.family))].map((f) => (
          <button
            className={"tab " + (f === "All" ? "active" : "")}
            id={f.replaceAll(" ", "-")}
            data-family={f}
            key={f}
          >
            {f === "All" ? "All materials" : f}
          </button>
        ))}
      </>
    );
  return (
    <>
      {materials.map((m) => (
        <a
          href={"/materials/" + m.id + "/"}
          className="mat-product-card"
          data-name={m.name}
          data-group={m.family}
          data-tags={m.tags.join(" ")}
          key={m.id}
        >
          <span className="mat-card-art">
            <Stock grade={m} />
            <span className="mat-stock-label">SHEET / PLATE</span>
          </span>
          <span className="mat-card-text">
            <span className="mat-item-type">{m.family}</span>
            <strong>{m.name}</strong>
            <span className="mat-item-desc">{m.desc}</span>
            <span className="mat-card-spec">{m.temper}</span>
            <span className="mat-card-preview">
              {m.common.length
                ? "Reference thicknesses: "
                : "Specify thickness on drawing"}
              {m.common.slice(0, 4).map((v, i) => (
                <span key={v}>
                  {i ? " · " : ""}
                  <span data-inch={v}>{v}″</span>
                </span>
              ))}
              {m.common.length > 4 ? " …" : ""}
            </span>
            <span className="mat-card-cta">View material details ↗</span>
          </span>
        </a>
      ))}
    </>
  );
}
export function Details({ grade: m, part }: { grade: Grade; part: string }) {
  switch (part) {
    case "visual":
      return (
        <>
          <Stock grade={m} large />
          <span className="mat-large-label">REPRESENTATIVE SHEET / PLATE</span>
        </>
      );
    case "sizes":
      return m.common.length ? (
        <>
          {m.common.map((v) => (
            <button key={v} className="mat-thickness-btn" data-inch={v}>
              {v}″
            </button>
          ))}
        </>
      ) : (
        <>Specify thickness on the drawing.</>
      );
    case "properties":
      return (
        <>
          <article className="mat-panel">
            <h3>Material characteristics</h3>
            <ul>
              {m.property.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </article>
          <article className="mat-panel">
            <h3>Common applications</h3>
            <p>{m.use}</p>
            <h3>Before manufacturing</h3>
            <p>
              Check the grade, temper and specification on your drawing. Obtain
              certified supplier documentation where required.
            </p>
          </article>
        </>
      );
    case "source":
      return (
        <p>
          {m.source && <a href={m.source}>SendCutSend material reference ↗ </a>}
          Verify product form and condition before specifying. HF stock and
          pricing are independent.
        </p>
      );
    default:
      return (
        <>
          {services
            .slice(0, 4)
            .filter((s) => m.family !== "Plastics" || s.id !== "welding")
            .map((s) => (
              <a
                key={s.slug}
                className="mat-service-card"
                href={"/" + s.slug + "/"}
              >
                <h3>{s.name}</h3>
                <p>{s.short}</p>
                <span>Feasibility reviewed per RFQ ↗</span>
              </a>
            ))}
        </>
      );
  }
}
