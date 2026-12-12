import React, { useState } from 'react';
import { ArrowUp, Check, Copy, ExternalLink, Mail, Send } from 'lucide-react';
import { AGENT_PROFILES } from '../agents/choreography';
import { createInitialComponentState } from '../agents/constructionState';
import type { OrchestratorUIState } from '../agents/useAgentOrchestrator';
import { PORTFOLIO_DATA } from '../data/portfolio';
import { ComponentShell } from './ComponentBuilder';

interface ContactProps {
  uiState: OrchestratorUIState;
}

export const Contact: React.FC<ContactProps> = ({ uiState }) => {
  const [name, setName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [message, setMessage] = useState('');
  const [formFeedback, setFormFeedback] = useState<{ type: 'error' | 'success'; text: string } | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [channelNotice, setChannelNotice] = useState<string | null>(null);

  const contactState =
    uiState.componentStates.get('contact-panel') ?? createInitialComponentState('contact-panel');
  const contactStyle = uiState.stylingStates.get('contact-panel');
  const contactSelection = uiState.selectionBoxes.get('contact-panel');

  const footerState =
    uiState.componentStates.get('footer-wordmark') ?? createInitialComponentState('footer-wordmark');
  const footerStyle = uiState.stylingStates.get('footer-wordmark');
  const footerSelection = uiState.selectionBoxes.get('footer-wordmark');

  const titleTyping = uiState.fieldTyping.get('contact-panel:title');
  const descTyping = uiState.fieldTyping.get('contact-panel:description');
  const wordmarkTyping = uiState.fieldTyping.get('footer-wordmark:title');

  const hasEmail = Boolean(PORTFOLIO_DATA.contact.email.trim());

  const handleCopyEmail = async () => {
    if (!hasEmail) {
      setChannelNotice('Email address is configurable in src/data/portfolio.ts.');
      return;
    }
    try {
      await navigator.clipboard.writeText(PORTFOLIO_DATA.contact.email);
      setCopiedEmail(true);
      setChannelNotice(null);
      setTimeout(() => setCopiedEmail(false), 2200);
    } catch {
      setChannelNotice(`Contact email: ${PORTFOLIO_DATA.contact.email}`);
    }
  };

  const handleSocialClick = (url: string, label: string) => {
    if (url.trim()) {
      window.open(url, '_blank', 'noopener,noreferrer');
      setChannelNotice(null);
    } else {
      setChannelNotice(`${label} URL is not configured yet. Update src/data/portfolio.ts to enable this link.`);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedEmail = senderEmail.trim();
    const trimmedMsg = message.trim();

    if (!trimmedName || !trimmedEmail || !trimmedMsg) {
      setFormFeedback({
        type: 'error',
        text: 'Please fill in your name, email address, and project message before sending.',
      });
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setFormFeedback({
        type: 'error',
        text: 'Please enter a valid email address.',
      });
      return;
    }

    if (hasEmail) {
      const subject = encodeURIComponent(`Portfolio Inquiry from ${trimmedName}`);
      const body = encodeURIComponent(`From: ${trimmedName} (${trimmedEmail})\n\n${trimmedMsg}`);
      window.location.href = `mailto:${PORTFOLIO_DATA.contact.email}?subject=${subject}&body=${body}`;
      setFormFeedback({
        type: 'success',
        text: 'Opening your email client with the drafted message.',
      });
    } else {
      setFormFeedback({
        type: 'success',
        text: `Message draft validated for ${trimmedName}. Set contact.email in src/data/portfolio.ts to route directly to your inbox.`,
      });
    }
    setName('');
    setSenderEmail('');
    setMessage('');
  };

  return (
    <footer id="contact" className="scroll-mt-20 bg-[#050505] pt-20 sm:pt-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <ComponentShell
          targetId="contact-panel"
          componentState={contactState}
          stylingState={contactStyle}
          selectionBox={contactSelection}
          isComplete={uiState.isComplete}
          emptyMinHeightClass="min-h-[420px]"
          className="p-2"
        >
          {({ canType, canStyle, canBuildComponents, isApproved, styleProgress }) => {
            const visibleLines = (
              isApproved
                ? PORTFOLIO_DATA.contact.headlineLines.join('\n')
                : (titleTyping?.visibleText ?? '')
            ).split('\n');
            const activeIdx = Math.max(0, visibleLines.length - 1);

            return (
              <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12">
                <div className="lg:col-span-7">
                  <div className="font-mono text-xs uppercase tracking-[0.2em] text-zinc-500">
                    {canType ? '06. Contact' : '06 · CONTACT PANEL'}
                  </div>

                  {!canType ? (
                    <div className="mt-4 space-y-4" aria-hidden="true">
                      <div className="h-14 w-3/4 border border-dashed border-zinc-800" />
                      <div className="h-14 w-2/3 border border-dashed border-zinc-800" />
                      <div className="h-56 w-full border border-dashed border-zinc-800/80" />
                    </div>
                  ) : (
                    <>
                      <h2
                        aria-label={PORTFOLIO_DATA.contact.headlineLines.join(' ')}
                        className="mt-3 font-display text-6xl font-extrabold uppercase leading-[0.88] tracking-tight sm:text-7xl"
                        style={{ textWrap: 'balance' }}
                      >
                        {PORTFOLIO_DATA.contact.headlineLines.map((line, idx) => (
                          <span key={line} className="relative block">
                            <span aria-hidden="true" className="invisible select-none">
                              {line}
                            </span>
                            <span
                              className={`absolute inset-0 ${
                                idx === 2 && (isApproved || (canStyle && styleProgress > 0.35))
                                  ? 'text-red-500'
                                  : canStyle || isApproved
                                    ? 'text-white'
                                    : 'text-zinc-200'
                              }`}
                            >
                              {visibleLines[idx] ?? ''}
                              {!isApproved && titleTyping?.caretVisible && idx === activeIdx && (
                                <span
                                  data-typing-caret-target="contact-panel:title"
                                  aria-hidden="true"
                                  className="ml-0.5 inline-block h-[0.82em] w-[3px] bg-purple-400 align-baseline"
                                />
                              )}
                            </span>
                          </span>
                        ))}
                      </h2>

                      <p className="mt-5 min-h-[2.75rem] max-w-xl text-base leading-relaxed text-zinc-400">
                        {isApproved
                          ? PORTFOLIO_DATA.contact.description
                          : (descTyping?.visibleText ?? '')}
                        {!isApproved && descTyping?.caretVisible && (
                          <span
                            data-typing-caret-target="contact-panel:description"
                            aria-hidden="true"
                            className="ml-0.5 inline-block h-[0.9em] w-[2px] bg-purple-400 align-baseline"
                          />
                        )}
                      </p>

                      {canBuildComponents || isApproved ? (
                        <>
                          <div className="mt-6 flex flex-wrap gap-3">
                            <button
                              type="button"
                              onClick={handleCopyEmail}
                              className="inline-flex h-11 items-center gap-2 border border-zinc-700 bg-zinc-900/70 px-4 text-xs font-semibold uppercase tracking-wider text-zinc-100 transition-colors hover:border-orange-500 whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              {copiedEmail ? (
                                <Check className="h-3.5 w-3.5 text-emerald-400" />
                              ) : hasEmail ? (
                                <Copy className="h-3.5 w-3.5 text-orange-400" />
                              ) : (
                                <Mail className="h-3.5 w-3.5 text-orange-400" />
                              )}
                              <span>
                                {copiedEmail
                                  ? 'Email Copied'
                                  : hasEmail
                                    ? PORTFOLIO_DATA.contact.email
                                    : 'Configure Email'}
                              </span>
                            </button>

                            <button
                              type="button"
                              onClick={() => handleSocialClick(PORTFOLIO_DATA.contact.githubUrl, 'GitHub')}
                              className="inline-flex h-11 items-center gap-2 border border-zinc-800 bg-[#0A0A0D] px-4 text-xs font-semibold uppercase tracking-wider text-zinc-300 transition-colors hover:border-zinc-600 hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              <span>GitHub</span>
                              <ExternalLink className="h-3.5 w-3.5" />
                            </button>

                            <button
                              type="button"
                              onClick={() => handleSocialClick(PORTFOLIO_DATA.contact.linkedinUrl, 'LinkedIn')}
                              className="inline-flex h-11 items-center gap-2 border border-zinc-800 bg-[#0A0A0D] px-4 text-xs font-semibold uppercase tracking-wider text-zinc-300 transition-colors hover:border-zinc-600 hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              <span>LinkedIn</span>
                              <ExternalLink className="h-3.5 w-3.5" />
                            </button>

                            <button
                              type="button"
                              onClick={() => handleSocialClick(PORTFOLIO_DATA.contact.xUrl, 'Social profile')}
                              className="inline-flex h-11 items-center gap-2 border border-zinc-800 bg-[#0A0A0D] px-4 text-xs font-semibold uppercase tracking-wider text-zinc-300 transition-colors hover:border-zinc-600 hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              <span>X / Social</span>
                              <ExternalLink className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          {channelNotice && (
                            <p className="mt-3 border border-zinc-800 bg-zinc-900/70 px-3 py-2 font-mono text-xs text-zinc-300">
                              {channelNotice}
                            </p>
                          )}

                          <form
                            onSubmit={handleSubmit}
                            noValidate
                            className="mt-8 space-y-4 border border-zinc-800/90 bg-[#09090C] p-6"
                          >
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                              <div>
                                <label htmlFor="contact-name" className="block font-mono text-xs text-zinc-400">
                                  Your Name
                                </label>
                                <input
                                  id="contact-name"
                                  type="text"
                                  value={name}
                                  onChange={(e) => setName(e.target.value)}
                                  placeholder="Alex Rivera"
                                  className="mt-1.5 h-10 w-full border border-zinc-800 bg-[#050507] px-3 text-sm text-white placeholder:text-zinc-600 focus:border-orange-500 focus:outline-none"
                                />
                              </div>
                              <div>
                                <label htmlFor="contact-email" className="block font-mono text-xs text-zinc-400">
                                  Email Address
                                </label>
                                <input
                                  id="contact-email"
                                  type="email"
                                  value={senderEmail}
                                  onChange={(e) => setSenderEmail(e.target.value)}
                                  placeholder="alex@example.com"
                                  className="mt-1.5 h-10 w-full border border-zinc-800 bg-[#050507] px-3 text-sm text-white placeholder:text-zinc-600 focus:border-orange-500 focus:outline-none"
                                />
                              </div>
                            </div>

                            <div>
                              <label htmlFor="contact-message" className="block font-mono text-xs text-zinc-400">
                                Project Idea or Message
                              </label>
                              <textarea
                                id="contact-message"
                                rows={3}
                                value={message}
                                onChange={(e) => setMessage(e.target.value)}
                                placeholder="Tell me what we should build..."
                                className="mt-1.5 w-full border border-zinc-800 bg-[#050507] p-3 text-sm text-white placeholder:text-zinc-600 focus:border-orange-500 focus:outline-none"
                              />
                            </div>

                            {formFeedback && (
                              <p
                                role="status"
                                className={`font-mono text-xs ${
                                  formFeedback.type === 'error' ? 'text-red-400' : 'text-emerald-400'
                                }`}
                              >
                                {formFeedback.text}
                              </p>
                            )}

                            <button
                              type="submit"
                              className="inline-flex h-11 items-center gap-2 bg-gradient-to-r from-red-600 to-orange-500 px-6 text-xs font-bold uppercase tracking-wider text-white transition-opacity hover:opacity-90 cursor-pointer"
                            >
                              <Send className="h-3.5 w-3.5" />
                              <span>Send Message</span>
                            </button>
                          </form>
                        </>
                      ) : (
                        <div className="mt-8 h-52 border border-dashed border-zinc-800/80" aria-hidden="true" />
                      )}
                    </>
                  )}
                </div>

                {/* Right: Multi-track Agent Orbit Focal Composition */}
                <div className="lg:col-span-5">
                  <div
                    data-agent-target="contact-orbit"
                    className={`flex flex-col items-center justify-center border p-8 transition-colors duration-300 ${
                      canBuildComponents || isApproved
                        ? 'border-zinc-800/90 bg-[#08080A]'
                        : 'border-dashed border-zinc-800/80 bg-transparent'
                    }`}
                  >
                    {canBuildComponents || isApproved ? (
                      <>
                        <svg viewBox="0 0 280 280" className="h-60 w-60" aria-hidden="true">
                          <circle cx="140" cy="140" r="112" fill="none" stroke="#1F1F25" strokeWidth="1" />
                          <circle
                            cx="140"
                            cy="140"
                            r="86"
                            fill="none"
                            stroke="#27272A"
                            strokeWidth="1"
                            strokeDasharray="4 4"
                          />
                          <circle cx="140" cy="140" r="58" fill="none" stroke="#1F1F25" strokeWidth="1" />
                          <circle cx="140" cy="140" r="14" fill="#EF4444" fillOpacity="0.24" />
                          <circle cx="140" cy="140" r="4" fill="#EF4444" />

                          {AGENT_PROFILES.map((agent, idx) => {
                            const angle = (idx / AGENT_PROFILES.length) * Math.PI * 2 - Math.PI / 2;
                            const radius = 58 + agent.orbitTrackIndex * 27;
                            const cx = 140 + Math.cos(angle) * radius;
                            const cy = 140 + Math.sin(angle) * radius;
                            return (
                              <g key={agent.id} transform={`translate(${cx}, ${cy})`}>
                                <circle cx="0" cy="0" r="6" fill={agent.color} fillOpacity="0.16" />
                                <circle cx="0" cy="0" r="2.5" fill={agent.color} fillOpacity="0.7" />
                              </g>
                            );
                          })}
                        </svg>
                        <p className="mt-4 text-center font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-400">
                          {PORTFOLIO_DATA.contact.orbitCaption}
                        </p>
                      </>
                    ) : (
                      <div className="flex h-64 items-center justify-center font-mono text-[10px] uppercase tracking-widest text-zinc-700">
                        ORBITAL DOCK REGION
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          }}
        </ComponentShell>

        {/* Full-Width Signature Wordmark */}
        <ComponentShell
          targetId="footer-wordmark"
          componentState={footerState}
          stylingState={footerStyle}
          selectionBox={footerSelection}
          isComplete={uiState.isComplete}
          emptyMinHeightClass="min-h-[160px]"
          className="mt-16 border-t border-zinc-900 pt-10"
        >
          {({ canType, canBuildComponents, isApproved }) => (
            <>
              <div className="overflow-hidden text-center">
                {canType ? (
                  <div className="wordmark-outline select-none font-display text-[15vw] font-extrabold uppercase leading-[0.82] tracking-tight sm:text-[13vw] lg:text-[9.5rem]">
                    {isApproved
                      ? PORTFOLIO_DATA.owner.name
                      : (wordmarkTyping?.visibleText ?? '')}
                    {!isApproved && wordmarkTyping?.caretVisible && (
                      <span
                        data-typing-caret-target="footer-wordmark:title"
                        aria-hidden="true"
                        className="ml-1 inline-block h-[0.75em] w-[4px] bg-purple-400 align-baseline"
                      />
                    )}
                  </div>
                ) : (
                  <div className="mx-auto h-24 w-4/5 border border-dashed border-zinc-800/80" aria-hidden="true" />
                )}
              </div>

              {(canBuildComponents || isApproved) && (
                <div className="mt-6 flex flex-col items-center justify-between gap-4 border-t border-zinc-900 py-6 text-xs text-zinc-500 sm:flex-row">
                  <div>
                    <span>{PORTFOLIO_DATA.owner.name}</span>
                    <span aria-hidden="true" className="mx-2">·</span>
                    <span>{PORTFOLIO_DATA.owner.location}</span>
                    <span aria-hidden="true" className="mx-2">·</span>
                    <span>Static GitHub Pages Build</span>
                  </div>

                  <a
                    href="#top"
                    className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-zinc-400 transition-colors hover:text-white"
                  >
                    <span>Back to top</span>
                    <ArrowUp className="h-3.5 w-3.5" />
                  </a>
                </div>
              )}
            </>
          )}
        </ComponentShell>
      </div>
    </footer>
  );
};
