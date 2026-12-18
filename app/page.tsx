"use client";

import { FormEvent, PointerEvent, ReactNode, useEffect, useRef, useState } from "react";
import ChainTicker from "./components/ChainTicker";
import CommandPalette from "./components/CommandPalette";
import Sky from "./components/Sky";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const buildDate = process.env.NEXT_PUBLIC_BUILD_DATE;
const copyrightYear = buildDate?.slice(0, 4) ?? "2026";

const figures = [
  { n: "17+", label: "years in practice" },
  { n: "30+", label: "clients across the Ethereum ecosystem" },
  { n: "5", label: "papers on Ethereum, 2016–2019" },
  { n: "50+", label: "citations in the academic literature" },
];

const practice: { title: string; body: ReactNode }[] = [
  {
    title: "Corporate & securities",
    body: (
      <>
        Private offerings, entity formation, governance, financings, cap
        tables, and complex commercial transactions — for companies, founders,
        and investment vehicles that need the paper to hold up under
        diligence.
      </>
    ),
  },
  {
    title: "Digital assets",
    body: (
      <>
        Practical counsel for token projects, protocols, investment funds, and
        DAOs — grounded in years as outside counsel to more than thirty
        clients across the Ethereum ecosystem, on offerings, governance,
        commercial transactions, enforcement questions, and compliance
        strategy.
      </>
    ),
  },
  {
    title: "Regulatory strategy",
    body: (
      <>
        Analysis grounded in the <span className="statute">Securities Acts</span>,
        the <span className="statute">Investment Company Act</span>,{" "}
        <span className="statute">Dodd-Frank</span>, and{" "}
        <span className="statute">BSA/KYC</span> frameworks — and in how the
        agencies actually apply them.
      </>
    ),
  },
  {
    title: "Technology",
    body: (
      <>
        A practice informed by working fluency in the systems under
        discussion.
        <span className="tokens">
          <span className="token">Linux</span>
          <span className="token">Docker</span>
          <span className="token">Python</span>
          <span className="token">Solidity</span>
          <span className="token">embedded systems</span>
          <span className="token">applied AI</span>
        </span>
      </>
    ),
  },
];

const docket: { date: string; role: string; org: string; body: string; href?: string; link?: string }[] = [
  {
    date: "Current",
    role: "General Counsel",
    org: "CW Digital Funds",
    body: "Executive legal counsel to a digital-asset investment manager: fund operations, securities regulation, governance, commercial agreements, and risk.",
  },
  {
    date: "17+ yrs",
    role: "Private practice",
    org: "Open Esquire",
    body: "Counsel for the on-chain economy. Founder of a boutique practice serving companies, founders, investment vehicles, and emerging-technology ventures; outside counsel to 30+ crypto clients across the Ethereum ecosystem.",
    href: "https://www.openesquire.com/",
    link: "openesquire.com",
  },
  {
    date: "Admitted",
    role: "Pennsylvania Bar",
    org: "",
    body: "Admitted to practice in Pennsylvania. Private practice across corporate, securities, and emerging-technology matters.",
  },
];

const scholarship = [
  {
    year: "2016",
    title: "Developing Renewable Energy Credits as Cryptocurrency on Ethereum's Blockchain",
    href: "https://ssrn.com/abstract=2885335",
    body: "Proposes issuing, transferring, and authenticating renewable-energy credits on Ethereum, in place of third-party certifiers.",
  },
  {
    year: "2017",
    title: "Corporate Governance on Ethereum's Blockchain",
    href: "https://ssrn.com/abstract=2977522",
    body: "On decentralized autonomous organizations operating like publicly traded corporations — token holders appointing a board-like governing body that issues currency and pays salaries.",
  },
  {
    year: "2017",
    title: "Developing the Crypto Carbon Credit on Ethereum's Blockchain",
    href: "https://ssrn.com/abstract=3000472",
    body: "A decentralized approach to capping greenhouse-gas emissions: teams of academics issuing carbon credits as cryptocurrency.",
  },
  {
    year: "2017",
    title: "Forget Paris: Building a Carbon Market in the U.S. Using Blockchain-Based Smart Contracts",
    href: "https://ssrn.com/abstract=3082450",
    body: "A U.S. carbon market built on smart contracts, with university departments as issuers of offset credits.",
  },
  {
    year: "2019",
    title: "Decentralized Finance on the Ethereum Blockchain",
    href: "https://ssrn.com/abstract=3359732",
    body: "Decentralized finance as an option of last resort for people fleeing failing institutions — and the regulation attorneys need to advise on it in good faith.",
  },
];

