import b from "../content/business.json";
import { Cards, Catalog, Details, Units, type Grade } from "./Catalog";
export function Header() {
  return (
    <header className="site-header">
      <div className="nav-shell wrap">
        <a
          aria-label="HF Fabrication Custom Manufacturing"
          className="brand"
          data-route="home"
          href="/"
        >
          <img
            alt=""
            className="brand-logo"
            height="294"
            src="/images/logo.webp"
            width="223"
          />
          <span>
            <div className="brand-name">HF FABRICATION</div>
            <div className="brand-sub">CUSTOM MANUFACTURING</div>
          </span>
        </a>
        <nav aria-label="Main navigation" className="navlinks">
          <a
            className="navlink"
            data-route="capabilities"
            href="/capabilities/"
          >
            Capabilities
          </a>
          <a className="navlink" data-route="materials" href="/materials/">
            Materials
          </a>
          <a className="navlink" data-route="industries" href="/industries/">
            Industries
          </a>
          <a className="navlink" data-route="quality" href="/quality/">
            Quality
          </a>
          <a
            className="navlink"
            data-route="resources"
            href="/learning-center/"
          >
            Learning Center
          </a>
          <a className="navlink" data-route="contact" href="/contact/">
            Contact
          </a>
        </nav>
        <div className="nav-actions">
          <div className="portal-wrap">
            <a className="portal-btn" data-quote="" href="/contact/">
              Customer Portal →
            </a>
          </div>
          <button className="btn btn-red" data-quote="">
            Instant Quote <span>→</span>
          </button>
          <button
            aria-expanded="false"
            aria-label="Open navigation"
            className="mobile-menu"
            id="mobileToggle"
          >
            ☰
          </button>
        </div>
      </div>
      <div className="mobile-nav" id="mobileNav">
        <a data-route="capabilities" href="/capabilities/">
          Capabilities
        </a>
        <a data-route="materials" href="/materials/">
          Materials
        </a>
        <a data-route="industries" href="/industries/">
          Industries
        </a>
        <a data-route="quality" href="/quality/">
          Quality
        </a>
        <a data-route="resources" href="/learning-center/">
          Learning Center
        </a>
        <a data-route="contact" href="/contact/">
          Contact
        </a>
        <a data-quote="" href="/contact/">
          Customer Portal →
        </a>
        <button className="btn btn-red" data-quote="">
          Instant Quote →
        </button>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="footer-inner">
          <div>
            <a className="footer-logo" data-route="home" href="/">
              <img
                alt="HF Fabrication logo"
                height="294"
                src="/images/logo.webp"
                width="223"
              />
              <span>
                <div className="brand-name">HF FABRICATION</div>
                <div className="brand-sub">CUSTOM MANUFACTURING</div>
              </span>
            </a>
            <p className="footer-text">
              Cutting, CNC machining, fabrication, and inspection for custom
              work and repeat production.
            </p>
            <span className="veteran-owned">{b.owner}</span>
          </div>
          <div className="footer-col">
            <h2>Explore</h2>
            <a href="/about/">About HF</a>
            <a data-route="capabilities" href="/capabilities/">
              Capabilities
            </a>
            <a data-route="materials" href="/materials/">
              Materials
            </a>
            <a data-route="quality" href="/quality/">
              Quality
            </a>
            <a data-route="industries" href="/industries/">
              Industries
            </a>
          </div>
          <div className="footer-col">
            <h2>Work with us</h2>
            <a data-route="contact" href="/contact/">
              Contact HF
            </a>
            <a href="/terms-conditions/">Terms &amp; Conditions</a>
            <a data-route="resources" href="/learning-center/">
              Learning Center
            </a>
            <a data-quote="" href="/contact/">
              Instant Quote
            </a>
            <a data-quote="" href="/contact/">
              Customer Portal
            </a>
          </div>
          <div className="footer-col">
            <h2>Contact</h2>
            <a href={"mailto:" + b.email}>{b.email}</a>
            <a href={b.tel}>{b.phone}</a>
            <span>{b.street}</span>
            <span>
              {b.city}, {b.state} {b.zip}
            </span>
          </div>
        </div>
        <div className="footer-last">
          <span>
            © <span id="year">{new Date().getFullYear()}</span> HF Fabrication.{" "}
            {b.city}, {b.region}.
          </span>
          <span>Contact HF for quotes and orders.</span>
        </div>
      </div>
    </footer>
  );
}

