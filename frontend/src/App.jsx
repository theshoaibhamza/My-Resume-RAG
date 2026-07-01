import { useState, useRef, useEffect, useCallback, useMemo } from 'react'
import axios from 'axios'
import {
  ArrowLeft,
  Bot,
  BriefcaseBusiness,
  Code2,
  GraduationCap,
  Mail,
  MapPin,
  Phone,
  Sparkles,
  Star,
  Trophy,
  Video,
  Wifi,
} from 'lucide-react'
import {
  Conversation,
  ConversationContent,
  ConversationEmptyState,
  ConversationScrollButton,
} from '@/components/ai-elements/conversation'
import {
  Message,
  MessageContent,
  MessageResponse,
} from '@/components/ai-elements/message'
import {
  PromptInput,
  PromptInputBody,
  PromptInputFooter,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputTools,
} from '@/components/ai-elements/prompt-input'

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'

const PROFILE = {
  name: 'Chaudhary Shoaib Hamza',
  title: 'Flutter Mobile App Developer • Backend Learner • Resume-Based RAG Profile',
  location: 'Johar Town, Lahore',
  phone: '03146631398',
  email: 'Bigbrains997@gmail.com',
  website: 'www.bigbrainss.com',
  github: 'https://github.com/theshoaibhamza',
  youtube: 'https://www.youtube.com/@BigBrainsz',
  summary:
    'Interested in software programs with strong interpersonal and analytical skills. Seeks to apply technical knowledge to company needs, work with diverse teams, and grow into leadership roles.',
  education: [
    {
      degree: 'BS Software Engineering',
      institution: 'University of Management and Technology',
      status: '8th Semester',
      duration: 'Nov 2022 - Present',
    },
  ],
  experience: [
    { role: 'Online Flutter Mobile App Development Training', org: 'Big Brains', duration: 'Aug 2024 - Oct 2024', mode: 'Online via Zoom' },
    { role: 'Onsite Flutter Mobile App Development Internship', org: 'Naqvids', duration: 'Aug 2025 - Oct 2026', mode: 'Onsite' },
    { role: 'Online Flutter Mobile App Development Training', org: 'Big Brains', duration: 'Sept 2025 - Oct 2026', mode: 'Online' },
    { role: 'Backend Development Training', org: 'Big Brians', duration: 'November 2025 - Present', mode: 'Online' },
    { role: 'Software Project Management', org: 'Remote', duration: 'January 2026 - Present', mode: 'Remote' },
    { role: 'Flutter Mobile App Developer', org: 'CodeWings', duration: 'January 2026 - Present', mode: 'Onsite' },
  ],
  skillGroups: [
    {
      title: 'Tech Skill Stack',
      items: [
        'Flutter mobile app development',
        'Flutter web development',
        'Backend development with Node.js, APIs, and Firebase',
        'DevOps and version control with Git, GitHub, and Vercel',
        'Databases: MySQL, Firestore, MongoDB',
        'WordPress web designing and deployment',
        'DNS records configuration and management',
        'Vibe coding with Gemini, ChatGPT, and Copilot',
        'Video editing with Filmora 13 and CapCut',
        'Web scraping with Selenium',
        'Digital marketing including social media marketing, email marketing, and influencer marketing',
        'Social media management for Facebook and Instagram',
        'Photo editing with Adobe Photoshop',
        'Software construction and development with C# .NET',
        'Programming problem solving and DSA in C++',
        'Machine learning modeling',
        'Data science and data mining',
        'Web scraping using Selenium',
        'Software requirement engineering',
        'Software quality testing',
        'SwiftUI iOS mobile app development',
        'FastAPI backend development',
        'Frontend web development',
        'Prompt engineering',
      ],
    },
    {
      title: 'Side Hustles Stack',
      items: [
        'Content writing, including Urdu novels',
        'Online instruction using Zoom and Google Meet',
        'Video creation for YouTube',
        'Course development for Big Brains',
        'Photography, including DSLR photography',
        'Digital marketing',
      ],
    },
    {
      title: 'Fine Art Skills Stack',
      items: ['Crafting and fine art', 'Sketching', 'Painting'],
    },
    {
      title: 'Mathematics Stack',
      items: ['Calculus', 'Linear algebra', 'Statistics and probability', 'Applied physics', 'Business models formation'],
    },
  ],
  languages: {
    programming: ['C/C++', 'Java', 'Python', 'Dart', 'JavaScript', 'C#'],
    scripting: ['Shell (Bash)', 'SQL', 'PHP'],
    communication: ['Urdu (mother language)', 'English'],
  },
  softSkills: ['Communication skills', 'Leadership', 'Problem-solving', 'Time management', 'Creativity', 'Adaptability', 'Collaboration and networking', 'Public speaking', 'Management'],
  achievements: ['Rector Award for achieving a perfect SGPA of 4.0', 'Dean Award for securing an SGPA of 3.95'],
  deployedProjects: [
    { name: 'Pak Medical Books', description: 'Web-based e-commerce bookstore built with WordPress', work: 'Managed backups, troubleshooting, and performance management over time', website: 'www.Pakmedicalbooks.com' },
    { name: 'Benz Cosmetics', description: 'Web-based e-commerce cosmetics store', work: 'Built with Dart, Flutter, Node.js backend, and MongoDB', website: 'www.Benzcosmetics.com' },
  ],
  technicalProjects: [
    'Banking Management System using C++ - final project for Programming Fundamentals in 1st semester',
    'English Grammar Game using C++ - practice project for Programming Fundamentals in 2nd semester',
    'Restaurant Management System using C++ - final project for Object-Oriented Programming in 2nd semester',
    'Library Management System using C++ - OOP practice project in 2nd semester',
    'Voting System using Java - Java Fundamentals practice project in 2nd semester',
    'Appointment Management System using C++ - OOP-based project in 2nd semester',
    'Criminal Information System using C++ - arrays-based DSA project in 3rd semester',
    'Ticket Reservation System using C++ - linked-list-based DSA project in 3rd semester',
    'Songs Playlist Project using C++ - linked-list-based DSA project in 3rd semester',
    'E-Commerce Store and Recommendation System using C++ - binary-search-tree-based DSA project in 3rd semester',
    'Event Management System using Java - Software Design and Architecture Lab project in 5th semester',
    'Big Brains E-Learning Mobile App using Flutter and Firebase - Mobile App Development final project in 5th semester',
    'Complex Computing Problem Project - Operating Systems final project in 5th semester',
    'Software Construction and Development Helicopter Game - assignment project in 6th semester',
    'Student Course Management System - SCD lab project in 6th semester',
    'Student Grade Prediction project with data mining and machine learning, plus a Flutter mobile app using Bloc and Clean Architecture, with a Flask backend deployed on Railway - 6th semester project',
    'Big Brains Mobile App using Flutter - personal project started in 5th semester and continued as final year project',
    'HJ Jewellery e-commerce store backend using Node.js and MongoDB - 7th semester Web Technologies final project',
    'SmartyFire YouTube upload automation desktop and web app using Flutter and FastAPI with OpenAI API integration for content generation - personal startup',
  ],
  nonTechnicalProjects: [
    'Child Labour Social Issue in Pakistan - English 1 final project in 1st semester',
    'Research Paper Development Project - English 2 final project in 2nd semester',
    'PEL Organization POLC Exploration Project - Management final project in 3rd semester',
    'Rape Cases and Early Marriages Social Issue in Pakistan - Sociology final project in 4th semester',
    'YouTube Channel LP Model Formulation and Solutions Project - Operation Research final project in 4th semester',
    'Automobile Industry Product Launch Project - Marketing project in 5th semester',
    'Student Attitude Towards Online Learning vs Physical Learning in Lahore, Pakistan - Business Research and Intelligence project in 6th semester',
  ],
  freeCourses: [
    'Programming Fundamentals (Python)',
    'Object-Oriented Programming (generic concepts)',
    'Data Structures and Algorithms (C++)',
    'Operation Research',
    'Statistics and Probability',
    'Flutter Mobile App Development',
    'Firebase, Firestore, and Authentication',
    'Operating Systems Theory',
    'Operating Systems Lab',
    'Computer Networks Theory',
    'Computer Networks Lab',
    'Software Design and Architecture Theory',
    'Software Design and Architecture Lab',
    'Machine Learning',
    'Backend Development using Node.js',
  ],
}

