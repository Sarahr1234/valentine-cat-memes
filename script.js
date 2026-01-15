const memeImg = document.getElementById('memeImg');
const memeFrame = document.getElementById('memeFrame');
const memeText = document.getElementById('memeText');
const memeOpen = document.getElementById('memeOpen');
const yesBtn = document.getElementById('yesBtn');
const noBtn = document.getElementById('noBtn');
const resetBtn = document.getElementById('resetBtn');
const toast = document.getElementById('toast');

const state = {
  noCount: 0,
  locked: false,
};

const initialMeme = {
  text: "So… what's your answer? 😼",
  embedUrl: "https://tenor.com/embed/26055001",
  previewUrl: "https://media.tenor.com/Tg3DlBSpK18AAAAN/cat-suspicious.png",
  openUrl: "https://tenor.com/view/cat-suspicious-side-glance-gif-26055001",
};

const yesMemes = [
  {
    text: "YAAAY!! I knew you'd say yes 😽💘",
    embedUrl: "https://tenor.com/embed/23625303",
    previewUrl: "https://media.tenor.com/DpJdyKQKgYkAAAAN/cat-jump.png",
    openUrl: "https://tenor.com/view/cat-jump-happy-jumping-for-joy-jumping-gif-23625303",
  },
  {
    text: "We are officially a purr-fect couple.",
    embedUrl: "https://tenor.com/embed/23625303",
    previewUrl: "https://media.tenor.com/DpJdyKQKgYkAAAAN/cat-jump.png",
    openUrl: "https://tenor.com/view/cat-jump-happy-jumping-for-joy-jumping-gif-23625303",
  },
  {
    text: "Valentine secured. Deploying cuddles.",
    embedUrl: "https://tenor.com/embed/707600157996049423",
    previewUrl: "https://media.tenor.com/CdHmmDxdZA8AAAAN/kitty-sleep-kitten-sleep.png",
    openUrl: "https://tenor.com/view/kitty-sleep-kitten-sleep-cuddling-in-bed-cuddle-kitty-cuddle-gif-707600157996049423",
  },
];

const noMemes = [
  {
    text: "No? Are you *sure*? 😿",
    embedUrl: "https://tenor.com/embed/17901296",
    previewUrl: "https://media.tenor.com/cVD7QkcvC2MAAAAN/sad-face-kitty-sad-face.png",
    openUrl: "https://tenor.com/view/sad-face-kitty-sad-face-umm-ok-ok-look-into-my-eyes-gif-17901296",
  },
  {
    text: "I brought snacks though…",
    embedUrl: "https://tenor.com/embed/9251515147523832777",
    previewUrl: "https://media.tenor.com/gGP8ApJNu8kAAAAN/kenjou-cat.png",
    openUrl: "https://tenor.com/view/kenjou-cat-500x-slap-gif-9251515147523832777",
  },
  {
    text: "Okay but like… look at this cat.",
    embedUrl: "https://tenor.com/embed/12178852707859301240",
    previewUrl: "https://media.tenor.com/qQP6Au_CA3gAAAAN/alphams-alphams-gif.png",
    openUrl: "https://tenor.com/view/alphams-alphams-gif-alphams-discord-alphams-discord-gif-alphams-gif-contents-gif-12178852707859301240",
  },
  {
    text: "No button is feeling shy now.",
    embedUrl: "https://tenor.com/embed/12178852707859301240",
    previewUrl: "https://media.tenor.com/qQP6Au_CA3gAAAAN/alphams-alphams-gif.png",
    openUrl: "https://tenor.com/view/alphams-alphams-gif-alphams-discord-alphams-discord-gif-alphams-gif-contents-gif-12178852707859301240",
  },
  {
    text: "Last chance before I start meowing dramatically.",
    embedUrl: "https://tenor.com/embed/12178852707859301240",
    previewUrl: "https://media.tenor.com/qQP6Au_CA3gAAAAN/alphams-alphams-gif.png",
    openUrl: "https://tenor.com/view/alphams-alphams-gif-alphams-discord-alphams-discord-gif-alphams-gif-contents-gif-12178852707859301240",
  },
];

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  window.clearTimeout(showToast._t);
  showToast._t = window.setTimeout(() => toast.classList.remove('show'), 1400);
}

function setOpenLink(href) {
  if (!href) {
    memeOpen.style.display = 'none';
    memeOpen.href = '#';
    return;
  }
  memeOpen.href = href;
  memeOpen.style.display = '';
}

async function resolveTenorMediaUrl(tenorUrl) {
  const endpoint = `https://tenor.com/oembed?url=${encodeURIComponent(tenorUrl)}`;
  const res = await fetch(endpoint, { cache: 'no-store' });
  if (!res.ok) {
    throw new Error(`Tenor oEmbed request failed: ${res.status}`);
  }
  const data = await res.json();

  // Tenor's oEmbed usually returns a direct image URL here.
  // Prefer thumbnail_url; fallback to url if needed.
  return data.thumbnail_url || data.url;
}