export function Dialog() {
  return (
    <dialog aria-describedby="soonBody" aria-labelledby="soonTitle" id="hfSoon">
      <span className="eyebrow">HF Fabrication · Online quoting</span>
      <h2 id="soonTitle">Coming soon in 2027.</h2>
      <p id="soonBody">
        Instant quotes and the customer portal are coming in 2027. Need a quote
        today? Contact our team to discuss your part.
      </p>
      <div className="buttons">
        <button className="btn btn-red" id="soonContact" type="button">
          Contact HF →
        </button>
        <button className="btn btn-outline" id="soonClose" type="button">
          Close
        </button>
      </div>
    </dialog>
  );
}

export function Home() {
  return (
    <section className="screen active" id="screen-home">
      <div className="hero hf-hero-full">
        <img
          alt="HF Fabrication waterjet cutting equipment in operation"
          className="hf-hero-bg"
          fetchPriority="high"
          height="1200"
          sizes="100vw"
          src="/images/waterjet.webp"
          srcSet="/images/mobile.webp 800w, /images/waterjet.webp 1600w"
          width="1600"
        />
        <div aria-hidden="true" className="hf-hero-shade"></div>
        <div className="wrap hf-hero-inner">
          <div className="hero-copy">
            <span className="eyebrow">
              {b.city}, {b.region} · Custom manufacturing
            </span>
            <h1>
              Custom parts.
              <br />
              <em>Made easy.</em>
            </h1>
            <p>
              Waterjet cutting, CNC machining, welding and inspection in{" "}
              {b.city}, {b.region}. Tell us about your part for a quote from our
              team.
            </p>
            <div className="hero-actions">
              <button className="btn btn-red" data-quote="">
                Get an Instant Quote <span>→</span>
              </button>
              <a
                className="btn btn-outline"
                data-route="contact"
                href="/contact/"
              >
                Discuss a Project <span>→</span>
              </a>
            </div>
            <div className="hero-bottom">
              <span>Online quoting in 2027</span>
              <span>One part or many</span>
              <span>Repeat production</span>
            </div>
          </div>
        </div>
      </div>
      <div className="credibility">
        <div className="wrap">
          <div className="cred-inner">
            <div>
              <span className="accent">CUSTOM PARTS, SIMPLIFIED</span>
              <strong>One part or a whole project</strong>
              <small>Discuss your drawing with our team</small>
            </div>
            <div>
              <strong>{b.iso}</strong>
              <small>Certified quality management system</small>
            </div>
            <div>
              <strong>Cut • Machine • Weld</strong>
              <small>Explore the options for your project</small>
            </div>
            <div>
              <strong>Inspection support</strong>
              <small>Requirements reviewed against your drawing</small>
            </div>
          </div>
        </div>
      </div>
      <section className="section cream">
        <div className="wrap">
          <div className="section-top">
            <div>
              <span className="eyebrow">What we do</span>
              <h2>Ways to make your part.</h2>
            </div>
            <p>
              Explore waterjet cutting, machining, welding, fabrication and
              inspection. Choose a service to see what we can help you make.
            </p>
          </div>
          <div className="process-grid" id="homeCapabilities">
            <Cards />
          </div>
        </div>
      </section>
      <section className="section soft">
        <div className="wrap">
          <div className="section-top">
            <div>
              <span className="eyebrow">Online quoting · Coming in 2027</span>
              <h2>From drawing to estimate.</h2>
            </div>
            <p>
              Here’s how online quoting will work. For a quote today, contact HF
              directly.
            </p>
          </div>
          <div className="steps">
            <div className="step">
              <div className="step-number">01</div>
              <h3>Upload</h3>
              <p>
                Add your STEP, STP or DXF part files. Have a drawing instead?
                Ask us for help.
              </p>
            </div>
            <div className="step">
              <div className="step-number">02</div>
              <h3>Customize</h3>
              <p>
                Choose the material, quantity, finish and any extra part
                features.
              </p>
            </div>
            <div className="step">
              <div className="step-number">03</div>
              <h3>Review your price</h3>
              <p>
                See your estimate and any features our team needs to review.
              </p>
            </div>
            <div className="step">
              <div className="step-number">04</div>
              <h3>Save your work</h3>
              <p>
                Create an account to keep your files, organize projects and
                quote the same parts again.
              </p>
            </div>
          </div>
        </div>
      </section>
      <section className="section cream">
        <div className="wrap">
          <div className="workflow workflow-no-demo">
            <div className="workflow-copy">
              <span className="eyebrow">For engineering &amp; procurement</span>
              <h2>
                Need a welded assembly
                <br />
                or repeat production?
              </h2>
              <p>
                Talk with our team about connected parts, weldments, inspection
                requirements and repeat orders.
              </p>
              <ul className="workflow-list">
                <li>Plan multi-part assemblies</li>
                <li>Discuss repeat orders</li>
                <li>Get help with assemblies and specialized requirements</li>
                <li>Discuss repeat orders and production schedules</li>
              </ul>
              <a className="btn btn-dark" data-route="contact" href="/contact/">
                Start a Project <span>→</span>
              </a>
            </div>
          </div>
        </div>
      </section>
      <section className="section soft">
        <div className="wrap">
          <div className="section-top">
            <div>
              <span className="eyebrow">Materials</span>
              <h2>Find the material you need.</h2>
            </div>
            <a
              className="btn btn-outline"
              data-route="materials"
              href="/materials/"
            >
              Browse all grades <span>→</span>
            </a>
          </div>
          <div className="material-strip" id="homeMaterials">
            <a
              className="material-tile"
              data-family-link="Aluminum"
              href="/materials/#Aluminum"
            >
              <span className="family-code">AL</span>
              <div>
                <h3>Aluminum</h3>
                <p>6061, 5052, 7075</p>
              </div>
              <div className="bottom">
                Explore grades <span>→</span>
              </div>
            </a>
            <a
              className="material-tile"
              data-family-link="Stainless Steel"
              href="/materials/#Stainless-Steel"
            >
              <span className="family-code">SS</span>
              <div>
                <h3>Stainless Steel</h3>
                <p>304, 316, 17-4 PH</p>
              </div>
              <div className="bottom">
                Explore grades <span>→</span>
              </div>
            </a>
            <a
              className="material-tile"
              data-family-link="Carbon Steel"
              href="/materials/#Carbon-Steel"
            >
              <span className="family-code">CS</span>
              <div>
                <h3>Carbon Steel</h3>
                <p>A36, 1018, wear plate</p>
              </div>
              <div className="bottom">
                Explore grades <span>→</span>
              </div>
            </a>
            <a
              className="material-tile"
              data-family-link="Plastics"
              href="/materials/#Plastics"
            >
              <span className="family-code">PL</span>
              <div>
                <h3>Plastics</h3>
                <p>Acetal, UHMW, HDPE</p>
              </div>
              <div className="bottom">
                Explore grades <span>→</span>
              </div>
            </a>
          </div>
        </div>
      </section>
      <section className="section dark">
        <div className="wrap">
          <span className="eyebrow inverse">Need help choosing?</span>
          <div className="dark-split">
            <div>
              <h3>Have a CAD file?</h3>
              <p>
                Contact our team for a quote today. Online file uploads are
                coming in 2027.
              </p>
              <button className="btn btn-white" data-quote="">
                Open Instant Quote →
              </button>
            </div>
            <div>
              <h3>Just have an idea or drawing?</h3>
              <p>
                Tell our team what you need. We can review a custom request and
                help with next steps.
              </p>
              <a
                className="btn btn-outline"
                data-route="contact"
                href="/contact/"
              >
                Discuss your RFQ →
              </a>
            </div>
          </div>
        </div>
      </section>
      <section className="section cream">
        <div className="wrap">
          <div className="section-top">
            <div>
              <span className="eyebrow">Learning Center</span>
              <h2>Articles and guidance coming soon in 2027.</h2>
            </div>
            <a
              className="btn btn-text"
              data-route="resources"
              href="/learning-center/"
            >
              Learning Center <span>→</span>
            </a>
          </div>
        </div>
      </section>
    </section>
  );
}