const citedIn = [
  { href: "https://academic.oup.com/jfr/article/6/2/172/5913239", venue: "Journal of Financial Regulation", detail: "Zetzsche, Arner & Buckley, “Decentralized Finance” (Oxford University Press, 2020)" },
  { href: "https://publications.jrc.ec.europa.eu/repository/handle/JRC110298", venue: "European Commission, Joint Research Centre", detail: "“Blockchain in Energy Communities” (2018)" },
  { href: "https://arxiv.org/abs/1904.03254", venue: "UMKC Law Review", detail: "Trautman & Molesky, “A Primer for Blockchain,” Vol. 88 (2019)" },
  { href: "https://doi.org/10.3389/fbloc.2020.00025", venue: "Frontiers in Blockchain", detail: "“The DAO Controversy: The Case for a New Species of Corporate Governance?” (2020)" },
  { href: "https://doi.org/10.1109/OJCS.2021.3072661", venue: "IEEE Open Journal of the Computer Society", detail: "“From Technology to Society: An Overview of Blockchain-Based DAO” (2021)" },
  { href: "https://doi.org/10.1146/annurev-chembioeng-092120-022935", venue: "Annual Review of Chemical and Biomolecular Engineering", detail: "“Blockchain Technology in the Chemical Industry” (2022)" },
];

const path: { year: string; title: ReactNode; body?: ReactNode; links?: { href: string; label: string }[] }[] = [
  {
    year: "1999–2005",
    title: "West Virginia Army National Guard — Non-Commissioned Officer (E-5), Field Artillery",
    body: "Deployed December 2003 – March 2005, attached to the 10th Mountain Division: convoy escort in Iraq. Two further years in inactive status. The habits of that service — preparation, accountability, calm under load — carry into the practice.",
  },
  { year: "2003", title: "B.F.A.", body: "West Virginia University" },
  {
    year: "2005",
    title: "On the podium behind President George W. Bush",
    body: "At the Fourth of July address at West Virginia University, while finishing his National Guard service.",
    links: [
      { href: "https://chicagoreader.com/news/three-men-and-a-humvee/", label: "as reported" },
      { href: "https://www.presidency.ucsb.edu/documents/remarks-independence-day-celebration-morgantown-west-virginia", label: "the address" },
    ],
  },
  {
    year: "2005",
    title: (
      <>
        Wrote and produced <cite>Infidel</cite>
      </>
    ),
    body: "Writing as Bobby Leonhard — a play drawn from his convoy service in Iraq, staged at Raven Theatre in Chicago with his own footage from Iraq projected over the set. The Chicago Reader wrote that “the script’s harsh veracity is unquestionable.”",
    links: [
      { href: "https://chicagoreader.com/news/three-men-and-a-humvee/", label: "profile" },
      { href: "https://chicagoreader.com/arts-culture/infidel/", label: "review" },
    ],
  },
  {
    year: "2007",
    title: "Reed Smith Fellowship",
    body: "At the University of Pittsburgh School of Law — the firm’s annual award to one rising second-year student who has overcome economic or social adversity.",
  },
  { year: "2009", title: "J.D.", body: "University of Pittsburgh School of Law" },
  { year: "2018", title: "LL.M., Energy & Sustainable Development Law", body: "West Virginia University College of Law" },
];

function spotlight(event: PointerEvent<HTMLElement>) {
  const rect = event.currentTarget.getBoundingClientRect();
  event.currentTarget.style.setProperty("--mx", `${event.clientX - rect.left}px`);
  event.currentTarget.style.setProperty("--my", `${event.clientY - rect.top}px`);
}

function Ext({ href, children, className }: { href: string; children: ReactNode; className?: string }) {
  return (
    <a className={className} href={href} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  );
}