async function resolveTenorEmbedSrc(tenorUrl) {
  const endpoint = `https://tenor.com/oembed?url=${encodeURIComponent(tenorUrl)}`;
  const res = await fetch(endpoint, { cache: 'no-store' });
  if (!res.ok) {
    throw new Error(`Tenor oEmbed request failed: ${res.status}`);
  }
  const data = await res.json();

  const html = typeof data.html === 'string' ? data.html : '';
  const match = html.match(/src=\"([^\"]+)\"/i);
  if (!match) {
    throw new Error('Tenor embed src not found');
  }
  return match[1];
}

function showFrame(src) {
  memeImg.style.display = 'none';
  memeFrame.style.display = '';
  memeFrame.src = src;
}

function showImage(src) {
  memeFrame.style.display = 'none';
  memeImg.style.display = '';
  memeImg.src = src;
}

async function setMemeResolved(meme) {
  if (meme.openUrl) {
    setOpenLink(meme.openUrl);
  } else {
    setOpenLink(null);
  }

  if (meme.embedUrl) {
    showFrame(meme.embedUrl);
    memeText.textContent = meme.text;

    // If embeds are blocked, show a preview image we already have.
    if (meme.previewUrl) {
      let loaded = false;
      const onLoad = () => {
        loaded = true;
        memeFrame.removeEventListener('load', onLoad);
      };
      memeFrame.addEventListener('load', onLoad);
      window.setTimeout(() => {
        if (!loaded) showImage(meme.previewUrl);
      }, 900);
    }
    return;
  }

  setMeme(meme);
}

function setMeme({ url, text }) {
  if (!url) {
    memeText.textContent = text;
    return;
  }

  // Force refresh even if the URL is the same by adding a cache buster.
  const separator = url.includes('?') ? '&' : '?';
  showImage(`${url}${separator}t=${Date.now()}`);
  memeText.textContent = text;
}

function pick(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function enableNoDodge() {
  noBtn.dataset.dodge = '1';
}

function disableNoDodge() {
  delete noBtn.dataset.dodge;
}

function moveNoButton() {
  const rect = noBtn.getBoundingClientRect();
  const margin = 16;

  const minX = margin;
  const minY = margin;
  const maxX = window.innerWidth - rect.width - margin;
  const maxY = window.innerHeight - rect.height - margin;

  const x = Math.max(minX, Math.min(maxX, Math.floor(Math.random() * (maxX - minX + 1))));
  const y = Math.max(minY, Math.min(maxY, Math.floor(Math.random() * (maxY - minY + 1))));

  noBtn.style.position = 'fixed';
  noBtn.style.left = `${x}px`;
  noBtn.style.top = `${y}px`;
  noBtn.style.zIndex = '20';
}

function reset() {
  state.noCount = 0;
  state.locked = false;

  disableNoDodge();

  noBtn.style.position = '';
  noBtn.style.left = '';
  noBtn.style.top = '';
  noBtn.style.zIndex = '';

  (async () => {
    try {
      await setMemeResolved(initialMeme);
    } catch {
      setMeme({
        text: 'I brought backup: infinite cats.',
        url: 'https://cataas.com/cat/gif?type=square&width=520&height=520',
      });
    }
  })();

  showToast('Reset. Try again 😼');
}

yesBtn.addEventListener('click', () => {
  if (state.locked) return;
  state.locked = true;

  (async () => {
    try {
      await setMemeResolved(pick(yesMemes));
      showToast('Correct answer.');
    } catch {
      // If Tenor fails, fall back to any non-Tenor meme in the list.
      const fallback = yesMemes.find((m) => m.url) || pick(yesMemes);
      setMeme(fallback);
      showToast('Correct answer.');
    }
  })();
});

noBtn.addEventListener('click', () => {
  if (state.locked) return;

  state.noCount += 1;
  const meme = noMemes[(state.noCount - 1) % noMemes.length];

  (async () => {
    try {
      await setMemeResolved(meme);
    } catch {
      setMeme(meme);
    }
  })();

  // After a couple "No" clicks, the No button starts dodging.
  if (state.noCount >= 3) {
    enableNoDodge();
    moveNoButton();
  }
});

noBtn.addEventListener('mouseenter', () => {
  if (state.locked) return;
  if (noBtn.dataset.dodge === '1') {
    moveNoButton();
  }
});

resetBtn.addEventListener('click', reset);

// Start clean if browser restores state.
window.addEventListener('pageshow', () => {
  noBtn.style.position = '';
});

// Ensure we show the configured initial meme (HTML already points at it).
setMemeResolved(initialMeme);