export function Contact() {
  return (
    <section className="screen active" id="screen-contact">
      <div className="page-head">
        <div className="wrap">
          <span className="eyebrow">Start a conversation</span>
          <h1>Discuss your project.</h1>
          <p>
            Call or email us for a quote. Include the material, quantity and
            target date if you know them.
          </p>
        </div>
      </div>
      <section className="section">
        <div className="wrap">
          <div className="contact-grid">
            <div className="contact-card">
              <h2>{b.name}</h2>
              <p>
                Waterjet cutting, CNC machining, welding and inspection in{" "}
                {b.city}, {b.region}.
              </p>
              <div className="contact-lines">
                <div>
                  <span>EMAIL</span>
                  <a href={"mailto:" + b.email}>{b.email} →</a>
                </div>
                <div>
                  <span>PHONE</span>
                  <a href={b.tel}>{b.phone} →</a>
                </div>
                <div>
                  <span>BUSINESS ADDRESS</span>
                  <strong>
                    {b.street}
                    <br />
                    {b.city}, {b.state} {b.zip}
                  </strong>
                </div>
              </div>
            </div>
            <p className="hf-transfer">
              Do not send CUI, classified, or otherwise restricted files using
              ordinary email. Arrange an approved transfer method first.
            </p>
          </div>
        </div>
      </section>
    </section>
  );
}

