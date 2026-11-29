import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import AppIcon from '../../components/app/AppIcon.jsx';
import { tutorialContent } from '../../data/tutorialContent.js';
import '../../styles/getting-started.css';

function getStep(search) {
  const value = Number(new URLSearchParams(search).get('step'));
  return Number.isInteger(value) && value >= 1 && value <= tutorialContent.length ? value : 1;
}

export default function GettingStartedPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const titleRef = useRef(null);
  const [step, setStep] = useState(() => getStep(location.search));
  const page = tutorialContent[step - 1];

  useEffect(() => {
    setStep(getStep(location.search));
  }, [location.search]);

  useEffect(() => {
    titleRef.current?.focus({ preventScroll: true });
  }, [step]);

  const goToStep = (nextStep) => {
    const nextSearch = new URLSearchParams(location.search);
    nextSearch.set('step', String(nextStep));
    navigate({ pathname: location.pathname, search: `?${nextSearch.toString()}` }, { preventScrollReset: true });
  };

  return (
    <main className={`getting-started getting-started--${page.layout}`} aria-labelledby="getting-started-title">
      <section className="getting-started__card">
        <div className="getting-started__topline">
          <p className="getting-started__counter">GETTING STARTED · {step} OF {tutorialContent.length}</p>
          {step < tutorialContent.length && <Link className="getting-started__skip" to="/app/dashboard">Skip tutorial</Link>}
        </div>

        <div className="getting-started__content" key={step} aria-live="polite">
          <span className="getting-started__icon" aria-hidden="true"><AppIcon name={page.icon} /></span>
          <div className="getting-started__copy">
            <h1 id="getting-started-title" ref={titleRef} tabIndex={-1}>{page.title}</h1>
            {page.quote && <blockquote className="getting-started__quote">“{page.quote}”</blockquote>}
            <p>{page.body}</p>
            {page.note && <p className="getting-started__note">{page.note}</p>}
            {page.rows && <div className="getting-started__rows">
              {page.rows.map(([label, text]) => <article className="getting-started__row" key={label}>
                <span>{label}</span><p>{text}</p>
              </article>)}
            </div>}
            {page.invite && <button className="getting-started__invite" type="button"><AppIcon name="users" />Invite a friend</button>}
            {page.layout === 'finish' && <Link className="getting-started__start" to="/app/tasks/create">Start my plan <AppIcon name="arrow" /></Link>}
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
            {step > 1 && <button className="app-button app-button--secondary" type="button" onClick={() => goToStep(step - 1)}>Back</button>}
            {step < tutorialContent.length && <button className="app-button app-button--primary" type="button" onClick={() => goToStep(step + 1)}>Next <AppIcon name="arrow" /></button>}
          </div>
        </div>
        <p className="getting-started__hint">Use the left and right arrow keys</p>
      </section>
    </main>
  );
}
