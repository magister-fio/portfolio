"use client";

import { useEffect, useMemo, useRef, useState } from "react";

type Experience = {
  period: string;
  role: string;
  company: string;
  description: string;
  skills: string[];
};

type Project = {
  title: string;
  subtitle: string;
  description: string;
  skills: string[];
  category: string;
  href: string;
  github: string;
  metric: string;
};

const navItems = ["about", "experience", "projects", "capabilities", "contact"] as const;

const experiences: Experience[] = [
  {
    period: "2023 — PRESENT",
    role: "Senior AI & Full Stack Engineer",
    company: "Chewy",
    description:
      "Lead the design and delivery of AI-enabled web products, from discovery and architecture through production release. Build secure APIs, retrieval workflows, background processing, and responsive interfaces while keeping latency, reliability, and cost visible.",
    skills: ["Next.js", "TypeScript", "Python", "FastAPI", "PostgreSQL", "RAG", "LLM APIs"],
  },
  {
    period: "2021 — 2023",
    role: "Software Engineer",
    company: "Nature's Path Foods",
    description:
      "Developed reliable business systems that connected finance, supply chain, pricing and cutomer operations. Reduced manual work, speed up reconciliation, and help teams make faster, more accurate decisions.",
    skills: ["Django", "Spring Boot", "SAP BUsiness One", "Laravel", "PostrgreSQL", "Redis", "Hibernate/JPA", "AWS", "Docker"],
  },
  {
    period: "2020-2021",
    role: "Full-Stack Engineer",
    company: "Drawboard",
    description:
      "Built customer-facing collaboration features and internal tools that simplified complex workflows, improved team efficiency and delivreed a smoother experience for customers. Worked closely wit hdesign and operations teams to turn unclear needs into reliable, maintainable solutions.",
    skills: [" C#/.NET", "Java", "react.js", "Angular", "Vue.js", "Typescript", "Tailwind CSS"],
  },
];

const projects: Project[] = [
  {
    title: "TeleChat",
    subtitle: "ChatGPT Telegram Bot",
    description:
      "A powerful telegram bot that supports OpenAI-compatible large language model APIs. Enables users to have efficient conversations and information searches on Telegram.",
    skills: ["Python", "Telegram Bot AI", "OpenAI API", "LLM Integration", "Webhooks"],
    category: "",
    href: "#contact",
    github: "https://github.com/magister-fio/ChatGPT-Telegram-Bot",
    metric: "91% straight-through processing",
  },
  {
    title: "Bitex",
    subtitle: "A modern e-commerce platform",
    description:
      "A Full-Stack e-commerce platform desgined to give customers a fast, responsive, and intuitive shopping experience while making product, category, brand, inventory and traffic management easier for administrators.",
    skills: ["Next.js", "Prisma", "PostgreSQL", "Tailwindcss"],
    category: "",
    href: "#contact",
    github: "https://github.com/magister-fio/bitex",
    metric: "42% faster knowledge lookup",
  },
  {
    title: "LeetCode",
    subtitle: "Dynamic coding challenge platform",
    description:
      "Platform that provides a vast array of algorithmic problems for users to solve and features automatic testcase evaluation to streamline the learning process.",
    skills: ["Next.js", "Node.js", "Code Execution", "Automated Test Evaluation", "MongoDB"],
    category: "",
    href: "#contact",
    github: "https://github.com/magister-fio/LeetCode-Clone",
    metric: "3 storefronts, one workflow",
  },
  {
    title: "BootScraft",
    subtitle: "Secure solutions for growing businesses",
    description:
    "A reliable backend API designed to help businesses manage data, users, and daily operations securely and efficiently.",
    skills: ["React", "Semantic UI", "Spring Boot"],
    category: "Distributed Systems",
    href: "#contact",
    github: "https://github.com/magister-fio/spring-boot-ecommerce",
    metric: "Sub-second live updates",
  },
];

const capabilityGroups = [
  {
    title: "Product Engineering",
    description: "Accessible interfaces, secure APIs, data modelling, integrations, and systems designed for real users.",
    items: ["React / Next.js", "TypeScript", "Node.js", "Python / FastAPI", "REST / GraphQL", "PostgreSQL / Redis"],
  },
  {
    title: "Applied AI",
    description: "Useful AI features grounded in product goals, evaluation, privacy, latency, and operational cost.",
    items: ["OpenAI / Claude", "RAG", "LangChain / LangGraph", "Hugging Face", "PyTorch", "Vector Search"],
  },
  {
    title: "Technical Leadership",
    description: "Turning ambiguous ideas into clear delivery plans, architecture decisions, and measurable outcomes.",
    items: ["System Design", "Technical Discovery", "Code Review", "Performance", "Security", "Mentoring"],
  },
];

function ArrowIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M7 17 17 7M8 7h9v9" />
    </svg>
  );
}

function GitHubIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.87c-2.78.6-3.37-1.18-3.37-1.18-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.9 1.53 2.35 1.09 2.92.83.09-.65.35-1.09.64-1.34-2.22-.25-4.56-1.11-4.56-4.95 0-1.09.39-1.99 1.03-2.69-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.03A9.5 9.5 0 0 1 12 6.8a9.5 9.5 0 0 1 2.5.34c1.91-1.3 2.75-1.03 2.75-1.03.55 1.38.2 2.4.1 2.65.64.7 1.03 1.6 1.03 2.69 0 3.85-2.35 4.69-4.58 4.94.36.31.68.92.68 1.86v2.76c0 .27.18.58.69.48A10 10 0 0 0 12 2Z" />
    </svg>
  );
}

function LinkedInIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6.5 8.25H3.25V20H6.5V8.25ZM4.88 3A1.88 1.88 0 1 0 4.88 6.75 1.88 1.88 0 0 0 4.88 3ZM20.75 13.25c0-3.54-1.89-5.19-4.42-5.19-2.04 0-2.95 1.12-3.46 1.9V8.25H9.62V20h3.25v-5.82c0-1.53.29-3.01 2.19-3.01 1.87 0 1.89 1.75 1.89 3.11V20h3.25l.55-6.75Z" />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M3 5h18v14H3V5Zm1.5 1.5L12 12l7.5-5.5" />
    </svg>
  );
}