const SHORTCUTS = [
  {
    label: 'Recruiter Summary',
    prompt:
      'Based only on the resume knowledge base, write a recruiter-friendly summary of Chaudhary Shoaib Hamza covering his current role, education, strongest technical areas, and what makes him a useful candidate.',
  },
  {
    label: 'Flutter Highlights',
    prompt:
      'Based only on the resume knowledge base, list the projects and experience that best demonstrate Shoaib Hamza’s Flutter mobile and Flutter web experience.',
  },
  {
    label: 'Backend Skills',
    prompt:
      'Based only on the resume knowledge base, summarize Shoaib Hamza’s backend, database, API, and deployment skills in concise bullet points.',
  },
  {
    label: 'Current Snapshot',
    prompt:
      'Based only on the resume knowledge base, summarize Shoaib Hamza’s current education status, active roles, achievements, and the most relevant projects for a software recruiter.',
  },
]

export default function App() {
  const [messages, setMessages] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)
  const [showShortcutHome, setShowShortcutHome] = useState(true)
  const [activeHighlightId, setActiveHighlightId] = useState(null)
  const [activeSectionId, setActiveSectionId] = useState(null)
  const chatShellRef = useRef(null)
  const composerRef = useRef(null)
  const messagesEndRef = useRef(null)
  const resumeSheetRef = useRef(null)
  const detailRefs = useRef(new Map())
  const sectionRefs = useRef(new Map())

  const resumeIndex = useMemo(() => buildResumeIndex(PROFILE), [])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages.length, isLoading])

  useEffect(() => {
    const shell = chatShellRef.current
    const composer = composerRef.current
    if (!shell || !composer) return

    const updateComposerHeight = () => {
      shell.style.setProperty('--composer-height', `${composer.offsetHeight}px`)
    }

    updateComposerHeight()

    const observer = new ResizeObserver(() => {
      updateComposerHeight()
    })

    observer.observe(composer)
    window.addEventListener('resize', updateComposerHeight)

    return () => {
      observer.disconnect()
      window.removeEventListener('resize', updateComposerHeight)
    }
  }, [])

  useEffect(() => {
    if (!activeHighlightId && !activeSectionId) return

    const detailEl = activeHighlightId ? detailRefs.current.get(activeHighlightId) : null
    const sectionEl = activeSectionId ? sectionRefs.current.get(activeSectionId) : null
    const target = detailEl || sectionEl
    if (!target) return

    target.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' })
  }, [activeHighlightId, activeSectionId])

  const applyResumeFocus = useCallback((answer, sources = []) => {
    const target = findBestResumeTarget(answer, sources, resumeIndex)
    setActiveHighlightId(target?.itemId ?? null)
    setActiveSectionId(target?.sectionId ?? null)
  }, [resumeIndex])

  const sendMessage = useCallback(async (text) => {
    if (!text.trim() || isLoading) return
    setError(null)
    setShowShortcutHome(false)

    const userMsg = { role: 'user', content: text, id: Date.now() }
    setMessages((prev) => [...prev, userMsg])
    setIsLoading(true)

    try {
      const res = await axios.post(`${API_BASE}/chat`, { message: text }, {
        timeout: 60_000,
        headers: { 'Content-Type': 'application/json' },
      })

      const data = res.data ?? {}
      const content = data.response ?? data.message ?? data.answer ?? data.reply ?? data.text ?? (typeof data === 'string' ? data : '')

      if (!content?.trim()) throw new Error('EMPTY_RESPONSE')

      const assistantMsg = {
        role: 'assistant',
        content: content.trim(),
        id: Date.now(),
        sources: Array.isArray(data.sources) ? data.sources : [],
      }
      setMessages((prev) => [...prev, assistantMsg])
      applyResumeFocus(assistantMsg.content, assistantMsg.sources)
    } catch (err) {
      setError(resolveError(err))
    } finally {
      setIsLoading(false)
    }
  }, [applyResumeFocus, isLoading])

  const handleShortcut = useCallback(async (prompt) => {
    await sendMessage(prompt)
  }, [sendMessage])

  const resetToShortcuts = useCallback(() => {
    setMessages([])
    setError(null)
    setShowShortcutHome(true)
    setActiveHighlightId(null)
    setActiveSectionId(null)
  }, [])

  const bindDetailRef = useCallback((id) => (node) => {
    if (node) detailRefs.current.set(id, node)
    else detailRefs.current.delete(id)
  }, [])

  const bindSectionRef = useCallback((id) => (node) => {
    if (node) sectionRefs.current.set(id, node)
    else sectionRefs.current.delete(id)
  }, [])

  return (
    <div className="resume-app">
      <div className="resume-glow resume-glow-a" />
      <div className="resume-glow resume-glow-b" />

      <main ref={chatShellRef} className="resume-layout">
        <section ref={resumeSheetRef} className="resume-sheet">
          <div className="resume-hero">
            <div className="resume-identity">
              <p className="resume-kicker">RESUME KNOWLEDGE BASE</p>
              <h1 className="resume-name">{PROFILE.name}</h1>
              <p className="resume-title">{PROFILE.title}</p>
              <p
                ref={bindDetailRef('summary')}
                className={`resume-summary ${activeHighlightId === 'summary' ? 'resume-focus-target is-highlighted' : ''}`}
              >
                {PROFILE.summary}
              </p>
            </div>

            <div className={`resume-sidecard ${activeSectionId === 'contact' ? 'resume-section-highlighted' : ''}`}>
              <div className="sidecard-badge">
                <Sparkles size={14} />
                RAG enabled
              </div>
              <div className="contact-list">
                <ContactItem icon={MapPin} label={PROFILE.location} highlighted={activeHighlightId === 'contact-location'} refCb={bindDetailRef('contact-location')} />
                <ContactItem icon={Phone} label={PROFILE.phone} highlighted={activeHighlightId === 'contact-phone'} refCb={bindDetailRef('contact-phone')} />
                <ContactItem icon={Mail} label={PROFILE.email} highlighted={activeHighlightId === 'contact-email'} refCb={bindDetailRef('contact-email')} />
                <ContactItem icon={Code2} label={PROFILE.website} highlighted={activeHighlightId === 'contact-website'} refCb={bindDetailRef('contact-website')} />
                <ContactItem icon={Code2} label={PROFILE.github} highlighted={activeHighlightId === 'contact-github'} refCb={bindDetailRef('contact-github')} />
                <ContactItem icon={Video} label={PROFILE.youtube} highlighted={activeHighlightId === 'contact-youtube'} refCb={bindDetailRef('contact-youtube')} />
              </div>
            </div>
          </div>

          <div className="resume-grid">
            <ResumeSection icon={BriefcaseBusiness} title="Experience" sectionId="experience" bindSectionRef={bindSectionRef} activeSectionId={activeSectionId}>
              <div className="timeline-list">
                {PROFILE.experience.map((item, index) => {
                  const itemId = `experience-${index}`
                  return (
                    <article
                      key={`${item.role}-${item.duration}`}
                      ref={bindDetailRef(itemId)}
                      className={`timeline-card ${activeHighlightId === itemId ? 'resume-focus-target is-highlighted' : ''}`}
                    >
                      <div className="timeline-topline">
                        <h3>{item.role}</h3>
                        <span>{item.duration}</span>
                      </div>
                      <p className="timeline-org">{item.org}</p>
                      <p className="timeline-mode">{item.mode}</p>
                    </article>
                  )
                })}
              </div>
            </ResumeSection>

            <ResumeSection icon={GraduationCap} title="Education" sectionId="education" bindSectionRef={bindSectionRef} activeSectionId={activeSectionId}>
              {PROFILE.education.map((item, index) => {
                const itemId = `education-${index}`
                return (
                  <article key={item.degree} ref={bindDetailRef(itemId)} className={`education-card ${activeHighlightId === itemId ? 'resume-focus-target is-highlighted' : ''}`}>
                    <h3>{item.degree}</h3>
                    <p>{item.institution}</p>
                    <div className="education-meta">
                      <span>{item.status}</span>
                      <span>{item.duration}</span>
                    </div>
                  </article>
                )
              })}
            </ResumeSection>

            <ResumeSection icon={Code2} title="Skills and Domain Knowledge" sectionId="skills" bindSectionRef={bindSectionRef} activeSectionId={activeSectionId}>
              <div className="stack-groups">
                {PROFILE.skillGroups.map((group, groupIndex) => (
                  <div key={group.title} className="stack-group">
                    <h3>{group.title}</h3>
                    <div className="chip-cloud">
                      {group.items.map((item, itemIndex) => {
                        const itemId = `skills-${groupIndex}-${itemIndex}`
                        return (
                          <span key={item} ref={bindDetailRef(itemId)} className={`resume-chip ${activeHighlightId === itemId ? 'resume-focus-target is-highlighted' : ''}`}>
                            {item}
                          </span>
                        )
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </ResumeSection>

            <ResumeSection icon={Code2} title="Languages and Tools" sectionId="languages" bindSectionRef={bindSectionRef} activeSectionId={activeSectionId}>
              <div className="language-grid">
                <LanguageCard title="Programming Languages" items={PROFILE.languages.programming} prefix="prog" activeHighlightId={activeHighlightId} bindDetailRef={bindDetailRef} />
                <LanguageCard title="Scripting and Query Languages" items={PROFILE.languages.scripting} prefix="script" activeHighlightId={activeHighlightId} bindDetailRef={bindDetailRef} />
                <LanguageCard title="Communication Languages" items={PROFILE.languages.communication} prefix="comm" activeHighlightId={activeHighlightId} bindDetailRef={bindDetailRef} />
                <LanguageCard title="Soft Skills" items={PROFILE.softSkills} prefix="soft" activeHighlightId={activeHighlightId} bindDetailRef={bindDetailRef} />
              </div>
            </ResumeSection>

            <ResumeSection icon={Trophy} title="Achievements" sectionId="achievements" bindSectionRef={bindSectionRef} activeSectionId={activeSectionId}>
              <ul className="detail-list">
                {PROFILE.achievements.map((item, index) => {
                  const itemId = `achievements-${index}`
                  return <li key={item} ref={bindDetailRef(itemId)} className={activeHighlightId === itemId ? 'resume-focus-target is-highlighted' : ''}>{item}</li>
                })}
              </ul>
            </ResumeSection>

            <ResumeSection icon={BriefcaseBusiness} title="Deployed Projects" sectionId="deployed-projects" bindSectionRef={bindSectionRef} activeSectionId={activeSectionId}>
              <div className="project-grid">
                {PROFILE.deployedProjects.map((project, index) => {
                  const itemId = `deployed-${index}`
                  return (
                    <article key={project.name} ref={bindDetailRef(itemId)} className={`project-card ${activeHighlightId === itemId ? 'resume-focus-target is-highlighted' : ''}`}>
                      <div className="project-head">
                        <h3>{project.name}</h3>
                        <span>Live project</span>
                      </div>
                      <p>{project.description}</p>
                      <p>{project.work}</p>
                      <a href={`https://${project.website.replace(/^https?:\/\//, '')}`} target="_blank" rel="noreferrer">
                        {project.website}
                      </a>
                    </article>
                  )
                })}
              </div>
            </ResumeSection>

            <ResumeSection icon={Code2} title="Non-Deployed Technical Projects" sectionId="technical-projects" bindSectionRef={bindSectionRef} activeSectionId={activeSectionId}>
              <ul className="detail-list two-column">
                {PROFILE.technicalProjects.map((item, index) => {
                  const itemId = `technical-${index}`
                  return <li key={item} ref={bindDetailRef(itemId)} className={activeHighlightId === itemId ? 'resume-focus-target is-highlighted' : ''}>{item}</li>
                })}
              </ul>
            </ResumeSection>

            <ResumeSection icon={Star} title="Non-Technical Projects" sectionId="non-technical-projects" bindSectionRef={bindSectionRef} activeSectionId={activeSectionId}>
              <ul className="detail-list">
                {PROFILE.nonTechnicalProjects.map((item, index) => {
                  const itemId = `nontech-${index}`
                  return <li key={item} ref={bindDetailRef(itemId)} className={activeHighlightId === itemId ? 'resume-focus-target is-highlighted' : ''}>{item}</li>
                })}
              </ul>
            </ResumeSection>

            <ResumeSection icon={Video} title="Free YouTube Courses" sectionId="courses" bindSectionRef={bindSectionRef} activeSectionId={activeSectionId}>
              <div className="chip-cloud">
                {PROFILE.freeCourses.map((item, index) => {
                  const itemId = `courses-${index}`
                  return <span key={item} ref={bindDetailRef(itemId)} className={`resume-chip ${activeHighlightId === itemId ? 'resume-focus-target is-highlighted' : ''}`}>{item}</span>
                })}
              </div>
            </ResumeSection>
          </div>
        </section>

        <aside className="rag-panel">
          <header className="rag-header">
            <div>
              <p className="rag-kicker">RAG CHAT</p>
              <h2 className="rag-title">Ask about the resume</h2>
              <p className="rag-subtitle">This panel stays connected to the retrieval backend, so you can browse the resume and chat with it at the same time.</p>
            </div>
            <div className="rag-statuses">
              <span className="rag-status-chip">
                <Wifi size={14} />
                Knowledge base ready
              </span>
              <span className="rag-status-chip desktop-only">
                <Bot size={14} />
                Chat + retrieval
              </span>
              {!showShortcutHome && (
                <button className="rag-status-chip rag-back-button" onClick={resetToShortcuts}>
                  <ArrowLeft size={14} />
                  Back to shortcuts
                </button>
              )}
            </div>
          </header>

          <section className="rag-body">
            <Conversation className="min-h-0 flex-1">
              <ConversationContent className="rag-messages">
                {showShortcutHome && messages.length === 0 && !isLoading && (
                  <ConversationEmptyState className="min-h-full py-8">
                    <div className="chat-empty">
                      <span className="sidecard-badge">
                        <Sparkles size={14} />
                        Suggested prompts
                      </span>
                      <h3>Use the RAG assistant to explore the resume in natural language.</h3>
                      <div className="prompt-stack">
                        {SHORTCUTS.map((shortcut) => (
                          <button key={shortcut.label} className="prompt-card" onClick={() => handleShortcut(shortcut.prompt)}>
                            <span className="prompt-card-title">{shortcut.label}</span>
                            <span className="prompt-card-copy">{shortcut.prompt}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </ConversationEmptyState>
                )}

                {!showShortcutHome && messages.length > 0 && (
                  <div className="shortcut-toolbar">
                    {SHORTCUTS.map((shortcut) => (
                      <button
                        key={shortcut.label}
                        className="shortcut-chip"
                        onClick={() => handleShortcut(shortcut.prompt)}
                        disabled={isLoading}
                      >
                        {shortcut.label}
                      </button>
                    ))}
                  </div>
                )}

                {messages.map((msg) => (
                  <Message key={msg.id} from={msg.role}>
                    <MessageContent>
                      <div className={`rag-row ${msg.role === 'user' ? 'rag-row-user' : ''}`}>
                        <div className={`rag-avatar ${msg.role === 'user' ? 'rag-avatar-user' : 'rag-avatar-assistant'}`}>
                          {msg.role === 'user' ? 'You' : <Bot size={15} />}
                        </div>
                        <div className={`rag-bubble-wrap ${msg.role === 'user' ? 'rag-bubble-wrap-user' : ''}`}>
                          <div className="rag-meta">
                            <span>{msg.role === 'user' ? 'You' : 'Resume AI'}</span>
                            <span>{formatTime(msg.id)}</span>
                          </div>
                          <div className={`rag-bubble ${msg.role === 'user' ? 'rag-bubble-user' : 'rag-bubble-assistant'}`}>
                            <MessageResponse data-from={msg.role} message={msg.content} />
                          </div>
                        </div>
                      </div>
                    </MessageContent>
                  </Message>
                ))}

                {isLoading && (
                  <Message from="assistant">
                    <MessageContent>
                      <div className="rag-row">
                        <div className="rag-avatar rag-avatar-assistant">
                          <Bot size={15} />
                        </div>
                        <div className="rag-bubble-wrap">
                          <div className="rag-meta">
                            <span>Resume AI</span>
                            <span>Thinking</span>
                          </div>
                          <div className="rag-bubble rag-bubble-assistant rag-bubble-loading">
                            <span className="loading-dot" />
                            <span className="loading-dot" />
                            <span className="loading-dot" />
                          </div>
                        </div>
                      </div>
                    </MessageContent>
                  </Message>
                )}

                {error && (
                  <div className="error-banner fade-up mx-auto my-4 max-w-3xl text-sm">
                    <span>{error}</span>
                    <button className="icon-button icon-button-xs ml-auto" onClick={() => setError(null)}>✕</button>
                  </div>
                )}

                <div className="messages-bottom-spacer" />
                <div ref={messagesEndRef} className="messages-end-anchor" />
              </ConversationContent>

              <ConversationScrollButton className="border-[var(--border-soft)] bg-[var(--bg-panel-strong)] text-[var(--text-main)] backdrop-blur hover:bg-[var(--bg-panel)]" />
            </Conversation>

            <div className="composer-wrap">
              <div ref={composerRef} className="composer-shell">
                <div className="composer-topline">
                  <span className="composer-hint">Ask about projects, achievements, education, or technical stacks</span>
                  <span className="composer-hint desktop-only">Enter to send · Shift+Enter for a new line</span>
                </div>

                <PromptInput
                  onSubmit={async ({ text }) => {
                    await sendMessage(text)
                  }}
                  className="composer-input w-full rounded-[28px]"
                >
                  <PromptInputBody>
                    <PromptInputTextarea
                      className="text-main placeholder:text-faint min-h-[84px] resize-none border-0 bg-transparent px-5 py-4 text-sm leading-7 focus-visible:ring-0"
                      placeholder="Ask anything about Shoaib Hamza's resume..."
                    />
                  </PromptInputBody>

                  <PromptInputFooter className="composer-footer">
                    <PromptInputTools />
                    <PromptInputSubmit
                      className="composer-submit"
                      disabled={isLoading}
                      status={isLoading ? 'submitted' : undefined}
                    />
                  </PromptInputFooter>
                </PromptInput>
              </div>
            </div>
          </section>
        </aside>
      </main>
    </div>
  )
}

function ResumeSection({ icon: Icon, title, sectionId, bindSectionRef, activeSectionId, children }) {
  return (
    <section ref={bindSectionRef(sectionId)} className={`resume-section ${activeSectionId === sectionId ? 'resume-section-highlighted' : ''}`}>
      <div className="section-heading">
        <div className="section-icon">
          <Icon size={16} />
        </div>
        <h2>{title}</h2>
      </div>
      <div>{children}</div>
    </section>
  )
}

function ContactItem({ icon: Icon, label, highlighted, refCb }) {
  return (
    <div ref={refCb} className={`contact-item ${highlighted ? 'resume-focus-target is-highlighted' : ''}`}>
      <Icon size={14} />
      <span>{label}</span>
    </div>
  )
}

function LanguageCard({ title, items, prefix, activeHighlightId, bindDetailRef }) {
  return (
    <div className="language-card">
      <h3>{title}</h3>
      <div className="chip-cloud">
        {items.map((item, index) => {
          const itemId = `${prefix}-${index}`
          return <span key={item} ref={bindDetailRef(itemId)} className={`resume-chip ${activeHighlightId === itemId ? 'resume-focus-target is-highlighted' : ''}`}>{item}</span>
        })}
      </div>
    </div>
  )
}

function buildResumeIndex(profile) {
  const entries = []
  const push = (itemId, sectionId, text) => entries.push({ itemId, sectionId, text, normalized: normalizeText(text) })

  push('summary', 'contact', profile.summary)
  push('contact-location', 'contact', profile.location)
  push('contact-phone', 'contact', profile.phone)
  push('contact-email', 'contact', profile.email)
  push('contact-website', 'contact', profile.website)
  push('contact-github', 'contact', profile.github)
  push('contact-youtube', 'contact', profile.youtube)

  profile.experience.forEach((item, index) => push(`experience-${index}`, 'experience', `${item.role} ${item.org} ${item.duration} ${item.mode}`))
  profile.education.forEach((item, index) => push(`education-${index}`, 'education', `${item.degree} ${item.institution} ${item.status} ${item.duration}`))
  profile.skillGroups.forEach((group, groupIndex) => group.items.forEach((item, itemIndex) => push(`skills-${groupIndex}-${itemIndex}`, 'skills', `${group.title} ${item}`)))
  profile.languages.programming.forEach((item, index) => push(`prog-${index}`, 'languages', item))
  profile.languages.scripting.forEach((item, index) => push(`script-${index}`, 'languages', item))
  profile.languages.communication.forEach((item, index) => push(`comm-${index}`, 'languages', item))
  profile.softSkills.forEach((item, index) => push(`soft-${index}`, 'languages', item))
  profile.achievements.forEach((item, index) => push(`achievements-${index}`, 'achievements', item))
  profile.deployedProjects.forEach((item, index) => push(`deployed-${index}`, 'deployed-projects', `${item.name} ${item.description} ${item.work} ${item.website}`))
  profile.technicalProjects.forEach((item, index) => push(`technical-${index}`, 'technical-projects', item))
  profile.nonTechnicalProjects.forEach((item, index) => push(`nontech-${index}`, 'non-technical-projects', item))
  profile.freeCourses.forEach((item, index) => push(`courses-${index}`, 'courses', item))

  return entries
}

function findBestResumeTarget(answer, sources, resumeIndex) {
  const sourceText = sources.map((source) => source.excerpt || '').join(' ')
  const queryText = `${answer || ''} ${sourceText}`.trim()
  const normalizedQuery = normalizeText(queryText)
  const queryTokens = new Set(normalizedQuery.split(' ').filter((token) => token.length > 2))

  let best = null

  for (const entry of resumeIndex) {
    let score = 0
    const entryTokens = entry.normalized.split(' ').filter((token) => token.length > 2)
    for (const token of entryTokens) {
      if (queryTokens.has(token)) score += token.length > 7 ? 3 : 2
    }

    if (normalizedQuery.includes(entry.normalized)) score += 20
    if (entry.normalized.includes(normalizedQuery) && normalizedQuery.length > 12) score += 12

    if (!best || score > best.score) best = { ...entry, score }
  }

  if (!best || best.score < 4) {
    return { sectionId: inferSectionFromText(normalizedQuery) || 'contact', itemId: null }
  }

  return { sectionId: best.sectionId, itemId: best.itemId }
}

function inferSectionFromText(text) {
  if (/(flutter|backend|firebase|mongodb|mysql|fastapi|api|vercel|node)/.test(text)) return 'skills'
  if (/(degree|semester|umt|education|study)/.test(text)) return 'education'
  if (/(award|achievement|sgpa|rector|dean)/.test(text)) return 'achievements'
  if (/(project|app|store|startup|system)/.test(text)) return 'technical-projects'
  if (/(experience|role|internship|training|codewings|naqvids)/.test(text)) return 'experience'
  return null
}

function normalizeText(value) {
  return (value || '')
    .toLowerCase()
    .replace(/https?:\/\/\S+/g, ' ')
    .replace(/[^a-z0-9#+.\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function formatTime(ts) {
  return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

function resolveError(err) {
  if (err.message === 'EMPTY_RESPONSE') return 'The server returned an empty response. Please try again.'
  if (!navigator.onLine) return 'You appear to be offline. Check your network connection.'
  if (err.code === 'ECONNABORTED' || err.message?.toLowerCase().includes('timeout')) return 'The request timed out. Please try again.'
  if (err.code === 'ERR_NETWORK' || !err.response) return `Cannot reach the API server at ${API_BASE}.`
  const status = err.response?.status
  const detail = err.response?.data?.detail ?? err.response?.data?.message
  if (status >= 500) return detail ? `Server error (${status}): ${detail}` : `Server error (${status}).`
  if (status === 404) return 'Endpoint not found (404).'
  if (status === 422) return 'Invalid request format (422).'
  if (status === 429) return 'Too many requests. Please wait and try again.'
  return detail ?? err.message ?? 'An unexpected error occurred.'
}
