const opening = document.getElementById('opening');
const invitation = document.getElementById('invitation');

const openInvitation = document.getElementById('openInvitation');
const goBack = document.getElementById('goBack');

const musicButton = document.getElementById('musicButton');
const weddingMusic = document.getElementById('weddingMusic');

const detailsButton = document.getElementById('detailsButton');
const rsvpButton = document.getElementById('rsvpButton');

const detailsModal = document.getElementById('detailsModal');
const rsvpModal = document.getElementById('rsvpModal');

const rsvpForm = document.getElementById('rsvpForm');
const rsvpStatus = document.getElementById('rsvpStatus');

const RSVP_ENDPOINT =
  'https://script.google.com/macros/s/AKfycbxDx41DC14PvzWN8vDiBveaPFxQbGSnqvCBpA3J467ql8dprJ7e2a1pwPMwEKpF1OXlLg/exec';

let isTransitioning = false;


/* =========================================================
   HELPERS
========================================================= */

function setMusicButtonState(isPlaying) {
  if (!musicButton) return;

  musicButton.classList.toggle(
    'is-playing',
    isPlaying
  );

  musicButton.setAttribute(
    'aria-label',
    isPlaying
      ? 'მუსიკის გამორთვა'
      : 'მუსიკის ჩართვა'
  );
}


function lockBody() {
  document.body.classList.add('locked');
}


function unlockBody() {
  document.body.classList.remove('locked');
}


/* =========================================================
   OPEN INVITATION
========================================================= */

async function openInvite() {
  if (isTransitioning) return;

  isTransitioning = true;

  /* START MUSIC: never wait for it. The invitation shows at once and the song joins in */

  if (weddingMusic) {
    weddingMusic.volume = 0.65;
    setMusicButtonState(true);
    weddingMusic.play().catch((error) => {
      console.log('Music playback was blocked:', error);
      setMusicButtonState(false);
    });
  }

  /* SHOW THE FIRST SCREEN WHOLE: the save-the-date card, details and lace, up to 1 s */

  const firstScreen = [...(invitation?.querySelectorAll('.collage img') || [])]
    .filter((img) => /savedate|details|lace/.test(img.getAttribute('src')));
  await Promise.race([
    Promise.all(firstScreen.map((img) => img.decode().catch(() => {}))),
    new Promise((resolve) => setTimeout(resolve, 1000))
  ]);

  /* SHOW INVITATION */

  opening?.classList.add(
    'is-hidden'
  );

  invitation?.classList.add(
    'is-visible'
  );

  invitation?.setAttribute(
    'aria-hidden',
    'false'
  );

  unlockBody();

  window.scrollTo({
    top: 0,
    left: 0,
    behavior: 'instant'
  });

  setTimeout(() => {

    if (opening) {
      opening.style.display = 'none';
    }

    isTransitioning = false;

  }, 850);
}


/* =========================================================
   CLOSE INVITATION / GO BACK
========================================================= */

function closeInvite() {
  if (isTransitioning) return;

  isTransitioning = true;

  closeAllModals();

  /* STOP MUSIC */

  if (weddingMusic) {
    weddingMusic.pause();

    try {
      weddingMusic.currentTime = 0;
    } catch (error) {
      console.log(
        'Could not reset music:',
        error
      );
    }
  }

  setMusicButtonState(false);

  /* RETURN TO ENVELOPE */

  if (opening) {
    opening.style.display = 'grid';
  }

  invitation?.classList.remove(
    'is-visible'
  );

  invitation?.setAttribute(
    'aria-hidden',
    'true'
  );

  lockBody();

  window.scrollTo({
    top: 0,
    left: 0,
    behavior: 'instant'
  });

  requestAnimationFrame(() => {

    requestAnimationFrame(() => {

      opening?.classList.remove(
        'is-hidden'
      );

    });

  });

  setTimeout(() => {
    isTransitioning = false;
  }, 850);
}


/* =========================================================
   MUSIC CONTROL
========================================================= */

async function toggleMusic() {
  if (!weddingMusic) return;

  if (weddingMusic.paused) {

    try {
      await weddingMusic.play();

      setMusicButtonState(true);

    } catch (error) {

      console.log(
        'Music playback was blocked:',
        error
      );

      setMusicButtonState(false);
    }

    return;
  }

  weddingMusic.pause();

  setMusicButtonState(false);
}


/* =========================================================
   MODAL — OPEN
========================================================= */

function openModal(modal) {
  if (!modal) return;

  modal.classList.add(
    'is-open'
  );

  modal.setAttribute(
    'aria-hidden',
    'false'
  );

  lockBody();

  const closeButton =
    modal.querySelector(
      '.modal-close'
    );

  setTimeout(() => {
    closeButton?.focus();
  }, 250);
}


/* =========================================================
   MODAL — CLOSE
========================================================= */

function closeModal(modal) {
  if (!modal) return;

  modal.classList.remove(
    'is-open'
  );

  modal.setAttribute(
    'aria-hidden',
    'true'
  );

  if (
    invitation?.classList.contains(
      'is-visible'
    )
  ) {
    unlockBody();
  }
}


/* =========================================================
   CLOSE ALL MODALS
========================================================= */

function closeAllModals() {
  const openModals =
    document.querySelectorAll(
      '.modal-overlay.is-open'
    );

  openModals.forEach((modal) => {

    modal.classList.remove(
      'is-open'
    );

    modal.setAttribute(
      'aria-hidden',
      'true'
    );

  });
}


/* =========================================================
   DETAILS
========================================================= */

function openDetails() {
  openModal(
    detailsModal
  );
}


detailsButton?.addEventListener(
  'click',
  openDetails
);


