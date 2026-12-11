import React from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";

const projects = [
  {
    number: "01",
    name: "Hugged",
    classification: "Client engagement",
    status: "Live · Android and public website",
    summary:
      "A community-based parenting platform delivered across mobile, web, backend services, payments, and notifications.",
    scope: ["Flutter mobile app", "Next.js web", "Firebase services", "Payments & messaging"],
    href: "/case-studies/hugged-parenting-platform/",
    linkLabel: "Read case study",
    note: "Android application and public website are live. iOS distribution is being processed.",
  },
  {
    number: "02",
    name: "MagicalStones.store",
    classification: "Client product",
    status: "Live storefront",
    summary:
      "An online storefront for astrology and spiritual products, covering product discovery, cart, checkout, and order workflows.",
    scope: ["Next.js storefront", "Firebase services", "Online checkout"],
    href: "/products/magicalstones-store/",
    linkLabel: "Explore product",
    note: "The public storefront is live. The showcased product page describes the public customer-facing surface.",
  },
  {
    number: "03",
    name: "Classes360",
    classification: "Product in development",
    status: "In development",
    summary:
      "An institute operations platform focused on enquiries, admissions, student records, courses, batches, and fee management.",
    scope: ["Next.js application", "NestJS API", "MongoDB"],
    href: "/products/classes360/",
    linkLabel: "Explore product",
    note: "Development status is shown as recorded in the current product brief.",
  },
];

const services = [
  {
    number: "01",
    title: "Product discovery & architecture",
    description:
      "Turn an early idea or an unclear brief into a defined product scope, technical direction, and delivery plan.",
    href: "/services/technical-architecture/",
  },
  {
    number: "02",
    title: "Web & platform engineering",
    description:
      "Build customer-facing products, internal platforms, admin consoles, and the APIs that connect them.",
    href: "/services/web-application-development/",
  },
  {
    number: "03",
    title: "Mobile application engineering",
    description:
      "Design and engineer cross-platform mobile experiences with the backend, integrations, and release process considered together.",
    href: "/services/mobile-application-development/",
  },
  {
    number: "04",
    title: "Backend, cloud & AI systems",
    description:
      "Develop APIs, data workflows, cloud foundations, integrations, and practical AI-enabled product capabilities.",
    href: "/services/backend-systems/",
  },
];

const process = [
  ["01", "Discover", "Understand the user, business context, workflows, and constraints."],
  ["02", "Define & architect", "Set scope, system boundaries, data contracts, and a sensible delivery path."],
  ["03", "Engineer & validate", "Build in clear increments and validate important product and system behaviour."],
  ["04", "Release & evolve", "Ship, observe, maintain, and improve the product as real requirements emerge."],
];

const principles = [
  {
    title: "Direct engineering ownership",
    description:
      "The people shaping the solution stay close to implementation, technical trade-offs, and delivery.",
  },
  {
    title: "Architecture before acceleration",
    description:
      "We clarify system boundaries and operating needs before committing to implementation choices.",
  },
  {
    title: "Transparent delivery",
    description:
      "Scope, decisions, progress, and open risks should be visible throughout the engagement.",
  },
  {
    title: "Built to keep evolving",
    description:
      "We aim for understandable systems that can be maintained and extended after the first release.",
  },
];

const insights = [
  {
    number: "01",
    tag: "Product architecture",
    title: "NestJS Architecture for Operational Products",
    href: "/insights/nestjs-architecture-for-operational-products/",
  },
  {
    number: "02",
    tag: "Frontend architecture",
    title: "Astro, React and MDX: A Practical Content Workflow",
    href: "/insights/astro-react-mdx-content-workflows/",
  },
  {
    number: "03",
    tag: "Mobile & backend",
    title: "Firebase Architecture for Mobile-First Products",
    href: "/insights/firebase-architecture-mobile-products/",
  },
];

