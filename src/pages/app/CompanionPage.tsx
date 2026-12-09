import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  RotateCcw,
  Send,
  Sparkles,
} from 'lucide-react';
import {
  Button,
  ErrorState,
  Input,
} from '../../design-system';
import { useLearning } from '../../context/LearningContext';
import {
  COMPANION_SUGGESTED_PROMPTS,
  generateCompanionReply,
} from '../../utils/companionEngine';
import type { CompanionResponse } from '../../utils/companionEngine';
import {
  CompanionCourseCard,
  CompanionPathCard,
} from '../../components/CompanionRecommendationCards';
import { useRouter } from '../../router/Router';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  response?: CompanionResponse;
}

export const CompanionPage: React.FC = () => {
  const { navigate } = useRouter();
  const {
    profile,
    learnerName,
    onboarding,
    courseEnrolments,
    pathEnrolments,
    certificates,
  } = useLearning();

  const rawName = (profile?.firstName || learnerName || '').trim();
  const firstName = rawName ? rawName.split(/\s+/)[0] : 'there';

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorPrompt, setErrorPrompt] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const replyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (replyTimerRef.current !== null) {
        window.clearTimeout(replyTimerRef.current);
      }
    };
  }, []);

  const hasConversation = messages.length > 0 || loading || Boolean(errorPrompt);

  const groupedPrompts = useMemo(() => {
    return {
      discover: COMPANION_SUGGESTED_PROMPTS.filter((p) => p.category === 'Discover'),
      understand: COMPANION_SUGGESTED_PROMPTS.filter((p) => p.category === 'Understand'),
      progress: COMPANION_SUGGESTED_PROMPTS.filter((p) => p.category === 'Progress'),
    };
  }, []);

  useEffect(() => {
    window.requestAnimationFrame(() => {
      if (!scrollRef.current) return;
      if (hasConversation) {
        scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
      } else {
        scrollRef.current.scrollTop = 0;
      }
    });
  }, [messages, loading, errorPrompt, hasConversation]);

  const sendPrompt = (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = {
      id: `u_${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setErrorPrompt(null);
    setLoading(true);

    if (replyTimerRef.current !== null) {
      window.clearTimeout(replyTimerRef.current);
    }

    replyTimerRef.current = window.setTimeout(() => {
      replyTimerRef.current = null;
      try {
        const reply = generateCompanionReply(trimmed, {
          learnerFirstName: firstName,
          onboarding,
          courseEnrolments,
          pathEnrolments,
          certificates,
        });
        setMessages((prev) => [
          ...prev,
          {
            id: `a_${Date.now()}`,
            role: 'assistant',
            text: reply.text,
            response: reply,
          },
        ]);
      } catch {
        setErrorPrompt(trimmed);
      } finally {
        setLoading(false);
      }
    }, 320);
  };

  const handleClear = () => {
    if (replyTimerRef.current !== null) {
      window.clearTimeout(replyTimerRef.current);
      replyTimerRef.current = null;
    }
    setMessages([]);
    setErrorPrompt(null);
    setLoading(false);
    setInput('');
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    sendPrompt(input);
  };

  return (
    <div className="by-stack" style={{ ['--by-stack-gap' as string]: '20px' }}>
      {/* Page Introduction */}
      <div className="by-stack" style={{ ['--by-stack-gap' as string]: '6px' }}>
        <h2 className="by-type-h1">AI Learning Companion</h2>
        <p className="by-type-body by-text-muted" style={{ margin: 0, maxWidth: '66ch' }}>
          Discover matching courses and learning paths, clarify how BEYORI works, and check your
          live enrolment progress.
        </p>
      </div>

      {/* Full-Width Conversation-First Interface */}
      <section className="companion-chat-shell" aria-label="AI Learning Companion conversation">
        {hasConversation && (
          <div className="companion-toolbar">
            <span className="companion-toolbar__identity">
              <span className="companion-toolbar__dot" aria-hidden="true" />
              <span>Conversation</span>
            </span>

            <Button
              variant="ghost"
              size="sm"
              leftIcon={<RotateCcw size={14} strokeWidth={1.75} />}
              onClick={handleClear}
            >
              Clear
            </Button>
          </div>
        )}

        <div ref={scrollRef} className="companion-messages" aria-live="polite">
          {!hasConversation ? (
            /* Initial Welcome State */
            <div className="companion-welcome">
              <div className="companion-welcome__intro">
                <span className="companion-welcome__icon" aria-hidden="true">
                  <Sparkles size={19} strokeWidth={1.75} />
                </span>
                <h3 className="by-type-h2 companion-welcome__greeting">
                  Hello {firstName}, how can I help you make progress today?
                </h3>
                <p className="by-type-body by-text-muted" style={{ margin: 0 }}>
                  Discover courses, explore learning paths, understand how BEYORI works, or check
                  your learning progress.
                </p>
              </div>

              <div className="companion-prompts-section">
                <span className="by-type-eyebrow by-text-muted">Try asking</span>

                <div className="companion-prompt-groups">
                  {/* Discover Group (3 prompts) */}
                  <div className="companion-prompt-group">
                    <span className="companion-prompt-group__label">Discover</span>
                    <div className="companion-prompts-row companion-prompts-row--three">
                      {groupedPrompts.discover.map((item) => (
                        <button
                          key={item.prompt}
                          type="button"
                          className="companion-prompt-card"
                          onClick={() => sendPrompt(item.prompt)}
                        >
                          <span className="companion-prompt-card__text">{item.prompt}</span>
                          <span className="companion-prompt-card__icon" aria-hidden="true">
                            <ArrowUpRight size={15} strokeWidth={1.75} />
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Understand (2 prompts) + Progress (1 prompt) balanced row */}
                  <div className="companion-prompt-split">
                    <div className="companion-prompt-group">
                      <span className="companion-prompt-group__label">Understand</span>
                      <div className="companion-prompts-row companion-prompts-row--two">
                        {groupedPrompts.understand.map((item) => (
                          <button
                            key={item.prompt}
                            type="button"
                            className="companion-prompt-card"
                            onClick={() => sendPrompt(item.prompt)}
                          >
                            <span className="companion-prompt-card__text">{item.prompt}</span>
                            <span className="companion-prompt-card__icon" aria-hidden="true">
                              <ArrowUpRight size={15} strokeWidth={1.75} />
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="companion-prompt-group">
                      <span className="companion-prompt-group__label">Progress</span>
                      <div className="companion-prompts-row companion-prompts-row--one">
                        {groupedPrompts.progress.map((item) => (
                          <button
                            key={item.prompt}
                            type="button"
                            className="companion-prompt-card"
                            onClick={() => sendPrompt(item.prompt)}
                          >
                            <span className="companion-prompt-card__text">{item.prompt}</span>
                            <span className="companion-prompt-card__icon" aria-hidden="true">
                              <ArrowUpRight size={15} strokeWidth={1.75} />
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* Active Conversation Thread */
            <div className="companion-thread">
              {messages.map((msg) => {
                if (msg.role === 'user') {
                  return (
                    <div key={msg.id} className="companion-turn companion-turn--user">
                      <div className="companion-bubble companion-bubble--user">
                        <p style={{ margin: 0 }}>{msg.text}</p>
                      </div>
                    </div>
                  );
                }

                const courses = msg.response?.recommendedCourses ?? [];
                const paths = msg.response?.recommendedPaths ?? [];
                const quickLinks = msg.response?.quickLinks ?? [];
                const followUpPrompts = msg.response?.followUpPrompts ?? [];
                const hasFollowUps = quickLinks.length > 0 || followUpPrompts.length > 0;

                return (
                  <div key={msg.id} className="companion-turn companion-turn--assistant">
                    {/* A. Conversational Assistant Introduction */}
                    <div className="companion-bubble companion-bubble--assistant">
                      <p style={{ margin: 0 }}>{msg.text}</p>

                      {msg.response?.bullets && msg.response.bullets.length > 0 && (
                        <ul className="companion-bubble__list">
                          {msg.response.bullets.map((bullet) => (
                            <li key={bullet}>{bullet}</li>
                          ))}
                        </ul>
                      )}
                    </div>

                    {/* B. Recommended Courses Section */}
                    {courses.length > 0 && (
                      <div className="companion-rec-section">
                        <span className="companion-rec-section__label">
                          {msg.response?.coursesHeading || 'Recommended courses'}
                        </span>
                        <div
                          className={`companion-rec-grid ${
                            courses.length === 1 ? 'companion-rec-grid--single' : ''
                          }`}
                        >
                          {courses.map((course) => (
                            <CompanionCourseCard key={course.slug} course={course} />
                          ))}
                        </div>
                      </div>
                    )}

                    {/* C. Suggested Learning Paths Section */}
                    {paths.length > 0 && (
                      <div className="companion-rec-section">
                        <span className="companion-rec-section__label">
                          {msg.response?.pathsHeading || 'Suggested learning paths'}
                        </span>
                        <div
                          className={`companion-rec-grid ${
                            paths.length === 1 ? 'companion-rec-grid--single' : ''
                          }`}
                        >
                          {paths.map((path) => (
                            <CompanionPathCard key={path.slug} path={path} />
                          ))}
                        </div>
                      </div>
                    )}

                    {/* D. Follow-up Actions */}
                    {hasFollowUps && (
                      <div className="companion-followups" role="group" aria-label="Next steps">
                        {quickLinks.map((ql) => (
                          <button
                            key={ql.to}
                            type="button"
                            className="companion-followup-btn companion-followup-btn--nav"
                            onClick={() => navigate(ql.to)}
                          >
                            <span>{ql.label}</span>
                            <ArrowUpRight size={14} strokeWidth={1.75} aria-hidden="true" />
                          </button>
                        ))}
                        {followUpPrompts.map((prompt) => (
                          <button
                            key={prompt}
                            type="button"
                            className="companion-followup-btn companion-followup-btn--prompt"
                            onClick={() => sendPrompt(prompt)}
                            disabled={loading}
                          >
                            <Sparkles size={13} strokeWidth={1.75} aria-hidden="true" />
                            <span>{prompt}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}

              {loading && (
                <div className="companion-turn companion-turn--assistant">
                  <div className="companion-bubble companion-bubble--assistant">
                    Finding relevant courses and checking your learning records…
                  </div>
                </div>
              )}

              {errorPrompt && (
                <ErrorState
                  title="Could not generate a response"
                  description="Something went wrong while preparing your reply."
                  onRetry={() => sendPrompt(errorPrompt)}
                />
              )}
            </div>
          )}
        </div>

        {/* Anchored Bottom Message Composer */}
        <form onSubmit={handleSubmit} className="companion-composer">
          <div className="companion-composer__inner">
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <Input
                        value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about courses, learning paths, certificates, or your progress…"
                aria-label="Ask the AI Learning Companion"
              />
            </div>
            <Button
              type="submit"
              variant="primary"
              loading={loading}
              leftIcon={<Send size={15} strokeWidth={1.75} />}
            >
              Send
            </Button>
          </div>
        </form>
      </section>
    </div>
  );
};
