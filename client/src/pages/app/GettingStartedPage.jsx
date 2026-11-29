import { useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import AppIcon from '../../components/app/AppIcon.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useFlashMessages } from '../../context/FlashMessageContext.jsx';
import { useTaskBackend } from '../../context/TaskBackendContext.jsx';
import { useReducedMotion } from '../../hooks/useReducedMotion.js';
import { tutorialContent } from '../../data/tutorialContent.js';
import { getGettingStartedPage, hasSeenGettingStarted, markGettingStartedSeen, markGettingStartedAttempted, saveGettingStartedPage } from '../../utils/gettingStartedProgress.js';
import '../../styles/getting-started.css';

function getStep(search, userId, forcePreview = false) {
  const params = new URLSearchParams(search);
  if (forcePreview && !params.has('step')) return 1;
  const value = Number(params.get('step'));
  return Number.isInteger(value) && value >= 1 && value <= tutorialContent.length ? value : getGettingStartedPage(userId);
}

export default function GettingStartedPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { member } = useAuth();
  const { progression, recoveryLoaded, emergencyPause } = useTaskBackend();
  const { notifySuccess, notifyError } = useFlashMessages();
  const reduceMotion = useReducedMotion();
  const userId = member?.id;
  const titleRef = useRef(null);
  const touchStartRef = useRef(null);
  const forcePreview = import.meta.env.DEV && new URLSearchParams(location.search).get('tutorial') === '1';
  const step = getStep(location.search, userId, forcePreview);
  const page = tutorialContent[step - 1];
  const hasSchedule = Boolean(recoveryLoaded && progression?.progression && !progression.progression.requiresScheduleSetup);
  const isReturning = hasSeenGettingStarted(userId) || hasSchedule;
  const rows = page.title === 'Emergency Pause' && emergencyPause?.allowance != null && emergencyPause?.activationsRemaining != null
    ? page.rows.map(([label, text]) => label === 'Limit'
      ? [label, `${emergencyPause.allowance} uses each month. ${emergencyPause.activationsRemaining} left this month.`]
      : [label, text])
    : page.rows;

  useEffect(() => {
    if (!forcePreview) saveGettingStartedPage(userId, step);
  }, [forcePreview, step, userId]);

  useEffect(() => {
    markGettingStartedAttempted(userId);
  }, [userId]);

  useEffect(() => {
    titleRef.current?.focus({ preventScroll: true });
  }, [step]);

  const goToStep = (nextStep, { replace = false } = {}) => {
    if (nextStep < 1 || nextStep > tutorialContent.length || nextStep === step) return;
    const nextSearch = new URLSearchParams(location.search);
    nextSearch.set('step', String(nextStep));
    if (!forcePreview) saveGettingStartedPage(userId, nextStep);
    navigate({ pathname: location.pathname, search: `?${nextSearch.toString()}` }, {
      replace,
      state: { ...(location.state || {}), gettingStartedFromStep: step },
      preventScrollReset: true,
    });
  };

  const goBack = () => {
    if (location.state?.gettingStartedFromStep === step - 1) navigate(-1);
    else goToStep(step - 1, { replace: true });
  };

  const closeGuide = () => {
    if (!forcePreview) markGettingStartedSeen(userId);
    navigate('/app/dashboard', { replace: true });
  };

  const startPlan = () => {
    if (!forcePreview) markGettingStartedSeen(userId);
    navigate(hasSchedule ? '/app/dashboard' : '/app/tasks/create', { replace: true });
  };

  const inviteFriend = async () => {
    const inviteMessage = "I'm climbing the ranks on THE SYSTEM. Can you beat me?";
    const inviteUrl = window.location.origin;
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: 'THE SYSTEM', text: inviteMessage, url: inviteUrl });
        return;
      } catch (error) {
        if (error?.name === 'AbortError') return;
      }
    }

    const inviteText = `${inviteMessage} ${inviteUrl}`;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(inviteText);
      } else {
        throw new Error('Clipboard access is unavailable.');
      }
      notifySuccess('Link copied');
    } catch {
      let copied = false;
      try {
        const field = document.createElement('textarea');
        field.value = inviteText;
        field.setAttribute('readonly', '');
        field.style.position = 'fixed';
        field.style.opacity = '0';
        document.body.appendChild(field);
        field.select();
        copied = document.execCommand('copy');
        field.remove();
      } catch {
        copied = false;
      }
      if (copied) notifySuccess('Link copied');
      else notifyError('Could not copy the invite link. Please copy the page address.');
    }
  };

  const handleKeyDown = (event) => {
    if (event.target instanceof HTMLElement && event.target.closest('input, textarea, select, [contenteditable="true"]')) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      closeGuide();
    } else if (event.key === 'ArrowLeft' && step > 1) {
      event.preventDefault();
      goBack();
    } else if (event.key === 'ArrowRight' && step < tutorialContent.length) {
      event.preventDefault();
      goToStep(step + 1);
    }
  };

  const handleTouchStart = (event) => {
    const touch = event.changedTouches[0];
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (event) => {
    if (!touchStartRef.current) return;
    const touch = event.changedTouches[0];
    const dx = touch.clientX - touchStartRef.current.x;
    const dy = touch.clientY - touchStartRef.current.y;
    touchStartRef.current = null;
    if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy) * 1.2) return;
    if (dx < 0 && step < tutorialContent.length) goToStep(step + 1);
    if (dx > 0 && step > 1) goBack();
  };

  return (
    <main className={`getting-started getting-started--${page.layout}${reduceMotion ? ' getting-started--reduced-motion' : ''}`} aria-labelledby="getting-started-title" onKeyDown={handleKeyDown} onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd}>
      <section className="getting-started__card">
        <p className="getting-started__sr-only" aria-live="polite" aria-atomic="true">Page {step} of {tutorialContent.length}: {page.title}</p>
        <div className="getting-started__topline">
          <p className="getting-started__counter">GETTING STARTED · {step} OF {tutorialContent.length}</p>
          {step < tutorialContent.length && <button className="getting-started__skip" type="button" onClick={closeGuide}>{isReturning ? 'Close' : 'Skip tutorial'}</button>}
        </div>

        <div className="getting-started__content" key={step}>
          <span className="getting-started__icon" aria-hidden="true"><AppIcon name={page.icon} /></span>
          <div className="getting-started__copy">
            <h1 id="getting-started-title" ref={titleRef} tabIndex={-1}>{page.title}</h1>
            {page.quote && <blockquote className="getting-started__quote">“{page.quote}”</blockquote>}
            <p>{page.body}</p>
            {page.note && <p className="getting-started__note">{page.note}</p>}
            {rows && <div className="getting-started__rows">
              {rows.map(([label, text]) => <article className="getting-started__row" key={label}>
                <span>{label}</span><p>{text}</p>
              </article>)}
            </div>}
            {page.invite && <button className="getting-started__invite" type="button" onClick={inviteFriend}><AppIcon name="users" />Invite a friend</button>}
            {page.layout === 'finish' && <button className="getting-started__start" type="button" onClick={startPlan}>{hasSchedule ? 'Done' : 'Start my plan'} <AppIcon name={hasSchedule ? 'check' : 'arrow'} /></button>}
          </div>
        </div>

        <div className="getting-started__bottomline">
          <div className="getting-started__dots" role="group" aria-label="Getting started pages">
            {tutorialContent.map((item, index) => <button
              key={item.title}
              type="button"
              className={index + 1 === step ? 'is-active' : ''}
              aria-label={`Go to page ${index + 1}: ${item.title}`}
              aria-current={index + 1 === step ? 'step' : undefined}
              onClick={() => goToStep(index + 1)}
            />)}
          </div>
          <div className="getting-started__controls">
            {step === 1 && <button className="app-button app-button--secondary" type="button" onClick={closeGuide}>{isReturning ? 'Close' : 'Skip'}</button>}
            {step > 1 && step < tutorialContent.length && <button className="app-button app-button--secondary" type="button" onClick={goBack}>Back</button>}
            {step < tutorialContent.length && <button className="app-button app-button--primary" type="button" onClick={() => goToStep(step + 1)}>Next <AppIcon name="arrow" /></button>}
          </div>
        </div>
        <p className="getting-started__hint">Use the left and right arrow keys</p>
      </section>
    </main>
  );
}
