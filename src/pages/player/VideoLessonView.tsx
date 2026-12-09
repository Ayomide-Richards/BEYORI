import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Maximize2,
  Pause,
  Play,
  Subtitles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { Badge, Button, Card, CardBody } from '../../design-system';
import type { CourseItem } from '../../data/catalog';
import type { PlayerLessonItem } from '../../data/courseContent';

function formatClock(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export interface VideoLessonViewProps {
  course: CourseItem;
  lesson: PlayerLessonItem;
}

export const VideoLessonView: React.FC<VideoLessonViewProps> = ({ course, lesson }) => {
  const video = lesson.video!;
  const stageRef = useRef<HTMLDivElement>(null);

  const [playing, setPlaying] = useState(false);
  const [currentSec, setCurrentSec] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [volume, setVolume] = useState(80);
  const [muted, setMuted] = useState(false);
  const [captionsOn, setCaptionsOn] = useState(true);
  const [showTranscript, setShowTranscript] = useState(false);

  useEffect(() => {
    setPlaying(false);
    setCurrentSec(0);
  }, [lesson.id]);

  useEffect(() => {
    if (!playing) return;
    const interval = window.setInterval(() => {
      setCurrentSec((prev) => {
        const next = prev + speed;
        if (next >= video.durationSeconds) {
          setPlaying(false);
          return video.durationSeconds;
        }
        return next;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [playing, speed, video.durationSeconds]);

  const activeChapter =
    [...video.chapters].reverse().find((ch) => currentSec >= ch.timeSec) ?? video.chapters[0];

  const transcriptIdx = Math.min(
    video.transcript.length - 1,
    Math.floor((currentSec / Math.max(1, video.durationSeconds)) * video.transcript.length)
  );
  const activeCaption = video.transcript[transcriptIdx];

  const handleFullscreen = () => {
    const el = stageRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else if (el.requestFullscreen) {
      el.requestFullscreen().catch(() => {});
    }
  };

  return (
    <div className="by-stack" style={{ ['--by-stack-gap' as string]: '20px' }}>
      <div ref={stageRef} className="video-stage by-surface-dark" data-surface="dark">
        <div
          className="video-viewport"
          style={{ backgroundImage: `url(${course.image})` }}
        >
          <div className="video-viewport__scrim" aria-hidden="true" />

          <div
            className="video-viewport__layer by-cluster"
            style={{ justifyContent: 'space-between', alignItems: 'center' }}
          >
            <Badge variant="lime">Demo Playback · Simulated Timeline</Badge>
            {activeChapter && (
              <span
                className="by-type-caption"
                style={{ color: 'var(--by-brand-soft-chalk)' }}
              >
                {activeChapter.label}
              </span>
            )}
          </div>

          <div className="video-viewport__layer" style={{ textAlign: 'center' }}>
            <button
              type="button"
              className="video-center-play"
              aria-label={playing ? 'Pause demo playback' : 'Play demo playback'}
              onClick={() => {
                if (currentSec >= video.durationSeconds) setCurrentSec(0);
                setPlaying((prev) => !prev);
              }}
            >
              {playing ? (
                <Pause size={28} strokeWidth={2} aria-hidden="true" />
              ) : (
                <Play size={28} strokeWidth={2} style={{ marginLeft: 3 }} aria-hidden="true" />
              )}
            </button>
          </div>

          <div className="video-viewport__layer">
            {captionsOn && activeCaption && (
              <div className="video-caption-bar" aria-live="polite">
                <strong>[{activeCaption.timeLabel}]</strong> {activeCaption.text}
              </div>
            )}
          </div>
        </div>

        <div className="video-controls">
          <input
            type="range"
            min={0}
            max={video.durationSeconds}
            value={Math.floor(currentSec)}
            onChange={(e) => setCurrentSec(Number(e.target.value))}
            aria-label="Demo playback timeline"
            className="video-timeline"
          />

          <div className="video-controls__row">
            <div className="by-cluster" style={{ ['--by-cluster-gap' as string]: '10px' }}>
              <Button
                variant="accent"
                size="sm"
                leftIcon={
                  playing ? (
                    <Pause size={14} strokeWidth={2} />
                  ) : (
                    <Play size={14} strokeWidth={2} />
                  )
                }
                onClick={() => {
                  if (currentSec >= video.durationSeconds) setCurrentSec(0);
                  setPlaying((prev) => !prev);
                }}
              >
                {playing ? 'Pause' : 'Play'}
              </Button>

              <span
                className="by-type-caption"
                style={{
                  fontFamily: 'var(--by-font-mono)',
                  color: 'var(--by-brand-soft-chalk)',
                }}
              >
                {formatClock(currentSec)} / {formatClock(video.durationSeconds)}
              </span>
            </div>

            <div className="by-cluster" style={{ ['--by-cluster-gap' as string]: '10px' }}>
              <button
                type="button"
                className="video-speed-select"
                aria-label={muted ? 'Unmute volume' : 'Mute volume'}
                aria-pressed={muted}
                onClick={() => setMuted((m) => !m)}
              >
                {muted || volume === 0 ? (
                  <VolumeX size={15} strokeWidth={1.75} />
                ) : (
                  <Volume2 size={15} strokeWidth={1.75} />
                )}
              </button>

              <input
                type="range"
                min={0}
                max={100}
                value={muted ? 0 : volume}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setVolume(val);
                  if (val > 0) setMuted(false);
                }}
                aria-label="Volume level"
                className="video-volume-slider"
              />

              <select
                aria-label="Playback speed"
                className="video-speed-select"
                value={speed}
                onChange={(e) => setSpeed(Number(e.target.value))}
              >
                <option value={0.75}>0.75x</option>
                <option value={1}>1x</option>
                <option value={1.25}>1.25x</option>
                <option value={1.5}>1.5x</option>
                <option value={2}>2x</option>
              </select>

              <button
                type="button"
                className="video-speed-select"
                aria-label="Toggle captions"
                aria-pressed={captionsOn}
                onClick={() => setCaptionsOn((c) => !c)}
                style={
                  captionsOn
                    ? { borderColor: 'var(--by-brand-electric-lime)', color: 'var(--by-brand-electric-lime)' }
                    : undefined
                }
              >
                <Subtitles size={15} strokeWidth={1.75} />
              </button>

              <button
                type="button"
                className="video-speed-select"
                aria-label="Toggle fullscreen"
                onClick={handleFullscreen}
              >
                <Maximize2 size={15} strokeWidth={1.75} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Chapters & Transcript */}
      <Card padding="md">
        <CardBody>
          <div className="by-stack" style={{ ['--by-stack-gap' as string]: '16px' }}>
            <div className="by-cluster" style={{ justifyContent: 'space-between' }}>
              <div>
                <h2 className="by-type-h4">Lesson overview &amp; chapters</h2>
                <p className="by-type-small by-text-muted" style={{ margin: '4px 0 0' }}>
                  {video.summary}
                </p>
              </div>
              <Button
                variant="secondary"
                size="sm"
                aria-expanded={showTranscript}
                onClick={() => setShowTranscript((prev) => !prev)}
              >
                {showTranscript ? 'Hide Transcript' : 'Read Full Transcript'}
              </Button>
            </div>

            <div className="by-cluster" style={{ ['--by-cluster-gap' as string]: '8px' }}>
              {video.chapters.map((ch) => {
                const isActiveChapter = activeChapter?.label === ch.label;
                return (
                  <button
                    key={ch.label}
                    type="button"
                    className="filter-chip"
                    aria-pressed={isActiveChapter}
                    style={
                      isActiveChapter
                        ? {
                            backgroundColor: 'var(--by-brand-deep-forest)',
                            borderColor: 'var(--by-brand-deep-forest)',
                            color: 'var(--by-brand-soft-chalk)',
                          }
                        : undefined
                    }
                    onClick={() => setCurrentSec(ch.timeSec)}
                  >
                    {ch.label}
                  </button>
                );
              })}
            </div>

            <ul className="page-module-list">
              {video.objectives.map((obj) => (
                <li
                  key={obj}
                  className="by-cluster by-type-small"
                  style={{ flexWrap: 'nowrap', alignItems: 'flex-start' }}
                >
                  <CheckCircle2
                    size={16}
                    strokeWidth={1.75}
                    style={{ color: 'var(--by-color-success)', flexShrink: 0, marginTop: 2 }}
                    aria-hidden="true"
                  />
                  <span>{obj}</span>
                </li>
              ))}
            </ul>

            {showTranscript && (
              <div
                className="by-stack"
                style={{
                  ['--by-stack-gap' as string]: '10px',
                  paddingTop: 12,
                  borderTop: '1px solid var(--by-border)',
                }}
              >
                <strong className="by-type-small">Interactive transcript</strong>
                {video.transcript.map((row) => (
                  <p key={row.timeLabel} className="by-type-small by-text-muted" style={{ margin: 0 }}>
                    <strong style={{ color: 'var(--by-text-primary)' }}>{row.timeLabel}</strong> —{' '}
                    {row.text}
                  </p>
                ))}
              </div>
            )}
          </div>
        </CardBody>
      </Card>
    </div>
  );
};