export function Quality() {
  return (
    <section className="screen active" id="screen-quality">
      <div className="page-head">
        <div className="wrap">
          <span className="eyebrow">Quality / verification</span>
          <h1>
            Inspection and
            <br />
            quality records.
          </h1>
          <p>
            Dimensional inspection, documentation, and quality requirements are
            discussed early so that appropriate manufacturing and acceptance
            steps can be planned.
          </p>
        </div>
      </div>
      <section className="section">
        <div className="wrap">
          <div className="section-top">
            <div>
              <span className="eyebrow">Inspection equipment</span>
              <h2>Measure what matters.</h2>
            </div>
            <p>
              Tools support different measurement needs. Inspection scope and
              reported results depend on the drawing and agreed plan.
            </p>
          </div>
          <div className="quality-grid">
            <div className="quality-card">
              <div className="outline-icon">◇</div>
              <h3>GOM Scan 1</h3>
              <p>
                Optical 3D scanning for capturing surface geometry, reviewing
                complex shapes, and supporting CAD comparisons. Part size,
                finish, access, and the measurement task affect suitability.
              </p>
              <div className="spec-chips">
                <span>Surface geometry</span>
                <span>3D scan data</span>
                <span>CAD comparison</span>
              </div>
            </div>
            <div className="quality-card keyence-quality-card">
              <div className="keyence-quality-image">
                <img
                  alt="KEYENCE WM-3500 wide-area CMM and handheld probe — manufacturer image"
                  height="435"
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  src="https://www.keyence.com/img/lp/60345/1716490106_1_edit.jpg"
                  width="435"
                />
                <div className="keyence-quality-fallback">
                  <span>KEYENCE WM-3500</span>
                  <p>Manufacturer inspection-equipment photograph</p>
                  <a
                    href="https://www.keyence.com/products/3d-measure/cmm/wm/index_pr.jsp"
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    View the photo on KEYENCE's website →
                  </a>
                </div>
              </div>
              <div className="outline-icon">◇</div>
              <h3>KEYENCE WM-3500</h3>
              <p>
                <a
                  href="https://www.keyence.com/products/3d-measure/cmm/wm/index_pr.jsp"
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  See KEYENCE equipment photography →
                </a>
              </p>
              <p>
                Wide-area coordinate measurement for selected dimensions and
                spatial relationships on parts and assemblies. Measurement
                plans, setup, and accuracy requirements are evaluated per job.
              </p>
              <div className="spec-chips">
                <span>Coordinate measurements</span>
                <span>Assembly inspection</span>
                <span>Dimensional checks</span>
              </div>
            </div>
            <div className="quality-card dark">
              <span className="toplabel">QUALITY SYSTEM</span>
              <h3>{b.iso} certified</h3>
              <p>
                HF Fabrication operates under an {b.iso} certified quality
                management system. Confirm current certificate details and scope
                when required for supplier onboarding.
              </p>
            </div>
            <div className="quality-card">
              <span className="toplabel">PROJECT DOCUMENTATION</span>
              <h3>Inspection by requirement</h3>
              <p>
                Part identification, drawing revisions, requested reports, and
                acceptance criteria can be reviewed during quoting. Availability
                and format of deliverables depend on the purchase requirements.
              </p>
            </div>
          </div>
        </div>
      </section>
      <section className="section soft">
        <div className="wrap">
          <div className="section-top">
            <div>
              <span className="eyebrow">Codes &amp; programs</span>
              <h2>Qualification details are project-specific.</h2>
            </div>
            <p>
              Referenced codes do not mean every material, joint, process, or
              contract is automatically within an active qualification.
            </p>
          </div>
          <div className="qualification-list">
            <div className="qual">
              <b>{b.iso}</b>
              <small>
                Certified quality management system. Confirm certificate and
                current scope for formal supplier qualification.
              </small>
              <span className="pill">Certified</span>
            </div>
            <div className="qual">
              <b>AWS D1.1 / D1.2</b>
              <small>
                Structural welding standards for steel and aluminum. Applicable
                qualified procedures and personnel must be reviewed for the job.
              </small>
              <span className="pill review">Scope requires review</span>
            </div>
            <div className="qual">
              <b>AWS D17.1 / NAVSEA</b>
              <small>
                Aerospace and naval welding requirements may call for specific
                approvals, procedures, inspections, and contract clauses.
              </small>
              <span className="pill review">Scope requires review</span>
            </div>
            <div className="qual">
              <b>JCP / CMMC</b>
              <small>
                Controlled technical data and cybersecurity obligations require
                explicit verification. Contact HF before sharing controlled
                information.
              </small>
              <span className="pill review">
                Status not represented as verified
              </span>
            </div>
          </div>
          <div className="small-page-cta">
            <div>
              <h3>Have a controlled drawing or a special quality clause?</h3>
              <p>
                Discuss the required data-handling route and contract conditions
                before sending restricted information.
              </p>
            </div>
            <a className="btn btn-red" data-route="contact" href="/contact/">
              Discuss Requirements →
            </a>
          </div>
        </div>
      </section>
    </section>
  );
}

