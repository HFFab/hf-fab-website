import Head from "next/head";
import fs from "node:fs";
import {
  Header,
  Footer,
  Dialog,
  Home,
  Contact,
  Quality,
  Industries,
  Materials,
  Grade,
  Resources,
} from "../components/Ribbon";
import { Cards, Service } from "../components/Catalog";
import b from "../content/business.json";
import grades from "../content/materials.json";
import services from "../content/services.json";
import posts from "../content/articles.json";
import extra from "../content/pages.json";

type Entry = {
  slug: string;
  title: string;
  description: string;
  paragraphs: string[];
  category?: string;
  author?: string;
  published?: string;
  revised?: string;
  images?: { src: string; alt: string }[];
  references?: string[];
  related?: string[];
  services?: string[];
};
const articles: Entry[] = posts;
const entries: Entry[] = [
  ...extra,
  ...articles.map((p) => ({ ...p, slug: "learning-center/" + p.slug })),
];
const meta: Record<string, string[]> = {
  "": [
    "Waterjet cutting, machining and welding in " + b.city,
    "Request custom parts, welded assemblies and repeat production in " +
      b.city +
      ", " +
      b.region +
      ". Explore cutting, CNC machining and inspection.",
  ],
  capabilities: [
    "Custom manufacturing services",
    "Compare cutting, machining, forming, welding and measurement processes and see what to include in a quote request.",
  ],
  materials: [
    "Sheet and plate material selection",
    "Compare aluminum, stainless steel, carbon steel and plastics for custom parts. Review thickness references, applications and design considerations.",
  ],
  quality: [
    "Quality management and inspection equipment",
    b.iso +
      " certified quality management system, dimensional verification, inspection planning and documentation for manufactured parts.",
  ],
  industries: [
    "Industries and applications",
    "Explore typical manufacturing requests from prototypes and fixtures to specialized programs, industrial maintenance and repeat parts.",
  ],
  contact: [
    "Contact and manufacturing quotes",
    "Call " +
      b.phone +
      " or email " +
      b.email +
      " for custom manufacturing quotes in " +
      b.city +
      ". Find our shop address and safe transfer guidance.",
  ],
  about: [
    "About " + b.brand,
    b.name +
      " is a small veteran-owned manufacturing business in " +
      b.city +
      ", " +
      b.region +
      ". We cut, machine, form, weld and inspect custom parts.",
  ],
  "learning-center": [
    "Learning Center",
    "Manufacturing articles and guidance from " +
      b.brand +
      ". " +
      (articles.length
        ? "Browse our technical library."
        : "Coming soon in 2027."),
  ],
  "terms-conditions": [
    "Terms & Conditions",
    "Read our manufacturing policies, payment terms, return policy, privacy policy and conditions of service.",
  ],
};
for (const s of services)
  meta[s.slug] = [
    s.name + " in " + b.city + ", " + b.state,
    s.short + " " + s.machine + ".",
  ];
for (const g of grades)
  meta["materials/" + g.id] = [
    g.name + " material guide",
    g.desc + " Review applications and manufacturing considerations.",
  ];