export default function Home() {
  const [formStatus, setFormStatus] = useState("");
  const [sending, setSending] = useState(false);
  const bar = useRef<HTMLElement>(null);
  const dawn = useRef<HTMLElement>(null);
  const day = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      if (!bar.current || !dawn.current || !day.current) return;
      const rect = dawn.current.getBoundingClientRect();
      const progress = Math.min(1, Math.max(0, -rect.top / Math.max(1, rect.height - window.innerHeight)));
      dawn.current.style.setProperty("--d", progress.toFixed(4));
      const overDay = day.current.getBoundingClientRect().top <= 56 || (rect.top <= 0 && rect.bottom > 56 && progress > 0.84);
      bar.current.dataset.over = overDay ? "day" : "night";
    };
    const queue = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
    };
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setSending(true);
    setFormStatus("Sending your message…");
    try {
      const response = await fetch("https://formsubmit.co/ajax/b1cd22c342928e9dffbcf98f9ecb7ee7", {
        method: "POST",
        headers: { Accept: "application/json" },
        body: new FormData(form),
      });
      const result = await response.json();
      if (!response.ok || String(result.success) !== "true") {
        throw new Error(result.message ?? `Request failed: ${response.status}`);
      }
      form.reset();
      setFormStatus("Thank you — your message has been sent.");
    } catch {
      setFormStatus("Something went wrong sending your message. Please try again in a moment.");
    } finally {
      setSending(false);
    }
  }

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>

      <header className="bar" ref={bar} data-over="night">
        <a className="bar-name" href="#top">Robert D. Leonhard</a>
        <nav aria-label="Primary navigation">
          <a href="#practice">Practice</a>
          <a href="#record">Record</a>
          <a href="#exhibits">Built</a>
          <a href="#scholarship">Scholarship</a>
          <a href="#contact">Contact</a>
        </nav>
        <div className="bar-end">
          <ChainTicker />
          <CommandPalette />
        </div>
      </header>

      <main id="main">
        <div className="night">
          <section className="hero" id="top" data-sky>
            <Sky mode="hero" horizon={0.3} />
            <div className="hero-in">
              <p className="eyebrow hero-kicker">General Counsel — CW Digital Funds · Founder — Open Esquire</p>
              <div className="hero-stage">
                <figure className="portrait">
                  <img
                    src={`${basePath}/rob-suit-portrait.jpg`}
                    alt="Robert D. Leonhard in a dark suit"
                    width={720}
                    height={1518}
                    fetchPriority="high"
                  />
                </figure>
              </div>
              <div className="hero-main">
                <h1>
                  <span className="name-first">Robert D.</span>
                  <span className="name-last">Leonhard</span>
                </h1>
                <div className="hero-foot">
                  <div className="hero-copy">
                    <p className="hero-line">An attorney of record, with a commit history.</p>
                    <p className="hero-dek">
                      Seventeen-plus years advising companies, funds, and
                      founders at the edge of securities law and software —
                      and building the systems, not just papering them.
                    </p>
                    <p className="hero-links">
                      <a className="btn" href="#record">Read the record</a>
                      <a className="btn btn-ghost" href="#contact">Write directly</a>
                    </p>
                  </div>
                  <ul className="hero-meta" aria-label="At a glance">
                    <li>Attorney</li>
                    <li>General Counsel</li>
                    <li>Builder</li>
                    <li>Author</li>
                    <li>Veteran</li>
                    <li className="hero-meta-loc">Pittsburgh, PA — admitted: Pennsylvania</li>
                  </ul>
                </div>
              </div>
            </div>
          </section>

          <ul className="figs" aria-label="Summary of record">
            {figures.map((figure) => (
              <li key={figure.label}>
                <span className="fig-n">{figure.n}</span>
                <span className="fig-l">{figure.label}</span>
              </li>
            ))}
          </ul>

          <section className="sec" id="practice">
            <header className="sec-head rv">
              <p className="eyebrow">Practice</p>
              <h2>Where law meets capital and code.</h2>
            </header>
            <ul className="rows">
              {practice.map((item) => (
                <li className="row rv" key={item.title}>
                  <h3>{item.title}</h3>
                  <p>{item.body}</p>
                </li>
              ))}
            </ul>
          </section>

          <section className="sec" id="record">
            <header className="sec-head rv">
              <p className="eyebrow">Record</p>
              <h2>The record.</h2>
            </header>
            <ul className="rows rows-docket">
              {docket.map((row) => (
                <li className="row rv" key={row.role}>
                  <span className="row-date">{row.date}</span>
                  <h3>
                    {row.role}
                    {row.org ? <span className="row-org">{row.org}</span> : null}
                  </h3>
                  <p>
                    {row.body}
                    {row.href ? (
                      <>
                        {" "}
                        <Ext className="arrow" href={row.href}>{row.link} ↗</Ext>
                      </>
                    ) : null}
                  </p>
                </li>
              ))}
            </ul>
          </section>
          <div className="night-end" />
        </div>

        <section className="dawn" ref={dawn} data-sky aria-label="Interlude">
          <div className="dawn-pin">
            <Sky mode="dawn" horizon={0.34} />
            <p className="dawn-line">
              Where established law
              <br />
              meets what comes next.
            </p>
          </div>
        </section>

        <div className="day" ref={day}>
          <section className="sec" id="exhibits">
            <header className="sec-head rv">
              <p className="eyebrow">Built</p>
              <h2>Built by counsel. Running now.</h2>
              <p className="standfirst">Working systems, not descriptions of them — follow the links.</p>
            </header>
            <div className="cards">
              <article className="card rv" onPointerMove={spotlight}>
                <p className="card-tag"><span className="live" aria-hidden="true" />Exhibit A · live</p>
                <h3>Open Esquire Verifier</h3>
                <p className="card-lede">
                  A public, timestamped docket of attorney rulings on
                  AI-presented case law, issued from a dedicated hardware
                  verifier.
                </p>
                <dl className="manifest">
                  <div>
                    <dt>rulings</dt>
                    <dd>
                      <span className="badge ok">Verified</span>
                      <span className="badge">Wrong</span>
                      <span className="badge">Denied</span>
                    </dd>
                  </div>
                  <div><dt>hardware</dt><dd>dedicated ESP32 touchscreen</dd></div>
                  <div><dt>receipts</dt><dd>permalinked, timestamped</dd></div>
                  <div><dt>roadmap</dt><dd>on-chain oracle</dd></div>
                </dl>
                <p className="card-links">
                  <Ext href="https://rdleonhard.github.io/open-esquire-verifier/">rdleonhard.github.io/open-esquire-verifier ↗</Ext>
                </p>
              </article>

              <article className="card rv" onPointerMove={spotlight}>
                <p className="card-tag"><span className="live" aria-hidden="true" />Exhibit B · live</p>
                <h3>Testament Network</h3>
                <p className="card-lede">
                  A will clause, an iOS app, and a decentralized network for a
                  trust-funded AI persona of the testator.
                </p>
                <dl className="manifest">
                  <div><dt>contracts</dt><dd>live on Base mainnet</dd></div>
                  <div><dt>avatars</dt><dd>Urbit</dd></div>
                  <div><dt>intake</dt><dd>iOS voice interviews</dd></div>
                  <div><dt>instrument</dt><dd>will clause + trust</dd></div>
                </dl>
                <p className="card-links">
                  <Ext href="https://rdleonhard.github.io/digital-testament/">rdleonhard.github.io/digital-testament ↗</Ext>
                  <Ext href="https://github.com/rdleonhard/digital-testament">source ↗</Ext>
                </p>
              </article>

              <article className="card card-lite rv">
                <p className="card-tag">Exhibit C</p>
                <h3>Pre-Singularity Dispatches</h3>
                <p className="card-lede">Writing on the AI transition. Built with Astro.</p>
                <p className="card-links">
                  <Ext href="https://rdleonhard.github.io/blog/">rdleonhard.github.io/blog ↗</Ext>
                </p>
              </article>

              <article className="card card-lite rv">
                <p className="card-tag">Exhibit D</p>
                <h3>Source code, public</h3>
                <p className="card-lede card-langs">Solidity · Python · TypeScript · C/C++</p>
                <p className="card-links">
                  <Ext href="https://github.com/rdleonhard">github.com/rdleonhard ↗</Ext>
                </p>
              </article>
            </div>
          </section>

          <section className="sec" id="scholarship">
            <header className="sec-head rv">
              <p className="eyebrow">Scholarship</p>
              <h2>On the page since 2016.</h2>
              <p className="standfirst">
                Writing on Ethereum&rsquo;s legal architecture — environmental
                markets, corporate governance, decentralized finance.
              </p>
            </header>

            <figure className="quote rv">
              <blockquote>
                &ldquo;Probably the first published work on combining carbon
                credit and DLT comes from Leonhard.&rdquo;
              </blockquote>
              <figcaption>
                <Ext href="https://arxiv.org/abs/2403.03865">P. Baiz (Imperial College London), &ldquo;Blockchain and Carbon Markets: Standards Overview&rdquo; (2024) ↗</Ext>
              </figcaption>
            </figure>

            <ul className="rows rows-docket rows-pubs">
              {scholarship.map((paper) => (
                <li className="row rv" key={paper.href}>
                  <span className="row-date">{paper.year}</span>
                  <h3>
                    <Ext href={paper.href}>{paper.title}</Ext>
                    <span className="row-org">SSRN working paper</span>
                  </h3>
                  <p>{paper.body}</p>
                </li>
              ))}
            </ul>

            <div className="cited rv">
              <h3 className="eyebrow">Cited in</h3>
              <ul>
                {citedIn.map((item) => (
                  <li key={item.href}>
                    <Ext href={item.href}>
                      <strong>{item.venue}</strong>
                      <span>{item.detail}</span>
                    </Ext>
                  </li>
                ))}
              </ul>
              <p className="note">
                Cited 50+ times in the academic literature ·{" "}
                <Ext href="https://www.researchgate.net/scientific-contributions/Robert-Donald-Leonhard-2129753377">per ResearchGate ↗</Ext>
              </p>
            </div>
          </section>

          <section className="sec" id="before-the-bar">
            <header className="sec-head rv">
              <p className="eyebrow">Before the bar</p>
              <h2>Soldier, playwright, lawyer.</h2>
            </header>
            <ol className="path">
              {path.map((step, index) => (
                <li className="rv" key={index}>
                  <span className="path-year">{step.year}</span>
                  <div>
                    <h3>{step.title}</h3>
                    {step.body ? <p>{step.body}</p> : null}
                    {step.links ? (
                      <p className="path-links">
                        {step.links.map((link) => (
                          <Ext key={link.href + link.label} href={link.href}>{link.label} ↗</Ext>
                        ))}
                      </p>
                    ) : null}
                  </div>
                </li>
              ))}
            </ol>
            <p className="note elsewhere">
              Elsewhere: embedded systems · energy &amp; sustainable development
              · science, history, philosophy · cooking · fitness · music
            </p>
          </section>

          <section className="sec" id="contact">
            <header className="sec-head rv">
              <p className="eyebrow">Correspondence</p>
              <h2>Start a conversation.</h2>
            </header>
            <div className="contact">
              <div className="contact-note">
                <p>
                  For general counsel roles, outside counsel engagements, or a
                  specific question, write directly.
                </p>
                <p className="contact-sub">
                  Robert D. Leonhard is admitted to practice in Pennsylvania
                  and based in Pittsburgh.
                </p>
              </div>
              <form action="https://formsubmit.co/b1cd22c342928e9dffbcf98f9ecb7ee7" method="POST" onSubmit={handleSubmit}>
                <input type="hidden" name="_subject" value="New inquiry from robertleonhard profile site" />
                <input type="text" name="_honey" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ display: "none" }} />
                <label>Name<input id="f-name" name="name" autoComplete="name" required /></label>
                <label>Email<input id="f-email" name="email" type="email" autoComplete="email" required /></label>
                <label>Message<textarea id="f-message" name="message" rows={4} required /></label>
                <button className="btn btn-solid" type="submit" disabled={sending}>{sending ? "Sending…" : "Send inquiry"}</button>
                <p className="form-status" role="status">{formStatus}</p>
                <p className="form-notice">
                  Submitting this form does not create an attorney–client
                  relationship. Please do not send confidential, sensitive, or
                  time-sensitive information.
                </p>
              </form>
            </div>
          </section>

          <section className="notices" aria-labelledby="notices-heading">
            <h2 id="notices-heading" className="eyebrow">Notices</h2>
            <div>
              <p><strong>Attorney Advertising.</strong> This website is a professional profile and may be considered attorney advertising in some jurisdictions.</p>
              <p>The material on this site is provided for general informational purposes only and is not legal advice. Viewing this site, using the contact form, or communicating through it does not create an attorney-client relationship. An attorney-client relationship is formed only through a written engagement agreement. Do not act or refrain from acting based on this site without obtaining advice concerning your particular circumstances.</p>
              <p>Robert D. Leonhard is admitted to practice in Pennsylvania. No representation is made regarding certification as a specialist by the Pennsylvania Supreme Court. Descriptions of experience, representative matters, or prior work do not guarantee a similar outcome in any future matter. Legal results depend on the facts and law applicable to each matter.</p>
            </div>
          </section>

          <footer className="colophon">
            <p>
              Set in Archivo, Instrument Serif &amp; Martian Mono · Built by counsel · Source:{" "}
              <Ext href="https://github.com/rdleonhard/rob_profile">github.com/rdleonhard/rob_profile</Ext>
              {buildDate ? ` · Last revised ${buildDate}` : ""}
              {" · "}
              <a href="#print" className="print-link" onClick={(event) => { event.preventDefault(); window.print(); }}>Print this record</a>
            </p>
            <p>© {copyrightYear} Robert D. Leonhard · Pennsylvania attorney · Responsible for site content</p>
          </footer>
        </div>
      </main>
    </>
  );
}