export function Industries() {
  return (
    <section className="screen active" id="screen-industries">
      <div className="page-head">
        <div className="wrap">
          <span className="eyebrow">Applications / project types</span>
          <h1>Manufacturing for the work behind the product.</h1>
          <p>
            From one-off fixtures to repeat components and assemblies, HF
            Fabrication can review a range of manufacturing requests. The
            imagery illustrates industries served; it does not imply involvement
            in the pictured vehicle or program.
          </p>
        </div>
      </div>
      <section className="section">
        <div className="wrap">
          <div
            aria-label="Industries example photograph"
            className="striker-feature"
          >
            <div className="premium-striker-image">
              <img
                alt="Stryker wheeled armored vehicle firing its cannon, with American flag flying"
                height="629"
                loading="lazy"
                src="/images/stryker.webp"
                width="1024"
              />
              <span>INDUSTRY PHOTOGRAPHY</span>
            </div>
            <div className="striker-feature-copy">
              <span className="eyebrow">
                Manufacturing for demanding applications
              </span>
              <h2>From individual parts to involved projects.</h2>
              <p>
                From prototypes and custom brackets to fabricated assemblies and
                repeat production, HF Fabrication supports a wide range of
                manufacturing needs.
              </p>
              <p className="minor">
                Illustrative industry photograph. No claim of direct involvement
                in the depicted vehicle or program.
              </p>
            </div>
          </div>
          <div className="premium-ribbon-section">
            <div className="premium-ribbon-head">
              <div>
                <span className="eyebrow">Customer experience</span>
                <h2>Trusted across industries.</h2>
              </div>
              <p>Selected customers and manufacturing partners.</p>
            </div>
            <button className="btn btn-outline" id="pause">
              Pause scrolling
            </button>
            <div className="premium-ribbon-viewport">
              <div className="track-shell">
                <div className="premium-ribbon-track">
                  <div className="premium-customer-card">
                    <span aria-hidden="true" className="premium-monogram">
                      DW
                    </span>
                    <div className="premium-customer-name">
                      Department of War
                    </div>
                    <span className="premium-customer-kind">Government</span>
                  </div>
                  <div className="premium-customer-card">
                    <span aria-hidden="true" className="premium-monogram">
                      DOI
                    </span>
                    <div className="premium-customer-name">
                      Department of the Interior
                    </div>
                    <span className="premium-customer-kind">Government</span>
                  </div>
                  <div className="premium-customer-card">
                    <span aria-hidden="true" className="premium-monogram">
                      NAVY
                    </span>
                    <div className="premium-customer-name">U.S. Navy</div>
                    <span className="premium-customer-kind">Defense</span>
                  </div>
                  <div className="premium-customer-card">
                    <span aria-hidden="true" className="premium-monogram">
                      USAF
                    </span>
                    <div className="premium-customer-name">U.S. Air Force</div>
                    <span className="premium-customer-kind">Defense</span>
                  </div>
                  <div className="premium-customer-card">
                    <span aria-hidden="true" className="premium-monogram">
                      DLA
                    </span>
                    <div className="premium-customer-name">
                      Defense Logistics Agency
                    </div>
                    <span className="premium-customer-kind">
                      Defense logistics
                    </span>
                  </div>
                  <div className="premium-customer-card">
                    <span aria-hidden="true" className="premium-monogram">
                      N–H
                    </span>
                    <div className="premium-customer-name">Neumann-Hobbs</div>
                    <span className="premium-customer-kind">Industrial</span>
                  </div>
                  <div className="premium-customer-card">
                    <img
                      alt="Xometry Premium Partner badge"
                      className="premium-logo-image"
                      height="1384"
                      loading="lazy"
                      src="/images/partner.webp"
                      width="1146"
                    />
                    <div className="premium-customer-name">Xometry</div>
                    <span className="premium-customer-kind">
                      Manufacturing partner
                    </span>
                  </div>
                  <div className="premium-customer-card">
                    <span aria-hidden="true" className="premium-monogram">
                      WC
                    </span>
                    <div className="premium-customer-name">
                      Western Container
                    </div>
                    <span className="premium-customer-kind">Industrial</span>
                  </div>
                  <div className="premium-customer-card">
                    <span aria-hidden="true" className="premium-monogram">
                      SC
                    </span>
                    <div className="premium-customer-name">Swift Coat</div>
                    <span className="premium-customer-kind">Coatings</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="industry-grid" id="industryGrid">
            <article className="industry-card">
              <span className="num">01 / APPLICATION</span>
              <h3>Industrial equipment</h3>
              <p>
                Machine components, maintenance parts, guards, brackets, and
                associated fabrication requests.
              </p>
            </article>
            <article className="industry-card">
              <span className="num">02 / APPLICATION</span>
              <h3>Automation &amp; tooling</h3>
              <p>
                Fixturing, brackets, panels, and machine integration hardware.
              </p>
            </article>
            <article className="industry-card">
              <span className="num">03 / APPLICATION</span>
              <h3>Product development</h3>
              <p>
                Prototype components, revisions, and transition toward repeat
                manufacture.
              </p>
            </article>
            <article className="industry-card">
              <span className="num">04 / APPLICATION</span>
              <h3>Infrastructure support</h3>
              <p>
                Structural or fabricated components with drawing-specific
                requirements.
              </p>
            </article>
            <article className="industry-card">
              <span className="num">05 / APPLICATION</span>
              <h3>Specialized programs</h3>
              <p>
                Code- or documentation-driven RFQs evaluated against applicable
                qualifications.
              </p>
            </article>
            <article className="industry-card">
              <span className="num">06 / APPLICATION</span>
              <h3>Purchasing &amp; MRO</h3>
              <p>
                Repeat parts, multi-item orders, documentation, and supplier
                coordination.
              </p>
            </article>
          </div>
          <div className="small-page-cta">
            <div>
              <h3>Have a specialized project?</h3>
              <p>
                Share the scope, drawings, materials, and documentation
                requirements for review.
              </p>
            </div>
            <a className="btn btn-red" data-route="contact" href="/contact/">
              Contact HF →
            </a>
          </div>
        </div>
      </section>
    </section>
  );
}