for (const e of entries) meta[e.slug] = [e.title, e.description];
export function getStaticPaths() {
  return {
    paths: Object.keys(meta).map((p) => ({
      params: { path: p ? p.split("/") : [] },
    })),
    fallback: false,
  };
}
export function getStaticProps({ params }: { params: { path?: string[] } }) {
  const path = params.path?.join("/") || "";
  return {
    props: {
      path,
      terms:
        path === "terms-conditions"
          ? fs.readFileSync("content/terms.html", "utf8")
          : "",
    },
  };
}
function Heading({ title, copy }: { title: string; copy: string }) {
  return (
    <div className="page-head">
      <div className="wrap">
        <span className="eyebrow">{b.brand}</span>
        <h1>{title}</h1>
        <p>{copy}</p>
      </div>
    </div>
  );
}
function Content({ path, terms }: { path: string; terms: string }) {
  const grade = grades.find((g) => path === "materials/" + g.id);
  if (grade) return <Grade grade={grade} />;
  const service = services.find((s) => path === s.slug);
  if (service) return <Service item={service} />;
  switch (path) {
    case "":
      return <Home />;
    case "materials":
      return <Materials />;
    case "industries":
      return <Industries />;
    case "quality":
      return <Quality />;
    case "contact":
      return <Contact />;
    case "terms-conditions":
      return (
        <article
          className="wrap prose"
          dangerouslySetInnerHTML={{ __html: terms }}
        />
      );
    case "learning-center":
      return articles.length ? (
        <>
          <Heading title="Learning Center" copy={meta[path][1]} />
          <div className="wrap prose">
            {articles.map((p) => (
              <h2 key={p.slug}>
                <a href={"/learning-center/" + p.slug + "/"}>{p.title}</a>
              </h2>
            ))}
          </div>
        </>
      ) : (
        <Resources />
      );
    case "capabilities":
      return (
        <>
          <Heading
            title="Our manufacturing capabilities."
            copy={meta[path][1]}
          />
          <section className="wrap section">
            <h2>Choose a process</h2>
            <div className="process-grid">
              <Cards all />
            </div>
            <a className="btn btn-red" href="/contact/">
              Discuss a project →
            </a>
          </section>
        </>
      );
    case "about":
      return (
        <>
          <Heading title={meta[path][0]} copy={meta[path][1]} />
          <div className="wrap prose">
            <p>
              Our {b.iso} certified quality management system supports work from
              individual parts to repeat assemblies.
            </p>
            <a href="/quality/">Explore quality and inspection →</a>
          </div>
        </>
      );
  }
  const e = entries.find((e) => e.slug === path)!;
  return (
    <article className="wrap prose">
      <span className="eyebrow">{e.category}</span>
      <h1>{e.title}</h1>
      <p>
        {e.author} {e.published} {e.revised}
      </p>
      {e.paragraphs.map((t) => (
        <p key={t}>{t}</p>
      ))}
      {e.images?.map((i) => (
        <img key={i.src} {...i} loading="lazy" />
      ))}
      {[
        ...(e.references || []),
        ...(e.related || []),
        ...(e.services || []),
      ].map((r) => (
        <p key={r}>
          <a href={r}>{r}</a>
        </p>
      ))}
    </article>
  );
}
export default function Page({ path, terms }: { path: string; terms: string }) {
  const [name, description] = meta[path],
    title = name + " | " + b.brand,
    url = b.url + "/" + (path ? path + "/" : "");
  const org = {
    "@type": "LocalBusiness",
    "@id": b.url + "/#business",
    name: b.name,
    description: meta.about[1],
    url: b.url,
    logo: b.url + "/images/logo.webp",
    image: b.url + "/images/waterjet.webp",
    telephone: b.tel.slice(4),
    email: b.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: b.street,
      addressLocality: b.city,
      addressRegion: b.state,
      postalCode: b.zip,
      addressCountry: "US",
    },
  };
  const parent = path.includes("/")
    ? path.split("/")[0]
    : services.some((s) => s.slug === path)
      ? "capabilities"
      : "";
  const crumbs = ["", ...(parent ? [parent] : []), path];
  const graph: object[] = [org];
  if (path)
    graph.push({
      "@type": "BreadcrumbList",
      itemListElement: crumbs.map((p, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: p ? meta[p][0] : "Home",
        item: b.url + "/" + (p ? p + "/" : ""),
      })),
    });
  if (services.some((s) => s.slug === path))
    graph.push({
      "@type": "Service",
      name,
      url,
      description,
      provider: { "@id": org["@id"] },
    });
  return (
    <>
      <Head>
        <title>{title}</title>
        <meta name="description" content={description} />
        <link rel="canonical" href={url} />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <meta property="og:url" content={url} />
        <meta property="og:type" content="website" />
        <meta property="og:image" content={b.url + "/images/waterjet.webp"} />
        {b.googleVerification && (
          <meta
            name="google-site-verification"
            content={b.googleVerification}
          />
        )}
        {b.bingVerification && (
          <meta name="msvalidate.01" content={b.bingVerification} />
        )}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@graph": graph,
            }).replaceAll("<", "\\u003c"),
          }}
        />
      </Head>
      <Header />
      <main
        data-quote-url={b.quoteURL}
        data-portal-url={b.portalURL}
        data-analytics={b.analytics}
      >
        <Content path={path} terms={terms} />
      </main>
      <Footer />
      <Dialog />
    </>
  );
}