detailsButton?.addEventListener(
  'keydown',
  (event) => {

    if (
      event.key === 'Enter' ||
      event.key === ' '
    ) {

      event.preventDefault();

      openDetails();
    }

  }
);


/* =========================================================
   RSVP
========================================================= */

function openRsvp() {
  openModal(
    rsvpModal
  );
}


rsvpButton?.addEventListener(
  'click',
  openRsvp
);


rsvpButton?.addEventListener(
  'keydown',
  (event) => {

    if (
      event.key === 'Enter' ||
      event.key === ' '
    ) {

      event.preventDefault();

      openRsvp();
    }

  }
);


/* =========================================================
   MODAL CLOSE BUTTONS
========================================================= */

document
  .querySelectorAll('[data-close]')
  .forEach((button) => {

    button.addEventListener(
      'click',
      () => {

        const modalId =
          button.dataset.close;

        if (!modalId) return;

        const modal =
          document.getElementById(
            modalId
          );

        closeModal(
          modal
        );
      }
    );

  });


/* =========================================================
   BACKDROP CLICK
========================================================= */

document
  .querySelectorAll('.modal-overlay')
  .forEach((modal) => {

    modal.addEventListener(
      'click',
      (event) => {

        if (
          event.target === modal
        ) {

          closeModal(
            modal
          );

        }

      }
    );

  });


/* =========================================================
   PREVENT CARD CLICK FROM CLOSING MODAL
========================================================= */

document
  .querySelectorAll(
    '.details-paper-modal, .rsvp-paper-modal'
  )
  .forEach((card) => {

    card.addEventListener(
      'click',
      (event) => {

        event.stopPropagation();

      }
    );

  });


/* =========================================================
   RSVP FORM — GOOGLE SHEETS
========================================================= */

rsvpForm?.addEventListener(
  'submit',
  async (event) => {

    event.preventDefault();

    const submitButton =
      rsvpForm.querySelector(
        '.rsvp-submit'
      );

    const formData =
      new FormData(
        rsvpForm
      );

    const name =
      formData
        .get('name')
        ?.toString()
        .trim();

    const attendance =
      formData
        .get('attendance')
        ?.toString()
        .trim();

    const comment =
      formData
        .get('comment')
        ?.toString()
        .trim() || '';


    /* VALIDATION */

    if (
      !name ||
      !attendance
    ) {

      if (rsvpStatus) {
        rsvpStatus.textContent =
          'გთხოვთ, შეავსოთ აუცილებელი ველები.';
      }

      return;
    }


    /* PREVENT DOUBLE SUBMIT */

    if (submitButton?.disabled) {
      return;
    }

    if (submitButton) {
      submitButton.disabled = true;

      submitButton.setAttribute(
        'aria-busy',
        'true'
      );
    }

    if (rsvpStatus) {
      rsvpStatus.textContent =
        'იგზავნება...';
    }


    try {

      const response =
        await fetch(
          RSVP_ENDPOINT,
          {
            method: 'POST',

            headers: {
              'Content-Type':
                'text/plain;charset=utf-8'
            },

            body: JSON.stringify({
              name,
              attendance,
              message: comment
            })
          }
        );


      if (!response.ok) {
        throw new Error(
          `HTTP ${response.status}`
        );
      }


      const result =
        await response.json();


      if (
        !result ||
        result.result !== 'success'
      ) {

        throw new Error(
          result?.message ||
          'RSVP request failed.'
        );
      }


      if (rsvpStatus) {
        rsvpStatus.textContent =
          'მადლობა ♡ თქვენი პასუხი მიღებულია.';
      }

      rsvpForm.reset();


    } catch (error) {

      console.error(
        'RSVP submission error:',
        error
      );

      if (rsvpStatus) {
        rsvpStatus.textContent =
          'პასუხის გაგზავნა ვერ მოხერხდა. გთხოვთ, სცადოთ თავიდან.';
      }


    } finally {

      if (submitButton) {
        submitButton.disabled = false;

        submitButton.removeAttribute(
          'aria-busy'
        );
      }

    }

  }
);


/* =========================================================
   MAIN EVENTS
========================================================= */

openInvitation?.addEventListener(
  'click',
  openInvite
);


goBack?.addEventListener(
  'click',
  closeInvite
);


musicButton?.addEventListener(
  'click',
  toggleMusic
);


/* =========================================================
   ESCAPE KEY
========================================================= */

document.addEventListener(
  'keydown',
  (event) => {

    if (
      event.key !== 'Escape'
    ) {
      return;
    }

    const openModalElement =
      document.querySelector(
        '.modal-overlay.is-open'
      );

    /* MODAL FIRST */

    if (openModalElement) {

      closeModal(
        openModalElement
      );

      return;
    }

    /* THEN INVITATION */

    if (
      invitation?.classList.contains(
        'is-visible'
      )
    ) {

      closeInvite();

    }

  }
);


/* =========================================================
   MUSIC STATE
========================================================= */

weddingMusic?.addEventListener(
  'play',
  () => {

    setMusicButtonState(
      true
    );

  }
);


weddingMusic?.addEventListener(
  'pause',
  () => {

    setMusicButtonState(
      false
    );

  }
);


weddingMusic?.addEventListener(
  'ended',
  () => {

    setMusicButtonState(
      false
    );

  }
);


/* =========================================================
   AUDIO ERROR
========================================================= */

weddingMusic?.addEventListener(
  'error',
  () => {

    console.log(
      'Unable to load wedding music.'
    );

    setMusicButtonState(
      false
    );

  }
);


/* =========================================================
   INITIAL STATE
========================================================= */

if (weddingMusic) {
  weddingMusic.volume = 0.65;
}


setMusicButtonState(
  false
);