export function Materials() {
  return (
    <section className="screen active" id="screen-materials">
      <div className="page-head mat-compact-head">
        <div className="wrap">
          <span className="eyebrow">Material catalog / Sheet &amp; plate</span>
          <h1>Choose your material.</h1>
          <p>
            Browse sheet and plate options, compare common grades and find a
            material for your part.
          </p>
          <div className="mat-hero-actions">
            <button className="btn btn-red" data-quote="">
              Instant Quote →
            </button>
            <span>Already have a drawing? Start here.</span>
          </div>
        </div>
      </div>
      <section className="section materials-simplified">
        <div className="wrap">
          <div className="mat-catalog-title">
            <div>
              <span className="eyebrow">Material guide</span>
              <h2>Sheet &amp; plate materials</h2>
              <p>
                Choose a family, then select a material to see thickness
                guidance, properties, and manufacturing options.
              </p>
            </div>
            <div className="mat-unit-control">
              <Units />
            </div>
          </div>
          <div className="mat-filter-panel">
            <div className="mat-family-heading">FILTER BY MATERIAL</div>
            <div className="family-tabs" id="materialTabs">
              <Catalog tabs />
            </div>
            <div className="mat-directory-controls">
              <label className="mat-search">
                <svg
                  aria-hidden="true"
                  width="18"
                  height="18"
                  viewBox="0 0 20 20"
                  stroke="currentColor"
                  fill="none"
                  strokeWidth="2"
                >
                  <circle cx="8" cy="8" r="6" />
                  <path d="m13 13 5 5" />
                </svg>
                <input
                  aria-label="Search material grades"
                  id="materialSearch"
                  placeholder="Search material or grade (e.g. 6061, 304, UHMW)"
                  type="search"
                />
              </label>
              <label className="mat-sort" htmlFor="materialSort">
                Sort{" "}
                <select id="materialSort">
                  <option value="recommended">Popular first</option>
                  <option value="az">Name: A–Z</option>
                  <option value="za">Name: Z–A</option>
                  <option value="family">By material family</option>
                </select>
              </label>
            </div>
          </div>
          <p
            className="mat-results-count"
            id="materialsCount"
            aria-live="polite"
          >
            Browse material guides
          </p>
          <div className="mat-product-grid" id="materialGrid">
            <Catalog />
          </div>
          <div className="mat-help-cta">
            <div>
              <h3>Not sure which material to choose?</h3>
              <p>
                Tell us how the part will be used. We’ll review the material
                requirements with you.
              </p>
            </div>
            <a className="btn btn-red" data-route="contact" href="/contact/">
              Ask About a Material →
            </a>
          </div>
          <p className="mat-material-note">
            This is a materials guide, not a live stock or service-availability
            list. Exact grade, temper, thickness, processing, lead time, and
            finish are confirmed when quoting.
          </p>
        </div>
      </section>
    </section>
  );
}