export default function Portfolio() {
  const [activeSection, setActiveSection] = useState("about");
  const mouseRef = useRef<HTMLDivElement>(null);

  const sectionIds = useMemo(() => navItems.map(String), []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActiveSection(visible.target.id);
      },
      { rootMargin: "-25% 0px -58%", threshold: [0.1, 0.25, 0.5, 0.75] },
    );

    sectionIds.forEach((id) => {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    });
    return () => observer.disconnect();
  }, [sectionIds]);

  useEffect(() => {
    const handlePointer = (event: PointerEvent) => {
      if (!mouseRef.current) return;
      mouseRef.current.style.setProperty("--mouse-x", `${event.clientX}px`);
      mouseRef.current.style.setProperty("--mouse-y", `${event.clientY}px`);
    };
    window.addEventListener("pointermove", handlePointer, { passive: true });
    return () => window.removeEventListener("pointermove", handlePointer);
  }, []);

  return (
    <div className="site-shell" ref={mouseRef}>
      <a className="skip-link" href="#about">Skip to content</a>
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />

      <header className="profile-panel">
        <div className="profile-top">
          <a className="availability" href="#contact">
            <span /> Available for selected projects
          </a>
          <h1>Juan Paolo Ramos</h1>
          <h2>Senior Full-Stack &amp; AI Engineer</h2>
          <p className="intro">
            I design and build reliable web platforms, intelligent workflows, and AI-powered products from first idea to production.
          </p>

          <nav aria-label="Page sections">
            {navItems.map((item) => (
              <a key={item} className={activeSection === item ? "active" : ""} href={`#${item}`}>
                <span className="nav-line" />
                <span>{item}</span>
              </a>
            ))}
          </nav>
        </div>

        <div className="profile-bottom">
          <div className="socials" aria-label="Social links">
            <a href="https://github.com/magister-fio" target="_blank" rel="noreferrer" aria-label="GitHub placeholder">
              <GitHubIcon />
            </a>
            <a href="https://www.linkedin.com/in/juan-paolo-ayuyao-ramos" target="_blank" rel="noreferrer" aria-label="LinkedIn placeholder">
              <LinkedInIcon />
            </a>
            <a href="mailto:juanpaolo.ramos.ph@example.com" aria-label="Email placeholder">
              <MailIcon />
            </a>
          </div>
          <p>Built with Next.js, TypeScript, and careful details.</p>
        </div>
      </header>

      <main>
        <section id="about" className="content-section hero-section">
          <p className="eyebrow">ABOUT</p>
          <div className="hero-statement">
            <p>
              I enjoy working where <strong>product thinking</strong>, <strong>software engineering</strong>, and <strong>applied AI</strong> meet.
              My focus is not adding AI for decoration—it is building useful systems that remain understandable, measurable, and dependable after launch.
            </p>
          </div>
          <div className="about-grid">
            <p>
              Over the years, I&apos;ve worked across frontend applications, backend services, databases, commerce platforms, and AI workflows. I&apos;m most effective when a problem is still unclear and needs to become a practical technical plan.
            </p>
            <p>
              Today, my work includes retrieval-augmented generation, intelligent document workflows, real-time applications, and multi-tenant SaaS systems. I care about clean interfaces, strong system boundaries, and shipping the smallest useful version first.
            </p>
          </div>
        </section>

        <section id="experience" className="content-section">
          <p className="eyebrow">EXPERIENCE</p>
          <div className="section-heading">
            <h3>Experience </h3>
          </div>
          <div className="experience-list">
            {experiences.map((experience) => (
              <article className="experience-card" key={`${experience.role}-${experience.period}`}>
                <p className="period">{experience.period}</p>
                <div>
                  <h4>{experience.role}</h4>
                  <p className="company">{experience.company}</p>
                  <p className="body-copy">{experience.description}</p>
                  <ul className="tag-list" aria-label={`${experience.role} technologies`}>
                    {experience.skills.map((skill) => <li key={skill}>{skill}</li>)}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="projects" className="content-section">
          <p className="eyebrow">SELECTED PROJECTS</p>
          <div className="section-heading">
            <h3>Products</h3>
          </div>
          <div className="project-list">
            {projects.map((project, index) => (
              <article className="project-card" key={project.title}>
                <div className={`project-visual visual-${index + 1}`} aria-hidden="true">
                  <span className="visual-label">{project.category}</span>
                  <div className="visual-window">
                    <div className="visual-bar"><i /><i /><i /></div>
                    <div className="visual-content">
                      <div className="visual-copy"><b /><b /><b /></div>
                      <div className="visual-orb" />
                    </div>
                  </div>
                </div>
                <div className="project-copy">
                  <p className="project-subtitle">{project.subtitle}</p>
                  <h4>{project.title}</h4>
                  <p>{project.description}</p>
                  {/* <p className="project-metric">{project.metric}</p> */}
                  <ul className="tag-list" aria-label={`${project.title} technologies`}>
                    {project.skills.map((skill) => <li key={skill}>{skill}</li>)}
                  </ul>
                  <div className="project-links">
                    <a href={project.github} target="_blank" rel="noreferrer">Repository <ArrowIcon /></a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* <section id="capabilities" className="content-section">
          <p className="eyebrow">CAPABILITIES</p>
          <div className="section-heading">
            <h3>From interface to intelligence.</h3>
            <p>A senior profile should show depth, but it should also make the core value easy to understand.</p>
          </div>
          <div className="capability-grid">
            {capabilityGroups.map((group, index) => (
              <article className="capability-card" key={group.title}>
                <span>0{index + 1}</span>
                <h4>{group.title}</h4>
                <p>{group.description}</p>
                <ul>
                  {group.items.map((item) => <li key={item}>{item}</li>)}
                </ul>
              </article>
            ))}
          </div>
          <div className="principles">
            <p>How I work</p>
            <div>
              <span>Start with the user problem</span>
              <span>Make trade-offs explicit</span>
              <span>Measure quality in production</span>
              <span>Leave the system easier to change</span>
            </div>
          </div>
        </section> */}

        <section id="contact" className="content-section contact-section">
          <p className="eyebrow">CONTACT</p>
          <div className="contact-card">
            <div>
              <p className="contact-kicker">Have a useful problem to solve?</p>
              <h3>Let&apos;s build something clear, reliable, and genuinely helpful.</h3>
              
            </div>
            <div className="contact-actions">
              <a className="primary-button" href="mailto:juanpaolo.ramos.ph@example.com">juanpaolo.ramos.ph@gmail.com <ArrowIcon /></a>
              <a className="secondary-button" href="https://www.linkedin.com/in/juan-paolo-ayuyao-ramos/" target="_blank" rel="noreferrer">Connect on LinkedIn</a>
            </div>
          </div>
          <footer>
            <p>© {new Date().getFullYear()} Juan Paolo Ramos</p>
            <a href="#about">Back to top ↑</a>
          </footer>
        </section>
      </main>
    </div>
  );
}