export default function HomeSections() {
  return (
    <main className="home-v3">
      <section className="home-v3-hero">
        <div className="home-v3-hero-inner">
          <p className="home-v3-eyebrow">
            <span aria-hidden="true" /> Independent product engineering studio · Pune, India
          </p>
          <h1>
            Build products
            <br />
            that work <em>beyond launch.</em>
          </h1>
          <div className="home-v3-hero-bottom">
            <p>
              Strix helps startups and growing businesses design, build, and evolve
              reliable digital products — from product definition and architecture
              to production engineering.
            </p>
            <div className="home-v3-actions">
              <a className="home-v3-button" href="/contact/">
                Discuss a project <ArrowUpRight size={17} aria-hidden="true" />
              </a>
              <a className="home-v3-secondary-link" href="#selected-work">
                Explore selected work <ArrowRight size={16} aria-hidden="true" />
              </a>
            </div>
          </div>
          <div className="home-v3-hero-foot">
            <span>PRODUCT THINKING</span>
            <span>SOFTWARE ARCHITECTURE</span>
            <span>HANDS-ON ENGINEERING</span>
          </div>
        </div>
      </section>

      <section className="home-v3-proof" aria-label="Strix engineering focus">
        <div><span>01</span><strong>Product lifecycle</strong><small>From first brief to ongoing improvement</small></div>
        <div><span>02</span><strong>Connected engineering</strong><small>Mobile, web, backend, and cloud</small></div>
        <div><span>03</span><strong>Real product work</strong><small>Client delivery and studio initiatives</small></div>
      </section>

      <section className="home-v3-section" id="selected-work">
        <header className="home-v3-section-heading">
          <div>
            <p className="home-v3-label">Selected work / 01</p>
            <h2>Products shaped<br /><em>through engineering.</em></h2>
          </div>
          <p>
            A selection of client product work and active builds. Each project is
            presented with its current status and the engineering scope recorded
            in its project brief.
          </p>
        </header>

        <div className="home-v3-project-list">
          {projects.map((project) => (
            <article className="home-v3-project" key={project.number}>
              <div className="home-v3-project-number">{project.number}</div>
              <div className="home-v3-project-main">
                <div className="home-v3-project-meta">
                  <span>{project.classification}</span>
                  <span>{project.status}</span>
                </div>
                <h3><a href={project.href}>{project.name}</a></h3>
                <p className="home-v3-project-summary">{project.summary}</p>
                <div className="home-v3-scope">
                  {project.scope.map((item) => <span key={item}>{item}</span>)}
                </div>
                <p className="home-v3-project-note">{project.note}</p>
              </div>
              <a className="home-v3-project-link" href={project.href}>
                {project.linkLabel} <ArrowUpRight size={17} aria-hidden="true" />
              </a>
            </article>
          ))}
        </div>
        <div className="home-v3-section-end">
          <a className="home-v3-text-link" href="/work/">View all work <ArrowUpRight size={16} aria-hidden="true" /></a>
          <p>Project interface screenshots will be added as verified assets are prepared.</p>
        </div>
      </section>

      <section className="home-v3-services-section" id="services">
        <div className="home-v3-section">
          <header className="home-v3-section-heading">
            <div>
              <p className="home-v3-label">Services / 02</p>
              <h2>From product question<br /><em>to working system.</em></h2>
            </div>
            <p>
              A connected set of engineering services. Start with the problem
              that needs solving; define the right scope and team around it.
            </p>
          </header>
          <div className="home-v3-service-grid">
            {services.map((service) => (
              <a className="home-v3-service" href={service.href} key={service.number}>
                <span className="home-v3-service-number">{service.number}</span>
                <h3>{service.title}</h3>
                <p>{service.description}</p>
                <span className="home-v3-service-arrow"><ArrowUpRight size={18} aria-hidden="true" /></span>
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="home-v3-section" id="process">
        <header className="home-v3-section-heading">
          <div>
            <p className="home-v3-label">How we work / 03</p>
            <h2>Good delivery starts<br /><em>with clear decisions.</em></h2>
          </div>
          <p>
            A practical engineering process keeps business goals, user needs,
            architecture, and implementation connected.
          </p>
        </header>
        <div className="home-v3-process">
          {process.map(([number, title, description]) => (
            <article key={number}>
              <span>{number}</span>
              <div><h3>{title}</h3><p>{description}</p></div>
            </article>
          ))}
        </div>
      </section>

      <section className="home-v3-principles-section">
        <div className="home-v3-section">
          <header className="home-v3-section-heading">
            <div>
              <p className="home-v3-label">The Strix approach / 04</p>
              <h2>Engineering with<br /><em>ownership and intent.</em></h2>
            </div>
            <p>
              These are the operating principles behind the studio's work —
              not claims about team size, scale, or outcomes.
            </p>
          </header>
          <div className="home-v3-principles">
            {principles.map((principle, index) => (
              <article key={principle.title}>
                <span>0{index + 1}</span>
                <div><h3>{principle.title}</h3><p>{principle.description}</p></div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="home-v3-section home-v3-insights" id="insights">
        <header className="home-v3-section-heading">
          <div>
            <p className="home-v3-label">Engineering journal / 05</p>
            <h2>Notes from the<br /><em>work behind the work.</em></h2>
          </div>
          <p>Practical writing on product architecture, web platforms, mobile engineering, and backend systems.</p>
        </header>
        <div className="home-v3-insight-list">
          {insights.map((insight) => (
            <a href={insight.href} key={insight.href}>
              <span>{insight.number}</span>
              <div><small>{insight.tag}</small><strong>{insight.title}</strong></div>
              <ArrowUpRight size={18} aria-hidden="true" />
            </a>
          ))}
        </div>
        <div className="home-v3-section-end">
          <a className="home-v3-text-link" href="/insights/">Read the engineering journal <ArrowUpRight size={16} aria-hidden="true" /></a>
        </div>
      </section>

      <section className="home-v3-contact">
        <div className="home-v3-contact-inner">
          <div>
            <p className="home-v3-label">Start a conversation / 06</p>
            <h2>Have a product<br /><em>to figure out?</em></h2>
            <p>Tell us what you are building, what is not working, or where you need an engineering partner.</p>
          </div>
          <div className="home-v3-contact-card">
            <span>PROJECT ENQUIRIES</span>
            <a href="mailto:team@strix.website">team@strix.website <ArrowUpRight size={18} aria-hidden="true" /></a>
            <a className="home-v3-button" href="/contact/">Discuss your project <ArrowUpRight size={17} aria-hidden="true" /></a>
            <small>Pune, India · Working with teams everywhere</small>
          </div>
        </div>
      </section>
    </main>
  );
}