export function Grade({ grade }: { grade: Grade }) {
  return (
    <section className="screen active" id="screen-grade">
      <div className="wrap mat-grade-page">
        <div className="mat-grade-crumb">
          <a data-route="materials" href="/materials/">
            Materials
          </a>
          <span>›</span>
          <span id="gradeCrumb">{grade.name}</span>
        </div>
        <div className="mat-grade-hero">
          <div className="mat-grade-visual" id="gradeVisual">
            <Details grade={grade} part="visual" />
          </div>
          <div className="mat-grade-summary">
            <span className="eyebrow">Sheet / plate material guide</span>
            <h1 id="gradeTitle">{grade.name}</h1>
            <p id="gradeDeck">{grade.desc}</p>
            <div className="mat-grade-chips" id="gradeQuickFacts">
              <>
                <span>{grade.family}</span>
                <span>{grade.temper}</span>
                <span>Sheet / plate guide</span>
              </>
            </div>
            <div className="mat-grade-actions">
              <button className="btn btn-red" data-quote="">
                Instant Quote →
              </button>
              <a
                className="btn btn-outline"
                data-route="contact"
                href="/contact/"
              >
                Ask a Question
              </a>
            </div>
            <p className="mat-grade-caveat">
              Material availability, thicknesses, and manufacturing operations
              are subject to HF review.
            </p>
          </div>
        </div>
        <nav aria-label="Material details" className="mat-grade-tabs">
          <a href="#material-thickness">Thickness</a>
          <a href="#material-services">Services</a>
          <a href="#material-properties">Properties</a>
          <a href="#material-about">About</a>
        </nav>
        <section className="mat-detail-section" id="material-thickness">
          <div className="mat-detail-head">
            <span className="eyebrow">01 / Sizing</span>
            <h2>Thickness &amp; sizing</h2>
            <p>
              Enter the thickness specified on your drawing. Sample thickness
              choices are shown only to help you explore common sheet and plate
              sizes.
            </p>
          </div>
          <div className="mat-thickness-layout">
            <div className="mat-panel">
              <h3>Common thickness references</h3>
              <Units />
              <div className="mat-thickness-pills" id="gradeThicknesses">
                <Details grade={grade} part="sizes" />
              </div>
              <p className="mat-panel-note" id="gradeThicknessNote">
                Reference sizes only. Ask HF to confirm availability.
              </p>
            </div>
            <div className="mat-panel mat-spec-entry">
              <h3>Your part requirements</h3>
              <label htmlFor="gradeDesiredThickness">Requested thickness</label>
              <div className="mat-entry-row">
                <input
                  id="gradeDesiredThickness"
                  inputMode="decimal"
                  placeholder="e.g. 0.250"
                />
                <span id="gradeUnitSuffix">in</span>
              </div>
              <p>
                Use the thickness on your drawing. Confirm stock availability
                with HF before ordering.
              </p>
              <button className="btn btn-red" data-quote="">
                Instant Quote →
              </button>
            </div>
          </div>
        </section>
        <section className="mat-detail-section" id="material-services">
          <div className="mat-detail-head">
            <span className="eyebrow">02 / Manufacturing</span>
            <h2>Relevant manufacturing services</h2>
            <p>
              HF capabilities are shown for consideration—not as automatic
              approval for every grade or thickness.
            </p>
          </div>
          <div className="mat-service-grid" id="gradeServices">
            <Details grade={grade} part="services" />
          </div>
        </section>
        <section className="mat-detail-section" id="material-properties">
          <div className="mat-detail-head">
            <span className="eyebrow">03 / Material selection</span>
            <h2>Properties &amp; design notes</h2>
            <p>
              General references for early material selection. Use the material
              specification, temper, and certified supplier data for engineering
              decisions.
            </p>
          </div>
          <div className="mat-props-grid" id="gradeProperties">
            <Details grade={grade} part="properties" />
          </div>
        </section>
        <section className="mat-detail-section" id="material-about">
          <div className="mat-detail-head">
            <span className="eyebrow">04 / Applications</span>
            <h2>About this material</h2>
          </div>
          <div className="mat-about-grid">
            <div className="mat-panel">
              <h3>Overview</h3>
              <p id="gradeLong">{grade.long}</p>
              <div className="spec-chips" id="gradeTags">
                {grade.tags.map((t) => (
                  <span key={t}>{t}</span>
                ))}
              </div>
            </div>
            <div className="mat-panel">
              <h3>Before ordering</h3>
              <ul id="gradeConsiderations">
                {grade.consider.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
              <p className="mat-panel-note">
                For production, review all drawing notes, certification needs,
                and required tolerances.
              </p>
            </div>
          </div>
          <div className="mat-reference-source" id="gradeSources">
            <Details grade={grade} part="source" />
          </div>
        </section>
        <div className="mat-end-cta">
          <div>
            <span className="eyebrow inverse">Ready for a quote?</span>
            <h2>Turn your drawing into a part.</h2>
            <p>
              Contact our team with your material, quantity and project
              requirements. Online quoting is coming in 2027.
            </p>
          </div>
          <button className="btn btn-red" data-quote="">
            Get an Instant Quote →
          </button>
        </div>
      </div>
    </section>
  );
}

export function Resources() {
  return (
    <section className="screen active" id="screen-resources">
      <div className="page-head">
        <div className="wrap">
          <span className="eyebrow">HF Fabrication</span>
          <h1>Learning Center</h1>
          <p>Articles and guidance coming soon in 2027.</p>
        </div>
      </div>
    </section>
  );
}
