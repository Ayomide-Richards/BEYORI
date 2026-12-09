import React from 'react';
import { BookOpen, Lightbulb } from 'lucide-react';
import { Badge } from '../../design-system';
import type { PlayerLessonItem } from '../../data/courseContent';

export interface ReadingLessonViewProps {
  lesson: PlayerLessonItem;
}

export const ReadingLessonView: React.FC<ReadingLessonViewProps> = ({ lesson }) => {
  const reading = lesson.reading!;

  return (
    <article className="reading-article">
      <div className="by-cluster" style={{ justifyContent: 'space-between' }}>
        <Badge variant="sage" icon={<BookOpen size={13} strokeWidth={1.75} />}>
          Structured Reading
        </Badge>
        <span className="by-type-caption by-text-muted">
          Estimated reading time: {reading.readingTime}
        </span>
      </div>

      <p className="by-type-body-lg" style={{ margin: 0, maxWidth: '68ch' }}>
        {reading.intro}
      </p>

      {reading.sections.map((section) => (
        <section
          key={section.heading}
          className="by-stack"
          style={{ ['--by-stack-gap' as string]: '12px', maxWidth: '68ch' }}
        >
          <h2 className="by-type-h3">{section.heading}</h2>
          {section.paragraphs.map((p) => (
            <p key={p} className="by-type-body" style={{ margin: 0 }}>
              {p}
            </p>
          ))}
          {section.bullets && (
            <ul
              style={{
                margin: 0,
                paddingLeft: '20px',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
              }}
            >
              {section.bullets.map((b) => (
                <li key={b} className="by-type-body">
                  {b}
                </li>
              ))}
            </ul>
          )}
        </section>
      ))}

      <aside className="reading-key-concept">
        <div className="by-cluster" style={{ marginBottom: 6 }}>
          <Lightbulb size={17} strokeWidth={1.75} aria-hidden="true" />
          <strong className="by-type-h4">{reading.keyConcept.title}</strong>
        </div>
        <p className="by-type-small" style={{ margin: 0, maxWidth: '66ch' }}>
          {reading.keyConcept.body}
        </p>
      </aside>
    </article>
  );
};
